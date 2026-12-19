import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  FileCheck2,
  Minus,
  Package,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  AppointmentRecord,
  ClaimRecord,
  ClaimStatus,
  SupplyRecord,
} from '../../types/dashboard';
import { formatInr, formatShortDateLabel, getPatientInitials } from '../../utils/dashboardMetrics';

interface RecallsTabProps {
  appointments: AppointmentRecord[];
  doctorName: string;
  onSendRecall: (apt: AppointmentRecord, draft: string) => Promise<void>;
  onRescheduleRecall: (apt: AppointmentRecord) => Promise<void>;
  onDismissRecall: (apt: AppointmentRecord) => Promise<void>;
}

export function RecallsTab({
  appointments,
  doctorName,
  onSendRecall,
  onRescheduleRecall,
  onDismissRecall,
}: RecallsTabProps) {
  const [draftEdits, setDraftEdits] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const recallCandidates = appointments.filter(
    (a) => a.recallStatus !== 'dismissed' && a.status !== 'completed'
  );

  return (
    <section aria-label="Recall outreach pipeline" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#111315]">
            Recall Agent Pipeline
          </h2>
          <p className="text-xs text-[#6B7280]">
            Follow up on overdue hygiene visits, canceled slots, and Front Desk requests.
          </p>
        </div>
      </div>

      {recallCandidates.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-black/12 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#111315]">No pending recalls</p>
          <p className="mt-1 text-xs text-[#6B7280]">
            Add appointments or receive Front Desk bookings to activate recall outreach.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {recallCandidates.map((apt) => {
            const currentDraft =
              draftEdits[apt.id] ??
              (apt.recallDraft ||
                `Hi ${apt.patientName.split(' ')[0]}, ${apt.slotTime} on ${formatShortDateLabel(
                  apt.dateKey
                )} is open with ${doctorName} for your ${apt.treatment}.`);

            return (
              <div
                key={apt.id}
                className="flex flex-col justify-between rounded-[24px] border border-black/6 bg-white p-5 shadow-[0_2px_8px_rgba(17,19,21,0.03)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111315] text-xs font-semibold text-white">
                        {getPatientInitials(apt.patientName)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#111315]">{apt.patientName}</p>
                        <p className="text-xs text-[#6B7280]">
                          {apt.treatment} · {apt.phone}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        apt.recallStatus === 'sent'
                          ? 'bg-[#E7F8ED] text-[#158057]'
                          : apt.recallStatus === 'rescheduled'
                          ? 'bg-[#E8F6FC] text-[#1B84B5]'
                          : 'bg-[#F6FBE1] text-[#668010]'
                      }`}
                    >
                      {apt.recallStatus}
                    </span>
                  </div>

                  <div className="mt-4 rounded-2xl bg-[#F6F8F7] p-3">
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#16A36E]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Drafted By Recall Agent</span>
                    </div>
                    <textarea
                      aria-label={`Recall message for ${apt.patientName}`}
                      rows={3}
                      value={currentDraft}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({ ...prev, [apt.id]: e.target.value }))
                      }
                      className="w-full resize-none rounded-xl border border-black/8 bg-white p-2.5 text-xs text-[#111315] focus:border-[#111315] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === apt.id}
                    onClick={() => {
                      setBusyId(apt.id);
                      onSendRecall(apt, currentDraft).finally(() => setBusyId(null));
                    }}
                    className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#111315] px-4 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{apt.recallStatus === 'sent' ? 'Resend Mail' : 'Send Mail'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === apt.id}
                    onClick={() => {
                      setBusyId(apt.id);
                      onRescheduleRecall(apt).finally(() => setBusyId(null));
                    }}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full bg-[#E7F8ED] px-3.5 text-xs font-medium text-[#146C43] hover:bg-[#D5F3E0]"
                  >
                    <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Book</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === apt.id}
                    onClick={() => {
                      setBusyId(apt.id);
                      onDismissRecall(apt).finally(() => setBusyId(null));
                    }}
                    className="min-h-[38px] cursor-pointer rounded-full bg-[#F3F5F4] px-3 text-xs font-medium text-[#6B7280] hover:bg-[#FEECEC] hover:text-[#C94A4A]"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

interface ScheduleTabProps {
  appointments: AppointmentRecord[];
  onOpenNewAppointment: () => void;
  onSelectAppointment: (apt: AppointmentRecord) => void;
}

export function ScheduleTab({
  appointments,
  onOpenNewAppointment,
  onSelectAppointment,
}: ScheduleTabProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'booked' | 'waiting' | 'completed' | 'canceled'>('all');

  const sorted = [...appointments]
    .filter((a) => (statusFilter === 'all' ? true : a.status === statusFilter))
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey) || a.queueNumber - b.queueNumber);

  return (
    <section aria-label="Full clinic schedule" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#111315]">
            Appointments Schedule
          </h2>
          <p className="text-xs text-[#6B7280]">
            Real-time sync across Front Desk submissions and chair bookings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full bg-white p-1 shadow-xs">
            {(['all', 'booked', 'waiting', 'completed', 'canceled'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium capitalize ${
                  statusFilter === st
                    ? 'bg-[#111315] text-white'
                    : 'text-[#5E676F] hover:text-[#111315]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenNewAppointment}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#111315] px-4 text-xs font-medium text-white hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Appointment</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-black/6 bg-white shadow-[0_2px_8px_rgba(17,19,21,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-black/6 bg-[#F8FAF9] text-[11px] font-semibold text-[#6B7280] uppercase">
                <th className="px-5 py-3.5">Token</th>
                <th className="px-5 py-3.5">Patient</th>
                <th className="px-5 py-3.5">Treatment</th>
                <th className="px-5 py-3.5">Date &amp; Slot</th>
                <th className="px-5 py-3.5">Source</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#6B7280]">
                    No appointments match this filter yet.
                  </td>
                </tr>
              ) : (
                sorted.map((apt) => (
                  <tr key={apt.id} className="transition-colors hover:bg-[#F9FAFA]">
                    <td className="px-5 py-3.5 font-semibold text-[#111315] tabular-nums">
                      #{apt.queueNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#111315]">{apt.patientName}</p>
                      <p className="text-[11px] text-[#6B7280]">{apt.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[#374151]">{apt.treatment}</td>
                    <td className="px-5 py-3.5 tabular-nums text-[#374151]">
                      {formatShortDateLabel(apt.dateKey)} · {apt.slotTime}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-[#F1F3F2] px-2.5 py-0.5 text-[10px] font-medium capitalize text-[#4B5563]">
                        {apt.source.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                          apt.status === 'booked'
                            ? 'bg-[#E7F8ED] text-[#158057]'
                            : apt.status === 'completed'
                            ? 'bg-[#E8F6FC] text-[#1B84B5]'
                            : apt.status === 'canceled'
                            ? 'bg-[#FDECEC] text-[#C84B4B]'
                            : 'bg-[#F6FBE1] text-[#6A8214]'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectAppointment(apt)}
                        className="cursor-pointer rounded-full border border-black/10 px-3 py-1 text-[11px] font-medium text-[#111315] hover:bg-[#111315] hover:text-white"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

interface ClaimsTabProps {
  claims: ClaimRecord[];
  isAdmin: boolean;
  onCreateClaim: (input: {
    patientName: string;
    procedure: string;
    insurer: string;
    amountInr: number;
    notes: string;
  }) => Promise<void>;
  onUpdateClaimStatus: (claimId: string, status: ClaimStatus, notes: string) => Promise<void>;
  onDeleteClaim: (claimId: string) => Promise<void>;
}

export function ClaimsTab({
  claims,
  isAdmin,
  onCreateClaim,
  onUpdateClaimStatus,
  onDeleteClaim,
}: ClaimsTabProps) {
  const [patientName, setPatientName] = useState('');
  const [procedure, setProcedure] = useState('');
  const [insurer, setInsurer] = useState('');
  const [amountInr, setAmountInr] = useState('');
  const [saving, setSaving] = useState(false);

  const totalPendingInr = claims
    .filter((c) => c.status === 'pending' || c.status === 'approved')
    .reduce((acc, c) => acc + c.amountInr, 0);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (patientName.trim().length < 2 || procedure.trim().length < 2 || insurer.trim().length < 2) {
      return;
    }
    setSaving(true);
    try {
      await onCreateClaim({
        patientName: patientName.trim(),
        procedure: procedure.trim(),
        insurer: insurer.trim(),
        amountInr: Number(amountInr) || 0,
        notes: 'Submitted from Doctor Dashboard',
      });
      setPatientName('');
      setProcedure('');
      setInsurer('');
      setAmountInr('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-label="Insurance claims management" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#111315]">
            Insurance &amp; Corporate Claims
          </h2>
          <p className="text-xs text-[#6B7280]">
            Active pipeline value:{' '}
            <span className="font-semibold text-[#111315] tabular-nums">
              {formatInr(totalPendingInr)}
            </span>
          </p>
        </div>
      </div>

      {/* Add Claim Inline Card */}
      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-[24px] border border-black/6 bg-white p-4 shadow-[0_2px_8px_rgba(17,19,21,0.03)] sm:grid-cols-5"
      >
        <input
          type="text"
          required
          aria-label="Claim patient name"
          value={patientName}
          onChange={(e) => setPatientName(e.target.value)}
          placeholder="Patient name"
          className="h-10 rounded-xl border border-black/10 bg-[#F8FAF9] px-3 text-xs"
        />
        <input
          type="text"
          required
          aria-label="Claim procedure"
          value={procedure}
          onChange={(e) => setProcedure(e.target.value)}
          placeholder="Procedure (e.g. Crown)"
          className="h-10 rounded-xl border border-black/10 bg-[#F8FAF9] px-3 text-xs"
        />
        <input
          type="text"
          required
          aria-label="Insurer or TPA name"
          value={insurer}
          onChange={(e) => setInsurer(e.target.value)}
          placeholder="Insurer (e.g. HDFC Ergo)"
          className="h-10 rounded-xl border border-black/10 bg-[#F8FAF9] px-3 text-xs"
        />
        <input
          type="number"
          min={0}
          required
          aria-label="Claim amount in INR"
          value={amountInr}
          onChange={(e) => setAmountInr(e.target.value)}
          placeholder="Amount (₹)"
          className="h-10 rounded-xl border border-black/10 bg-[#F8FAF9] px-3 text-xs tabular-nums"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#111315] px-4 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{saving ? 'Adding...' : 'Add Claim'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {claims.length === 0 ? (
          <div className="col-span-full rounded-[24px] border border-dashed border-black/12 bg-white p-10 text-center text-xs text-[#6B7280]">
            No insurance claims recorded yet.
          </div>
        ) : (
          claims.map((clm) => {
            const locked = !isAdmin && (clm.status === 'paid' || clm.status === 'rejected');
            return (
              <div
                key={clm.id}
                className="flex flex-col justify-between rounded-[22px] border border-black/6 bg-white p-5 shadow-[0_2px_8px_rgba(17,19,21,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileCheck2 className="h-4 w-4 text-[#16A36E]" aria-hidden="true" />
                      <p className="text-sm font-semibold text-[#111315]">{clm.patientName}</p>
                    </div>
                    <p className="mt-1 text-xs text-[#5E676F]">
                      {clm.procedure} · {clm.insurer}
                    </p>
                  </div>
                  <p className="text-base font-semibold text-[#111315] tabular-nums">
                    {formatInr(clm.amountInr)}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/6 pt-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      clm.status === 'paid'
                        ? 'bg-[#E7F8ED] text-[#158057]'
                        : clm.status === 'approved'
                        ? 'bg-[#E8F6FC] text-[#1B84B5]'
                        : clm.status === 'rejected'
                        ? 'bg-[#FDECEC] text-[#C84B4B]'
                        : 'bg-[#F6FBE1] text-[#6A8214]'
                    }`}
                  >
                    {clm.status}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {!locked && clm.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => onUpdateClaimStatus(clm.id, 'approved', clm.notes)}
                        className="cursor-pointer rounded-full bg-[#E8F6FC] px-3 py-1 text-[11px] font-medium text-[#145E80] hover:bg-[#D5EEFA]"
                      >
                        Approve
                      </button>
                    )}
                    {!locked && (
                      <button
                        type="button"
                        onClick={() => onUpdateClaimStatus(clm.id, 'paid', clm.notes)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#E7F8ED] px-3 py-1 text-[11px] font-medium text-[#146C43] hover:bg-[#D4F3DF]"
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Mark Paid
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete claim for ${clm.patientName}`}
                      onClick={() => onDeleteClaim(clm.id)}
                      className="cursor-pointer rounded-full p-1.5 text-[#9CA3AF] hover:bg-[#FEF2F2] hover:text-[#C94A4A]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

interface SuppliesTabProps {
  supplies: SupplyRecord[];
  onCreateSupply: (input: {
    itemName: string;
    category: string;
    quantity: number;
    minThreshold: number;
    unit: string;
    supplier: string;
  }) => Promise<void>;
  onAdjustStock: (
    supplyId: string,
    nextQty: number,
    minThreshold: number,
    forcedStatus?: 'in-stock' | 'low-stock' | 'ordered'
  ) => Promise<void>;
  onDeleteSupply: (supplyId: string) => Promise<void>;
}

export function SuppliesTab({
  supplies,
  onCreateSupply,
  onAdjustStock,
  onDeleteSupply,
}: SuppliesTabProps) {
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Consumables');
  const [quantity, setQuantity] = useState('12');
  const [minThreshold, setMinThreshold] = useState('5');
  const [supplier, setSupplier] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (itemName.trim().length < 2 || supplier.trim().length < 2) return;
    setSaving(true);
    try {
      await onCreateSupply({
        itemName: itemName.trim(),
        category: category.trim() || 'Consumables',
        quantity: Number(quantity) || 0,
        minThreshold: Number(minThreshold) || 5,
        unit: 'units',
        supplier: supplier.trim(),
      });
      setItemName('');
      setSupplier('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-label="Dental supplies inventory" className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#111315]">
          Clinical Supplies &amp; Inventory
        </h2>
        <p className="text-xs text-[#6B7280]">
          Track implants, sterilization pouches, and chairside consumables in real time.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-[24px] border border-black/6 bg-white p-4 shadow-[0_2px_8px_rgba(17,19,21,0.03)] sm:grid-cols-6"
      >
        <input
          type="text"
          required
          aria-label="Supply item name"
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          placeholder="Item name"
          className="h-10 rounded-xl border border-black/10 bg-[#F8FAF9] px-3 text-xs sm:col-span-2"
        />
        <input
          type="text"
          required
          aria-label="Supply category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          className="h-10 rounded-xl border border-black/10 bg-[#F8FAF9] px-3 text-xs"
        />
        <input
          type="number"
          min={0}
          required
          aria-label="Current stock quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Qty"
          className="h-10 rounded-xl border border-black/10 bg-[#F8FAF9] px-3 text-xs tabular-nums"
        />
        <input
          type="text"
          required
          aria-label="Supplier name"
          value={supplier}
          onChange={(e) => setSupplier(e.target.value)}
          placeholder="Supplier"
          className="h-10 rounded-xl border border-black/10 bg-[#F8FAF9] px-3 text-xs"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#111315] px-4 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{saving ? 'Adding...' : 'Add Item'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {supplies.length === 0 ? (
          <div className="col-span-full rounded-[24px] border border-dashed border-black/12 bg-white p-10 text-center text-xs text-[#6B7280]">
            No inventory items tracked yet.
          </div>
        ) : (
          supplies.map((sup) => (
            <div
              key={sup.id}
              className="flex flex-col justify-between rounded-[22px] border border-black/6 bg-white p-5 shadow-[0_2px_8px_rgba(17,19,21,0.03)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-[#111315]" aria-hidden="true" />
                    <p className="text-sm font-semibold text-[#111315]">{sup.itemName}</p>
                  </div>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    {sup.category} · {sup.supplier}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                    sup.status === 'low-stock'
                      ? 'bg-[#FDECEC] text-[#C84B4B]'
                      : sup.status === 'ordered'
                      ? 'bg-[#E8F6FC] text-[#1B84B5]'
                      : 'bg-[#E7F8ED] text-[#158057]'
                  }`}
                >
                  {sup.status}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-black/6 pt-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Decrease quantity for ${sup.itemName}`}
                    onClick={() =>
                      onAdjustStock(sup.id, Math.max(0, sup.quantity - 1), sup.minThreshold)
                    }
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F2F4F3] text-[#111315] hover:bg-[#E5E8E7]"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="min-w-[54px] text-center text-sm font-semibold text-[#111315] tabular-nums">
                    {sup.quantity} {sup.unit}
                  </span>
                  <button
                    type="button"
                    aria-label={`Restock ${sup.itemName} by 5`}
                    onClick={() => onAdjustStock(sup.id, sup.quantity + 5, sup.minThreshold)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F2F4F3] text-[#111315] hover:bg-[#E5E8E7]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {sup.status === 'low-stock' && (
                    <button
                      type="button"
                      onClick={() =>
                        onAdjustStock(sup.id, sup.quantity, sup.minThreshold, 'ordered')
                      }
                      className="cursor-pointer rounded-full bg-[#111315] px-3 py-1 text-[11px] font-medium text-white hover:opacity-90"
                    >
                      Reorder
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Delete supply ${sup.itemName}`}
                    onClick={() => onDeleteSupply(sup.id)}
                    className="cursor-pointer rounded-full p-1.5 text-[#9CA3AF] hover:bg-[#FEF2F2] hover:text-[#C94A4A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
