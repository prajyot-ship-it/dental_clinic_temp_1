import {
  BLUEPRINT_LIMITS,
  type AppointmentRecord,
  type AppointmentSource,
  type AppointmentStatus,
  type ClaimStatus,
  type ClinicStatsRecord,
  type QueueFilter,
  type RecallStatus,
  type SupplyStatus,
} from '../types/dashboard';

export function sanitizeString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function sanitizeId(value: string, maxLength: number = BLUEPRINT_LIMITS.idMax): string {
  const cleaned = value.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : 'record-1';
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDateKey(now = new Date()): string {
  return formatDateKey(now);
}

export function shiftDateKey(baseDateKey: string, deltaDays: number): string {
  const [y, m, d] = baseDateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateKey(dt);
}

export function formatShortDateLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getPatientInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export interface SanitizedAppointmentInput {
  ownerId: string;
  clinicId: string;
  refId: string;
  patientName: string;
  phone: string;
  email: string;
  treatment: string;
  preferredTime: string;
  dateKey: string;
  slotTime: string;
  status: AppointmentStatus;
  queueNumber: number;
  isNewPatient: boolean;
  recallStatus: RecallStatus;
  recallDraft: string;
  source: AppointmentSource;
  notes: string;
}

export function buildSanitizedAppointmentPayload(
  input: Partial<SanitizedAppointmentInput> & {
    ownerId: string;
    clinicId: string;
    patientName: string;
    phone: string;
    treatment: string;
  }
): SanitizedAppointmentInput {
  const rawDateKey = input.dateKey?.trim() ?? '';
  const dateKey = BLUEPRINT_LIMITS.dateKeyPattern.test(rawDateKey)
    ? rawDateKey
    : getTodayDateKey();

  const patientName = sanitizeString(input.patientName, BLUEPRINT_LIMITS.nameMax);
  const phone = sanitizeString(input.phone, BLUEPRINT_LIMITS.phoneMax);
  const treatment = sanitizeString(input.treatment, BLUEPRINT_LIMITS.treatmentMax);

  return {
    ownerId: sanitizeId(input.ownerId, BLUEPRINT_LIMITS.idMax),
    clinicId: sanitizeId(input.clinicId, BLUEPRINT_LIMITS.clinicIdMax),
    refId: sanitizeId(input.refId ?? `ONX-${Date.now().toString().slice(-6)}`, BLUEPRINT_LIMITS.refIdMax),
    patientName: patientName.length >= 2 ? patientName : 'Patient',
    phone: phone.length >= 7 ? phone : '+91 00000 00000',
    email: sanitizeString(input.email ?? '', BLUEPRINT_LIMITS.emailMax),
    treatment: treatment.length >= 2 ? treatment : 'Consultation',
    preferredTime: sanitizeString(input.preferredTime ?? '', BLUEPRINT_LIMITS.preferredTimeMax),
    dateKey,
    slotTime: sanitizeString(input.slotTime ?? '11:00 AM', BLUEPRINT_LIMITS.slotTimeMax),
    status: input.status ?? 'waiting',
    queueNumber: clampNumber(Math.round(input.queueNumber ?? 1), 1, 99999),
    isNewPatient: Boolean(input.isNewPatient ?? true),
    recallStatus: input.recallStatus ?? 'none',
    recallDraft: sanitizeString(input.recallDraft ?? '', BLUEPRINT_LIMITS.recallDraftMax),
    source: input.source ?? 'dashboard',
    notes: sanitizeString(input.notes ?? '', BLUEPRINT_LIMITS.notesMax),
  };
}

export function computeSupplyStatus(quantity: number, minThreshold: number): SupplyStatus {
  if (quantity <= minThreshold) return 'low-stock';
  return 'in-stock';
}

export function buildSanitizedClaimPayload(input: {
  ownerId: string;
  clinicId: string;
  patientName: string;
  procedure: string;
  insurer: string;
  amountInr: number;
  status?: ClaimStatus;
  submittedDate?: string;
  notes?: string;
}) {
  const dateKey =
    input.submittedDate && BLUEPRINT_LIMITS.dateKeyPattern.test(input.submittedDate)
      ? input.submittedDate
      : getTodayDateKey();

  return {
    ownerId: sanitizeId(input.ownerId, BLUEPRINT_LIMITS.idMax),
    clinicId: sanitizeId(input.clinicId, BLUEPRINT_LIMITS.clinicIdMax),
    patientName: sanitizeString(input.patientName, BLUEPRINT_LIMITS.nameMax),
    procedure: sanitizeString(input.procedure, BLUEPRINT_LIMITS.procedureMax),
    insurer: sanitizeString(input.insurer, BLUEPRINT_LIMITS.insurerMax),
    amountInr: clampNumber(Math.round(input.amountInr), 0, 50000000),
    status: input.status ?? ('pending' as ClaimStatus),
    submittedDate: dateKey,
    notes: sanitizeString(input.notes ?? '', BLUEPRINT_LIMITS.claimNotesMax),
  };
}

export function buildSanitizedSupplyPayload(input: {
  ownerId: string;
  clinicId: string;
  itemName: string;
  category: string;
  quantity: number;
  minThreshold: number;
  unit: string;
  supplier: string;
  status?: SupplyStatus;
}) {
  const quantity = clampNumber(Math.round(input.quantity), 0, 1000000);
  const minThreshold = clampNumber(Math.round(input.minThreshold), 0, 1000000);
  return {
    ownerId: sanitizeId(input.ownerId, BLUEPRINT_LIMITS.idMax),
    clinicId: sanitizeId(input.clinicId, BLUEPRINT_LIMITS.clinicIdMax),
    itemName: sanitizeString(input.itemName, BLUEPRINT_LIMITS.itemNameMax),
    category: sanitizeString(input.category, BLUEPRINT_LIMITS.categoryMax),
    quantity,
    minThreshold,
    unit: sanitizeString(input.unit, BLUEPRINT_LIMITS.unitMax) || 'units',
    supplier: sanitizeString(input.supplier, BLUEPRINT_LIMITS.supplierMax),
    status: input.status ?? computeSupplyStatus(quantity, minThreshold),
  };
}

export interface DashboardKpis {
  newPatients: number;
  newPatientsDelta: number;
  weeklyTargetPct: number;
  appointmentsToday: number;
  todayDelta: number;
  scheduleUtilizationPct: number;
  appointmentsCanceled: number;
  canceledDelta: number;
  cancellationRatePct: number;
  pendingRecallsCount: number;
  completedTotal: number;
  bookingConversionPct: number;
  dailySlotCapacity: number;
}

export function computeDashboardKpis(
  appointments: AppointmentRecord[],
  stats: ClinicStatsRecord | null,
  todayKey: string = getTodayDateKey()
): DashboardKpis {
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const dailySlotCapacity = Math.max(1, stats?.dailySlotCapacity ?? 24);
  const weeklyTarget = Math.max(1, stats?.weeklyNewPatientTarget ?? 20);

  const newPatients = appointments.filter((a) => a.isNewPatient).length;
  const newToday = appointments.filter((a) => a.isNewPatient && a.dateKey === todayKey).length;
  const newYesterday = appointments.filter(
    (a) => a.isNewPatient && a.dateKey === yesterdayKey
  ).length;

  const todayAppointments = appointments.filter(
    (a) => a.dateKey === todayKey && a.status !== 'canceled'
  );
  const yesterdayAppointments = appointments.filter(
    (a) => a.dateKey === yesterdayKey && a.status !== 'canceled'
  );

  const canceledAll = appointments.filter((a) => a.status === 'canceled');
  const canceledToday = canceledAll.filter((a) => a.dateKey === todayKey).length;
  const canceledYesterday = canceledAll.filter((a) => a.dateKey === yesterdayKey).length;

  const completedTotal = appointments.filter((a) => a.status === 'completed').length;
  const pendingRecallsCount = appointments.filter(
    (a) => a.recallStatus === 'drafted' || a.recallStatus === 'sent'
  ).length;

  const totalAppointments = appointments.length;
  const bookedOrCompleted = appointments.filter(
    (a) => a.status === 'booked' || a.status === 'completed'
  ).length;

  const weeklyTargetPct = Math.min(100, Math.round((newPatients / weeklyTarget) * 100));
  const scheduleUtilizationPct = Math.min(
    100,
    Math.round((todayAppointments.length / dailySlotCapacity) * 100)
  );
  const cancellationRatePct =
    totalAppointments === 0
      ? 0
      : Number(((canceledAll.length / totalAppointments) * 100).toFixed(1));
  const bookingConversionPct =
    totalAppointments === 0
      ? 0
      : Math.round((bookedOrCompleted / totalAppointments) * 100);

  return {
    newPatients,
    newPatientsDelta: newToday - newYesterday,
    weeklyTargetPct,
    appointmentsToday: todayAppointments.length,
    todayDelta: todayAppointments.length - yesterdayAppointments.length,
    scheduleUtilizationPct,
    appointmentsCanceled: canceledAll.length,
    canceledDelta: canceledToday - canceledYesterday,
    cancellationRatePct,
    pendingRecallsCount,
    completedTotal,
    bookingConversionPct,
    dailySlotCapacity,
  };
}

export function filterPatientQueue(
  appointments: AppointmentRecord[],
  filter: QueueFilter,
  searchQuery: string
): AppointmentRecord[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return appointments
    .filter((item) => {
      if (filter === 'booked' && item.status !== 'booked') return false;
      if (filter === 'waiting' && item.status !== 'waiting') return false;
      if (filter === 'all' && item.status === 'canceled') return false;

      if (!normalizedQuery) return true;
      return (
        item.patientName.toLowerCase().includes(normalizedQuery) ||
        item.treatment.toLowerCase().includes(normalizedQuery) ||
        item.phone.toLowerCase().includes(normalizedQuery) ||
        item.refId.toLowerCase().includes(normalizedQuery)
      );
    })
    .sort((a, b) => a.queueNumber - b.queueNumber);
}

export interface CalendarDayCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  totalBooked: number;
  completed: number;
  canceled: number;
  waiting: number;
}

