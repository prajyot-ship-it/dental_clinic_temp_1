import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFrontDesk } from '../state/FrontDeskContext';

export function RoomsGallery() {
  const { clinic, state, setRoom, setMenuOpen, returnToFrontDesk } = useFrontDesk();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const rooms = clinic.roomsGallery;
  const activeIndex = Math.max(
    0,
    rooms.findIndex((r) => r.id === state.activeRoom)
  );
  const currentRoom = rooms[activeIndex] ?? rooms[0];

  // Keyboard arrow navigation between the 5 rooms
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (state.isMenuOpen) return;
      if (event.key === 'ArrowRight') {
        const next = rooms[(activeIndex + 1) % rooms.length];
        if (next) setRoom(next.id);
      } else if (event.key === 'ArrowLeft') {
        const prev = rooms[(activeIndex - 1 + rooms.length) % rooms.length];
        if (prev) setRoom(prev.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, rooms, setRoom, state.isMenuOpen]);

  const handleStep = (delta: number) => {
    const target = rooms[(activeIndex + delta + rooms.length) % rooms.length];
    if (target) setRoom(target.id);
  };

  return (
    <motion.section
      id="gallery"
      role="dialog"
      aria-modal="true"
      aria-label="Clinic rooms gallery"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 flex flex-col justify-between overflow-hidden bg-[#0C121C] text-white"
      style={{ zIndex: 'var(--z-overlay)' }}
    >
      {/* Full-Bleed Room Stage with Instant Overlapping Crossfade */}
      <div className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div
            key={currentRoom.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            {!failedImages[currentRoom.id] ? (
              <img
                src={currentRoom.mediaUrl}
                alt={`${currentRoom.label} — ${currentRoom.caption}`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [currentRoom.id]: true }))
                }
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F1724] via-[#172334] to-[#0B1018]">
                <p className="font-serif text-3xl text-white/70">
                  {currentRoom.label}
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Measured readability scrim for top chrome and bottom caption/switcher */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,16,24,0.68) 0%, rgba(11,16,24,0.08) 26%, rgba(11,16,24,0.12) 58%, rgba(11,16,24,0.88) 100%)',
          }}
        />
      </div>

      {/* Top Bar: MENU left, CLOSE right — hidden when Layer 50 Menu is open */}
      <header
        className={`relative z-10 flex items-center justify-between px-6 py-5 transition-opacity duration-200 sm:px-9 sm:py-6 ${
          state.isMenuOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="cursor-pointer rounded-full border border-white/20 bg-[#0C121C]/50 px-5 py-2 text-xs font-medium tracking-[0.22em] text-white uppercase backdrop-blur-xl transition-colors hover:border-white/45 hover:bg-[#0C121C]/75 focus-visible:outline-2 focus-visible:outline-white"
        >
          MENU
        </button>

        <div className="hidden text-[11px] tracking-[0.24em] text-white/70 uppercase sm:block">
          THE ROOMS · {activeIndex + 1} / {rooms.length}
        </div>

        <button
          type="button"
          onClick={returnToFrontDesk}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-[#0C121C]/55 px-5 py-2 text-xs font-medium tracking-[0.2em] text-white uppercase backdrop-blur-xl transition-colors hover:border-white/50 hover:bg-[#0C121C]/80 focus-visible:outline-2 focus-visible:outline-white"
        >
          <span>CLOSE</span>
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </header>

      {/* Optional Prev/Next Subtle Arrows on Mid Sides */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between px-4 sm:px-8">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label="Previous room"
          className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0C121C]/45 text-white/85 backdrop-blur-xl transition-colors hover:border-white/45 hover:bg-[#0C121C]/75 hover:text-white"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label="Next room"
          className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0C121C]/45 text-white/85 backdrop-blur-xl transition-colors hover:border-white/45 hover:bg-[#0C121C]/75 hover:text-white"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Bottom Zone: Room Caption Left + 5-Room Pill Switcher Center */}
      <footer className="relative z-10 flex flex-col gap-5 px-6 pb-6 sm:px-9 sm:pb-8">
        <div className="max-w-xl">
          <p className="text-[11px] font-medium tracking-[0.26em] text-[#E8B954] uppercase">
            {currentRoom.label}
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-light text-white sm:text-4xl">
            {currentRoom.caption}
          </h2>
          <p className="mt-1.5 text-xs text-white/72 sm:text-sm">
            {currentRoom.detail}
          </p>
        </div>

        {/* Horizontal 5-Room Pill Switcher */}
        <nav
          aria-label="Switch clinic room"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {rooms.map((room) => {
            const isSelected = room.id === currentRoom.id;
            return (
              <button
                key={room.id}
                type="button"
                aria-current={isSelected ? 'true' : undefined}
                onClick={() => setRoom(room.id)}
                className={`min-h-[40px] cursor-pointer rounded-full px-4 py-2 text-[11px] font-medium tracking-[0.18em] uppercase backdrop-blur-xl transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white ${
                  isSelected
                    ? 'border border-white bg-white text-[#0C121C] font-semibold shadow-lg'
                    : 'border border-white/22 bg-[#0C121C]/55 text-white/85 hover:border-white/48 hover:bg-[#0C121C]/80'
                }`}
              >
                {room.label}
              </button>
            );
          })}
        </nav>
      </footer>
    </motion.section>
  );
}
