'use client';

import { useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';

import {
  createGoogleProvider,
  getFirebaseAuth,
  isOwnerEmail,
} from '@/lib/firebase';

interface OwnerAuthButtonProps {
  user: User | null;
  authReady: boolean;
  onAuthError: (message: string | null) => void;
}

export function OwnerAuthButton({
  user,
  authReady,
  onAuthError,
}: OwnerAuthButtonProps) {
  const [busy, setBusy] = useState(false);

  const isOwner = Boolean(user && isOwnerEmail(user.email, user.emailVerified));

  async function handleSignIn() {
    const auth = getFirebaseAuth();
    if (!auth) {
      onAuthError('Firebase Auth is not configured.');
      return;
    }

    setBusy(true);
    onAuthError(null);
    try {
      const credential = await signInWithPopup(auth, createGoogleProvider());
      if (!isOwnerEmail(credential.user.email, credential.user.emailVerified)) {
        await signOut(auth);
        onAuthError('Owner account only.');
      }
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      if (code !== 'auth/popup-closed-by-user') {
        onAuthError(
          'Could not sign in. Confirm Google Sign-In is enabled in Firebase Console.',
        );
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    const auth = getFirebaseAuth();
    if (!auth) {
      return;
    }

    setBusy(true);
    onAuthError(null);
    try {
      await signOut(auth);
    } finally {
      setBusy(false);
    }
  }

  if (!authReady) {
    return null;
  }

  if (user) {
    return (
      <button
        type="button"
        onClick={handleSignOut}
        disabled={busy}
        className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-secondary)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline disabled:opacity-50"
      >
        {isOwner ? 'sign out' : 'guest'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={busy}
      className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-muted)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline disabled:opacity-50"
    >
      ovi
    </button>
  );
}
