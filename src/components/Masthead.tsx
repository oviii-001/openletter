'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { User } from 'firebase/auth';

import { OwnerAuthButton } from '@/components/OwnerAuthButton';

interface MastheadProps {
  user: User | null;
  authReady: boolean;
  authError: string | null;
  onAuthError: (message: string | null) => void;
}

export function Masthead({
  user,
  authReady,
  authError,
  onAuthError,
}: MastheadProps) {
  const [copied, setCopied] = useState(false);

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
    <header className="mx-auto max-w-[1140px] px-5 pt-6 pb-8 sm:px-8 sm:pt-8">
      <div className="flex items-center justify-end gap-5">
        <button
          type="button"
          onClick={handleCopyLink}
          className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-canvas-muted)] underline-offset-4 hover:text-[var(--ink-canvas)] hover:underline"
        >
          {copied ? 'copied' : 'copy link'}
        </button>

        <OwnerAuthButton
          user={user}
          authReady={authReady}
          onAuthError={onAuthError}
        />
      </div>

      {authError ? (
        <p
          role="alert"
          className="mt-4 max-w-md rounded-2xl bg-[var(--accent-danger-bg)] px-4 py-2.5 text-xs text-[var(--ink-canvas)]"
        >
          {authError}
        </p>
      ) : null}

      <div className="mt-6 grid grid-cols-1 items-end gap-8 md:mt-8 md:grid-cols-12">
        <div className="min-w-0 md:col-span-8">
          <p className="font-mono-meta text-xs text-[var(--ink-canvas-muted)]">
            dec 24, 2026
          </p>
          <h1 className="font-display mt-3 text-[clamp(3.6rem,9vw,6.8rem)] leading-[0.9] font-normal text-[var(--ink-canvas)]">
            openletter
          </h1>
          <p className="mt-5 max-w-[38ch] text-base leading-relaxed text-[var(--ink-canvas-soft)] sm:text-lg">
            2026 is almost over. leave me a note before it goes.
          </p>
        </div>

        <div className="md:col-span-4 md:justify-self-end">
          <div className="relative aspect-[4/5] w-44 overflow-hidden rounded-2xl sm:w-52 md:w-56">
            <Image
              src="/images/ovi-1.jpg"
              alt="Ismam Hasan Ovi"
              fill
              sizes="(max-width: 768px) 208px, 224px"
              priority
              unoptimized
              className="object-cover object-top"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
