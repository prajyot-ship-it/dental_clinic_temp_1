import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  BLUEPRINT_LIMITS,
  type UserProfileRecord,
  type UserRole,
} from '../types/dashboard';
import { sanitizeId, sanitizeString } from '../utils/dashboardMetrics';
import { canAccessDoctorDashboard, resolveEffectiveRole } from '../utils/authPolicy';

interface AuthContextValue {
  authReady: boolean;
  profileReady: boolean;
  user: User | null;
  profile: UserProfileRecord | null;
  role: UserRole | null;
  isDoctor: boolean;
  isAdmin: boolean;
  isSigningIn: boolean;
  authError: string | null;
  signInWithGoogle: (clinicId: string, specialty?: string) => Promise<UserRole | null>;
  signOutDoctor: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  clinicId,
  defaultSpecialty,
  children,
}: {
  clinicId: string;
  defaultSpecialty: string;
  children: React.ReactNode;
}) {
  const [authReady, setAuthReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncUserProfile = useCallback(
    async (
      firebaseUser: User,
      targetClinicId: string,
      specialty: string
    ): Promise<UserRole> => {
      const uid = firebaseUser.uid;
      const email = firebaseUser.email ?? '';
      const emailVerified = Boolean(firebaseUser.emailVerified);

      let explicitAdmin = false;
      if (emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', uid));
          explicitAdmin = adminSnap.exists();
        } catch {
          explicitAdmin = false;
        }
      }

      const userPath = `users/${uid}`;
      try {
        const userRef = doc(db, 'users', uid);
        const snap = await getDoc(userRef);

        const safeName =
          sanitizeString(
            firebaseUser.displayName || email.split('@')[0] || 'Member',
            BLUEPRINT_LIMITS.nameMax
          ) || 'Member';
        const safePhoto = sanitizeString(firebaseUser.photoURL ?? '', BLUEPRINT_LIMITS.photoUrlMax);
        const safeClinicId = sanitizeId(targetClinicId, BLUEPRINT_LIMITS.clinicIdMax);
        const safeSpecialty = sanitizeString(specialty, BLUEPRINT_LIMITS.specialtyMax);

        if (!snap.exists()) {
          const initialRole = resolveEffectiveRole({
            email,
            emailVerified,
            storedRole: 'patient',
            isExplicitAdmin: explicitAdmin,
            bootstrapAdminEmail: BOOTSTRAP_ADMIN_EMAIL,
          });

          const newProfile = {
            uid,
            email: sanitizeString(email, BLUEPRINT_LIMITS.emailMax),
            displayName: safeName,
            photoURL: safePhoto,
            role: initialRole,
            clinicId: safeClinicId,
            specialty: initialRole === 'patient' ? '' : safeSpecialty,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };

          await setDoc(userRef, newProfile);
          setProfile({
            uid: newProfile.uid,
            email: newProfile.email,
            displayName: newProfile.displayName,
            photoURL: newProfile.photoURL,
            role: initialRole,
            clinicId: newProfile.clinicId,
            specialty: newProfile.specialty,
          });
          setRole(initialRole);
          setProfileReady(true);
          return initialRole;
        } else {
          const existingData = snap.data() as UserProfileRecord;
          const effectiveRole = resolveEffectiveRole({
            email,
            emailVerified,
            storedRole: existingData.role,
            isExplicitAdmin: explicitAdmin,
            bootstrapAdminEmail: BOOTSTRAP_ADMIN_EMAIL,
          });

          const needsUpdate =
            existingData.displayName !== safeName ||
            (existingData.photoURL ?? '') !== safePhoto ||
            existingData.clinicId !== safeClinicId;

          if (needsUpdate) {
            await updateDoc(userRef, {
              displayName: safeName,
              photoURL: safePhoto,
              clinicId: safeClinicId,
              specialty:
                existingData.specialty ||
                (effectiveRole === 'patient' ? '' : safeSpecialty),
              updatedAt: serverTimestamp(),
            });
          }

          setProfile({
            ...existingData,
            displayName: safeName,
            photoURL: safePhoto,
            clinicId: safeClinicId,
            role: effectiveRole,
          });
          setRole(effectiveRole);
          setProfileReady(true);
          return effectiveRole;
        }
      } catch (error) {
        setProfileReady(true);
        handleFirestoreError(error, OperationType.WRITE, userPath);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setProfile(null);
        setRole(null);
        setProfileReady(true);
        return;
      }

      setProfileReady(false);
      syncUserProfile(firebaseUser, clinicId, defaultSpecialty).catch((err) => {
        setAuthError(err instanceof Error ? err.message : 'Could not verify account role.');
      });
    });

    return unsubscribe;
  }, [clinicId, defaultSpecialty, syncUserProfile]);

  const signInWithGoogle = useCallback(
    async (targetClinicId: string, specialty?: string): Promise<UserRole | null> => {
      setIsSigningIn(true);
      setAuthError(null);
      try {
        const result = await signInWithPopup(auth, googleProvider);
        if (result.user) {
          return await syncUserProfile(
            result.user,
            targetClinicId,
            specialty ?? defaultSpecialty
          );
        }
        return null;
      } catch (error) {
        const code = (error as { code?: string })?.code ?? '';
        if (code === 'auth/popup-closed-by-user') {
          setAuthError('Sign-in popup was closed before completing authentication.');
        } else if (code === 'auth/popup-blocked') {
          setAuthError('Browser blocked the Google sign-in popup. Please allow popups and retry.');
        } else {
          setAuthError(
            error instanceof Error ? error.message : 'Unable to sign in with Google.'
          );
        }
        return null;
      } finally {
        setIsSigningIn(false);
      }
    },
    [defaultSpecialty, syncUserProfile]
  );

  const signOutDoctor = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    setProfile(null);
    setRole(null);
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const isAdmin = role === 'admin';
  const isDoctor = canAccessDoctorDashboard(role);

  const value = useMemo<AuthContextValue>(
    () => ({
      authReady,
      profileReady,
      user,
      profile,
      role,
      isDoctor,
      isAdmin,
      isSigningIn,
      authError,
      signInWithGoogle,
      signOutDoctor,
      clearAuthError,
    }),
    [
      authReady,
      profileReady,
      user,
      profile,
      role,
      isDoctor,
      isAdmin,
      isSigningIn,
      authError,
      signInWithGoogle,
      signOutDoctor,
      clearAuthError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
