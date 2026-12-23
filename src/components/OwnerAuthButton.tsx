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
    return null;
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <span className="pill-soft rounded-full px-3 py-1.5 text-xs font-medium">
          {isOwner ? 'Owner mode' : 'View only'}
        </span>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={busy}
          className="pill-soft control-flat inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut className="h-3 w-3" aria-hidden="true" />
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
      className="pill-soft control-flat inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
    >
      <KeyRound className="h-3 w-3" aria-hidden="true" />
      Owner
    </button>
  );
}
