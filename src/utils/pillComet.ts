export interface LocalPillRect {
  left: number;
  top: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

export interface CometCanvasBounds {
  canvasWidth: number;
  canvasHeight: number;
  pad: number;
  pillRect: LocalPillRect;
}

export const COMET_HALO_PAD = 18;
export const COMET_CYCLES_PER_SECOND = 0.16;

/**
 * Computes local canvas dimensions and the inset pill rectangle so the comet
 * canvas sits directly inside its host button with zero viewport-offset drift.
 */
export function computeCanvasBounds(
  buttonWidth: number,
  buttonHeight: number,
  pad: number = COMET_HALO_PAD
): CometCanvasBounds {
  const safeW = Math.max(0, buttonWidth);
  const safeH = Math.max(0, buttonHeight);
  const safePad = Math.max(0, pad);

  return {
    canvasWidth: Math.ceil(safeW + safePad * 2),
    canvasHeight: Math.ceil(safeH + safePad * 2),
    pad: safePad,
    pillRect: {
      left: safePad,
      top: safePad,
      width: safeW,
      height: safeH,
      right: safePad + safeW,
      bottom: safePad + safeH,
    },
  };
}

/**
 * Computes a continuous monotonic phase in [0, 1) from a timestamp in ms
 * so switching the active button keeps the comet gliding smoothly without resets.
 */
export function computeCometProgress(
  timestampMs: number,
  cyclesPerSecond: number = COMET_CYCLES_PER_SECOND
): number {
  const raw = (timestampMs / 1000) * cyclesPerSecond;
  return ((raw % 1) + 1) % 1;
}

/**
 * Samples a point along a rounded-pill (stadium) perimeter for t in [0, 1).
 */
export function samplePillPerimeter(
  rect: LocalPillRect,
  t: number
): { x: number; y: number } {
  const r = Math.min(rect.height / 2, rect.width / 2);
  const straight = Math.max(0, rect.width - 2 * r);
  const arcLen = Math.PI * r;
  const perimeter = 2 * straight + 2 * arcLen;

  if (perimeter <= 0) {
    return { x: rect.left, y: rect.top };
  }

  let d = (((t % 1) + 1) % 1) * perimeter;

  const leftCx = rect.left + r;
  const rightCx = rect.right - r;
  const cy = rect.top + r;

  // Top edge (left -> right)
  if (d <= straight) {
    return { x: leftCx + d, y: rect.top };
  }
  d -= straight;

  // Right semicircle (-PI/2 -> +PI/2)
  if (d <= arcLen) {
    const angle = -Math.PI / 2 + (d / arcLen) * Math.PI;
    return {
      x: rightCx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  }
  d -= arcLen;

  // Bottom edge (right -> left)
  if (d <= straight) {
    return { x: rightCx - d, y: rect.bottom };
  }
  d -= straight;

  // Left semicircle (+PI/2 -> +3*PI/2)
  const angle = Math.PI / 2 + (d / arcLen) * Math.PI;
  return {
    x: leftCx + Math.cos(angle) * r,
    y: cy + Math.sin(angle) * r,
  };
}
