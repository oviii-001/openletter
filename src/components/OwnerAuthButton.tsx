'use client';

import { useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { KeyRound, LogOut } from 'lucide-react';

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
      onAuthError('Firebase Auth is not configured in .env.local.');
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
    return (
      <span className="text-sm text-[var(--ink-muted)]" aria-live="polite">
        Loading
      </span>
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-[var(--ink-secondary)]">
          {isOwner ? 'Owner mode' : 'Owner-only controls'}
        </span>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={busy}
          className="control-flat inline-flex cursor-pointer items-center gap-1.5 border border-[var(--hairline)] bg-[var(--paper-elevated)] px-3 py-1.5 text-sm text-[var(--ink-primary)] hover:border-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign out
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={busy}
      className="control-flat inline-flex cursor-pointer items-center gap-1.5 border border-[var(--hairline)] bg-transparent px-3 py-1.5 text-sm text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-50"
    >
      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
      Owner sign in
    </button>
  );
}
