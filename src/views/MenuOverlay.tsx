import { ChevronRight, LogOut, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFrontDesk } from '../state/FrontDeskContext';
import { useAuth } from '../context/AuthContext';
import type { CareTab } from '../types/navigation';

export function MenuOverlay() {
  const {
    clinic,
    state,
    setMenuOpen,
    openView,
    openTeleChat,
    openTeleVisit,
  } = useFrontDesk();
  const { user, role, isDoctor, signOutDoctor } = useAuth();

  const visitLinks = [
    {
      label: 'Start your visit',
      action: () => openView('booking', { reason: 'Consultation' }),
    },
    {
      label: 'Show me around',
      action: () => openView('rooms', { room: 'waiting-area' }),
    },
    {
      label: 'Speak with a doctor',
      action: () => openView('doctor'),
    },
    {
      label: 'Explore',
      action: () => openView('pricing'),
    },
    {
      label: 'The rooms',
      action: () => openView('rooms', { room: 'waiting-area' }),
    },
  ];

  const careLinks: { label: string; tab: CareTab }[] = [
    { label: 'The day', tab: 'day' },
    { label: 'The work', tab: 'work' },
    { label: 'Cases', tab: 'cases' },
    { label: 'Notes', tab: 'notes' },
    { label: 'Rooms', tab: 'rooms' },
    { label: 'House', tab: 'house' },
  ];

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOutDoctor();
    openView('splash', { caption: null });
  };

  return (
    <AnimatePresence>
      {state.isMenuOpen && (
        <motion.div
          key="global-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Front desk navigation menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 flex flex-col justify-between overflow-y-auto bg-[#0A0F18]/92 text-white backdrop-blur-[32px]"
          style={{ zIndex: 'var(--z-menu)' }}
        >
          {/* Top Menu Header */}
          <header className="flex items-center justify-between px-6 py-5 sm:px-10 sm:py-6">
            <div>
              <div className="font-serif text-xl font-normal tracking-wide text-white sm:text-2xl">
                {clinic.brand.name}
              </div>
              <div className="text-[11px] tracking-[0.2em] text-white/55 uppercase">
                {clinic.contact.cityDisplay}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/8 px-5 py-2 text-xs font-medium tracking-[0.2em] text-white uppercase transition-colors hover:border-white/50 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>CLOSE</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </header>

          {/* 3-Column Navigation Grid: VISIT | CARE | TANYA & ACCOUNT */}
          <nav
            aria-label="Primary sections"
            className="mx-auto grid w-full max-w-[1040px] flex-1 grid-cols-1 content-center gap-8 px-6 py-6 md:grid-cols-3 md:gap-10 sm:px-10"
          >
            {/* Column 1: VISIT */}
            <div>
              <h2 className="mb-4 text-[11px] font-medium tracking-[0.24em] text-white/50 uppercase">
                VISIT
              </h2>
              <div className="space-y-2.5">
                {visitLinks.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.action}
                    className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-full border border-white/16 bg-white/6 px-5 py-2.5 text-sm font-normal text-white/95 transition-colors hover:border-white/40 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="h-4 w-4 text-white/60" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            {/* Column 2: CARE */}
            <div>
              <h2 className="mb-4 text-[11px] font-medium tracking-[0.24em] text-white/50 uppercase">
                CARE
              </h2>
              <div className="space-y-2.5">
                {careLinks.map((item) => (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => openView('care', { careTab: item.tab })}
                    className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-full border border-white/16 bg-white/6 px-5 py-2.5 text-sm font-normal text-white/95 transition-colors hover:border-white/40 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="h-4 w-4 text-white/60" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            {/* Column 3: TANYA & ACCOUNT */}
            <div>
              <h2 className="mb-4 text-[11px] font-medium tracking-[0.24em] text-white/50 uppercase">
                TANYA
              </h2>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={openTeleChat}
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-full border border-white/16 bg-white/6 px-5 py-2.5 text-sm font-normal text-white/95 transition-colors hover:border-white/40 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span>TeleChat</span>
                  <ChevronRight className="h-4 w-4 text-white/60" aria-hidden="true" />
                </button>

                <a
                  href={clinic.contact.phoneHref}
                  className="flex min-h-[46px] w-full items-center justify-between rounded-full border border-white/16 bg-white/6 px-5 py-2.5 text-sm font-normal text-white/95 transition-colors hover:border-white/40 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span>TeleCall</span>
                  <ChevronRight className="h-4 w-4 text-white/60" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={openTeleVisit}
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-full border border-white/16 bg-white/6 px-5 py-2.5 text-sm font-normal text-white/95 transition-colors hover:border-white/40 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span>TeleVisit</span>
                  <ChevronRight className="h-4 w-4 text-white/60" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={openTeleChat}
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-full border border-white/16 bg-white/6 px-5 py-2.5 text-sm font-normal text-white/95 transition-colors hover:border-white/40 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span>Ask Tanya</span>
                  <ChevronRight className="h-4 w-4 text-white/60" aria-hidden="true" />
                </button>

                {isDoctor && (
                  <button
                    type="button"
                    onClick={() => openView('dashboard', { caption: null })}
                    className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-full border border-[#E8B954]/45 bg-[#E8B954]/14 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#E8B954]/75 hover:bg-[#E8B954]/24 focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <span>Doctor Dashboard</span>
                    <ChevronRight className="h-4 w-4 text-[#E8B954]" aria-hidden="true" />
                  </button>
                )}

                {user && (
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-full border border-white/15 bg-white/4 px-5 py-2.5 text-xs font-medium tracking-wide text-white/75 transition-colors hover:border-white/35 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <span className="truncate pr-2">
                      Sign out ({role ?? 'patient'}) · {user.email}
                    </span>
                    <LogOut className="h-3.5 w-3.5 shrink-0 text-white/60" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </nav>

          {/* Footer Credits Strip */}
          <footer className="border-t border-white/10 px-6 py-4 text-center">
            <p className="text-[10px] tracking-[0.26em] text-white/45 uppercase">
              {clinic.brand.agencyCredits}
            </p>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
