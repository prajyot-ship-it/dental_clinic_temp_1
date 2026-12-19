import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Database, Loader2, LogOut, Plus, ShieldAlert } from 'lucide-react';
import { useFrontDesk } from '../state/FrontDeskContext';
import { useAuth } from '../context/AuthContext';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { DoctorLoginGate } from '../components/dashboard/DoctorLoginGate';
import { DashboardTopNav } from '../components/dashboard/DashboardTopNav';
import { PatientQueuePanel } from '../components/dashboard/PatientQueuePanel';
import { KpiStrip } from '../components/dashboard/KpiStrip';
import { AppointmentsCalendarCard } from '../components/dashboard/AppointmentsCalendarCard';
import { AutomationAndReportsRow } from '../components/dashboard/AutomationAndReportsRow';
import {
  NewAppointmentModal,
  PatientDetailModal,
} from '../components/dashboard/DashboardModals';
import {
  ClaimsTab,
  RecallsTab,
  ScheduleTab,
  SuppliesTab,
} from '../components/dashboard/DashboardSubTabs';
import {
  adjustSupplyStock,
  createClaimRecord,
  createDashboardAppointment,
  createSupplyRecord,
  deleteAppointmentRecord,
  deleteClaimRecord,
  deleteSupplyRecord,
  fetchOrInitClinicStats,
  rescheduleAppointmentFromRecall,
  seedStarterClinicWorkspace,
  subscribeAppointments,
  subscribeClaims,
  subscribeRegisteredUsers,
  subscribeSupplies,
  updateAppointmentRecall,
  updateAppointmentStatus,
  updateClaimStatus,
  updateUserRoleAsAdmin,
} from '../services/clinicDatabase';
import type {
  AppointmentRecord,
  ClaimRecord,
  ClinicStatsRecord,
  DashboardTab,
  SupplyRecord,
  UserProfileRecord,
} from '../types/dashboard';
import { computeDashboardKpis, getTodayDateKey } from '../utils/dashboardMetrics';

