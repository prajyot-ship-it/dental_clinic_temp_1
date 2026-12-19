export type DashboardTab = 'overview' | 'recalls' | 'schedule' | 'claims' | 'supplies';

export type QueueFilter = 'all' | 'booked' | 'waiting';

export type AppointmentStatus = 'booked' | 'waiting' | 'completed' | 'canceled';

export type RecallStatus = 'none' | 'drafted' | 'sent' | 'rescheduled' | 'dismissed';

export type AppointmentSource = 'front-desk' | 'dashboard' | 'recall-agent';

export type ClaimStatus = 'pending' | 'approved' | 'rejected' | 'paid';

export type SupplyStatus = 'in-stock' | 'low-stock' | 'ordered';

export type UserRole = 'patient' | 'doctor' | 'admin';

/**
 * Verbatim volumetric limits & patterns synchronized with firebase-blueprint.json
 * and firestore.rules.
 */
export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  dateKeyPattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  idMax: 128,
  clinicIdMax: 64,
  refIdMax: 32,
  nameMax: 100,
  phoneMax: 24,
  emailMax: 160,
  treatmentMax: 100,
  preferredTimeMax: 80,
  slotTimeMax: 24,
  recallDraftMax: 400,
  notesMax: 500,
  procedureMax: 120,
  insurerMax: 100,
  claimNotesMax: 400,
  itemNameMax: 120,
  categoryMax: 60,
  unitMax: 32,
  supplierMax: 100,
  specialtyMax: 120,
  photoUrlMax: 500,
} as const;

export interface UserProfileRecord {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  clinicId: string;
  specialty?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AppointmentRecord {
  id: string;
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
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClaimRecord {
  id: string;
  ownerId: string;
  clinicId: string;
  patientName: string;
  procedure: string;
  insurer: string;
  amountInr: number;
  status: ClaimStatus;
  submittedDate: string;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SupplyRecord {
  id: string;
  ownerId: string;
  clinicId: string;
  itemName: string;
  category: string;
  quantity: number;
  minThreshold: number;
  unit: string;
  supplier: string;
  status: SupplyStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClinicStatsRecord {
  ownerId: string;
  clinicId: string;
  seeded: boolean;
  dailySlotCapacity: number;
  weeklyNewPatientTarget: number;
  aiCallsAnswered: number;
  aiCallDeltaPct: number;
  hoursSaved: number;
  staffCostSavedInr: number;
  noShowsPrevented: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}
