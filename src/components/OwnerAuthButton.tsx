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
      await signInWithPopup(auth, createGoogleProvider());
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
      <div className="flex items-center gap-4">
        <span className="font-mono-meta text-xs text-[var(--ink-canvas-soft)]">
          {isOwner ? 'owner' : 'guest'}
        </span>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={busy}
          className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-canvas-muted)] underline-offset-4 hover:text-[var(--ink-canvas)] hover:underline disabled:opacity-50"
        >
          sign out
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={busy}
      className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-canvas-muted)] underline-offset-4 hover:text-[var(--ink-canvas)] hover:underline disabled:opacity-50"
    >
      ovi
    </button>
  );
}
