import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  MapPin,
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  Sparkles,
  UserRound,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFrontDesk } from '../../state/FrontDeskContext';
import { matchTanyaQuery } from '../../utils/tanyaMatcher';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { ActionPillButton } from './ActionPillButton';

export function TanyaDock() {
  const {
    clinic,
    state,
    voice,
    tanyaInputRef,
    openView,
    openTeleVisit,
    openTeleChat,
    setCaption,
  } = useFrontDesk();

  const [query, setQuery] = useState('');
  const [suggestedLabel, setSuggestedLabel] = useState<string | null>(null);
  const [activeCometIdx, setActiveCometIdx] = useState(1); // Default highlight on "Show me around" like reference screenshot
  const userHoveredRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  const isFrontDeskActive = state.activeView === 'front-desk' && !state.isMenuOpen;

  // Keep cursor-pointed button synchronized even when scrolling slides another button under a stationary pointer
  useEffect(() => {
    if (!isFrontDeskActive) return;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      lastPointerRef.current = { x: event.clientX, y: event.clientY };
    };

    const handleScrollSync = () => {
      const pointer = lastPointerRef.current;
      if (!pointer) return;
      const el = document.elementFromPoint(pointer.x, pointer.y);
      const pill = el?.closest<HTMLElement>('[data-action-pill-index]');
      if (pill) {
        const idx = Number(pill.dataset.actionPillIndex);
        if (Number.isInteger(idx) && idx >= 0 && idx < 4) {
          userHoveredRef.current = true;
          setActiveCometIdx((prev) => (prev === idx ? prev : idx));
        }
      } else {
        userHoveredRef.current = false;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScrollSync, { passive: true, capture: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScrollSync, true);
    };
  }, [isFrontDeskActive]);

  // Gently cycle comet across 2x2 action pills when idle on Front Desk
  useEffect(() => {
    if (!isFrontDeskActive) return;
    const interval = window.setInterval(() => {
      if (!userHoveredRef.current) {
        setActiveCometIdx((prev) => (prev + 1) % 4);
      }
    }, 6500);
    return () => window.clearInterval(interval);
  }, [isFrontDeskActive]);

  const submitQuestion = useCallback(
    (rawText: string) => {
      const reply = matchTanyaQuery(rawText, clinic);
      setCaption(reply.text, reply.suggestedView);
      setSuggestedLabel(reply.suggestedLabel);
    },
    [clinic, setCaption]
  );

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim()) {
      openTeleChat();
      return;
    }
    submitQuestion(query);
    setQuery('');
  };

  const { isListening, toggleListening } = useVoiceInput(
    (transcript) => {
      setQuery(transcript);
      submitQuestion(transcript);
    },
    () => {
      setCaption(
        'Voice input is not supported in this browser — type your question to Tanya below.',
        null,
        { speak: false }
      );
      tanyaInputRef.current?.focus();
    }
  );

  const actions = [
    {
      label: 'Start your visit',
      icon: <Calendar className="h-4 w-4" aria-hidden="true" />,
      onClick: () => openView('booking', { reason: 'Consultation' }),
    },
    {
      label: 'Show me around',
      icon: <MapPin className="h-4 w-4" aria-hidden="true" />,
      onClick: () => openView('rooms', { room: 'waiting-area' }),
    },
    {
      label: 'Speak with a doctor',
      icon: <UserRound className="h-4 w-4" aria-hidden="true" />,
      onClick: () => openView('doctor'),
    },
    {
      label: 'Explore',
      icon: <Sparkles className="h-4 w-4" aria-hidden="true" />,
      onClick: () => openView('pricing'),
    },
  ];

  const activeCaption = state.tanyaCaption ?? clinic.tanya.welcomeCaption;

  return (
    <div
      className="w-full max-w-[600px] mx-auto"
      onMouseLeave={() => {
        userHoveredRef.current = false;
      }}
    >
      {/* Spoken-style Tanya Live Caption Banner with Live Vocal Indicator & Replay */}
      <div className="mb-3 min-h-[34px] text-center">
        <AnimatePresence mode="wait">
          {activeCaption && (
            <motion.div
              key={activeCaption}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="inline-flex max-w-full items-center gap-2 rounded-2xl border border-white/18 bg-[#0E1520]/64 px-3.5 py-1.5 text-left backdrop-blur-xl sm:flex-wrap sm:justify-center sm:rounded-full sm:px-4 sm:text-center"
            >
              {voice.isSpeaking ? (
                <button
                  type="button"
                  onClick={voice.stop}
                  aria-label="Pause Tanya voice"
                  title="Pause Tanya voice"
                  className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-end justify-center gap-[2px] rounded-full bg-white/10 pb-1"
                >
                  <span className="h-2 w-[2px] animate-pulse rounded-full bg-[#E8B954]" />
                  <span className="h-3.5 w-[2px] animate-bounce rounded-full bg-[#E8B954]" />
                  <span className="h-2.5 w-[2px] animate-pulse rounded-full bg-[#E8B954]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (voice.isMuted) {
                      voice.toggleMute();
                    }
                    voice.speak(activeCaption);
                  }}
                  aria-label={voice.isMuted ? 'Unmute and listen to Tanya' : 'Listen to Tanya'}
                  title={voice.isMuted ? 'Unmute and listen to Tanya' : 'Listen to Tanya'}
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/85 transition-colors hover:bg-white/20 hover:text-white"
                >
                  {voice.isMuted ? (
                    <VolumeX className="h-3.5 w-3.5 text-white/60" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              )}

              <span className="font-serif text-sm leading-snug text-white/95 sm:text-base">
                {activeCaption}
              </span>

              {voice.isSynthesizing && (
                <span className="text-[10px] tracking-[0.16em] text-[#E8B954] uppercase">
                  Speaking…
                </span>
              )}

              {state.tanyaSuggestedView && suggestedLabel && (
                <button
                  type="button"
                  onClick={() => openView(state.tanyaSuggestedView!)}
                  className="cursor-pointer rounded-full bg-white/18 px-3 py-0.5 text-[11px] font-medium tracking-wider text-white uppercase transition-colors hover:bg-white/30"
                >
                  {suggestedLabel}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {voice.voiceError && (
          <p role="status" className="mt-1.5 text-[11px] text-[#F5C2B8]">
            {voice.voiceError}
          </p>
        )}
      </div>

      {/* 2x2 Frosted Action Pill Grid */}
      <div
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3"
        onPointerLeave={() => {
          userHoveredRef.current = false;
        }}
      >
        {actions.map((item, idx) => (
          <ActionPillButton
            key={item.label}
            index={idx}
            label={item.label}
            icon={item.icon}
            isHighlighted={activeCometIdx === idx}
            showComet={isFrontDeskActive}
            onHover={() => {
              userHoveredRef.current = true;
              setActiveCometIdx((prev) => (prev === idx ? prev : idx));
            }}
            onClick={item.onClick}
          />
        ))}
      </div>

      {/* Tele-Mode Row: TELECHAT | TELECALL | TELEVISIT */}
      <div className="mt-2.5 grid grid-cols-3 gap-2 sm:mt-3 sm:gap-3">
        <button
          type="button"
          onClick={openTeleChat}
          className="glass-tele flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full px-3 py-2 text-[11px] font-medium tracking-[0.18em] text-white/95 uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <MessageSquare className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
          <span className="whitespace-nowrap">TELECHAT</span>
        </button>

        <a
          href={clinic.contact.phoneHref}
          className="glass-tele flex min-h-[42px] items-center justify-center gap-2 rounded-full px-3 py-2 text-[11px] font-medium tracking-[0.18em] text-white/95 uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Phone className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
          <span className="whitespace-nowrap">TELECALL</span>
        </a>

        <button
          type="button"
          onClick={openTeleVisit}
          className="glass-tele flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full px-3 py-2 text-[11px] font-medium tracking-[0.18em] text-white/95 uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Video className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
          <span className="whitespace-nowrap">TELEVISIT</span>
        </button>
      </div>

      {/* Conversational Ask Tanya Bar */}
      <form
        onSubmit={handleFormSubmit}
        className="glass-input mt-2.5 flex items-center gap-2 rounded-full p-1.5 pl-3 sm:mt-3"
      >
        <button
          type="button"
          onClick={toggleListening}
          aria-label="Let Tanya hear you"
          aria-pressed={isListening}
          className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-white ${
            isListening
              ? 'bg-[#E8B954] text-[#0C121C]'
              : 'text-white/80 hover:bg-white/15 hover:text-white'
          }`}
        >
          {isListening ? (
            <MicOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Mic className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <label htmlFor="ask-tanya-input" className="sr-only">
          Ask Tanya anything
        </label>
        <input
          id="ask-tanya-input"
          ref={tanyaInputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask Tanya anything..."
          className="min-w-0 flex-1 bg-transparent py-2 text-sm text-white placeholder:text-white/75 focus:outline-none sm:text-[15px]"
        />

        <button
          type="submit"
          aria-label="Send question to Tanya"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#0C121C] shadow-sm transition-transform duration-150 hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
