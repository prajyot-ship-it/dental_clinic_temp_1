export interface PointerTarget {
  /** Normalized cursor horizontal offset in [-1, 1] */
  x: number;
  /** Normalized cursor vertical offset in [-1, 1] */
  y: number;
}

export interface HostessMotionInput {
  /** Elapsed time in seconds */
  timeSec: number;
  /** Smoothed normalized pointer offset [-1, 1] */
  pointer: PointerTarget;
  /** Live audio vocal energy in [0, 1] while Tanya is speaking */
  audioLevel: number;
  /** Whether Tanya is currently speaking */
  isSpeaking: boolean;
  /** Respect accessibility reduced-motion preference */
  reducedMotion: boolean;
}

export interface HostessMotionPose {
  translateX: number;
  translateY: number;
  scaleX: number;
  scaleY: number;
  rotateZ: number;
  rotateX: number;
  rotateY: number;
  auraOpacity: number;
  auraScale: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function dampPointer(
  current: PointerTarget,
  target: PointerTarget,
  dtSec: number,
  speed = 4.2
): PointerTarget {
  const alpha = 1 - Math.exp(-speed * Math.max(0, dtSec));
  return {
    x: clamp(current.x + (clamp(target.x, -1, 1) - current.x) * alpha, -1, 1),
    y: clamp(current.y + (clamp(target.y, -1, 1) - current.y) * alpha, -1, 1),
  };
}

/**
 * Pure kinematic solver for Tanya's living-portrait motion:
 * - Natural 4.2s organic breathing cadence (subtle vertical lift + ribcage scale)
 * - Gentle posture micro-sway using non-repeating irrational harmonic ratios
 * - Smooth cursor-tracking 3D gaze-lean parallax
 * - Expressive syllable-synced micro-nods & warm attentive lean while speaking
 */
export function computeHostessPose(input: HostessMotionInput): HostessMotionPose {
  if (input.reducedMotion) {
    return {
      translateX: 0,
      translateY: 0,
      scaleX: 1.03,
      scaleY: 1.03,
      rotateZ: 0,
      rotateX: 0,
      rotateY: 0,
      auraOpacity: input.isSpeaking ? 0.35 : 0,
      auraScale: 1,
    };
  }

  const t = input.timeSec;
  const px = clamp(input.pointer.x, -1, 1);
  const py = clamp(input.pointer.y, -1, 1);
  const energy = input.isSpeaking ? clamp(input.audioLevel, 0, 1) : 0;

  // 1. Calm 4.2s respiratory cycle + gentle secondary harmonic
  const breath = Math.sin(t * ((Math.PI * 2) / 4.2));
  const swayPrimary = Math.sin(t * 0.58);
  const swaySecondary = Math.cos(t * 0.37);

  // 2. Conversational micro-nod & expressive head emphasis when speaking
  const speakNod = input.isSpeaking
    ? Math.sin(t * 5.6) * (0.65 + energy * 2.1)
    : 0;
  const speakTilt = input.isSpeaking
    ? Math.sin(t * 3.1) * (0.28 + energy * 0.65)
    : 0;
  const attentiveZoom = input.isSpeaking ? 0.014 + energy * 0.012 : 0;

  // Base 1.045 overscan ensures edges never reveal background during sway/parallax
  const baseScale = 1.045 + attentiveZoom;
  const scaleX = baseScale + breath * 0.0028;
  const scaleY = baseScale + breath * 0.0052 + energy * 0.004;

  // Smooth translation (px)
  const translateX = -px * 11 + swayPrimary * 3.2;
  const translateY = -py * 6.5 - breath * 2.4 + speakNod;

  // Subtle natural head/shoulder angles (deg)
  const rotateZ = swaySecondary * 0.38 + speakTilt;
  const rotateY = px * 1.65;
  const rotateX = -py * 1.05 - energy * 0.55;

  // Warm voice-presence glow behind Tanya while speaking
  const auraOpacity = input.isSpeaking ? clamp(0.24 + energy * 0.52, 0.2, 0.78) : 0;
  const auraScale = input.isSpeaking ? 1 + energy * 0.14 : 0.96;

  return {
    translateX,
    translateY,
    scaleX,
    scaleY,
    rotateZ,
    rotateX,
    rotateY,
    auraOpacity,
    auraScale,
  };
}

export function poseToTransformCss(pose: HostessMotionPose): string {
  return `perspective(1400px) translate3d(${pose.translateX.toFixed(2)}px, ${pose.translateY.toFixed(
    2
  )}px, 0) rotateX(${pose.rotateX.toFixed(2)}deg) rotateY(${pose.rotateY.toFixed(
    2
  )}deg) rotateZ(${pose.rotateZ.toFixed(2)}deg) scale3d(${pose.scaleX.toFixed(
    4
  )}, ${pose.scaleY.toFixed(4)}, 1)`;
}
