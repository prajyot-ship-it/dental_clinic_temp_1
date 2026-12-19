import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  COMET_HALO_PAD,
  computeCanvasBounds,
  computeCometProgress,
  samplePillPerimeter,
} from '../utils/pillComet';

interface PillCometOverlayProps {
  active: boolean;
}

/**
 * Button-anchored golden comet perimeter overlay.
 *
 * Mounted directly inside the host pill button (`position: absolute`, inset by
 * `-COMET_HALO_PAD`) so the browser compositor scrolls and transforms the orange/gold
 * border and the button as a single atomic layer with 0px lag and zero viewport drift.
 */
export function PillCometOverlay({ active }: PillCometOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const hostButton = canvas.parentElement;
    if (!hostButton) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let bounds = computeCanvasBounds(
      hostButton.offsetWidth,
      hostButton.offsetHeight,
      COMET_HALO_PAD
    );

    const drawStaticGlow = () => {
      ctx.clearRect(0, 0, bounds.canvasWidth, bounds.canvasHeight);
      const { pillRect } = bounds;
      if (pillRect.width <= 10 || pillRect.height <= 10) return;
      const r = Math.min(pillRect.height / 2, pillRect.width / 2);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pillRect.left, pillRect.top, pillRect.width, pillRect.height, r);
      ctx.strokeStyle = 'rgba(232, 185, 84, 0.58)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    };

    const syncSize = () => {
      const width = hostButton.offsetWidth;
      const height = hostButton.offsetHeight;
      const computed = window.getComputedStyle(hostButton);
      const borderLeft = parseFloat(computed.borderLeftWidth) || 0;
      const borderTop = parseFloat(computed.borderTopWidth) || 0;

      // Inset stroke by 0.5px inside the border-box so the comet rides dead-center on the button border
      bounds = computeCanvasBounds(
        Math.max(0, width - 1),
        Math.max(0, height - 1),
        COMET_HALO_PAD
      );

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetPxW = Math.max(1, Math.floor(bounds.canvasWidth * dpr));
      const targetPxH = Math.max(1, Math.floor(bounds.canvasHeight * dpr));

      if (canvas.width !== targetPxW || canvas.height !== targetPxH) {
        canvas.width = targetPxW;
        canvas.height = targetPxH;
      }
      canvas.style.width = `${bounds.canvasWidth}px`;
      canvas.style.height = `${bounds.canvasHeight}px`;
      canvas.style.left = `${-(COMET_HALO_PAD + borderLeft - 0.5)}px`;
      canvas.style.top = `${-(COMET_HALO_PAD + borderTop - 0.5)}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (active && reducedMotion) {
        drawStaticGlow();
      }
    };

    syncSize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            syncSize();
          })
        : null;
    resizeObserver?.observe(hostButton);
    window.addEventListener('resize', syncSize);

    let rafId = 0;

    const render = (now: number) => {
      if (!active) return;

      const { pillRect, canvasWidth, canvasHeight } = bounds;
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      if (pillRect.width > 10 && pillRect.height > 10) {
        if (reducedMotion) {
          drawStaticGlow();
          return;
        }

        const progress = computeCometProgress(now);
        const r = Math.min(pillRect.height / 2, pillRect.width / 2);

        // Warm golden ambient halo along active button perimeter
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(pillRect.left, pillRect.top, pillRect.width, pillRect.height, r);
        ctx.strokeStyle = 'rgba(232, 185, 84, 0.3)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();

        // Smooth 24-segment comet tail
        const tailSteps = 24;
        const tailArc = 0.24;
        for (let i = tailSteps; i >= 1; i--) {
          const frac = i / tailSteps;
          const t1 = progress - frac * tailArc;
          const t2 = progress - ((i - 1) / tailSteps) * tailArc;
          const p1 = samplePillPerimeter(pillRect, t1);
          const p2 = samplePillPerimeter(pillRect, t2);
          const alpha = Math.pow(1 - frac, 1.8) * 0.92;

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(242, 204, 122, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1 + (1 - frac) * 2.2;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Bright warm ivory-gold spark head
        const head = samplePillPerimeter(pillRect, progress);
        const halo = ctx.createRadialGradient(head.x, head.y, 0.5, head.x, head.y, COMET_HALO_PAD);
        halo.addColorStop(0, 'rgba(255, 250, 232, 0.98)');
        halo.addColorStop(0.32, 'rgba(232, 185, 84, 0.68)');
        halo.addColorStop(1, 'rgba(232, 185, 84, 0)');

        ctx.beginPath();
        ctx.fillStyle = halo;
        ctx.arc(head.x, head.y, COMET_HALO_PAD, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    if (active) {
      if (reducedMotion) {
        drawStaticGlow();
      } else {
        rafId = window.requestAnimationFrame(render);
      }
    } else {
      ctx.clearRect(0, 0, bounds.canvasWidth, bounds.canvasHeight);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncSize);
    };
  }, [active, reducedMotion]);

  if (!active) return null;

  return (
    <canvas
      id="flight"
      ref={canvasRef}
      data-testid="comet-trail-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute z-10"
      style={{
        left: -(COMET_HALO_PAD + 0.5),
        top: -(COMET_HALO_PAD + 0.5),
      }}
    />
  );
}
