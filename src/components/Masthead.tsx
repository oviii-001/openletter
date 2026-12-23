'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { User } from 'firebase/auth';
import { Check, Link2 } from 'lucide-react';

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
  const [portraitFailed, setPortraitFailed] = useState(false);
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
    <header className="mx-auto max-w-[1120px] px-5 pt-5 pb-7 sm:px-8 sm:pt-6">
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleCopyLink}
          className="pill-soft control-flat inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
        >
          {copied ? (
            <Check className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Link2 className="h-3 w-3" aria-hidden="true" />
          )}
          {copied ? 'Copied' : 'Copy link'}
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
          className="mx-auto mt-4 max-w-md rounded-2xl bg-[var(--accent-danger-bg)] px-4 py-2.5 text-center text-xs text-[var(--accent-danger)]"
        >
          {authError}
        </p>
      ) : null}

      <div className="mx-auto mt-5 flex max-w-lg flex-col items-center text-center sm:mt-7">
        <div className="relative h-16 w-16 overflow-hidden rounded-full monogram-wash">
          {!portraitFailed ? (
            <Image
              src="/images/ovi-portrait.jpg"
              alt="Ismam Hasan Ovi"
              fill
              sizes="64px"
              unoptimized
              className="object-cover object-top"
              onError={() => setPortraitFailed(true)}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-display text-3xl leading-none text-[var(--ink-on-dark)]">
              O
            </span>
          )}
        </div>

        <h1 className="font-display mt-4 text-5xl leading-[0.95] font-normal text-[var(--ink-primary)] sm:text-6xl">
          Openletter
        </h1>
        <p className="mt-2.5 text-sm text-[var(--ink-secondary)]">
          for Ismam Hasan Ovi, before 2026 ends
        </p>
      </div>
    </header>
  );
}
