'use client';

import { useState } from 'react';
import type { User } from 'firebase/auth';

import { OwnerAuthButton } from '@/components/OwnerAuthButton';

export type AccentTheme = 'sky' | 'sage' | 'rose';

const ACCENT_OPTIONS: ReadonlyArray<{ id: AccentTheme; label: string }> = [
  { id: 'sky', label: 'Sky theme' },
  { id: 'sage', label: 'Sage theme' },
  { id: 'rose', label: 'Rose theme' },
];

interface FloatingHeaderProps {
  accent: AccentTheme;
  onAccentChange: (accent: AccentTheme) => void;
  user: User | null;
  authReady: boolean;
  onAuthError: (message: string | null) => void;
}

export function FloatingHeader({
  accent,
  onAccentChange,
  user,
  authReady,
  onAuthError,
}: FloatingHeaderProps) {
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
    <header className="sticky top-4 z-40 mx-auto mb-10 flex w-fit max-w-[calc(100%-24px)] items-center gap-4 rounded-full px-5 py-2.5 floating-pill sm:gap-6">
      <span className="font-mono-meta text-xs font-medium text-[var(--ink-primary)] whitespace-nowrap">
        openletter
      </span>

      <span className="h-3.5 w-px bg-[var(--border-subtle)]" aria-hidden="true" />

      <div className="flex items-center gap-2" role="group" aria-label="Accent color">
        {ACCENT_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onAccentChange(option.id)}
            aria-label={option.label}
            aria-pressed={accent === option.id}
            className={`swatch-${option.id} control-flat h-3.5 w-3.5 cursor-pointer rounded-full border ${
              accent === option.id
                ? 'scale-115 border-[var(--ink-primary)]'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          />
        ))}
      </div>

      <span className="h-3.5 w-px bg-[var(--border-subtle)]" aria-hidden="true" />

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleCopyLink}
          className="control-flat cursor-pointer font-mono-meta text-xs whitespace-nowrap text-[var(--ink-muted)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline"
        >
          {copied ? 'copied' : 'copy link'}
        </button>

        <OwnerAuthButton
          user={user}
          authReady={authReady}
          onAuthError={onAuthError}
        />
      </div>
    </header>
  );
}
