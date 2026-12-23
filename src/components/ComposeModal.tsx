'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';

import {
  createLetter,
  createLetterSchema,
  LETTER_BODY_MAX,
  LETTER_SURFACES,
  SENDER_ALIAS_MAX,
  SURFACE_META,
  type LetterSurface,
} from '@/lib/letters';

const COOLDOWN_SECONDS = 15;

interface ComposeModalProps {
  open: boolean;
  onClose: () => void;
  onPublished?: () => void;
}

export function ComposeModal({ open, onClose, onPublished }: ComposeModalProps) {
  const [surface, setSurface] = useState<LetterSurface>('sand');
  const [body, setBody] = useState('');
  const [senderAlias, setSenderAlias] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const focusTimer = window.setTimeout(() => textareaRef.current?.focus(), 60);
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (!open) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || cooldown > 0) {
      return;
    }

    setError(null);
    const parsed = createLetterSchema.safeParse({
      body,
      category: 'random',
      senderAlias,
      surface,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? 'Write a little more before leaving it.',
      );
      return;
    }

    setSubmitting(true);
    try {
      await createLetter(parsed.data);
      setBody('');
      setSenderAlias('');
      setCooldown(COOLDOWN_SECONDS);
      onPublished?.();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save right now. Try again in a moment.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Leave an anonymous note"
      className="modal-scrim fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className={`slab-focus letter-surface-${surface} relative w-full max-w-[540px] rounded-2xl p-6 text-[var(--ink-on-slab)] sm:p-8`}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono-meta text-xs text-[var(--ink-on-slab-muted)]">
            anonymous note
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close composer"
            className="control-flat cursor-pointer rounded-full p-1 text-[var(--ink-on-slab-muted)] hover:text-[var(--ink-on-slab)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <label htmlFor="compose-note-body" className="sr-only">
          Your note
        </label>
        <textarea
          ref={textareaRef}
          id="compose-note-body"
          name="body"
          rows={5}
          maxLength={LETTER_BODY_MAX}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="write anything before 2026 ends."
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'compose-error' : 'compose-counter'}
          className="mt-4 w-full resize-none bg-transparent text-lg leading-relaxed text-[var(--ink-on-slab)] placeholder:text-[var(--ink-on-slab-muted)] focus:outline-none sm:text-[1.2rem]"
        />

        <div className="hairline-slab-t mt-5 flex flex-wrap items-center justify-between gap-4 pt-4">
          <div className="flex flex-wrap items-center gap-4">
            <input
              id="compose-alias"
              name="senderAlias"
              type="text"
              maxLength={SENDER_ALIAS_MAX}
              value={senderAlias}
              onChange={(event) => setSenderAlias(event.target.value)}
              placeholder="anonymous"
              aria-label="Optional signature"
              className="w-32 bg-transparent text-sm text-[var(--ink-on-slab-soft)] placeholder:text-[var(--ink-on-slab-muted)] focus:outline-none sm:w-40"
            />

            <fieldset className="flex items-center gap-2">
              <legend className="sr-only">Note tone</legend>
              {LETTER_SURFACES.map((swatch) => {
                const active = surface === swatch;
                return (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setSurface(swatch)}
                    aria-label={`${SURFACE_META[swatch].label.toLowerCase()} tone`}
                    aria-pressed={active}
                    style={{ background: SURFACE_META[swatch].cssVar }}
                    className={`control-flat h-5 w-5 cursor-pointer rounded-full border ${
                      active
                        ? 'scale-115 border-[var(--ink-on-slab)]'
                        : 'border-black/20 hover:border-black/50'
                    }`}
                  />
                );
              })}
            </fieldset>
          </div>

          <div className="flex items-center gap-3">
            <span
              id="compose-counter"
              className="font-mono-meta text-xs text-[var(--ink-on-slab-muted)]"
            >
              {body.length}/{LETTER_BODY_MAX}
            </span>
            <button
              type="submit"
              disabled={submitting || cooldown > 0}
              className="btn-slab control-flat cursor-pointer rounded-full px-5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? 'sending'
                : cooldown > 0
                  ? `${cooldown}s`
                  : 'leave it'}
            </button>
          </div>
        </div>

        {error ? (
          <p
            id="compose-error"
            role="alert"
            className="mt-4 rounded-xl bg-[var(--accent-danger-bg)] px-3.5 py-2 text-xs text-[var(--accent-danger)]"
          >
            {error}
          </p>
        ) : null}
      </form>
    </div>
  );
}
