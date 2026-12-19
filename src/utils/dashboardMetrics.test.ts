import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCalendarMonthGrid,
  buildSanitizedAppointmentPayload,
  buildSanitizedClaimPayload,
  buildSanitizedSupplyPayload,
  computeDashboardKpis,
  filterPatientQueue,
  formatInr,
  getPatientInitials,
  shiftDateKey,
} from './dashboardMetrics';
import { BLUEPRINT_LIMITS, type AppointmentRecord } from '../types/dashboard';

const sampleAppointments: AppointmentRecord[] = [
  {
    id: 'apt-1',
    ownerId: 'doc-1',
    clinicId: 'aurelia-mumbai',
    refId: 'ONX-AC-1001',
    patientName: 'Ayesha Chowdhury',
    phone: '+91 98201 11223',
    email: 'ayesha@example.com',
    treatment: 'Teeth Whitening',
    preferredTime: '11:00 AM',
    dateKey: '2026-11-27',
    slotTime: '11:00 AM',
    status: 'booked',
    queueNumber: 48,
    isNewPatient: true,
    recallStatus: 'none',
    recallDraft: '',
    source: 'front-desk',
    notes: '',
  },
  {
    id: 'apt-2',
    ownerId: 'doc-1',
    clinicId: 'aurelia-mumbai',
    refId: 'ONX-LJ-1002',
    patientName: 'Liam Johnson',
    phone: '+91 98201 22334',
    email: 'liam@example.com',
    treatment: 'Shade Assessment',
    preferredTime: '12:15 PM',
    dateKey: '2026-11-27',
    slotTime: '12:15 PM',
    status: 'waiting',
    queueNumber: 49,
    isNewPatient: false,
    recallStatus: 'drafted',
    recallDraft: 'Hi Liam, Thursday 3:15 PM is open with Dr. Ananya Deshmukh!',
    source: 'recall-agent',
    notes: '',
  },
  {
    id: 'apt-3',
    ownerId: 'doc-1',
    clinicId: 'aurelia-mumbai',
    refId: 'ONX-MP-1003',
    patientName: 'Maya Patel',
    phone: '+91 98201 33445',
    email: 'maya@example.com',
    treatment: 'Dental implants',
    preferredTime: '02:30 PM',
    dateKey: '2026-11-27',
    slotTime: '02:30 PM',
    status: 'completed',
    queueNumber: 46,
    isNewPatient: true,
    recallStatus: 'sent',
    recallDraft: 'Follow-up scheduled.',
    source: 'dashboard',
    notes: '',
  },
  {
    id: 'apt-4',
    ownerId: 'doc-1',
    clinicId: 'aurelia-mumbai',
    refId: 'ONX-RK-1004',
    patientName: 'Rohan Kulkarni',
    phone: '+91 98201 44556',
    email: '',
    treatment: 'Checkup',
    preferredTime: '05:00 PM',
    dateKey: '2026-11-26',
    slotTime: '05:00 PM',
    status: 'canceled',
    queueNumber: 45,
    isNewPatient: false,
    recallStatus: 'none',
    recallDraft: '',
    source: 'front-desk',
    notes: 'Rescheduling next week',
  },
];

test('computeDashboardKpis calculates live counts, deltas, and rates accurately', () => {
  const kpis = computeDashboardKpis(
    sampleAppointments,
    {
      ownerId: 'doc-1',
      clinicId: 'aurelia-mumbai',
      seeded: true,
      dailySlotCapacity: 10,
      weeklyNewPatientTarget: 4,
      aiCallsAnswered: 286,
      aiCallDeltaPct: 24.11,
      hoursSaved: 163,
      staffCostSavedInr: 485000,
      noShowsPrevented: 37,
    },
    '2026-11-27'
  );

  assert.equal(kpis.newPatients, 2);
  assert.equal(kpis.weeklyTargetPct, 50);
  assert.equal(kpis.appointmentsToday, 3);
  assert.equal(kpis.scheduleUtilizationPct, 30);
  assert.equal(kpis.appointmentsCanceled, 1);
  assert.equal(kpis.cancellationRatePct, 25);
  assert.equal(kpis.pendingRecallsCount, 2);
  assert.equal(kpis.completedTotal, 1);
});

