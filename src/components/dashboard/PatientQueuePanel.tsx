import { useState } from 'react';
import {
  Calendar,
  Check,
  Mail,
  Maximize2,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { AppointmentRecord, QueueFilter } from '../../types/dashboard';
import { filterPatientQueue, getPatientInitials } from '../../utils/dashboardMetrics';

interface PatientQueuePanelProps {
  appointments: AppointmentRecord[];
  doctorName: string;
  onSelectPatient: (apt: AppointmentRecord) => void;
  onAddPatientClick: () => void;
  onSendRecall: (apt: AppointmentRecord, draftMessage: string) => Promise<void>;
  onDismissRecall: (apt: AppointmentRecord) => Promise<void>;
  onRescheduleRecall: (apt: AppointmentRecord) => Promise<void>;
}

const PASTEL_CARD_THEMES = [
  { bg: 'bg-[#E7F8ED]', avatarBg: 'bg-[#C4EDD3] text-[#146C43]' },
  { bg: 'bg-[#F6FBE2]', avatarBg: 'bg-[#E4F0B1] text-[#556B12]' },
  { bg: 'bg-[#E8F6FC]', avatarBg: 'bg-[#C5E8F7] text-[#145E80]' },
];

export function PatientQueuePanel({
  appointments,
  doctorName,
  onSelectPatient,
  onAddPatientClick,
  onSendRecall,
  onDismissRecall,
  onRescheduleRecall,
}: PatientQueuePanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [sentNoticeId, setSentNoticeId] = useState<string | null>(null);

  const filteredQueue = filterPatientQueue(appointments, filter, searchQuery);

  // Featured Recall Agent candidate: first appointment with drafted recall
  const featuredRecall =
    appointments.find((a) => a.recallStatus === 'drafted') ??
    appointments.find((a) => a.status === 'waiting') ??
    null;

  const recallMessage = featuredRecall
    ? featuredRecall.recallDraft ||
      `Hi ${featuredRecall.patientName.split(' ')[0]}, it's been a while! ${featuredRecall.slotTime} is open with ${doctorName}!`
    : '';

  const handleSend = async () => {
    if (!featuredRecall) return;
    setBusyId(featuredRecall.id);
    try {
      await onSendRecall(featuredRecall, recallMessage);
      setSentNoticeId(featuredRecall.id);
      window.setTimeout(() => setSentNoticeId(null), 2200);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <aside
      aria-label="Patient queue"
      className="flex flex-col gap-3.5"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <h2 className="text-[19px] font-semibold tracking-tight text-[#111315]">
          Patient Queue
        </h2>
        <button
          type="button"
          onClick={onAddPatientClick}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-white px-3 text-xs font-medium text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.06)] transition-colors hover:bg-[#111315] hover:text-white focus-visible:outline-2 focus-visible:outline-[#111315]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C858D]"
          aria-hidden="true"
        />
        <label htmlFor="queue-search-input" className="sr-only">
          Search for patient
        </label>
        <input
          id="queue-search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search for patient"
          className="h-11 w-full rounded-full border border-black/8 bg-[#ECEFED]/70 pl-10 pr-4 text-xs text-[#111315] placeholder:text-[#7C858D] focus:border-black/25 focus:bg-white focus:outline-none"
        />
      </div>

      {/* Filter Tabs: All | Booked | Waiting */}
      <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Filter patient queue">
        {(['all', 'booked', 'waiting'] as const).map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab)}
              className={`min-h-[38px] cursor-pointer rounded-full text-xs font-medium capitalize transition-all focus-visible:outline-2 focus-visible:outline-[#111315] ${
                active
                  ? 'bg-[#111315] text-white shadow-xs'
                  : 'bg-white text-[#3F474E] shadow-[0_1px_2px_rgba(17,19,21,0.04)] hover:bg-[#F9FAFA]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Featured Recall Agent Card */}
      {featuredRecall && (
        <div className="rounded-[24px] border border-black/5 bg-white p-4 shadow-[0_2px_8px_rgba(17,19,21,0.03)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111315] text-xs font-semibold text-white">
                {getPatientInitials(featuredRecall.patientName)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#111315]">
                  {featuredRecall.patientName}
                </p>
                <p className="truncate text-[11px] text-[#6B7280]">{featuredRecall.treatment}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={busyId === featuredRecall.id}
                onClick={() => {
                  setBusyId(featuredRecall.id);
                  onRescheduleRecall(featuredRecall).finally(() => setBusyId(null));
                }}
                aria-label={`Reschedule ${featuredRecall.patientName}`}
                title="Confirm slot & reschedule"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F2F4F3] text-[#374151] transition-colors hover:bg-[#E4E8E6] disabled:opacity-50"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={busyId === featuredRecall.id}
                onClick={() => {
                  setBusyId(featuredRecall.id);
                  onDismissRecall(featuredRecall).finally(() => setBusyId(null));
                }}
                aria-label={`Dismiss recall for ${featuredRecall.patientName}`}
                title="Dismiss recall suggestion"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F2F4F3] text-[#374151] transition-colors hover:bg-[#FEECEC] hover:text-[#C94A4A] disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-3.5 rounded-2xl bg-[#F6F8F7] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#16A36E]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Drafted By Recall Agent</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#464F57]">{recallMessage}</p>
          </div>

          <button
            type="button"
            disabled={busyId === featuredRecall.id}
            onClick={handleSend}
            className="mt-3.5 flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#111315] px-4 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315]"
          >
            {sentNoticeId === featuredRecall.id ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                <span>Recall Sent</span>
              </>
            ) : (
              <span>{busyId === featuredRecall.id ? 'Sending...' : 'Send Mail'}</span>
            )}
          </button>
        </div>
      )}

      {/* Queue List Cards (Soft Mint / Lemon / Sky Pastel Stack) */}
      <div className="space-y-3">
        {filteredQueue.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-black/12 bg-white/70 p-6 text-center">
            <p className="text-xs font-medium text-[#374151]">No patients in this view</p>
            <p className="mt-1 text-[11px] text-[#6B7280]">
              Bookings submitted from the Front Desk appear here live.
            </p>
          </div>
        ) : (
          filteredQueue.slice(0, 8).map((apt, index) => {
            const theme = PASTEL_CARD_THEMES[index % PASTEL_CARD_THEMES.length];
            return (
              <div
                key={apt.id}
                className={`rounded-[22px] ${theme.bg} p-4 transition-transform duration-150 hover:-translate-y-0.5`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold ${theme.avatarBg}`}
                  >
                    {getPatientInitials(apt.patientName)}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectPatient(apt)}
                      aria-label={`Message or manage ${apt.patientName}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/75 text-[#22282E] transition-colors hover:bg-white"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPatient(apt)}
                      aria-label={`Inspect details for ${apt.patientName}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/75 text-[#22282E] transition-colors hover:bg-white"
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-[#111315]">
                      {apt.patientName}
                    </p>
                    <p className="truncate text-[11px] text-[#535E65]">
                      {apt.treatment}
                      {apt.source === 'front-desk' ? ' · Front Desk' : ''}
                    </p>
                  </div>
                  <span className="shrink-0 text-[24px] font-medium leading-none tracking-tight text-[#111315] tabular-nums">
                    {apt.queueNumber}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
