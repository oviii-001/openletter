'use client';

import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';

import {
  createLetter,
  createLetterSchema,
  LETTER_BODY_MAX,
  SENDER_ALIAS_MAX,
} from '@/lib/letters';

const COOLDOWN_SECONDS = 15;

export function CreateNoteForm() {
  const [body, setBody] = useState('');
  const [senderAlias, setSenderAlias] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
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

  async function submitNote() {
    if (submitting || cooldown > 0) {
      return;
    }

    setError(null);
    const parsed = createLetterSchema.safeParse({
      body,
      category: 'random',
      senderAlias,
      surface: 'paper',
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? 'Write a little more before sending.',
      );
      return;
    }

    setSubmitting(true);
    try {
      await createLetter(parsed.data);
      setBody('');
      setSenderAlias('');
      setSent(true);
      setCooldown(COOLDOWN_SECONDS);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to send. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitNote();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void submitNote();
    }
  }

  if (sent) {
    return (
      <div className="composer-surface flex flex-col items-center gap-2 rounded-2xl px-6 py-8 text-center">
        <p className="text-sm font-medium text-[var(--ink-primary)]">
          Your note is on the wall anonymously.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="control-flat cursor-pointer text-xs text-[var(--ink-muted)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="composer-surface rounded-2xl p-4 sm:p-5"
    >
      <label htmlFor="note-body" className="sr-only">
        Your note
      </label>
      <textarea
        id="note-body"
        name="body"
        rows={3}
        maxLength={LETTER_BODY_MAX}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={handleKeyDown}
        disabled={submitting}
        placeholder="Write something honest. It stays anonymous."
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'note-error' : 'note-counter'}
        className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
      />

      {error ? (
        <p
          id="note-error"
          role="alert"
          className="mt-2 rounded-xl bg-[var(--accent-danger-bg)] px-3 py-2 text-xs text-[var(--accent-danger)]"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
        <div className="flex items-center gap-3">
          <input
            id="note-alias"
            name="senderAlias"
            type="text"
            maxLength={SENDER_ALIAS_MAX}
            value={senderAlias}
            onChange={(event) => setSenderAlias(event.target.value)}
            placeholder="anonymous"
            aria-label="Optional alias"
            className="w-28 bg-transparent text-xs text-[var(--ink-secondary)] placeholder:text-[var(--ink-muted)] focus:outline-none sm:w-36"
          />
          <span
            id="note-counter"
            className={`font-mono-meta text-[11px] tabular-nums ${
              body.length >= LETTER_BODY_MAX
                ? 'text-[var(--accent-danger)]'
                : 'text-[var(--ink-muted)]'
            }`}
          >
            {body.length}/{LETTER_BODY_MAX}
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting || cooldown > 0}
          className="btn-accent control-flat cursor-pointer rounded-full px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        >
          {submitting
            ? 'Sending'
            : cooldown > 0
              ? `Wait ${cooldown}s`
              : 'Send anonymously'}
        </button>
      </div>
    </form>
  );
}