test('filterPatientQueue filters by status tab and search query sorted by queueNumber', () => {
  const all = filterPatientQueue(sampleAppointments, 'all', '');
  assert.deepEqual(
    all.map((a) => a.queueNumber),
    [46, 48, 49]
  );

  const waiting = filterPatientQueue(sampleAppointments, 'waiting', '');
  assert.equal(waiting.length, 1);
  assert.equal(waiting[0].patientName, 'Liam Johnson');

  const search = filterPatientQueue(sampleAppointments, 'all', 'whitening');
  assert.equal(search.length, 1);
  assert.equal(search[0].patientName, 'Ayesha Chowdhury');
});

test('buildCalendarMonthGrid aggregates per-day slot counts for Monday-first calendar', () => {
  const grid = buildCalendarMonthGrid(2026, 10, sampleAppointments); // November 2026
  const nov27 = grid.find((cell) => cell.dateKey === '2026-11-27');
  assert.ok(nov27);
  assert.equal(nov27.totalBooked, 3);
  assert.equal(nov27.completed, 1);
  assert.equal(nov27.waiting, 1);
  assert.equal(nov27.canceled, 0);

  const nov26 = grid.find((cell) => cell.dateKey === '2026-11-26');
  assert.ok(nov26);
  assert.equal(nov26.canceled, 1);
});

test('sanitizers enforce firebase-blueprint.json max lengths and regex patterns', () => {
  const apt = buildSanitizedAppointmentPayload({
    ownerId: 'user$invalid/id',
    clinicId: 'aurelia mumbai!',
    patientName: 'A'.repeat(160),
    phone: '+91 98201 11223',
    treatment: 'B'.repeat(150),
    dateKey: 'invalid-date',
    recallDraft: 'C'.repeat(600),
    notes: 'D'.repeat(700),
  });

  assert.ok(BLUEPRINT_LIMITS.idPattern.test(apt.ownerId));
  assert.ok(BLUEPRINT_LIMITS.idPattern.test(apt.clinicId));
  assert.ok(BLUEPRINT_LIMITS.dateKeyPattern.test(apt.dateKey));
  assert.equal(apt.patientName.length, BLUEPRINT_LIMITS.nameMax);
  assert.equal(apt.treatment.length, BLUEPRINT_LIMITS.treatmentMax);
  assert.equal(apt.recallDraft.length, BLUEPRINT_LIMITS.recallDraftMax);
  assert.equal(apt.notes.length, BLUEPRINT_LIMITS.notesMax);

  const claim = buildSanitizedClaimPayload({
    ownerId: 'doc-1',
    clinicId: 'aurelia-mumbai',
    patientName: 'Maya Patel',
    procedure: 'Single implant',
    insurer: 'HDFC Ergo',
    amountInr: -500,
  });
  assert.equal(claim.amountInr, 0);

  const supply = buildSanitizedSupplyPayload({
    ownerId: 'doc-1',
    clinicId: 'aurelia-mumbai',
    itemName: 'Nitrile Gloves',
    category: 'Consumables',
    quantity: 4,
    minThreshold: 10,
    unit: 'boxes',
    supplier: 'Dentalkart Pro',
  });
  assert.equal(supply.status, 'low-stock');
});

test('utility formatters handle INR, initials, and date shifts cleanly', () => {
  assert.equal(formatInr(485000), '₹4,85,000');
  assert.equal(getPatientInitials('Dr. Ananya Deshmukh'), 'DD');
  assert.equal(getPatientInitials('Ayesha Chowdhury'), 'AC');
  assert.equal(shiftDateKey('2026-11-27', -1), '2026-11-26');
});
