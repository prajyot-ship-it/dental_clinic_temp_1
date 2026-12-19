import { useCallback, useEffect, useRef, useState } from 'react';

export interface TanyaVoiceController {
  isMuted: boolean;
  isSpeaking: boolean;
  isSynthesizing: boolean;
  voiceError: string | null;
  audioLevelRef: React.MutableRefObject<number>;
  toggleMute: () => void;
  speak: (text: string) => void;
  stop: () => void;
}

function decodeBase64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = window.atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export function useTanyaVoice(): TanyaVoiceController {
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const isMutedRef = useRef(false);
  const audioLevelRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const meterRafRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);

  // Client-side decoded AudioBuffer cache for instant zero-latency replays
  const bufferCacheRef = useRef<Map<string, AudioBuffer>>(new Map());

  const ensureAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctx) {
        audioCtxRef.current = new Ctx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const stopMeter = useCallback(() => {
    if (meterRafRef.current) {
      window.cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = 0;
    }
    audioLevelRef.current = 0;
  }, []);

  const stop = useCallback(() => {
    requestSeqRef.current += 1;
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.onended = null;
        activeSourceRef.current.stop();
        activeSourceRef.current.disconnect();
      } catch {
        // Already stopped
      }
      activeSourceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speechSynthesis cancel errors
      }
    }
    stopMeter();
    setIsSynthesizing(false);
    setIsSpeaking(false);
  }, [stopMeter]);

  const playAudioBuffer = useCallback(
    (ctx: AudioContext, audioBuffer: AudioBuffer, seq: number) => {
      if (seq !== requestSeqRef.current || isMutedRef.current) return;

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;

      source.connect(analyser);
      analyser.connect(ctx.destination);

      activeSourceRef.current = source;
      analyserRef.current = analyser;

      const data = new Uint8Array(analyser.frequencyBinCount);
      setIsSpeaking(true);

      const sampleLevel = () => {
        if (seq !== requestSeqRef.current || !analyserRef.current) {
          audioLevelRef.current = 0;
          return;
        }
        analyserRef.current.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          const norm = (data[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / data.length);
        // Scale conversational RMS cleanly into [0, 1]
        audioLevelRef.current = Math.min(1, rms * 4.2);
        meterRafRef.current = window.requestAnimationFrame(sampleLevel);
      };

      source.onended = () => {
        if (seq === requestSeqRef.current) {
          activeSourceRef.current = null;
          stopMeter();
          setIsSpeaking(false);
        }
      };

      source.start(0);
      meterRafRef.current = window.requestAnimationFrame(sampleLevel);
    },
    [stopMeter]
  );

  const speak = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text || isMutedRef.current) return;

      stop();
      const seq = requestSeqRef.current;
      setVoiceError(null);

      const ctx = ensureAudioContext();
      if (!ctx) return;

      const cacheKey = text.toLowerCase();
      const cachedBuffer = bufferCacheRef.current.get(cacheKey);
      if (cachedBuffer) {
        playAudioBuffer(ctx, cachedBuffer, seq);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setIsSynthesizing(true);

      void (async () => {
        try {
          const response = await fetch('/api/tanya/speak', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text }),
            signal: controller.signal,
          });

          const payload = await response.json().catch(() => ({}));
          if (!response.ok || !payload?.audioBase64) {
            throw new Error(
              typeof payload?.error === 'string'
                ? payload.error
                : 'Tanya voice is temporarily unavailable.'
            );
          }

          if (seq !== requestSeqRef.current || isMutedRef.current) return;

          const arrayBuffer = decodeBase64ToArrayBuffer(payload.audioBase64);
          const decoded = await ctx.decodeAudioData(arrayBuffer);

          if (bufferCacheRef.current.size >= 30) {
            const firstKey = bufferCacheRef.current.keys().next().value;
            if (firstKey) bufferCacheRef.current.delete(firstKey);
          }
          bufferCacheRef.current.set(cacheKey, decoded);

          if (seq === requestSeqRef.current) {
            setIsSynthesizing(false);
            playAudioBuffer(ctx, decoded, seq);
          }
        } catch (err: unknown) {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          if (seq !== requestSeqRef.current) return;

          // Static-host fallback (e.g., GitHub Pages where /api/tanya/speak does not exist):
          // speak cleanly via browser Web Speech Synthesis and animate subtle vocal cadence.
          if (
            typeof window !== 'undefined' &&
            'speechSynthesis' in window &&
            !isMutedRef.current
          ) {
            setIsSynthesizing(false);
            setVoiceError(null);
            try {
              const utterance = new SpeechSynthesisUtterance(text);
              const voices = window.speechSynthesis.getVoices();
              const preferred =
                voices.find((v) => /en-(IN|GB|US)/i.test(v.lang) && /female|samantha|victoria|karen|veena|google/i.test(v.name)) ||
                voices.find((v) => /^en/i.test(v.lang));
              if (preferred) utterance.voice = preferred;
              utterance.rate = 0.96;
              utterance.pitch = 1.04;

              const startTime = performance.now();
              const pulseFallbackMeter = (now: number) => {
                if (seq !== requestSeqRef.current) {
                  audioLevelRef.current = 0;
                  return;
                }
                const t = (now - startTime) / 1000;
                audioLevelRef.current = 0.25 + 0.35 * Math.abs(Math.sin(t * 7.5)) * Math.abs(Math.cos(t * 2.3));
                meterRafRef.current = window.requestAnimationFrame(pulseFallbackMeter);
              };

              utterance.onstart = () => {
                if (seq === requestSeqRef.current) {
                  setIsSpeaking(true);
                  meterRafRef.current = window.requestAnimationFrame(pulseFallbackMeter);
                }
              };
              utterance.onend = () => {
                if (seq === requestSeqRef.current) {
                  stopMeter();
                  setIsSpeaking(false);
                }
              };
              utterance.onerror = () => {
                if (seq === requestSeqRef.current) {
                  stopMeter();
                  setIsSpeaking(false);
                }
              };

              window.speechSynthesis.cancel();
              window.speechSynthesis.speak(utterance);
              return;
            } catch {
              // Fall through to silent state if speechSynthesis fails
            }
          }

          setIsSynthesizing(false);
          setIsSpeaking(false);
          setVoiceError(
            err instanceof Error ? err.message : 'Unable to play voice audio.'
          );
        }
      })();
    },
    [ensureAudioContext, playAudioBuffer, stop, stopMeter]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (next) {
        stop();
      } else {
        ensureAudioContext();
      }
      return next;
    });
  }, [ensureAudioContext, stop]);

  useEffect(() => {
    return () => {
      stop();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stop]);

  return {
    isMuted,
    isSpeaking,
    isSynthesizing,
    voiceError,
    audioLevelRef,
    toggleMute,
    speak,
    stop,
  };
}
