'use client';

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { BibleStory } from '@/types/story';

export const YOUTUBE_SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
];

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
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let cachedAccessToken: string | null = null;
let isSigningIn = false;
let firestoreAvailable = false;

function getApp(): FirebaseApp {
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  }
  return appInstance;
}

export function getFirebaseAuth(): Auth {
  if (!authInstance) {
    authInstance = getAuth(getApp());
  }
  return authInstance;
}

export function getFirebaseDb(): Firestore {
  if (!dbInstance) {
    const configWithDb = firebaseConfig as typeof firebaseConfig & { firestoreDatabaseId?: string };
    dbInstance = configWithDb.firestoreDatabaseId
      ? getFirestore(getApp(), configWithDb.firestoreDatabaseId)
      : getFirestore(getApp());
  }
  return dbInstance;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const auth = getFirebaseAuth();
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    await getDocFromServer(doc(db, 'test', 'connection'));
    firestoreAvailable = true;
    return true;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('the client is offline') || msg.includes('PERMISSION_DENIED') || msg.includes('not found')) {
      firestoreAvailable = !msg.includes('the client is offline') && !msg.includes('not found');
    }
    return firestoreAvailable;
  }
}

export function initAuth(
  onAuthSuccess?: (user: User, token: string | null) => void,
  onAuthSignedOut?: () => void
) {
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        onAuthSuccess?.(user, null);
      }
    } else {
      cachedAccessToken = null;
      onAuthSignedOut?.();
    }
  });
}

export async function signInWithGoogleForYouTube(): Promise<{
  user: User;
  accessToken: string;
}> {
  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  for (const scope of YOUTUBE_SCOPES) {
    provider.addScope(scope);
  }
  provider.setCustomParameters({
    prompt: 'consent',
    access_type: 'online',
  });

  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google sign-in completed, but no YouTube OAuth access token was returned.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getCachedYouTubeAccessToken(): string | null {
  return cachedAccessToken;
}

export async function signOutGoogle(): Promise<void> {
  const auth = getFirebaseAuth();
  cachedAccessToken = null;
  await signOut(auth);
}

export async function syncStoryToFirestore(story: BibleStory): Promise<void> {
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const db = getFirebaseDb();
  const docPath = `users/${user.uid}/stories/${story.id}`;
  try {
    await setDoc(
      doc(db, 'users', user.uid, 'stories', story.id),
      {
        id: story.id.slice(0, 128),
        ownerId: user.uid,
        storyHash: story.storyHash.slice(0, 128),
        title: story.title.slice(0, 200),
        category: story.category.slice(0, 64),
        format: story.format,
        language: story.language,
        voice: story.voice,
        durationSeconds: story.durationSeconds,
        resolution: story.resolution.slice(0, 32),
        status: story.status,
        ...(story.youtubeVideoId ? { youtubeVideoId: story.youtubeVideoId.slice(0, 64) } : {}),
        ...(story.scheduledAt ? { scheduledAt: story.scheduledAt.slice(0, 64) } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    // Non-fatal fallback if Firestore database isn't enabled on this GCP project
    console.warn('Firestore sync skipped (using Local JSON DB):', msg);
  }
}

export async function listUserFirestoreStories(): Promise<string[]> {
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  if (!user) return [];

  const db = getFirebaseDb();
  const colPath = `users/${user.uid}/stories`;
  try {
    const q = query(collection(db, 'users', user.uid, 'stories'), where('ownerId', '==', user.uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.id);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.LIST, colPath);
    }
    return [];
  }
}

export async function deleteFirestoreStory(storyId: string): Promise<void> {
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  if (!user) return;
  const db = getFirebaseDb();
  const docPath = `users/${user.uid}/stories/${storyId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'stories', storyId));
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }
}
