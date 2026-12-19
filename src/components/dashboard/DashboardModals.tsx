import React, { useState } from 'react';
import { Check, Loader2, Send, Trash2, X } from 'lucide-react';
import type { AppointmentRecord, AppointmentStatus } from '../../types/dashboard';
import { getTodayDateKey } from '../../utils/dashboardMetrics';

interface NewAppointmentModalProps {
  defaultDateKey?: string;
  nextQueueNumber: number;
  onClose: () => void;
  onCreate: (input: {
    patientName: string;
    phone: string;
    email: string;
    treatment: string;
    dateKey: string;
    slotTime: string;
    status: AppointmentStatus;
    queueNumber: number;
    isNewPatient: boolean;
    notes: string;
  }) => Promise<void>;
}

export function NewAppointmentModal({
  defaultDateKey,
  nextQueueNumber,
  onClose,
  onCreate,
}: NewAppointmentModalProps) {
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [treatment, setTreatment] = useState('Consultation');
  const [dateKey, setDateKey] = useState(defaultDateKey || getTodayDateKey());
  const [slotTime, setSlotTime] = useState('11:30 AM');
  const [status, setStatus] = useState<AppointmentStatus>('booked');
  const [isNewPatient, setIsNewPatient] = useState(true);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (patientName.trim().length < 2) {
      setError('Please enter the patient full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await onCreate({
        patientName: patientName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        treatment: treatment.trim() || 'Consultation',
        dateKey,
        slotTime: slotTime.trim() || '11:30 AM',
        status,
        queueNumber: nextQueueNumber,
        isNewPatient,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save appointment.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add new patient appointment"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-[26px] border border-black/8 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4">
          <div>
            <h3 className="text-lg font-semibold text-[#111315]">New Patient Appointment</h3>
            <p className="text-xs text-[#6B7280]">Queue Token #{nextQueueNumber} · Synced live</p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F2F4F3] text-[#374151] hover:bg-[#E5E8E7]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <p role="alert" className="rounded-xl bg-[#FEF2F2] px-3.5 py-2 text-xs text-[#B91C1C]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="apt-patient-name" className="block text-[11px] font-medium text-[#525A62]">
                Patient Name *
              </label>
              <input
                id="apt-patient-name"
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Kabir Sharma"
                className="mt-1 h-10 w-full rounded-xl border border-black/12 bg-[#F8FAF9] px-3 text-xs text-[#111315] focus:border-[#111315] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="apt-phone" className="block text-[11px] font-medium text-[#525A62]">
                Phone *
              </label>
              <input
                id="apt-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98201 00000"
                className="mt-1 h-10 w-full rounded-xl border border-black/12 bg-[#F8FAF9] px-3 text-xs text-[#111315] focus:border-[#111315] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="apt-treatment" className="block text-[11px] font-medium text-[#525A62]">
                Treatment / Reason
              </label>
              <input
                id="apt-treatment"
                type="text"
                value={treatment}
                onChange={(e) => setTreatment(e.target.value)}
                placeholder="Teeth Whitening, Implant..."
                className="mt-1 h-10 w-full rounded-xl border border-black/12 bg-[#F8FAF9] px-3 text-xs text-[#111315] focus:border-[#111315] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="apt-email" className="block text-[11px] font-medium text-[#525A62]">
                Email (optional)
              </label>
              <input
                id="apt-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patient@example.in"
                className="mt-1 h-10 w-full rounded-xl border border-black/12 bg-[#F8FAF9] px-3 text-xs text-[#111315] focus:border-[#111315] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="apt-date" className="block text-[11px] font-medium text-[#525A62]">
                Date
              </label>
              <input
                id="apt-date"
                type="date"
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-black/12 bg-[#F8FAF9] px-3 text-xs text-[#111315] focus:border-[#111315] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="apt-slot" className="block text-[11px] font-medium text-[#525A62]">
                Slot Time
              </label>
              <input
                id="apt-slot"
                type="text"
                value={slotTime}
                onChange={(e) => setSlotTime(e.target.value)}
                placeholder="11:30 AM"
                className="mt-1 h-10 w-full rounded-xl border border-black/12 bg-[#F8FAF9] px-3 text-xs text-[#111315] focus:border-[#111315] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              {(['booked', 'waiting'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatus(st)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize ${
                    status === st
                      ? 'bg-[#111315] text-white'
                      : 'bg-[#F2F4F3] text-[#4B5563] hover:bg-[#E7EAE9]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#374151]">
              <input
                type="checkbox"
                checked={isNewPatient}
                onChange={(e) => setIsNewPatient(e.target.checked)}
                className="h-4 w-4 rounded accent-[#111315]"
              />
              <span>New Patient</span>
            </label>
          </div>

          <div>
            <label htmlFor="apt-notes" className="block text-[11px] font-medium text-[#525A62]">
              Clinical Notes
            </label>
            <textarea
              id="apt-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sensitivity notes, CBCT review, preferred chair..."
              className="mt-1 w-full rounded-xl border border-black/12 bg-[#F8FAF9] px-3 py-2 text-xs text-[#111315] focus:border-[#111315] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] cursor-pointer rounded-full border border-black/12 px-4 text-xs font-medium text-[#374151] hover:bg-black/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full bg-[#111315] px-5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              <span>{isSaving ? 'Saving...' : 'Save Appointment'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface PatientDetailModalProps {
  appointment: AppointmentRecord;
  isAdmin: boolean;
  doctorName: string;
  onClose: () => void;
  onUpdateStatus: (
    id: string,
    patch: { status: AppointmentStatus; dateKey?: string; slotTime?: string; notes?: string }
  ) => Promise<void>;
  onSendRecall: (id: string, draft: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function PatientDetailModal({
  appointment,
  isAdmin,
  doctorName,
  onClose,
  onUpdateStatus,
  onSendRecall,
  onDelete,
}: PatientDetailModalProps) {
  const [status, setStatus] = useState<AppointmentStatus>(appointment.status);
  const [dateKey, setDateKey] = useState(appointment.dateKey);
  const [slotTime, setSlotTime] = useState(appointment.slotTime);
  const [notes, setNotes] = useState(appointment.notes);
  const [recallDraft, setRecallDraft] = useState(
    appointment.recallDraft ||
      `Hi ${appointment.patientName.split(' ')[0]}, we have a calm slot open for your ${appointment.treatment} with ${doctorName}.`
  );
  const [busy, setBusy] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  const isLockedTerminal =
    !isAdmin && (appointment.status === 'completed' || appointment.status === 'canceled');

  const handleSave = async () => {
    setBusy(true);
    try {
      await onUpdateStatus(appointment.id, { status, dateKey, slotTime, notes });
      setSavedFlag(true);
      window.setTimeout(() => onClose(), 450);
    } finally {
      setBusy(false);
    }
  };

  const handleSendRecall = async () => {
    setBusy(true);
    try {
      await onSendRecall(appointment.id, recallDraft);
      setSavedFlag(true);
      window.setTimeout(() => onClose(), 450);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Manage appointment for ${appointment.patientName}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-[26px] border border-black/8 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between pb-4">
          <div>
            <span className="inline-flex rounded-full bg-[#F1F3F2] px-2.5 py-0.5 text-[10px] font-semibold text-[#4B5563]">
              #{appointment.queueNumber} · {appointment.refId}
            </span>
            <h3 className="mt-1.5 text-lg font-semibold text-[#111315]">
              {appointment.patientName}
            </h3>
            <p className="text-xs text-[#6B7280]">
              {appointment.treatment} · {appointment.phone}
              {appointment.email ? ` · ${appointment.email}` : ''}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close patient details"
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F2F4F3] text-[#374151] hover:bg-[#E5E8E7]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isLockedTerminal && (
          <p className="mb-3 rounded-xl bg-[#F6F8F7] px-3.5 py-2 text-xs text-[#5E676F]">
            This appointment is marked <strong>{appointment.status}</strong> and is locked from
            further edits.
          </p>
        )}

        <div className="space-y-4">
          {/* Workflow status */}
          <div>
            <p className="text-[11px] font-medium text-[#525A62]">Appointment Status</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {(['waiting', 'booked', 'completed', 'canceled'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={isLockedTerminal}
                  onClick={() => setStatus(st)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    status === st
                      ? 'bg-[#111315] text-white'
                      : 'bg-[#F2F4F3] text-[#374151] hover:bg-[#E5E8E7]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="detail-date" className="block text-[11px] font-medium text-[#525A62]">
                Scheduled Date
              </label>
              <input
                id="detail-date"
                type="date"
                disabled={isLockedTerminal}
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-black/12 bg-[#F8FAF9] px-3 text-xs text-[#111315] disabled:opacity-60"
              />
            </div>
            <div>
              <label htmlFor="detail-slot" className="block text-[11px] font-medium text-[#525A62]">
                Slot Time
              </label>
              <input
                id="detail-slot"
                type="text"
                disabled={isLockedTerminal}
                value={slotTime}
                onChange={(e) => setSlotTime(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-black/12 bg-[#F8FAF9] px-3 text-xs text-[#111315] disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label htmlFor="detail-notes" className="block text-[11px] font-medium text-[#525A62]">
              Clinical / Desk Notes
            </label>
            <textarea
              id="detail-notes"
              rows={2}
              disabled={isLockedTerminal}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-black/12 bg-[#F8FAF9] px-3 py-2 text-xs text-[#111315] disabled:opacity-60"
            />
          </div>

          {/* Quick Recall Composer */}
          {!isLockedTerminal && (
            <div className="rounded-2xl bg-[#F6F8F7] p-3.5">
              <label
                htmlFor="detail-recall"
                className="block text-[11px] font-semibold text-[#16A36E]"
              >
                Recall Agent Outreach Message
              </label>
              <textarea
                id="detail-recall"
                rows={2}
                value={recallDraft}
                onChange={(e) => setRecallDraft(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs text-[#111315]"
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSendRecall}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#16A36E] px-3.5 py-1.5 text-[11px] font-medium text-white hover:opacity-90 disabled:opacity-50"
                >
                  <Send className="h-3 w-3" aria-hidden="true" />
                  <span>Dispatch Recall</span>
                </button>
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="flex items-center justify-between border-t border-black/6 pt-4">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onDelete(appointment.id);
                  onClose();
                } finally {
                  setBusy(false);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[#C94A4A] hover:bg-[#FEF2F2]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] cursor-pointer rounded-full border border-black/12 px-4 text-xs font-medium text-[#374151] hover:bg-black/5"
              >
                Close
              </button>
              {!isLockedTerminal && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSave}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#111315] px-5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
                >
                  {savedFlag ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <span>{busy ? 'Saving...' : 'Update Record'}</span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
