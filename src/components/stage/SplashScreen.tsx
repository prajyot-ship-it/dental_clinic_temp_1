import { useEffect, useState } from 'react';
import {
  AlertCircle,
  LayoutDashboard,
  Loader2,
  LogOut,
  Phone,
  ShieldCheck,
  Stethoscope,
  User as UserIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFrontDesk } from '../../state/FrontDeskContext';
import { useAuth } from '../../context/AuthContext';
import {
  resolvePostLoginDestination,
  type PortalIntent,
} from '../../utils/authPolicy';
import { BrandLogo } from '../ui/BrandLogo';

interface SplashScreenProps {
  forceGate?: boolean;
}

export function SplashScreen({ forceGate = false }: SplashScreenProps) {
  const { clinic, state, enterSuite, openView, setMenuOpen } = useFrontDesk();
  const {
    authReady,
    profileReady,
    user,
    role,
    isDoctor,
    isAdmin,
    isSigningIn,
    authError,
    signInWithGoogle,
    signOutDoctor,
    clearAuthError,
  } = useAuth();

  const [slideIndex, setSlideIndex] = useState(0);
  const [portalIntent, setPortalIntent] = useState<PortalIntent>('patient');
  const [authorizationError, setAuthorizationError] = useState<string | null>(null);
  const [isEntering, setIsEntering] = useState(false);

  const isVisible = forceGate || state.activeView === 'splash';
  const slides = clinic.brand.splashSlides;

  useEffect(() => {
    if (!isVisible || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [isVisible, slides.length]);

  const navigateToDestination = (target: 'front-desk' | 'dashboard') => {
    if (isEntering) return;
    setIsEntering(true);
    window.setTimeout(() => {
      if (target === 'dashboard') {
        openView('dashboard', { caption: null });
      } else {
        enterSuite();
      }
      setIsEntering(false);
    }, 220);
  };

  const handleLoginSubmit = async () => {
    setAuthorizationError(null);
    clearAuthError();

    const resolvedRole = await signInWithGoogle(
      clinic.id,
      clinic.doctor.specialtyBadge
    );
    if (!resolvedRole) return;

    const decision = resolvePostLoginDestination(portalIntent, resolvedRole);
    if (!decision.allowed) {
      setAuthorizationError(
        decision.denialReason ??
          'Your account does not have Doctor authorization.'
      );
      return;
    }

    navigateToDestination(decision.targetView);
  };

  const handleSignOut = async () => {
    setAuthorizationError(null);
    clearAuthError();
    await signOutDoctor();
  };

  const activeSlide = slides[slideIndex] ?? slides[0];
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Member';
  const roleLabel =
    role === 'admin'
      ? 'Clinic Admin · Doctor'
      : role === 'doctor'
      ? 'Authorized Doctor'
      : 'Verified Patient';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.section
          key="splash-screen"
          aria-label={`${clinic.brand.name} authentication and entrance`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 flex flex-col justify-between overflow-y-auto overflow-x-hidden"
          style={{
            zIndex: 'var(--z-splash)',
            background:
              'linear-gradient(135deg, rgba(214, 229, 240, 0.88) 0%, rgba(168, 200, 224, 0.82) 48%, rgba(206, 222, 234, 0.9) 100%)',
            backdropFilter: 'blur(26px) saturate(1.15)',
            WebkitBackdropFilter: 'blur(26px) saturate(1.15)',
          }}
        >
          {/* Architectural vertical light streaks & subtle curved waves */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="animate-streak absolute inset-y-0 left-[14%] w-px bg-gradient-to-b from-white/55 via-white/15 to-transparent" />
            <div className="animate-streak absolute inset-y-0 left-[49%] w-16 -translate-x-1/2 bg-gradient-to-b from-white/40 via-sky-100/20 to-transparent blur-2xl" />
            <div className="animate-streak absolute inset-y-0 right-[18%] w-px bg-gradient-to-b from-white/50 via-white/15 to-transparent" />
            <svg
              className="absolute inset-0 h-full w-full opacity-35"
              viewBox="0 0 1440 900"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M-60 220 C 320 480, 960 660, 1500 320"
                stroke="white"
                strokeWidth="1"
                strokeOpacity="0.55"
              />
              <path
                d="M-40 460 C 420 720, 1020 790, 1500 440"
                stroke="white"
                strokeWidth="1"
                strokeOpacity="0.45"
              />
              <path
                d="M-40 580 C 480 820, 1080 840, 1500 520"
                stroke="white"
                strokeWidth="1"
                strokeOpacity="0.32"
              />
            </svg>
          </div>

          {/* Top Bar on Entrance: Secured status / MENU (once signed in) + frosted Phone pill */}
          <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-4 sm:px-9 sm:py-6">
            {user ? (
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="cursor-pointer rounded-full px-3 py-2 text-xs font-medium tracking-[0.22em] text-[#1E3447] uppercase transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3447]"
              >
                MENU
              </button>
            ) : (
              <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/55 bg-white/40 px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] text-[#1E3447] uppercase backdrop-blur-md sm:gap-2 sm:px-3.5 sm:text-[11px] sm:tracking-[0.14em]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#157A56]" aria-hidden="true" />
                <span>
                  Clinic Access<span className="hidden sm:inline"> Gate</span>
                </span>
              </div>
            )}

            <a
              href={clinic.contact.phoneHref}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/60 bg-white/45 px-3.5 py-2 text-xs font-normal tracking-wide text-[#1E3447] shadow-sm backdrop-blur-xl transition-colors hover:bg-white/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3447] sm:gap-3 sm:px-5 sm:py-3 sm:text-base"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/65 text-[#1E3447] sm:h-7 sm:w-7">
                <Phone className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              </span>
              <span className="whitespace-nowrap tabular-nums">{clinic.contact.phoneDisplay}</span>
            </a>
          </header>

          {/* Center Brand Lockup + Rotating Specialty + Authentication & Authorization Panel */}
          <div className="relative z-10 mx-auto flex w-full max-w-[460px] flex-1 flex-col items-center justify-center px-5 py-4 text-center">
            <BrandLogo variant="splash" />

            <div className="mt-6 min-h-[88px] sm:mt-7">
              <AnimatePresence mode="wait">
                {activeSlide && (
                  <motion.div
                    key={activeSlide.title}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.45 }}
                    className="font-serif text-[#1E3447]"
                  >
                    <p className="text-xl font-normal tracking-wide sm:text-[26px]">
                      {activeSlide.title}
                    </p>
                    <p className="mt-1 text-sm font-normal text-[#1E3447]/80 sm:text-[15px]">
                      {activeSlide.items.join(' · ')}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Entrance Authentication & Authorization Card (replaces plain ENTER button) */}
            <div
              id="entrance-auth-panel"
              className="mt-4 w-full rounded-[28px] border border-white/75 bg-white/62 p-5 text-left shadow-[0_18px_48px_rgba(30,52,71,0.12)] backdrop-blur-2xl sm:p-6"
            >
              {!authReady ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <Loader2
                    className="h-5 w-5 animate-spin text-[#1E3447]"
                    aria-hidden="true"
                  />
                  <p className="mt-2.5 text-xs font-medium tracking-[0.14em] text-[#1E3447]/80 uppercase">
                    Verifying secure session...
                  </p>
                </div>
              ) : !user ? (
                <div>
                  {/* Role Portal Selector */}
                  <div
                    role="tablist"
                    aria-label="Choose sign-in portal"
                    className="grid grid-cols-2 gap-1.5 rounded-full bg-[#1E3447]/8 p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={portalIntent === 'patient'}
                      onClick={() => {
                        setPortalIntent('patient');
                        setAuthorizationError(null);
                      }}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium transition-all ${
                        portalIntent === 'patient'
                          ? 'bg-white text-[#1E3447] shadow-xs'
                          : 'text-[#1E3447]/75 hover:text-[#1E3447]'
                      }`}
                    >
                      <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Patient</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={portalIntent === 'doctor'}
                      onClick={() => {
                        setPortalIntent('doctor');
                        setAuthorizationError(null);
                      }}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium transition-all ${
                        portalIntent === 'doctor'
                          ? 'bg-[#1E3447] text-white shadow-xs'
                          : 'text-[#1E3447]/75 hover:text-[#1E3447]'
                      }`}
                    >
                      <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Doctor / Staff</span>
                    </button>
                  </div>

                  <p className="mt-4 text-center text-xs leading-relaxed text-[#2C4459]">
                    {portalIntent === 'doctor'
                      ? 'Authorized clinicians sign in with Google to access the live Patient Queue, Calendar, Claims & Supplies.'
                      : 'Sign in with Google to enter the digital Front Desk, speak with Tanya, and request your visit.'}
                  </p>

                  {(authError || authorizationError) && (
                    <div
                      role="alert"
                      className="mt-3.5 flex items-start gap-2 rounded-2xl border border-[#D9534F]/30 bg-[#FEF2F2]/90 px-3.5 py-2.5 text-xs leading-relaxed text-[#991B1B]"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{authorizationError || authError}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => void handleLoginSubmit()}
                    className="mt-4 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#1E3447] px-6 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase shadow-sm transition-all hover:bg-[#142535] disabled:cursor-wait disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3447]"
                  >
                    {isSigningIn ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#FFFFFF"
                          d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.44-1.69 4.22-5.27 4.22-3.17 0-5.76-2.62-5.76-5.85S9 6.6 12.17 6.6c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.07 14.69 3.15 12.17 3.15 7.09 3.15 3 7.24 3 12.45s4.09 9.3 9.17 9.3c5.3 0 8.81-3.72 8.81-8.96 0-.6-.06-1.06-.15-1.69Z"
                        />
                      </svg>
                    )}
                    <span>
                      {isSigningIn
                        ? 'Authenticating...'
                        : portalIntent === 'doctor'
                        ? 'Sign in as Doctor'
                        : 'Sign in with Google'}
                    </span>
                  </button>

                  <p className="mt-3 text-center text-[11px] text-[#355066]/80">
                    Encrypted sign-in with role-based clinic access.
                  </p>
                </div>
              ) : !profileReady ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <Loader2
                    className="h-5 w-5 animate-spin text-[#1E3447]"
                    aria-hidden="true"
                  />
                  <p className="mt-2.5 text-xs font-medium tracking-[0.14em] text-[#1E3447]/80 uppercase">
                    Checking role authorization...
                  </p>
                </div>
              ) : (
                <div>
                  {/* Authenticated User Identity & Role Badge */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/75 px-3.5 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#1E3447]/15"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1E3447] text-xs font-semibold text-white">
                          {displayName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#1E3447]">
                          {displayName}
                        </p>
                        <p className="truncate text-[11px] text-[#466176]">{user.email}</p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                        isAdmin || isDoctor
                          ? 'bg-[#E5F7EC] text-[#146C43]'
                          : 'bg-[#E8F2FA] text-[#1E4F75]'
                      }`}
                    >
                      {roleLabel}
                    </span>
                  </div>

                  {authorizationError && (
                    <div
                      role="alert"
                      className="mt-3 flex items-start gap-2 rounded-2xl border border-[#D9534F]/30 bg-[#FEF2F2]/95 px-3.5 py-2.5 text-xs leading-relaxed text-[#991B1B]"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{authorizationError}</span>
                    </div>
                  )}

                  {/* Authorized Actions */}
                  <div className="mt-4 space-y-2.5">
                    {isDoctor && (
                      <button
                        type="button"
                        disabled={isEntering}
                        onClick={() => navigateToDestination('dashboard')}
                        className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1E3447] px-6 py-2.5 text-xs font-semibold tracking-[0.18em] text-white uppercase shadow-sm transition-all hover:bg-[#142535] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3447]"
                      >
                        <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                        <span>{isEntering ? 'Opening…' : 'Open Doctor Dashboard'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isEntering}
                      onClick={() => navigateToDestination('front-desk')}
                      className={`flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full px-6 py-2.5 text-xs font-semibold tracking-[0.2em] uppercase transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3447] ${
                        isDoctor
                          ? 'border border-[#1E3447]/20 bg-white/80 text-[#1E3447] hover:bg-white'
                          : 'bg-[#1E3447] text-white shadow-sm hover:bg-[#142535]'
                      }`}
                    >
                      {isEntering ? 'Opening the suite…' : 'Enter Front Desk'}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 pt-1 text-[11px] font-medium text-[#355066] transition-colors hover:text-[#1E3447]"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign out &amp; switch account</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Subtle Bottom Security / Credits Strip */}
          <footer className="relative z-10 border-t border-[#1E3447]/10 bg-[#1E3447]/10 px-6 py-3 text-center backdrop-blur-md">
            <p className="text-[10px] font-medium tracking-[0.28em] text-[#1E3447]/75 uppercase">
              {clinic.brand.agencyCredits}
            </p>
          </footer>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
