'use client';

import { useMemo, useState } from 'react';

import { LetterItem } from '@/components/LetterItem';
import {
  CATEGORY_META,
  LETTER_CATEGORIES,
  type Letter,
  type LetterCategory,
} from '@/lib/letters';

type WallFilter = 'all' | LetterCategory;

interface LetterWallProps {
  letters: Letter[];
  loading: boolean;
  error: string | null;
  isOwner: boolean;
}

export function LetterWall({
  letters,
  loading,
  error,
  isOwner,
}: LetterWallProps) {
  const [filter, setFilter] = useState<WallFilter>('all');

  const counts = useMemo(() => {
    const result: Record<WallFilter, number> = {
      all: letters.length,
      advice: 0,
      question: 0,
      random: 0,
    };
    for (const letter of letters) {
      result[letter.category] += 1;
    }
    return result;
  }, [letters]);

  const visibleLetters = useMemo(() => {
    if (filter === 'all') {
      return letters;
    }
    return letters.filter((letter) => letter.category === filter);
  }, [letters, filter]);

  return (
    <section
      id="wall"
      aria-labelledby="wall-heading"
      className="bg-[var(--paper-ground)]"
    >
      <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 md:py-14">
        <div className="flex flex-col gap-4 border-b border-[var(--hairline)] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="wall-heading"
              className="font-display text-3xl leading-tight text-[var(--ink-primary)] sm:text-4xl"
            >
              The wall
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Every anonymous note published for the close of 2026.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter letters by category"
            className="flex flex-wrap items-center gap-2"
          >
            {(['all', ...LETTER_CATEGORIES] as const).map((item) => {
              const active = filter === item;
              const label = item === 'all' ? 'All' : CATEGORY_META[item].label;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  aria-pressed={active}
                  className={`control-flat cursor-pointer border px-3 py-1.5 text-sm ${
                    active
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--paper-ground)]'
                      : 'border-[var(--hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {label} ({counts[item]})
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div
            aria-live="polite"
            className="mt-0 grid grid-cols-1 border-l border-[var(--hairline)] md:grid-cols-3"
          >
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="h-48 border-r border-b border-[var(--hairline)] bg-[var(--paper-elevated)] p-6"
              >
                <div className="h-3 w-16 bg-[var(--hairline)] opacity-50" />
                <div className="mt-5 h-4 w-4/5 bg-[var(--hairline)] opacity-40" />
                <div className="mt-2 h-4 w-3/5 bg-[var(--hairline)] opacity-30" />
              </div>
            ))}
          </div>
        ) : null}

        {!loading && error ? (
          <div
            role="alert"
            className="border-x border-b border-[var(--hairline)] bg-[var(--accent-danger-bg)] p-6 text-sm text-[var(--accent-danger)]"
          >
            {error}
          </div>
        ) : null}

        {!loading && !error && visibleLetters.length === 0 ? (
          <div className="border-x border-b border-[var(--hairline)] bg-[var(--paper-elevated)] p-10 text-center">
            <p className="font-display text-3xl text-[var(--ink-primary)]">
              {filter === 'all'
                ? 'The wall is still blank.'
                : `No ${CATEGORY_META[filter].label.toLowerCase()} letters yet.`}
            </p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              Be the first to drop a note before 2026 wraps up.
            </p>
          </div>
        ) : null}

        {!loading && !error && visibleLetters.length > 0 ? (
          <div className="grid grid-cols-1 border-l border-[var(--hairline)] md:grid-cols-3">
            {visibleLetters.map((letter, index) => (
              <LetterItem
                key={letter.id}
                letter={letter}
                isOwner={isOwner}
                wide={index === 0 && visibleLetters.length >= 3}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