export function buildCalendarMonthGrid(
  year: number,
  monthIndex: number,
  appointments: AppointmentRecord[]
): CalendarDayCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Monday-first grid: Mon=0 ... Sun=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;

  const byDate = new Map<
    string,
    { booked: number; completed: number; canceled: number; waiting: number }
  >();

  for (const apt of appointments) {
    const entry = byDate.get(apt.dateKey) ?? {
      booked: 0,
      completed: 0,
      canceled: 0,
      waiting: 0,
    };
    if (apt.status === 'booked') entry.booked += 1;
    else if (apt.status === 'completed') entry.completed += 1;
    else if (apt.status === 'canceled') entry.canceled += 1;
    else if (apt.status === 'waiting') entry.waiting += 1;
    byDate.set(apt.dateKey, entry);
  }

  const cells: CalendarDayCell[] = [];

  for (let i = 0; i < startOffset; i++) {
    const prevDate = new Date(year, monthIndex, 1 - (startOffset - i));
    const dateKey = formatDateKey(prevDate);
    const counts = byDate.get(dateKey);
    cells.push({
      dateKey,
      dayNumber: prevDate.getDate(),
      inCurrentMonth: false,
      totalBooked: counts ? counts.booked + counts.completed + counts.waiting : 0,
      completed: counts?.completed ?? 0,
      canceled: counts?.canceled ?? 0,
      waiting: counts?.waiting ?? 0,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, monthIndex, day);
    const dateKey = formatDateKey(date);
    const counts = byDate.get(dateKey);
    cells.push({
      dateKey,
      dayNumber: day,
      inCurrentMonth: true,
      totalBooked: counts ? counts.booked + counts.completed + counts.waiting : 0,
      completed: counts?.completed ?? 0,
      canceled: counts?.canceled ?? 0,
      waiting: counts?.waiting ?? 0,
    });
  }

  return cells;
}
