'use client';

import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { Send, Shuffle } from 'lucide-react';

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

const YEAR_END_PROMPTS: ReadonlyArray<{ text: string; category: LetterCategory }> = [
  {
    text: 'One thing I should leave behind in 2026: ',
    category: 'advice',
  },
  {
    text: 'Be honest, what was your first impression of me?',
    category: 'random',
  },
  {
    text: 'Best piece of advice you would give me for 2027: ',
    category: 'advice',
  },
  {
    text: 'A song, book, or film I need before the year ends: ',
    category: 'random',
  },
  {
    text: 'What is a question you have been meaning to ask me?',
    category: 'question',
  },
  {
    text: 'Something you hope goes really well for me next year: ',
    category: 'random',
  },
];

interface LetterComposerProps {
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  onPublished?: () => void;
}

export function LetterComposer({ textareaRef, onPublished }: LetterComposerProps) {
  const [category, setCategory] = useState<LetterCategory>('advice');
  const [surface, setSurface] = useState<LetterSurface>('sand');
  const [body, setBody] = useState('');
  const [senderAlias, setSenderAlias] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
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

  function handleShufflePrompt() {
    const next = YEAR_END_PROMPTS[promptIndex % YEAR_END_PROMPTS.length];
    setBody(next.text);
    setCategory(next.category);
    setPromptIndex((prev) => (prev + 1) % YEAR_END_PROMPTS.length);
    setError(null);
    setStatusMessage(null);
  }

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
      setStatusMessage('Sent to the wall.');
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
    <section id="compose" aria-label="Write an anonymous letter" className="px-5 sm:px-8">
      <form
        onSubmit={handleSubmit}
        noValidate
        className={`letter-surface-${surface} mx-auto max-w-[580px] rounded-[28px] p-5 sm:p-7`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {LETTER_CATEGORIES.map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={active}
                  className={`control-flat cursor-pointer rounded-full px-3 py-1 text-xs font-medium ${
                    active ? 'btn-ink' : 'pill-soft'
                  }`}
                >
                  {CATEGORY_META[item].label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleShufflePrompt}
            aria-label="Shuffle prompt"
            className="pill-soft control-flat inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
          >
            <Shuffle className="h-3 w-3" aria-hidden="true" />
            Prompt
          </button>
        </div>

        <label htmlFor="letter-body" className="sr-only">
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
          placeholder="Say something honest, ask a question, or leave advice for 2027..."
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'letter-error' : 'letter-counter'}
          className="mt-4 w-full resize-none bg-transparent text-lg leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none sm:text-[19px]"
        />

        <div className="mt-2 flex items-center justify-between gap-3">
          <input
            id="sender-alias"
            name="senderAlias"
            type="text"
            maxLength={SENDER_ALIAS_MAX}
            value={senderAlias}
            onChange={(event) => setSenderAlias(event.target.value)}
            placeholder="Anonymous (optional alias)"
            aria-label="Signed as optional alias"
            className="w-full max-w-[220px] bg-transparent text-sm text-[var(--ink-secondary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <span
            id="letter-counter"
            className="font-mono-meta shrink-0 text-xs text-[var(--ink-muted)]"
          >
            {body.length}/{LETTER_BODY_MAX}
          </span>
        </div>

        <div className="hairline-t mt-4 flex flex-wrap items-center justify-between gap-4 pt-4">
          <fieldset className="flex items-center gap-2">
            <legend className="sr-only">Letter mood gradient</legend>
            {LETTER_SURFACES.map((swatch) => {
              const active = surface === swatch;
              return (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setSurface(swatch)}
                  aria-label={`${SURFACE_META[swatch].label} mood`}
                  aria-pressed={active}
                  style={{ background: SURFACE_META[swatch].cssVar }}
                  className={`control-flat h-6 w-6 cursor-pointer rounded-full border-2 ${
                    active
                      ? 'border-[var(--ink-primary)] scale-110'
                      : 'border-white/70 hover:border-[var(--ink-secondary)]'
                  }`}
                />
              );
            })}
          </fieldset>

          <button
            type="submit"
            disabled={submitting || cooldown > 0}
            className="btn-ink control-flat inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            {submitting
              ? 'Sending'
              : cooldown > 0
                ? `Wait ${cooldown}s`
                : 'Send anonymously'}
          </button>
        </div>

        {error ? (
          <p
            id="letter-error"
            role="alert"
            className="mt-3 rounded-2xl bg-[var(--accent-danger-bg)] px-3.5 py-2 text-xs text-[var(--accent-danger)]"
          >
            {error}
          </p>
        ) : null}

        {statusMessage ? (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 text-center text-xs font-medium text-[var(--accent-advice)]"
          >
            {statusMessage}
          </p>
        ) : null}
      </form>
    </section>
  );
}
