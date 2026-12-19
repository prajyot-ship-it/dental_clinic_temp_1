import { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Database,
  LogOut,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ClinicConfig } from '../../types/clinic';
import type {
  AppointmentRecord,
  DashboardTab,
  UserProfileRecord,
  UserRole,
} from '../../types/dashboard';
import { getPatientInitials } from '../../utils/dashboardMetrics';

interface DashboardTopNavProps {
  clinic: ClinicConfig;
  user: User;
  isAdmin: boolean;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  recallsCount: number;
  waitingAppointments: AppointmentRecord[];
  registeredUsers: UserProfileRecord[];
  onUpdateUserRole: (uid: string, nextRole: UserRole) => Promise<void>;
  onBackToFrontDesk: () => void;
  onSignOut: () => void;
  canSeedStarter: boolean;
  isSeeding: boolean;
  onSeedStarter: () => void;
  onSelectAppointmentFromNotif: (apt: AppointmentRecord) => void;
}

const TABS: { id: DashboardTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'recalls', label: 'Recalls' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'claims', label: 'Claims' },
  { id: 'supplies', label: 'Supplies' },
];

export function DashboardTopNav({
  clinic,
  user,
  isAdmin,
  activeTab,
  onSelectTab,
  recallsCount,
  waitingAppointments,
  registeredUsers,
  onUpdateUserRole,
  onBackToFrontDesk,
  onSignOut,
  canSeedStarter,
  isSeeding,
  onSeedStarter,
  onSelectAppointmentFromNotif,
}: DashboardTopNavProps) {
  const [openMenu, setOpenMenu] = useState<'none' | 'notifications' | 'settings' | 'profile'>('none');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const displayName = user.displayName || clinic.doctor.fullName;
  const initials = getPatientInitials(displayName);

  return (
    <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-4 pb-3 pt-4 sm:px-7 sm:pt-5">
      {/* Left: Brand Mark */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="flex cursor-pointer items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#111315]"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111315] text-white shadow-xs">
            <span className="h-4 w-4 rounded-full border-[3px] border-white" aria-hidden="true" />
          </div>
          <span className="text-[19px] font-semibold tracking-tight text-[#111315]">
            {clinic.brand.shortWordmarkTop.charAt(0) +
              clinic.brand.shortWordmarkTop.slice(1).toLowerCase()}
          </span>
        </button>

        <button
          type="button"
          onClick={onBackToFrontDesk}
          title="Return to patient Front Desk"
          className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-black/8 bg-white/80 px-3 py-1.5 text-xs font-medium text-[#4B5563] transition-colors hover:bg-white hover:text-[#111315] lg:inline-flex"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Front Desk</span>
        </button>
      </div>

      {/* Center: Floating Pill Nav Tabs */}
      <nav
        aria-label="Doctor dashboard sections"
        className="order-3 flex w-full items-center gap-1 overflow-x-auto rounded-full bg-[#E8EAE9] p-1.5 sm:order-2 sm:w-auto"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab.id)}
              className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-[#111315] sm:px-5 ${
                isActive
                  ? 'bg-white text-[#111315] shadow-[0_1px_3px_rgba(17,19,21,0.08)]'
                  : 'text-[#525A62] hover:text-[#111315]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === 'recalls' && recallsCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#111315] px-1.5 text-[11px] font-semibold text-white tabular-nums">
                  {recallsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: Notification Bell, Settings & Role Access, Doctor Avatar */}
      <div className="relative order-2 flex items-center gap-2.5 sm:order-3">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            aria-label="Patient queue notifications"
            aria-expanded={openMenu === 'notifications'}
            onClick={() =>
              setOpenMenu((prev) => (prev === 'notifications' ? 'none' : 'notifications'))
            }
            className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.05)] transition-colors hover:bg-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-[#111315]"
          >
            <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
            {waitingAppointments.length > 0 && (
              <span
                className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#EF5350] ring-2 ring-white"
                aria-hidden="true"
              />
            )}
          </button>

          {openMenu === 'notifications' && (
            <div className="absolute right-0 mt-2 w-80 rounded-[22px] border border-black/8 bg-white p-4 shadow-[0_16px_40px_rgba(17,19,21,0.12)]">
              <div className="flex items-center justify-between pb-2.5">
                <span className="text-xs font-semibold text-[#111315]">
                  Waiting Requests ({waitingAppointments.length})
                </span>
                <button
                  type="button"
                  aria-label="Close notifications"
                  onClick={() => setOpenMenu('none')}
                  className="cursor-pointer rounded-full p-1 text-[#6B7280] hover:bg-black/5"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              {waitingAppointments.length === 0 ? (
                <p className="py-4 text-center text-xs text-[#6B7280]">
                  No unconfirmed waiting requests right now.
                </p>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {waitingAppointments.slice(0, 6).map((apt) => (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => {
                        setOpenMenu('none');
                        onSelectAppointmentFromNotif(apt);
                      }}
                      className="flex w-full cursor-pointer items-start justify-between rounded-2xl bg-[#F5F7F6] p-3 text-left transition-colors hover:bg-[#EBEEED]"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-xs font-semibold text-[#111315]">
                          {apt.patientName}
                        </p>
                        <p className="truncate text-[11px] text-[#6B7280]">
                          {apt.treatment} · {apt.slotTime}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#E7F8ED] px-2 py-0.5 text-[10px] font-semibold text-[#158057]">
                        #{apt.queueNumber}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Settings & Role Authorization */}
        <div className="relative">
          <button
            type="button"
            aria-label="Clinic workspace settings and staff roles"
            aria-expanded={openMenu === 'settings'}
            onClick={() => setOpenMenu((prev) => (prev === 'settings' ? 'none' : 'settings'))}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.05)] transition-colors hover:bg-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-[#111315]"
          >
            <Settings className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>

          {openMenu === 'settings' && (
            <div className="absolute right-0 mt-2 w-80 rounded-[22px] border border-black/8 bg-white p-4 shadow-[0_16px_40px_rgba(17,19,21,0.12)]">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-semibold text-[#111315]">
                  Workspace &amp; Authorization
                </span>
                <button
                  type="button"
                  aria-label="Close settings"
                  onClick={() => setOpenMenu('none')}
                  className="cursor-pointer rounded-full p-1 text-[#6B7280] hover:bg-black/5"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="text-[11px] leading-relaxed text-[#6B7280]">
                Active Clinic: <span className="font-medium text-[#111315]">{clinic.brand.name}</span>
              </p>

              {/* Admin Staff Authorization Manager */}
              {isAdmin && (
                <div className="mt-3 border-t border-black/6 pt-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#111315]">
                    <Users className="h-3.5 w-3.5 text-[#16A36E]" aria-hidden="true" />
                    <span>Authorized Accounts ({registeredUsers.length})</span>
                  </div>
                  <div className="mt-2 max-h-44 space-y-2 overflow-y-auto">
                    {registeredUsers.map((member) => {
                      const isSelf = member.uid === user.uid;
                      const nextRole: UserRole =
                        member.role === 'doctor' ? 'patient' : 'doctor';
                      return (
                        <div
                          key={member.uid}
                          className="flex items-center justify-between gap-2 rounded-xl bg-[#F5F7F6] px-2.5 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold text-[#111315]">
                              {member.displayName}
                            </p>
                            <p className="truncate text-[10px] text-[#6B7280]">{member.email}</p>
                          </div>
                          {isSelf || member.role === 'admin' ? (
                            <span className="shrink-0 rounded-full bg-[#111315] px-2 py-0.5 text-[10px] font-semibold text-white uppercase">
                              Admin
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={updatingUid === member.uid}
                              onClick={() => {
                                setUpdatingUid(member.uid);
                                onUpdateUserRole(member.uid, nextRole).finally(() =>
                                  setUpdatingUid(null)
                                );
                              }}
                              className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase transition-colors disabled:opacity-50 ${
                                member.role === 'doctor'
                                  ? 'bg-[#E7F8ED] text-[#158057] hover:bg-[#FEECEC] hover:text-[#C84B4B]'
                                  : 'bg-white text-[#374151] ring-1 ring-black/10 hover:bg-[#111315] hover:text-white'
                              }`}
                            >
                              {updatingUid === member.uid
                                ? '...'
                                : member.role === 'doctor'
                                ? 'Doctor ✓'
                                : 'Make Doctor'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-3 space-y-2 border-t border-black/6 pt-3">
                {canSeedStarter && (
                  <button
                    type="button"
                    disabled={isSeeding}
                    onClick={() => {
                      setOpenMenu('none');
                      onSeedStarter();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl bg-[#E7F8ED] px-3 py-2.5 text-left text-xs font-medium text-[#158057] transition-colors hover:bg-[#D8F3E1] disabled:opacity-60"
                  >
                    <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{isSeeding ? 'Loading sample records...' : 'Load Starter Clinic Records'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu('none');
                    onBackToFrontDesk();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl bg-[#F4F6F5] px-3 py-2.5 text-left text-xs font-medium text-[#111315] transition-colors hover:bg-[#E9ECEB]"
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Switch to Patient Front Desk</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Doctor Profile Avatar */}
        <div className="relative">
          <button
            type="button"
            aria-label="Doctor account menu"
            aria-expanded={openMenu === 'profile'}
            onClick={() => setOpenMenu((prev) => (prev === 'profile' ? 'none' : 'profile'))}
            className="flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#111315] text-xs font-semibold text-white ring-2 ring-white shadow-[0_1px_3px_rgba(17,19,21,0.12)] focus-visible:outline-2 focus-visible:outline-[#111315]"
          >
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </button>

          {openMenu === 'profile' && (
            <div className="absolute right-0 mt-2 w-64 rounded-[22px] border border-black/8 bg-white p-4 shadow-[0_16px_40px_rgba(17,19,21,0.12)]">
              <div className="border-b border-black/6 pb-3">
                <p className="truncate text-sm font-semibold text-[#111315]">{displayName}</p>
                <p className="truncate text-xs text-[#6B7280]">{user.email}</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#F1F3F2] px-2.5 py-0.5 text-[10px] font-semibold text-[#374151] uppercase">
                  <Shield className="h-3 w-3 text-[#16A36E]" aria-hidden="true" />
                  {isAdmin ? 'Clinic Admin Doctor' : 'Authorized Doctor'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOpenMenu('none');
                  onSignOut();
                }}
                className="mt-3 flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#C94A4A] transition-colors hover:bg-[#FEF2F2]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
