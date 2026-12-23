'use client';

import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { Send } from 'lucide-react';

import {
  CATEGORY_META,
  createLetter,
  createLetterSchema,
  LETTER_BODY_MAX,
  LETTER_CATEGORIES,
  LETTER_SURFACES,
  SENDER_ALIAS_MAX,
  SURFACE_META,
  type LetterCategory,
  type LetterSurface,
} from '@/lib/letters';

const COOLDOWN_SECONDS = 15;

interface LetterComposerProps {
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  onPublished?: () => void;
}

export function LetterComposer({ textareaRef, onPublished }: LetterComposerProps) {
  const [category, setCategory] = useState<LetterCategory>('advice');
  const [surface, setSurface] = useState<LetterSurface>('sand');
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
      category,
      senderAlias,
      surface,
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      setError(firstIssue?.message ?? 'Please check your letter and try again.');
      return;
    }

    setSubmitting(true);
    try {
      await createLetter(parsed.data);
      setBody('');
      setSenderAlias('');
      setStatusMessage('Published to the wall.');
      setCooldown(COOLDOWN_SECONDS);
      onPublished?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not publish right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="compose"
      aria-labelledby="compose-heading"
      className="border-b border-[var(--hairline)] bg-[var(--paper-ground)]"
    >
      <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 md:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2
              id="compose-heading"
              className="font-display text-3xl leading-tight text-[var(--ink-primary)] sm:text-4xl"
            >
              Drop a note
            </h2>
            <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
              No account needed. Letters appear immediately on the public wall and only Ovi can reply.
            </p>
            <p className="mt-4 text-sm text-[var(--ink-muted)]">
              {CATEGORY_META[category].prompt}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className={`letter-surface-${surface} border border-[var(--hairline)] p-5 sm:p-6 md:col-span-8`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
              <fieldset className="flex flex-wrap items-center gap-2">
                <legend className="sr-only">Letter category</legend>
                {LETTER_CATEGORIES.map((item) => {
                  const active = category === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      aria-pressed={active}
                      className={`control-flat cursor-pointer border px-3 py-1.5 text-sm ${
                        active
                          ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--paper-ground)]'
                          : 'border-[var(--hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {CATEGORY_META[item].label}
                    </button>
                  );
                })}
              </fieldset>

              <fieldset className="flex items-center gap-2">
                <legend className="sr-only">Paper color</legend>
                {LETTER_SURFACES.map((swatch) => {
                  const active = surface === swatch;
                  return (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setSurface(swatch)}
                      aria-label={`${SURFACE_META[swatch].label} paper`}
                      aria-pressed={active}
                      style={{ backgroundColor: SURFACE_META[swatch].cssVar }}
                      className={`control-flat h-6 w-6 cursor-pointer border ${
                        active
                          ? 'border-[var(--ink-primary)] ring-1 ring-[var(--ink-primary)] ring-offset-2 ring-offset-[var(--paper-ground)]'
                          : 'border-[var(--hairline)] hover:border-[var(--ink-primary)]'
                      }`}
                    />
                  );
                })}
              </fieldset>
            </div>

            <div className="mt-4">
              <label
                htmlFor="letter-body"
                className="block text-sm font-medium text-[var(--ink-primary)]"
              >
                Your letter
              </label>
              <textarea
                ref={textareaRef}
                id="letter-body"
                name="body"
                rows={4}
                maxLength={LETTER_BODY_MAX}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Write something honest, useful, or unexpected for 2027..."
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'letter-error' : 'letter-counter'}
                className="mt-2 w-full resize-y border-b border-[var(--hairline)] bg-transparent px-0 py-2 text-base leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink-primary)] focus:outline-none"
              />
              <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                <span>Public and anonymous</span>
                <span id="letter-counter" className="font-mono-meta">
                  {body.length}/{LETTER_BODY_MAX}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-4 border-t border-[var(--hairline)] pt-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:max-w-[260px]">
                <label
                  htmlFor="sender-alias"
                  className="block text-sm text-[var(--ink-secondary)]"
                >
                  Signed as (optional)
                </label>
                <input
                  id="sender-alias"
                  name="senderAlias"
                  type="text"
                  maxLength={SENDER_ALIAS_MAX}
                  value={senderAlias}
                  onChange={(event) => setSenderAlias(event.target.value)}
                  placeholder="Anonymous"
                  className="mt-1 w-full border-b border-[var(--hairline)] bg-transparent px-0 py-1.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink-primary)] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || cooldown > 0}
                className="control-flat inline-flex cursor-pointer items-center justify-center gap-2 bg-[var(--ink-primary)] px-5 py-2.5 text-sm font-medium text-[var(--paper-ground)] hover:bg-[var(--ink-secondary)] disabled:cursor-not-allowed disabled:opacity-55"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                {submitting
                  ? 'Publishing'
                  : cooldown > 0
                    ? `Wait ${cooldown}s`
                    : 'Publish letter'}
              </button>
            </div>

            {error ? (
              <p
                id="letter-error"
                role="alert"
                className="mt-4 border-l-2 border-[var(--accent-danger)] bg-[var(--accent-danger-bg)] px-3 py-2 text-sm text-[var(--accent-danger)]"
              >
                {error}
              </p>
            ) : null}

            {statusMessage ? (
              <p
                role="status"
                aria-live="polite"
                className="mt-4 border-l-2 border-[var(--accent-advice)] px-3 py-1 text-sm text-[var(--accent-advice)]"
              >
                {statusMessage}
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </section>
  );
}
