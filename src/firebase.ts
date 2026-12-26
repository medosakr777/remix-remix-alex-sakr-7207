import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, User, deleteUser, getAuth, reauthenticateWithPopup } from 'firebase/auth';
import {
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { sanitizeHttpsUrl } from './utils/security';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeDisplayName(raw: string | null | undefined, email: string): string {
  const base = (raw || email.split('@')[0] || 'User').trim();
  const clamped = base.slice(0, 60);
  return clamped.length >= 1 ? clamped : 'User';
}

/**
 * Registers or updates the signed-in user's private profile at /users/{uid}.
 * Strictly matches firebase-blueprint.json bounds and skips no-op writes.
 */
export async function syncUserProfile(user: User): Promise<void> {
  if (!user.uid || !VALID_ID_RE.test(user.uid) || user.uid.length > 128) return;
  if (!user.emailVerified || !user.email || !EMAIL_RE.test(user.email)) return;
  if (!auth.currentUser || auth.currentUser.uid !== user.uid) return;

  try {
    await user.getIdToken();
  } catch {
    return;
  }

  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const safeName = sanitizeDisplayName(user.displayName, user.email);
  const safeEmail = user.email.trim().slice(0, 160);
  const safePhoto = sanitizeHttpsUrl(user.photoURL, 512);

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!existingSnap.exists()) {
    const createPayload: Record<string, unknown> = {
      uid: user.uid,
      displayName: safeName,
      email: safeEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (safePhoto) {
      createPayload.photoURL = safePhoto;
    }
    try {
      await setDoc(ref, createPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
    return;
  }

  const data = existingSnap.data();
  const nameChanged = data?.displayName !== safeName;
  const photoChanged = (data?.photoURL || '') !== (safePhoto || '');
  if (!nameChanged && !photoChanged) return;

  const updatePayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (nameChanged) updatePayload.displayName = safeName;
  if (photoChanged) {
    updatePayload.photoURL = safePhoto ?? deleteField();
  }

  try {
    await updateDoc(ref, updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

const RECENT_LOGIN_WINDOW_MS = 4 * 60 * 1000;

/**
 * Permanently deletes the signed-in user's Firestore profile doc and Firebase Auth account.
 * Re-authenticates first if the session is older than a few minutes so the Firestore record
 * is never orphaned or deleted if Firebase rejects deleteUser with requires-recent-login.
 */
export async function deleteUserAccount(user: User): Promise<void> {
  if (!user.uid || !VALID_ID_RE.test(user.uid) || user.uid.length > 128) return;

  const hasGoogleProvider = user.providerData.some((p) => p.providerId === 'google.com');
  const lastSignInMs = user.metadata.lastSignInTime
    ? Date.parse(user.metadata.lastSignInTime)
    : 0;
  if (hasGoogleProvider && (!lastSignInMs || Date.now() - lastSignInMs > RECENT_LOGIN_WINDOW_MS)) {
    await reauthenticateWithPopup(user, googleProvider);
  }

  if (user.emailVerified) {
    const path = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);
    try {
      await deleteDoc(ref);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
  await deleteUser(user);
}
