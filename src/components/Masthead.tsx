'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { User } from 'firebase/auth';

import { OwnerAuthButton } from '@/components/OwnerAuthButton';

interface MastheadProps {
  letterCount: number | null;
  user: User | null;
  authReady: boolean;
  authError: string | null;
  onAuthError: (message: string | null) => void;
  onComposeClick: () => void;
}

export function Masthead({
  letterCount,
  user,
  authReady,
  authError,
  onAuthError,
  onComposeClick,
}: MastheadProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <header className="masthead-wash border-b border-[var(--hairline)]">
      <div className="mx-auto max-w-[1200px] px-5 pt-5 pb-10 sm:px-8 md:pb-12">
        <nav
          aria-label="Primary"
          className="flex items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4"
        >
          <a
            href="#top"
            className="font-display text-2xl leading-none text-[var(--ink-primary)] sm:text-[26px]"
          >
            Openletter
          </a>

          <div className="flex items-center gap-4">
            <a
              href="#wall"
              className="control-flat hidden text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] sm:inline-block"
            >
              Read the wall
            </a>
            <OwnerAuthButton
              user={user}
              authReady={authReady}
              onAuthError={onAuthError}
            />
          </div>
        </nav>

        {authError ? (
          <p
            role="alert"
            className="mt-3 border-l-2 border-[var(--accent-danger)] bg-[var(--accent-danger-bg)] px-3 py-2 text-sm text-[var(--accent-danger)]"
          >
            {authError}
          </p>
        ) : null}

        <div className="mt-8 grid grid-cols-1 items-end gap-8 md:mt-10 md:grid-cols-12">
          <div className="min-w-0 md:col-span-8">
            <p className="font-mono-meta mb-3 text-sm text-[var(--ink-muted)]">
              December 24, 2026 edition
            </p>
            <h1 className="font-display text-[clamp(2.8rem,6vw,4.75rem)] leading-[0.98] font-normal text-[var(--ink-primary)]">
              Leave an anonymous letter before 2026 ends.
            </h1>
            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Drop advice, a question, or a note for Ismam Hasan Ovi on the open wall.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onComposeClick}
                className="control-flat cursor-pointer bg-[var(--ink-primary)] px-6 py-3 text-sm font-medium text-[var(--paper-ground)] hover:bg-[var(--ink-secondary)]"
              >
                Write a letter
              </button>
              <a
                href="#wall"
                className="control-flat border border-[var(--ink-primary)] bg-transparent px-5 py-3 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-elevated)]"
              >
                {letterCount === null
                  ? 'Browse wall'
                  : `Browse ${letterCount} ${letterCount === 1 ? 'letter' : 'letters'}`}
              </a>
            </div>
          </div>

          <div className="flex items-end gap-4 md:col-span-4 md:justify-end">
            <div className="w-full max-w-[210px]">
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--hairline)] monogram-wash">
                {!portraitFailed ? (
                  <Image
                    src="/images/ovi-portrait.jpg"
                    alt="Portrait of Ismam Hasan Ovi"
                    fill
                    sizes="210px"
                    unoptimized
                    className="object-cover object-top"
                    onError={() => setPortraitFailed(true)}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between p-4 text-[var(--paper-ground)]">
                    <span className="font-mono-meta text-xs opacity-80">
                      Issue 2026
                    </span>
                    <span className="font-display text-6xl leading-none">
                      Ovi
                    </span>
                  </div>
                )}
              </div>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                For Ismam Hasan Ovi
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="accent-rule-gradient h-1 w-full" aria-hidden="true" />
    </header>
  );
}
