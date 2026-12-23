'use client';

import { useEffect, useRef, useState } from 'react';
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
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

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

  function handleComposeClick() {
    const section = document.getElementById('compose');
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      composerRef.current?.focus();
    }, 250);
  }

  return (
    <div id="top" className="min-h-screen bg-[var(--paper-ground)]">
      <Masthead
        letterCount={loading || wallError ? null : letters.length}
        user={user}
        authReady={authReady || !getFirebaseAuth()}
        authError={authError}
        onAuthError={setAuthError}
        onComposeClick={handleComposeClick}
      />

      <main>
        <LetterComposer textareaRef={composerRef} />
        <LetterWall
          letters={letters}
          loading={loading}
          error={wallError}
          isOwner={isOwner}
        />
      </main>

      <footer className="border-t border-[var(--hairline)] bg-[var(--paper-elevated)]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-5 py-8 text-sm text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span className="font-display text-xl text-[var(--ink-primary)]">
            Openletter
          </span>
          <span>Collected for Ismam Hasan Ovi at the close of 2026</span>
        </div>
      </footer>
    </div>
  );
}
