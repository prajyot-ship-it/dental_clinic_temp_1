import type { UserRole } from '../types/dashboard';

export type PortalIntent = 'patient' | 'doctor';

export interface PostLoginResolution {
  allowed: boolean;
  targetView: 'front-desk' | 'dashboard';
  denialReason?: string;
}

export function resolveEffectiveRole(params: {
  email: string | null | undefined;
  emailVerified: boolean;
  storedRole?: UserRole | null;
  isExplicitAdmin: boolean;
  bootstrapAdminEmail: string;
}): UserRole {
  const normalizedEmail = (params.email ?? '').trim().toLowerCase();
  const isBootstrapAdmin =
    params.emailVerified &&
    normalizedEmail.length > 0 &&
    normalizedEmail === params.bootstrapAdminEmail.trim().toLowerCase();

  if (isBootstrapAdmin || (params.emailVerified && params.isExplicitAdmin)) {
    return 'admin';
  }
  if (params.emailVerified && (params.storedRole === 'admin' || params.storedRole === 'doctor')) {
    return params.storedRole;
  }
  return 'patient';
}

export function canAccessDoctorDashboard(role: UserRole | null | undefined): boolean {
  return role === 'doctor' || role === 'admin';
}

export function canManageUserRoles(role: UserRole | null | undefined): boolean {
  return role === 'admin';
}

export function resolvePostLoginDestination(
  intent: PortalIntent,
  effectiveRole: UserRole
): PostLoginResolution {
  if (intent === 'doctor') {
    if (canAccessDoctorDashboard(effectiveRole)) {
      return { allowed: true, targetView: 'dashboard' };
    }
    return {
      allowed: false,
      targetView: 'front-desk',
      denialReason:
        'Your account currently has Patient access. Ask the clinic administrator to authorize Doctor privileges, or continue into the Patient Front Desk.',
    };
  }
  return { allowed: true, targetView: 'front-desk' };
}
