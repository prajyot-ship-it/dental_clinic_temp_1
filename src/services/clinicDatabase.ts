import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BLUEPRINT_LIMITS,
  type AppointmentRecord,
  type AppointmentStatus,
  type ClaimRecord,
  type ClaimStatus,
  type ClinicStatsRecord,
  type RecallStatus,
  type SupplyRecord,
  type SupplyStatus,
  type UserProfileRecord,
  type UserRole,
} from '../types/dashboard';
import {
  buildSanitizedAppointmentPayload,
  buildSanitizedClaimPayload,
  buildSanitizedSupplyPayload,
  computeSupplyStatus,
  getTodayDateKey,
  sanitizeId,
  sanitizeString,
  shiftDateKey,
} from '../utils/dashboardMetrics';
import type { BookingFormValues } from '../utils/bookingSchema';

function buildClientDocId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return sanitizeId(`${prefix}-${Date.now()}-${randomPart}`, BLUEPRINT_LIMITS.idMax);
}

/**
 * Saves an authenticated Front Desk appointment request directly to Firestore `appointments`.
 */
export async function submitFrontDeskBookingToFirestore(
  clinicId: string,
  formValues: BookingFormValues,
  refId: string,
  currentUser: User | null
): Promise<string> {
  if (!currentUser?.uid) {
    throw new Error('Please sign in to submit an appointment request.');
  }

  const docId = buildClientDocId('apt');
  const path = `appointments/${docId}`;

  const sanitized = buildSanitizedAppointmentPayload({
    ownerId: currentUser.uid,
    clinicId,
    refId,
    patientName: formValues.name,
    phone: formValues.phone,
    email: formValues.email || currentUser.email || '',
    treatment: formValues.reason,
    preferredTime: formValues.preferredTime,
    dateKey: getTodayDateKey(),
    slotTime: formValues.preferredTime ? formValues.preferredTime.slice(0, 24) : '11:00 AM',
    status: 'waiting',
    queueNumber: Math.floor(50 + (Date.now() % 49)),
    isNewPatient: true,
    recallStatus: 'none',
    recallDraft: '',
    source: 'front-desk',
    notes: formValues.preferredTime
      ? `Requested via Front Desk (${formValues.preferredTime})`
      : 'Requested via Front Desk',
  });

  try {
    await setDoc(doc(db, 'appointments', docId), {
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeAppointments(
  _user: User,
  _isDoctorOrAdmin: boolean,
  clinicId: string,
  onData: (items: AppointmentRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'appointments';
  const safeClinicId = sanitizeId(clinicId, BLUEPRINT_LIMITS.clinicIdMax);

  const q = query(collection(db, path), where('clinicId', '==', safeClinicId), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const records: AppointmentRecord[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<AppointmentRecord, 'id'>),
      }));
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        } else {
          throw wrapped;
        }
      }
    }
  );
}

export function subscribeClaims(
  _user: User,
  _isDoctorOrAdmin: boolean,
  clinicId: string,
  onData: (items: ClaimRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'claims';
  const safeClinicId = sanitizeId(clinicId, BLUEPRINT_LIMITS.clinicIdMax);

  const q = query(collection(db, path), where('clinicId', '==', safeClinicId), limit(60));

  return onSnapshot(
    q,
    (snapshot) => {
      const records: ClaimRecord[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<ClaimRecord, 'id'>),
      }));
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        } else {
          throw wrapped;
        }
      }
    }
  );
}

export function subscribeSupplies(
  _user: User,
  _isDoctorOrAdmin: boolean,
  clinicId: string,
  onData: (items: SupplyRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'supplies';
  const safeClinicId = sanitizeId(clinicId, BLUEPRINT_LIMITS.clinicIdMax);

  const q = query(collection(db, path), where('clinicId', '==', safeClinicId), limit(60));

  return onSnapshot(
    q,
    (snapshot) => {
      const records: SupplyRecord[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<SupplyRecord, 'id'>),
      }));
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        } else {
          throw wrapped;
        }
      }
    }
  );
}

