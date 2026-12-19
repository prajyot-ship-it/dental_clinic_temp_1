import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAccessDoctorDashboard,
  canManageUserRoles,
  resolveEffectiveRole,
  resolvePostLoginDestination,
} from './authPolicy';

test('resolveEffectiveRole grants admin only to verified bootstrap/explicit admins', () => {
  assert.equal(
    resolveEffectiveRole({
      email: 'ai.prajyot@gmail.com',
      emailVerified: true,
      storedRole: 'patient',
      isExplicitAdmin: false,
      bootstrapAdminEmail: 'ai.prajyot@gmail.com',
    }),
    'admin'
  );

  // Unverified spoofed email must NOT receive admin or doctor privileges
  assert.equal(
    resolveEffectiveRole({
      email: 'ai.prajyot@gmail.com',
      emailVerified: false,
      storedRole: 'doctor',
      isExplicitAdmin: true,
      bootstrapAdminEmail: 'ai.prajyot@gmail.com',
    }),
    'patient'
  );
});

test('resolveEffectiveRole respects persisted doctor role and defaults others to patient', () => {
  assert.equal(
    resolveEffectiveRole({
      email: 'dr.deshmukh@example.in',
      emailVerified: true,
      storedRole: 'doctor',
      isExplicitAdmin: false,
      bootstrapAdminEmail: 'ai.prajyot@gmail.com',
    }),
    'doctor'
  );

  assert.equal(
    resolveEffectiveRole({
      email: 'patient@example.in',
      emailVerified: true,
      storedRole: null,
      isExplicitAdmin: false,
      bootstrapAdminEmail: 'ai.prajyot@gmail.com',
    }),
    'patient'
  );
});

test('role capability predicates strictly enforce Doctor Dashboard and Admin boundaries', () => {
  assert.equal(canAccessDoctorDashboard('patient'), false);
  assert.equal(canAccessDoctorDashboard('doctor'), true);
  assert.equal(canAccessDoctorDashboard('admin'), true);
  assert.equal(canAccessDoctorDashboard(null), false);

  assert.equal(canManageUserRoles('patient'), false);
  assert.equal(canManageUserRoles('doctor'), false);
  assert.equal(canManageUserRoles('admin'), true);
});

test('resolvePostLoginDestination blocks unauthorized patients from Doctor Dashboard', () => {
  const denied = resolvePostLoginDestination('doctor', 'patient');
  assert.equal(denied.allowed, false);
  assert.equal(denied.targetView, 'front-desk');
  assert.ok(denied.denialReason && denied.denialReason.includes('Patient access'));

  const doctorOk = resolvePostLoginDestination('doctor', 'doctor');
  assert.equal(doctorOk.allowed, true);
  assert.equal(doctorOk.targetView, 'dashboard');

  const patientOk = resolvePostLoginDestination('patient', 'patient');
  assert.equal(patientOk.allowed, true);
  assert.equal(patientOk.targetView, 'front-desk');
});
