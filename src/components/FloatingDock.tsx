'use client';

import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Check, LayoutGrid, Link2, Plus, Sparkles } from 'lucide-react';

import { OwnerAuthButton } from '@/components/OwnerAuthButton';

export type BoardLayoutMode = 'scatter' | 'tidy';

interface FloatingDockProps {
  layoutMode: BoardLayoutMode;
  onToggleLayout: () => void;
  onOpenCompose: () => void;
  user: User | null;
  authReady: boolean;
  onAuthError: (message: string | null) => void;
}

export function FloatingDock({
  layoutMode,
  onToggleLayout,
  onOpenCompose,
  user,
  authReady,
  onAuthError,
}: FloatingDockProps) {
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
    <nav
      aria-label="Wall controls"
      className="dock-surface fixed bottom-5 left-1/2 z-50 flex max-w-[calc(100%-24px)] -translate-x-1/2 items-center gap-1 rounded-full p-1.5"
    >
      <button
        type="button"
        onClick={onOpenCompose}
        className="dock-primary control-flat inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap sm:text-sm"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        Leave a note
      </button>

      <button
        type="button"
        onClick={onToggleLayout}
        aria-label={
          layoutMode === 'scatter'
            ? 'Tidy wall into a grid'
            : 'Scatter wall freely'
        }
        className="dock-ghost control-flat hidden cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium whitespace-nowrap md:inline-flex"
      >
        {layoutMode === 'scatter' ? (
          <>
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            Tidy
          </>
        ) : (
          <>
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Scatter
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleCopyLink}
        aria-label="Copy wall link"
        className="dock-ghost control-flat inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium whitespace-nowrap"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy link'}</span>
      </button>

      <OwnerAuthButton
        user={user}
        authReady={authReady}
        onAuthError={onAuthError}
      />
    </nav>
  );
}
