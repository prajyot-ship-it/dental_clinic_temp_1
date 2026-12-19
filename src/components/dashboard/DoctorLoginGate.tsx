import { ArrowLeft, CalendarCheck2, Loader2, ShieldCheck, Sparkles, Users } from 'lucide-react';
import type { ClinicConfig } from '../../types/clinic';

interface DoctorLoginGateProps {
  clinic: ClinicConfig;
  authReady: boolean;
  isSigningIn: boolean;
  authError: string | null;
  onGoogleSignIn: () => void;
  onBackToFrontDesk: () => void;
}

export function DoctorLoginGate({
  clinic,
  authReady,
  isSigningIn,
  authError,
  onGoogleSignIn,
  onBackToFrontDesk,
}: DoctorLoginGateProps) {
  return (
    <div
      id="doctor-login-view"
      className="fixed inset-0 z-50 flex min-h-screen w-full flex-col overflow-y-auto bg-[#F1F3F2] text-[#111315]"
    >
      {/* Clean Header */}
      <header className="mx-auto flex w-full max-w-[1360px] items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111315] text-white">
            <span className="h-4 w-4 rounded-full border-[3px] border-white" aria-hidden="true" />
          </div>
          <div>
            <span className="text-[17px] font-semibold tracking-tight text-[#111315]">
              {clinic.brand.shortWordmarkTop}
            </span>
            <span className="ml-1.5 text-xs font-medium text-[#6B7280]">Clinical OS</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToFrontDesk}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-medium text-[#111315] transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#111315]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Front Desk</span>
        </button>
      </header>

      {/* Main Centered Login Card */}
      <div className="mx-auto flex w-full max-w-[980px] flex-1 items-center justify-center px-5 pb-12 pt-4 sm:px-8">
        <div className="grid w-full grid-cols-1 overflow-hidden rounded-[28px] border border-black/6 bg-white shadow-[0_12px_40px_rgba(17,19,21,0.06)] md:grid-cols-12">
          {/* Left: Auth Form Panel */}
          <div className="flex flex-col justify-between p-7 sm:p-10 md:col-span-7">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F8EE] px-3 py-1 text-[11px] font-semibold text-[#158057]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Doctor Portal · Live Database</span>
              </div>

              <h1 className="mt-5 text-2xl font-semibold tracking-tight text-[#111315] sm:text-[30px]">
                Sign in to {clinic.brand.name}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5F6870]">
                Access live patient queues from your Front Desk, manage daily chair schedules,
                dispatch Recall Agent follow-ups, and track insurance claims and supplies.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mt-5 rounded-2xl border border-[#F5C2C2] bg-[#FEF2F2] px-4 py-3 text-xs leading-relaxed text-[#B91C1C]"
                >
                  {authError}
                </div>
              )}

              <div className="mt-7 space-y-3">
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  disabled={!authReady || isSigningIn}
                  className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#111315] px-6 py-3 text-sm font-medium text-white transition-all hover:bg-[#23272B] disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315]"
                >
                  {!authReady || isSigningIn ? (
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
                    {!authReady
                      ? 'Checking doctor session...'
                      : isSigningIn
                      ? 'Signing in with Google...'
                      : 'Sign in with Google'}
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-8 border-t border-black/6 pt-5">
              <p className="text-xs text-[#6B7280]">
                Lead Clinician:{' '}
                <span className="font-medium text-[#111315]">
                  {clinic.doctor.fullName}, {clinic.doctor.credentials}
                </span>{' '}
                · {clinic.contact.cityDisplay}
              </p>
            </div>
          </div>

          {/* Right: Visual Clinical Preview Card */}
          <div className="flex flex-col justify-between bg-[#F7F9F8] p-7 sm:p-9 md:col-span-5">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                Connected Clinical Workspace
              </p>
              <div className="mt-5 space-y-3">
                <div className="rounded-2xl bg-[#E7F8ED] p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
                      <Users className="h-4 w-4 text-[#16A36E]" aria-hidden="true" />
                      <span>Live Patient Queue</span>
                    </div>
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-medium text-[#158057]">
                      Real-time sync
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#46524C]">
                    Every appointment submitted from Tanya&apos;s Front Desk streams directly into
                    your doctor queue and calendar.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F6FBE1] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
                    <Sparkles className="h-4 w-4 text-[#7C9A14]" aria-hidden="true" />
                    <span>Recall Agent & Calendar</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4F5642]">
                    Send follow-up recall messages, prevent no-shows, and track daily chair
                    utilization.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#E8F6FC] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
                    <CalendarCheck2 className="h-4 w-4 text-[#1B84B5]" aria-hidden="true" />
                    <span>Claims & Supplies</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#44545E]">
                    Monitor TPA insurance settlements and clinic inventory levels with role-scoped
                    Firestore security.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-6 text-[11px] leading-relaxed text-[#7A838B]">
              Protected by Firebase Authentication and strict Firestore security rules. Patient
              records are never exposed publicly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
