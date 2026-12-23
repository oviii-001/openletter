'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';

import { LetterComposer } from '@/components/LetterComposer';
import { LetterWall } from '@/components/LetterWall';
import { Masthead } from '@/components/Masthead';
import { getFirebaseAuth, isOwnerEmail } from '@/lib/firebase';
import { subscribeToLetters, type Letter } from '@/lib/letters';

export function OpenletterApp() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [wallError, setWallError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToLetters(
      (nextLetters) => {
        setLetters(nextLetters);
        setWallError(null);
        setLoading(false);
      },
      (error) => {
        setWallError(error.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const isOwner = Boolean(user && isOwnerEmail(user.email, user.emailVerified));

  return (
    <div id="top" className="wall-canvas min-h-screen">
      <Masthead
        user={user}
        authReady={authReady || !getFirebaseAuth()}
        authError={authError}
        onAuthError={setAuthError}
      />

      <main>
        <LetterComposer />
        <LetterWall
          letters={letters}
          loading={loading}
          error={wallError}
          isOwner={isOwner}
        />
      </main>

      <footer className="px-5 pt-4 pb-10 text-center">
        <p className="font-mono-meta text-xs text-[var(--ink-muted)]">
          december 24, 2026
        </p>
      </footer>
    </div>
  );
}
