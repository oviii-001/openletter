'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { X } from 'lucide-react';

import { BackgroundRippleEffect } from '@/components/BackgroundRippleEffect';
import { CreateNoteForm } from '@/components/CreateNoteForm';
import { MessageThread } from '@/components/MessageThread';
import { OwnerAuthButton } from '@/components/OwnerAuthButton';
import { getFirebaseAuth, isOwnerEmail } from '@/lib/firebase';
import { subscribeToLetters, type Letter } from '@/lib/letters';

type AccentTheme = 'sky' | 'sage' | 'rose';

const ACCENT_OPTIONS: ReadonlyArray<{ id: AccentTheme; label: string }> = [
  { id: 'sky', label: 'Sky theme' },
  { id: 'sage', label: 'Sage theme' },
  { id: 'rose', label: 'Rose theme' },
];

const OVI_PHOTOS = [
  {
    src: '/images/ovi-1.jpg',
    alt: 'Ismam Hasan Ovi at sunset on campus',
    caption: 'nov 5, 2026',
  },
  {
    src: '/images/ovi-2.jpg',
    alt: 'Ismam Hasan Ovi at the cinema in December 2026',
    caption: 'dec 22, 2026',
  },
  {
    src: '/images/ovi-3.jpg',
    alt: 'Portrait of Ismam Hasan Ovi in November 2026',
    caption: 'nov 18, 2026',
  },
] as const;

export function OpenletterApp() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [wallError, setWallError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [accent, setAccent] = useState<AccentTheme>('sky');
  const [copied, setCopied] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<(typeof OVI_PHOTOS)[number] | null>(
    null,
  );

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

  useEffect(() => {
    if (!lightboxPhoto) {
      return;
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setLightboxPhoto(null);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxPhoto]);

  const isOwner = Boolean(user && isOwnerEmail(user.email, user.emailVerified));

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-[var(--canvas-bg)] text-[var(--ink-primary)]">
      <BackgroundRippleEffect />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 pt-6 pb-16 sm:px-6 sm:pt-8">
        {/* Minimal header bar */}
        <header className="flex items-center justify-between gap-4 pb-10">
          <span className="font-mono-meta text-xs font-medium text-[var(--ink-secondary)]">
            openletter
          </span>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5" role="group" aria-label="Accent color">
              {ACCENT_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setAccent(option.id)}
                  aria-label={option.label}
                  aria-pressed={accent === option.id}
                  className={`swatch-${option.id} control-flat h-3.5 w-3.5 cursor-pointer rounded-full border ${
                    accent === option.id
                      ? 'scale-115 border-[var(--ink-primary)]'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-muted)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline"
            >
              {copied ? 'copied' : 'copy link'}
            </button>

            <OwnerAuthButton
              user={user}
              authReady={authReady || !getFirebaseAuth()}
              onAuthError={setAuthError}
            />
          </div>
        </header>

        {authError ? (
          <p
            role="alert"
            className="mb-6 rounded-2xl bg-[var(--accent-danger-bg)] px-4 py-2.5 text-xs text-[var(--accent-danger)]"
          >
            {authError}
          </p>
        ) : null}

        <main className="flex flex-1 flex-col gap-8">
          {/* Profile heading + 3 real Google Photos */}
          <section className="flex flex-col gap-5">
            <div>
              <p className="font-mono-meta text-xs text-[var(--ink-muted)]">
                dec 24, 2026
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[var(--ink-primary)] sm:text-4xl">
                Leave a note for Ismam Hasan Ovi
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                2026 is almost over. Everything here stays anonymous and appears on the open wall.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {OVI_PHOTOS.map((photo) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="control-flat group relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 640px) 33vw, 210px"
                    unoptimized
                    className="object-cover object-top"
                  />
                </button>
              ))}
            </div>
          </section>

          {/* Anonymous composer */}
          <section aria-label="Write a note">
            <CreateNoteForm />
          </section>

          {/* Live conversational bubble wall */}
          <section aria-label="Public notes" className="pt-2">
            {loading ? (
              <div aria-live="polite" className="flex flex-col gap-5 py-4">
                <div className="bubble-incoming h-20 w-4/5 rounded-t-[1.15rem] rounded-r-[1.15rem] rounded-bl-[0.25rem] opacity-50" />
                <div className="bubble-reply ml-auto h-16 w-2/3 rounded-t-[1.15rem] rounded-l-[1.15rem] rounded-br-[0.25rem] opacity-40" />
              </div>
            ) : null}

            {!loading && wallError ? (
              <p
                role="alert"
                className="rounded-2xl bg-[var(--accent-danger-bg)] p-4 text-sm text-[var(--accent-danger)]"
              >
                {wallError}
              </p>
            ) : null}

            {!loading && !wallError && letters.length === 0 ? (
              <div className="composer-surface rounded-2xl p-8 text-center">
                <p className="text-sm font-medium text-[var(--ink-primary)]">
                  No notes yet.
                </p>
                <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                  Be the first to leave something before 2026 ends.
                </p>
              </div>
            ) : null}

            {!loading && !wallError && letters.length > 0 ? (
              <div className="flex flex-col">
                {letters.map((letter) => (
                  <MessageThread
                    key={letter.id}
                    letter={letter}
                    isOwner={isOwner}
                  />
                ))}
              </div>
            ) : null}
          </section>
        </main>

        <footer className="mt-16 border-t border-[var(--border-hairline)] pt-6">
          <p className="font-mono-meta text-xs text-[var(--ink-muted)]">
            openletter, december 24, 2026
          </p>
        </footer>
      </div>

      {/* Flat photo lightbox */}
      {lightboxPhoto ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.alt}
          onClick={() => setLightboxPhoto(null)}
          className="lightbox-scrim fixed inset-0 z-50 flex items-center justify-center p-5"
        >
          <div
            className="relative w-full max-w-md"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close photo"
              className="control-flat absolute -top-10 right-0 cursor-pointer text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)]">
              <Image
                src={lightboxPhoto.src}
                alt={lightboxPhoto.alt}
                fill
                sizes="448px"
                unoptimized
                className="object-cover object-top"
              />
            </div>
            <p className="font-mono-meta mt-3 text-center text-xs text-[var(--ink-muted)]">
              {lightboxPhoto.caption}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
