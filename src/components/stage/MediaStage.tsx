import { useEffect, useRef, useState } from 'react';
import { useFrontDesk } from '../../state/FrontDeskContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import {
  computeHostessPose,
  dampPointer,
  poseToTransformCss,
  type PointerTarget,
} from '../../utils/hostessMotion';

export function MediaStage() {
  const { clinic, state, voice } = useFrontDesk();
  const [imgError, setImgError] = useState(false);
  const reducedMotion = useReducedMotion();

  const portraitLayerRef = useRef<HTMLDivElement | null>(null);
  const auraLayerRef = useRef<HTMLDivElement | null>(null);
  const shimmerLayerRef = useRef<HTMLDivElement | null>(null);

  const pointerTargetRef = useRef<PointerTarget>({ x: 0, y: 0 });
  const pointerCurrentRef = useRef<PointerTarget>({ x: 0, y: 0 });
  const isSpeakingRef = useRef(voice.isSpeaking);

  useEffect(() => {
    isSpeakingRef.current = voice.isSpeaking;
  }, [voice.isSpeaking]);

  const isOverlayOpen =
    state.activeView !== 'front-desk' && state.activeView !== 'splash';
  const isFrontDeskActive = state.activeView === 'front-desk' && !state.isMenuOpen;

  // Track subtle cursor position for natural gaze-lean depth parallax
  useEffect(() => {
    if (!isFrontDeskActive || reducedMotion) {
      pointerTargetRef.current = { x: 0, y: 0 };
      return;
    }

    const onPointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerTargetRef.current = { x: nx, y: ny };
    };

    const onPointerLeave = () => {
      pointerTargetRef.current = { x: 0, y: 0 };
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerLeave);
    };
  }, [isFrontDeskActive, reducedMotion]);

  // Living portrait animation loop (direct DOM transform updates, zero React state churn)
  useEffect(() => {
    const portraitEl = portraitLayerRef.current;
    const auraEl = auraLayerRef.current;
    const shimmerEl = shimmerLayerRef.current;
    if (!portraitEl) return;

    if (!isFrontDeskActive || reducedMotion) {
      const staticPose = computeHostessPose({
        timeSec: 0,
        pointer: { x: 0, y: 0 },
        audioLevel: 0,
        isSpeaking: isSpeakingRef.current,
        reducedMotion: true,
      });
      portraitEl.style.transform = poseToTransformCss(staticPose);
      if (auraEl) {
        auraEl.style.opacity = String(staticPose.auraOpacity);
      }
      return;
    }

    let rafId = 0;
    let lastDraw = 0;
    const startMs = performance.now();

    const step = (now: number) => {
      rafId = window.requestAnimationFrame(step);

      // Pace to smooth ~30fps so software compositors and mobile devices stay fluid
      const elapsed = now - lastDraw;
      if (lastDraw !== 0 && elapsed < 32) return;
      const dt = lastDraw === 0 ? 0.032 : Math.min(0.08, elapsed / 1000);
      lastDraw = now;

      pointerCurrentRef.current = dampPointer(
        pointerCurrentRef.current,
        pointerTargetRef.current,
        dt
      );

      const timeSec = (now - startMs) / 1000;
      const pose = computeHostessPose({
        timeSec,
        pointer: pointerCurrentRef.current,
        audioLevel: voice.audioLevelRef.current,
        isSpeaking: isSpeakingRef.current,
        reducedMotion: false,
      });

      portraitEl.style.transform = poseToTransformCss(pose);

      if (auraEl) {
        auraEl.style.opacity = pose.auraOpacity.toFixed(3);
        auraEl.style.transform = `translate3d(-50%, -50%, 0) scale(${pose.auraScale.toFixed(3)})`;
      }

      if (shimmerEl) {
        const shiftX = (pointerCurrentRef.current.x * 16 + Math.sin(timeSec * 0.45) * 14).toFixed(1);
        shimmerEl.style.transform = `translate3d(${shiftX}px, 0, 0)`;
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isFrontDeskActive, reducedMotion, voice.audioLevelRef]);

  return (
    <div
      id="stage"
      data-testid="hostess-motion-stage"
      data-speaking={voice.isSpeaking ? 'true' : 'false'}
      data-motion-active={isFrontDeskActive && !reducedMotion ? 'true' : 'false'}
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden bg-[#101822]"
      style={{ zIndex: 'var(--z-stage)' }}
    >
      {/* Animated Living Portrait Layer (breathing, posture sway, gaze parallax, speaking cadence) */}
      <div
        ref={portraitLayerRef}
        className="h-full w-full will-change-transform"
        style={{
          transformOrigin: '50% 42%',
          transform: 'perspective(1400px) scale3d(1.045, 1.045, 1)',
        }}
      >
        {!imgError ? (
          <img
            id="still"
            src={clinic.media.hostessPosterUrl}
            alt={`${clinic.brand.name} front desk concierge`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-[center_22%]"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#1d2b3a] via-[#273849] to-[#0f1722]" />
        )}

        {clinic.media.idleVideoUrl && (
          <video
            id="idle-a"
            src={clinic.media.idleVideoUrl}
            poster={clinic.media.hostessPosterUrl}
            muted
            playsInline
            loop
            autoPlay
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </div>

      {/* Subtle Ambient Daylight Window Shimmer */}
      <div
        ref={shimmerLayerRef}
        className="pointer-events-none fixed inset-y-0 left-[22%] w-[56%] will-change-transform"
        style={{
          zIndex: 'var(--z-stage)',
          background:
            'radial-gradient(ellipse at 50% 34%, rgba(255, 250, 240, 0.10) 0%, transparent 64%)',
        }}
      />

      {/* Audio-Reactive Soft Warm Presence Aura Behind Tanya When Speaking */}
      <div
        ref={auraLayerRef}
        className="pointer-events-none fixed left-1/2 top-[43%] h-[420px] w-[420px] rounded-full transition-opacity duration-200 will-change-transform"
        style={{
          zIndex: 'var(--z-stage)',
          opacity: 0,
          transform: 'translate3d(-50%, -50%, 0) scale(0.96)',
          background:
            'radial-gradient(circle, rgba(232, 185, 84, 0.24) 0%, rgba(255, 245, 224, 0.08) 42%, transparent 72%)',
        }}
      />

      {/* Measured Contrast Vignette for Crisp White Typography */}
      <div
        className="pointer-events-none fixed inset-0 transition-opacity duration-500"
        style={{
          zIndex: 'var(--z-vignette)',
          background:
            'linear-gradient(180deg, rgba(12,18,26,0.42) 0%, rgba(12,18,26,0.12) 28%, rgba(12,18,26,0.16) 58%, rgba(9,14,20,0.72) 100%), radial-gradient(circle at 12% 38%, rgba(12,18,26,0.36) 0%, transparent 48%), radial-gradient(circle at 88% 36%, rgba(12,18,26,0.32) 0%, transparent 46%)',
          opacity: isOverlayOpen ? 0.9 : 1,
        }}
      />
    </div>
  );
}