export function subscribeRegisteredUsers(
  onData: (users: UserProfileRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'users';
  const q = query(collection(db, path), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const users = snapshot.docs.map((docSnap) => docSnap.data() as UserProfileRecord);
      onData(users);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        } else {
          throw wrapped;
        }
      }
    }
  );
}

export async function updateUserRoleAsAdmin(
  targetUid: string,
  nextRole: UserRole
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role: nextRole,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchOrInitClinicStats(
  user: User,
  clinicId: string
): Promise<ClinicStatsRecord> {
  const statsPath = `clinicStats/${user.uid}`;
  const statsRef = doc(db, 'clinicStats', user.uid);
  try {
    const snap = await getDoc(statsRef);
    if (snap.exists()) {
      return snap.data() as ClinicStatsRecord;
    }

    const defaultStats: ClinicStatsRecord = {
      ownerId: user.uid,
      clinicId: sanitizeId(clinicId, BLUEPRINT_LIMITS.clinicIdMax),
      seeded: false,
      dailySlotCapacity: 24,
      weeklyNewPatientTarget: 20,
      aiCallsAnswered: 286,
      aiCallDeltaPct: 24.11,
      hoursSaved: 163,
      staffCostSavedInr: 485000,
      noShowsPrevented: 37,
    };

    await setDoc(statsRef, {
      ...defaultStats,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return defaultStats;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, statsPath);
  }
}

export async function createDashboardAppointment(
  user: User,
  clinicId: string,
  input: {
    patientName: string;
    phone: string;
    email?: string;
    treatment: string;
    dateKey: string;
    slotTime: string;
    status: AppointmentStatus;
    queueNumber: number;
    isNewPatient: boolean;
    recallStatus?: RecallStatus;
    recallDraft?: string;
    notes?: string;
  }
): Promise<string> {
  const docId = buildClientDocId('apt');
  const path = `appointments/${docId}`;
  const payload = buildSanitizedAppointmentPayload({
    ownerId: user.uid,
    clinicId,
    patientName: input.patientName,
    phone: input.phone,
    email: input.email ?? '',
    treatment: input.treatment,
    preferredTime: input.slotTime,
    dateKey: input.dateKey,
    slotTime: input.slotTime,
    status: input.status,
    queueNumber: input.queueNumber,
    isNewPatient: input.isNewPatient,
    recallStatus: input.recallStatus ?? 'none',
    recallDraft: input.recallDraft ?? '',
    source: 'dashboard',
    notes: input.notes ?? '',
  });

  try {
    await setDoc(doc(db, 'appointments', docId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAppointmentStatus(
  appointmentId: string,
  patch: {
    status: AppointmentStatus;
    dateKey?: string;
    slotTime?: string;
    notes?: string;
  }
): Promise<void> {
  const path = `appointments/${appointmentId}`;
  const updatePayload: Record<string, unknown> = {
    status: patch.status,
    updatedAt: serverTimestamp(),
  };
  if (patch.dateKey && BLUEPRINT_LIMITS.dateKeyPattern.test(patch.dateKey)) {
    updatePayload.dateKey = patch.dateKey;
  }
  if (patch.slotTime !== undefined) {
    updatePayload.slotTime = sanitizeString(patch.slotTime, BLUEPRINT_LIMITS.slotTimeMax);
  }
  if (patch.notes !== undefined) {
    updatePayload.notes = sanitizeString(patch.notes, BLUEPRINT_LIMITS.notesMax);
  }

  try {
    await updateDoc(doc(db, 'appointments', appointmentId), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAppointmentRecall(
  appointmentId: string,
  recallStatus: RecallStatus,
  recallDraft: string
): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await updateDoc(doc(db, 'appointments', appointmentId), {
      recallStatus,
      recallDraft: sanitizeString(recallDraft, BLUEPRINT_LIMITS.recallDraftMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function rescheduleAppointmentFromRecall(
  appointmentId: string,
  dateKey: string,
  slotTime: string
): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await updateDoc(doc(db, 'appointments', appointmentId), {
      status: 'booked',
      dateKey,
      slotTime: sanitizeString(slotTime, BLUEPRINT_LIMITS.slotTimeMax),
      recallStatus: 'rescheduled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppointmentRecord(appointmentId: string): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await deleteDoc(doc(db, 'appointments', appointmentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createClaimRecord(
  user: User,
  clinicId: string,
  input: {
    patientName: string;
    procedure: string;
    insurer: string;
    amountInr: number;
    notes?: string;
  }
): Promise<string> {
  const docId = buildClientDocId('clm');
  const path = `claims/${docId}`;
  const payload = buildSanitizedClaimPayload({
    ownerId: user.uid,
    clinicId,
    patientName: input.patientName,
    procedure: input.procedure,
    insurer: input.insurer,
    amountInr: input.amountInr,
    status: 'pending',
    notes: input.notes ?? '',
  });

  try {
    await setDoc(doc(db, 'claims', docId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateClaimStatus(
  claimId: string,
  status: ClaimStatus,
  notes: string
): Promise<void> {
  const path = `claims/${claimId}`;
  try {
    await updateDoc(doc(db, 'claims', claimId), {
      status,
      notes: sanitizeString(notes, BLUEPRINT_LIMITS.claimNotesMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteClaimRecord(claimId: string): Promise<void> {
  const path = `claims/${claimId}`;
  try {
    await deleteDoc(doc(db, 'claims', claimId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createSupplyRecord(
  user: User,
  clinicId: string,
  input: {
    itemName: string;
    category: string;
    quantity: number;
    minThreshold: number;
    unit: string;
    supplier: string;
  }
): Promise<string> {
  const docId = buildClientDocId('sup');
  const path = `supplies/${docId}`;
  const payload = buildSanitizedSupplyPayload({
    ownerId: user.uid,
    clinicId,
    ...input,
  });

  try {
    await setDoc(doc(db, 'supplies', docId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adjustSupplyStock(
  supplyId: string,
  nextQuantity: number,
  minThreshold: number,
  forcedStatus?: SupplyStatus
): Promise<void> {
  const path = `supplies/${supplyId}`;
  const safeQty = Math.max(0, Math.min(1000000, Math.round(nextQuantity)));
  const status = forcedStatus ?? computeSupplyStatus(safeQty, minThreshold);
  try {
    await updateDoc(doc(db, 'supplies', supplyId), {
      quantity: safeQty,
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSupplyRecord(supplyId: string): Promise<void> {
  const path = `supplies/${supplyId}`;
  try {
    await deleteDoc(doc(db, 'supplies', supplyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Explicitly user-triggered, sentinel-guarded starter seed (<= 10 documents total)
 * so doctors evaluating the portal can populate realistic clinic records once.
 */
export async function seedStarterClinicWorkspace(
  user: User,
  clinicId: string,
  doctorDisplayName: string
): Promise<void> {
  const statsRef = doc(db, 'clinicStats', user.uid);
  const today = getTodayDateKey();
  const yesterday = shiftDateKey(today, -1);
  const tomorrow = shiftDateKey(today, 1);
  const doctorLabel = sanitizeString(doctorDisplayName || 'Dr. Ananya Deshmukh', 60);

  const batch = writeBatch(db);

  const starterAppointments = [
    {
      patientName: 'Jonas Mehta',
      phone: '+91 98201 51001',
      email: 'jonas.mehta@example.in',
      treatment: 'Periodontal Recall',
      dateKey: tomorrow,
      slotTime: '03:15 PM',
      status: 'waiting' as const,
      queueNumber: 47,
      isNewPatient: false,
      recallStatus: 'drafted' as const,
      recallDraft: `Hi Jonas, it's been a while! Tomorrow 3:15 PM is open with ${doctorLabel}!`,
      source: 'recall-agent' as const,
      notes: '6-month hygiene & gum check recall.',
    },
    {
      patientName: 'Ayesha Chowdhury',
      phone: '+91 98201 51002',
      email: 'ayesha.c@example.in',
      treatment: 'Teeth Whitening',
      dateKey: today,
      slotTime: '11:30 AM',
      status: 'booked' as const,
      queueNumber: 48,
      isNewPatient: true,
      recallStatus: 'none' as const,
      recallDraft: '',
      source: 'front-desk' as const,
      notes: 'First cosmetic visit; sensitive enamel noted.',
    },
    {
      patientName: 'Liam Johnson',
      phone: '+91 98201 51003',
      email: 'liam.j@example.in',
      treatment: 'Shade Assessment',
      dateKey: today,
      slotTime: '01:00 PM',
      status: 'waiting' as const,
      queueNumber: 49,
      isNewPatient: true,
      recallStatus: 'drafted' as const,
      recallDraft: `Hi Liam, our in-house ceramist bench has a daylight slot open at 1:00 PM with ${doctorLabel}.`,
      source: 'front-desk' as const,
      notes: 'Daylight shade matching with in-house lab.',
    },
    {
      patientName: 'Maya Patel',
      phone: '+91 98201 51004',
      email: 'maya.patel@example.in',
      treatment: 'Dental implants',
      dateKey: today,
      slotTime: '04:30 PM',
      status: 'booked' as const,
      queueNumber: 50,
      isNewPatient: true,
      recallStatus: 'sent' as const,
      recallDraft: 'CBCT scan review confirmed for 4:30 PM.',
      source: 'dashboard' as const,
      notes: '3D CBCT review prior to single implant placement.',
    },
    {
      patientName: 'Rohan Kulkarni',
      phone: '+91 98201 51005',
      email: 'rohan.k@example.in',
      treatment: 'Biomimetic Crown',
      dateKey: yesterday,
      slotTime: '10:30 AM',
      status: 'completed' as const,
      queueNumber: 44,
      isNewPatient: false,
      recallStatus: 'none' as const,
      recallDraft: '',
      source: 'dashboard' as const,
      notes: 'E-Max crown cemented cleanly.',
    },
    {
      patientName: 'Meera Nair',
      phone: '+91 98201 51006',
      email: 'meera.n@example.in',
      treatment: 'Checkup',
      dateKey: today,
      slotTime: '06:00 PM',
      status: 'canceled' as const,
      queueNumber: 45,
      isNewPatient: false,
      recallStatus: 'drafted' as const,
      recallDraft: `Hi Meera, we noticed you had to cancel today. Would you like us to hold a morning slot this week?`,
      source: 'front-desk' as const,
      notes: 'Flight delayed — reschedule requested.',
    },
  ];

  for (const item of starterAppointments) {
    const id = buildClientDocId('seed-apt');
    const payload = buildSanitizedAppointmentPayload({
      ownerId: user.uid,
      clinicId,
      ...item,
      preferredTime: item.slotTime,
    });
    batch.set(doc(db, 'appointments', id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const starterClaims = [
    {
      patientName: 'Rohan Kulkarni',
      procedure: 'Monolithic Zirconia Crown',
      insurer: 'HDFC Ergo Health',
      amountInr: 18500,
      status: 'approved' as const,
      notes: 'Pre-auth approved; awaiting settlement.',
    },
    {
      patientName: 'Maya Patel',
      procedure: '3D CBCT & Implant Assessment',
      insurer: 'Star Health Corporate',
      amountInr: 42000,
      status: 'pending' as const,
      notes: 'Radiographs uploaded to TPA portal.',
    },
  ];

  for (const clm of starterClaims) {
    const id = buildClientDocId('seed-clm');
    const payload = buildSanitizedClaimPayload({
      ownerId: user.uid,
      clinicId,
      ...clm,
    });
    batch.set(doc(db, 'claims', id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const starterSupplies = [
    {
      itemName: 'Swiss Titanium Implant Fixture (4.1mm)',
      category: 'Implantology',
      quantity: 3,
      minThreshold: 5,
      unit: 'units',
      supplier: 'Straumann India',
    },
    {
      itemName: 'Class-B Autoclave Sterilization Pouches',
      category: 'Sterilization',
      quantity: 28,
      minThreshold: 10,
      unit: 'packs',
      supplier: 'Dentalkart Pro',
    },
  ];

  for (const sup of starterSupplies) {
    const id = buildClientDocId('seed-sup');
    const payload = buildSanitizedSupplyPayload({
      ownerId: user.uid,
      clinicId,
      ...sup,
    });
    batch.set(doc(db, 'supplies', id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(statsRef, {
    seeded: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}
