'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';

import { BackgroundRippleEffect } from '@/components/BackgroundRippleEffect';
import { CreateNoteForm } from '@/components/CreateNoteForm';
import { FloatingHeader, type AccentTheme } from '@/components/FloatingHeader';
import { NoteTile } from '@/components/NoteTile';
import { getFirebaseAuth, isOwnerEmail } from '@/lib/firebase';
import { subscribeToLetters, type Letter } from '@/lib/letters';

export function OpenletterApp() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [wallError, setWallError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [accent, setAccent] = useState<AccentTheme>('red');

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accent);
  }, [accent]);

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
    <div className="relative min-h-screen bg-[var(--canvas-bg)] text-[var(--ink-primary)]">
      <BackgroundRippleEffect />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 pt-4 pb-16 sm:px-8">
        <FloatingHeader
          accent={accent}
          onAccentChange={setAccent}
          user={user}
          authReady={authReady || !getFirebaseAuth()}
          onAuthError={setAuthError}
        />

        {authError ? (
          <p
            role="alert"
            className="mx-auto mb-6 max-w-md rounded-2xl bg-[var(--accent-danger-bg)] px-4 py-2.5 text-center text-xs text-[var(--accent-danger)]"
          >
            {authError}
          </p>
        ) : null}

        <main className="grid flex-1 grid-cols-1 items-start gap-10 lg:grid-cols-[370px_minmax(0,1fr)] lg:gap-12">
          {/* Left sticky column: identity + composer */}
          <aside className="flex flex-col gap-6 lg:sticky lg:top-24">
            <div>
              <p className="font-mono-meta text-xs text-[var(--ink-muted)]">
                dec 24, 2026
                {!loading && !wallError
                  ? `, ${letters.length} ${letters.length === 1 ? 'note' : 'notes'}`
                  : ''}
              </p>
              <h1 className="mt-2.5 text-3xl leading-[1.08] font-semibold tracking-[-0.04em] text-[var(--ink-primary)] sm:text-[2.45rem]">
                Leave a note for Ismam Hasan Ovi
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                2026 is almost over. Everything here stays anonymous and appears on the open wall.
              </p>
            </div>

            <CreateNoteForm />
          </aside>

          {/* Right column: 2-column architectural note grid */}
          <section aria-label="Public notes" className="min-w-0">
            {loading ? (
              <div aria-live="polite" className="columns-1 gap-4 sm:columns-2">
                <div className="note-tile mb-4 h-36 break-inside-avoid rounded-2xl opacity-55" />
                <div className="note-tile mb-4 h-48 break-inside-avoid rounded-2xl opacity-45" />
                <div className="note-tile mb-4 h-28 break-inside-avoid rounded-2xl opacity-35" />
              </div>
            ) : null}

            {!loading && wallError ? (
              <p
                role="alert"
                className="rounded-2xl bg-[var(--accent-danger-bg)] p-5 text-sm text-[var(--accent-danger)]"
              >
                {wallError}
              </p>
            ) : null}

            {!loading && !wallError && letters.length === 0 ? (
              <div className="note-tile rounded-2xl p-10 text-center">
                <p className="text-sm font-medium text-[var(--ink-primary)]">
                  The wall is empty.
                </p>
                <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                  Be the first to leave a note before 2026 ends.
                </p>
              </div>
            ) : null}

            {!loading && !wallError && letters.length > 0 ? (
              <div className="columns-1 gap-4 sm:columns-2">
                {letters.map((letter) => (
                  <NoteTile
                    key={letter.id}
                    letter={letter}
                    isOwner={isOwner}
                  />
                ))}
              </div>
            ) : null}
          </section>
        </main>

        <footer className="mt-16 flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono-meta text-[var(--ink-muted)]">
            openletter, december 24, 2026
          </p>
          <p className="font-mono-meta text-[var(--ink-muted)]">
            made by{' '}
            <a
              href="https://ismam-hasan-ovi.web.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="control-flat text-[var(--ink-secondary)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline"
            >
              Ismam Hasan Ovi
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