function DoctorDashboardInner() {
  const { clinic, returnToFrontDesk, openView } = useFrontDesk();
  const {
    authReady,
    profileReady,
    user,
    isDoctor,
    isAdmin,
    isSigningIn,
    authError,
    signInWithGoogle,
    signOutDoctor,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [supplies, setSupplies] = useState<SupplyRecord[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<UserProfileRecord[]>([]);
  const [stats, setStats] = useState<ClinicStatsRecord | null>(null);
  const [dbError, setDbError] = useState<Error | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  const [showNewModal, setShowNewModal] = useState(false);
  const [newModalDateKey, setNewModalDateKey] = useState<string | undefined>(undefined);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentRecord | null>(null);

  const uid = user?.uid;

  // Throw async Firestore errors into ErrorBoundary cleanly
  if (dbError) {
    throw dbError;
  }

  // Subscribe to live Firestore collections ONLY after auth + Doctor authorization are verified
  useEffect(() => {
    if (!authReady || !profileReady || !uid || !user || !isDoctor) {
      setAppointments([]);
      setClaims([]);
      setSupplies([]);
      setRegisteredUsers([]);
      setStats(null);
      setIsLoadingData(false);
      return;
    }

    setIsLoadingData(true);

    fetchOrInitClinicStats(user, clinic.id)
      .then((loadedStats) => setStats(loadedStats))
      .catch((err) => {
        if (err instanceof Error) setDbError(err);
      });

    const unsubAppointments = subscribeAppointments(
      user,
      isDoctor,
      clinic.id,
      (items) => {
        setAppointments(items);
        setIsLoadingData(false);
      },
      (err) => setDbError(err)
    );

    const unsubClaims = subscribeClaims(
      user,
      isDoctor,
      clinic.id,
      (items) => setClaims(items),
      (err) => setDbError(err)
    );

    const unsubSupplies = subscribeSupplies(
      user,
      isDoctor,
      clinic.id,
      (items) => setSupplies(items),
      (err) => setDbError(err)
    );

    const unsubUsers = isAdmin
      ? subscribeRegisteredUsers(
          (users) => setRegisteredUsers(users),
          (err) => setDbError(err)
        )
      : () => {};

    return () => {
      unsubAppointments();
      unsubClaims();
      unsubSupplies();
      unsubUsers();
    };
  }, [authReady, profileReady, uid, user, isDoctor, isAdmin, clinic.id]);

  const kpis = useMemo(
    () => computeDashboardKpis(appointments, stats, getTodayDateKey()),
    [appointments, stats]
  );

  const waitingAppointments = useMemo(
    () => appointments.filter((a) => a.status === 'waiting'),
    [appointments]
  );

  const nextQueueNumber = useMemo(() => {
    if (appointments.length === 0) return 48;
    return Math.max(...appointments.map((a) => a.queueNumber)) + 1;
  }, [appointments]);

  // Show Doctor Login Gate if somehow reached while unauthenticated
  if (!authReady || !user) {
    return (
      <DoctorLoginGate
        clinic={clinic}
        authReady={authReady}
        isSigningIn={isSigningIn}
        authError={authError}
        onGoogleSignIn={() => void signInWithGoogle(clinic.id, clinic.doctor.specialtyBadge)}
        onBackToFrontDesk={returnToFrontDesk}
      />
    );
  }

  // Enforce Doctor RBAC Authorization: block signed-in Patients from clinical dashboard
  if (profileReady && !isDoctor) {
    return (
      <div
        id="doctor-unauthorized-view"
        className="fixed inset-0 z-50 flex min-h-screen w-full items-center justify-center bg-[#F1F3F2] p-6 text-[#111315]"
      >
        <div className="w-full max-w-md rounded-[26px] border border-black/8 bg-white p-7 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#C84B4B]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-semibold text-[#111315]">
            Doctor Authorization Required
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5F6870]">
            You are signed in as <span className="font-medium text-[#111315]">{user.email}</span>{' '}
            with <strong>Patient</strong> privileges. Only authorized clinic doctors and
            administrators can access patient queues, schedules, claims, and supplies.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={returnToFrontDesk}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#111315] px-5 text-xs font-medium text-white hover:opacity-90"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Front Desk</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await signOutDoctor();
                openView('splash', { caption: null });
              }}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-black/12 px-4 text-xs font-medium text-[#374151] hover:bg-black/5"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Switch account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const doctorLabel = user.displayName || clinic.doctor.fullName;
  const canSeedStarter = Boolean(stats && !stats.seeded && appointments.length === 0);

  const handleSeedStarter = async () => {
    if (!user || isSeeding) return;
    setIsSeeding(true);
    try {
      await seedStarterClinicWorkspace(user, clinic.id, doctorLabel);
      setStats((prev) => (prev ? { ...prev, seeded: true } : prev));
    } catch (err) {
      if (err instanceof Error) setDbError(err);
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div
      id="doctor-dashboard-view"
      className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-y-auto bg-[#F1F3F2] text-[#111315] select-auto"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col pb-8">
        <DashboardTopNav
          clinic={clinic}
          user={user}
          isAdmin={isAdmin}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          recallsCount={kpis.pendingRecallsCount}
          waitingAppointments={waitingAppointments}
          registeredUsers={registeredUsers}
          onUpdateUserRole={async (targetUid, nextRole) => {
            await updateUserRoleAsAdmin(targetUid, nextRole);
          }}
          onBackToFrontDesk={returnToFrontDesk}
          onSignOut={async () => {
            await signOutDoctor();
            openView('splash', { caption: null });
          }}
          canSeedStarter={canSeedStarter}
          isSeeding={isSeeding}
          onSeedStarter={() => void handleSeedStarter()}
          onSelectAppointmentFromNotif={(apt) => setSelectedAppointment(apt)}
        />

        {/* First-time empty workspace banner with explicit user-triggered starter seed */}
        {!isLoadingData && canSeedStarter && (
          <div className="mx-4 mb-3 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#16A36E]/25 bg-[#E7F8ED] px-5 py-3.5 sm:mx-7">
            <div>
              <p className="text-xs font-semibold text-[#111315]">
                Your live clinic database is connected and ready.
              </p>
              <p className="mt-0.5 text-[11px] text-[#3E5649]">
                Add your first appointment or load 10 realistic starter records (patients, recalls,
                claims, and supplies) to explore the workspace.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isSeeding}
                onClick={() => void handleSeedStarter()}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[#111315] px-4 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
              >
                {isSeeding ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Database className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isSeeding ? 'Loading records...' : 'Load Starter Clinic Data'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewModalDateKey(undefined);
                  setShowNewModal(true);
                }}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full bg-white px-4 text-xs font-medium text-[#111315] hover:bg-black/5"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Patient</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Content Canvas */}
        <div className="flex-1 px-4 pt-2 sm:px-7">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left Column: Patient Queue (~295px / 3 cols on 12-col grid) */}
              <div className="lg:col-span-3">
                <PatientQueuePanel
                  appointments={appointments}
                  doctorName={doctorLabel}
                  onSelectPatient={(apt) => setSelectedAppointment(apt)}
                  onAddPatientClick={() => {
                    setNewModalDateKey(undefined);
                    setShowNewModal(true);
                  }}
                  onSendRecall={async (apt, draft) => {
                    await updateAppointmentRecall(apt.id, 'sent', draft);
                  }}
                  onDismissRecall={async (apt) => {
                    await updateAppointmentRecall(apt.id, 'dismissed', apt.recallDraft);
                  }}
                  onRescheduleRecall={async (apt) => {
                    await rescheduleAppointmentFromRecall(apt.id, apt.dateKey, apt.slotTime);
                  }}
                />
              </div>

              {/* Right Column: KPIs + Calendar & Reports */}
              <div className="flex flex-col gap-5 lg:col-span-9">
                <KpiStrip kpis={kpis} />

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                  <div className="xl:col-span-7">
                    <AppointmentsCalendarCard
                      appointments={appointments}
                      dailySlotCapacity={kpis.dailySlotCapacity}
                      onBookForDate={(dateKey) => {
                        setNewModalDateKey(dateKey);
                        setShowNewModal(true);
                      }}
                    />
                  </div>
                  <div className="xl:col-span-5">
                    <AutomationAndReportsRow
                      kpis={kpis}
                      totalAppointments={appointments.length}
                      onOpenScheduleTab={() => setActiveTab('schedule')}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'recalls' && (
            <RecallsTab
              appointments={appointments}
              doctorName={doctorLabel}
              onSendRecall={async (apt, draft) => {
                await updateAppointmentRecall(apt.id, 'sent', draft);
              }}
              onRescheduleRecall={async (apt) => {
                await rescheduleAppointmentFromRecall(apt.id, apt.dateKey, apt.slotTime);
              }}
              onDismissRecall={async (apt) => {
                await updateAppointmentRecall(apt.id, 'dismissed', apt.recallDraft);
              }}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleTab
              appointments={appointments}
              onOpenNewAppointment={() => {
                setNewModalDateKey(undefined);
                setShowNewModal(true);
              }}
              onSelectAppointment={(apt) => setSelectedAppointment(apt)}
            />
          )}

          {activeTab === 'claims' && (
            <ClaimsTab
              claims={claims}
              isAdmin={isAdmin}
              onCreateClaim={async (input) => {
                await createClaimRecord(user, clinic.id, input);
              }}
              onUpdateClaimStatus={async (id, status, notes) => {
                await updateClaimStatus(id, status, notes);
              }}
              onDeleteClaim={async (id) => {
                await deleteClaimRecord(id);
              }}
            />
          )}

          {activeTab === 'supplies' && (
            <SuppliesTab
              supplies={supplies}
              onCreateSupply={async (input) => {
                await createSupplyRecord(user, clinic.id, input);
              }}
              onAdjustStock={async (id, nextQty, minThreshold, forcedStatus) => {
                await adjustSupplyStock(id, nextQty, minThreshold, forcedStatus);
              }}
              onDeleteSupply={async (id) => {
                await deleteSupplyRecord(id);
              }}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      {showNewModal && (
        <NewAppointmentModal
          defaultDateKey={newModalDateKey}
          nextQueueNumber={nextQueueNumber}
          onClose={() => setShowNewModal(false)}
          onCreate={async (input) => {
            await createDashboardAppointment(user, clinic.id, input);
          }}
        />
      )}

      {selectedAppointment && (
        <PatientDetailModal
          appointment={selectedAppointment}
          isAdmin={isAdmin}
          doctorName={doctorLabel}
          onClose={() => setSelectedAppointment(null)}
          onUpdateStatus={async (id, patch) => {
            await updateAppointmentStatus(id, patch);
          }}
          onSendRecall={async (id, draft) => {
            await updateAppointmentRecall(id, 'sent', draft);
          }}
          onDelete={async (id) => {
            await deleteAppointmentRecord(id);
          }}
        />
      )}
    </div>
  );
}

export function DoctorDashboardView() {
  return (
    <ErrorBoundary>
      <DoctorDashboardInner />
    </ErrorBoundary>
  );
}
