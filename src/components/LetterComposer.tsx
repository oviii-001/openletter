'use client';

import { useEffect, useState, type FormEvent, type RefObject } from 'react';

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

interface LetterComposerProps {
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  onPublished?: () => void;
}

export function LetterComposer({ textareaRef, onPublished }: LetterComposerProps) {
  const [surface, setSurface] = useState<LetterSurface>('paper');
  const [body, setBody] = useState('');
  const [senderAlias, setSenderAlias] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || cooldown > 0) {
      return;
    }

    setError(null);
    setStatusMessage(null);

    const parsed = createLetterSchema.safeParse({
      body,
      category: 'random',
      senderAlias,
      surface,
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      setError(firstIssue?.message ?? 'Write a little more before leaving it.');
      return;
    }

    setSubmitting(true);
    try {
      await createLetter(parsed.data);
      setBody('');
      setSenderAlias('');
      setStatusMessage('pinned to the wall.');
      setCooldown(COOLDOWN_SECONDS);
      onPublished?.();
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
    <section
      id="compose"
      aria-label="Leave an anonymous note"
      className="mx-auto max-w-[1140px] px-5 pb-12 sm:px-8 sm:pb-16"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className={`slab-focus letter-surface-${surface} max-w-[680px] rounded-2xl p-6 text-[var(--ink-on-slab)] sm:p-8`}
      >
        <label htmlFor="letter-body" className="sr-only">
          Your note
        </label>
        <textarea
          ref={textareaRef}
          id="letter-body"
          name="body"
          rows={4}
          maxLength={LETTER_BODY_MAX}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="write anything. it's completely anonymous."
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'letter-error' : 'letter-counter'}
          className="w-full resize-none bg-transparent text-lg leading-relaxed text-[var(--ink-on-slab)] placeholder:text-[var(--ink-on-slab-muted)] focus:outline-none sm:text-[1.2rem]"
        />

        <div className="hairline-slab-t mt-5 flex flex-wrap items-center justify-between gap-4 pt-4">
          <div className="flex flex-wrap items-center gap-4">
            <input
              id="sender-alias"
              name="senderAlias"
              type="text"
              maxLength={SENDER_ALIAS_MAX}
              value={senderAlias}
              onChange={(event) => setSenderAlias(event.target.value)}
              placeholder="anonymous"
              aria-label="Optional signature"
              className="w-36 bg-transparent text-sm text-[var(--ink-on-slab-soft)] placeholder:text-[var(--ink-on-slab-muted)] focus:outline-none sm:w-44"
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
                        ? 'border-[var(--ink-on-slab)] scale-115'
                        : 'border-black/20 hover:border-black/50'
                    }`}
                  />
                );
              })}
            </fieldset>
          </div>

          <div className="flex items-center gap-4">
            <span
              id="letter-counter"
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
            id="letter-error"
            role="alert"
            className="mt-4 rounded-xl bg-[var(--accent-danger-bg)] px-3.5 py-2 text-xs text-[var(--accent-danger)]"
          >
            {error}
          </p>
        ) : null}

        {statusMessage ? (
          <p
            role="status"
            aria-live="polite"
            className="mt-4 text-xs font-medium text-[var(--accent-ok)]"
          >
            {statusMessage}
          </p>
        ) : null}
      </form>
    </section>
  );
}
