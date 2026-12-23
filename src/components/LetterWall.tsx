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
      aria-label="Anonymous message wall"
      className="mx-auto max-w-[1120px] px-5 pt-10 pb-12 sm:px-8 sm:pt-12"
    >
      <div
        role="group"
        aria-label="Filter letters by category"
        className="mb-8 flex flex-wrap items-center justify-center gap-2"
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
              className={`control-flat cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium ${
                active ? 'btn-ink' : 'pill-soft'
              }`}
            >
              {label} ({counts[item]})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div aria-live="polite" className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {['paper', 'sand', 'dusk'].map((surface, idx) => (
            <div
              key={surface}
              className={`letter-surface-${surface} mb-4 break-inside-avoid rounded-[28px] p-6 opacity-60 ${
                idx === 1 ? 'h-48' : 'h-36'
              }`}
            />
          ))}
        </div>
      ) : null}

      {!loading && error ? (
        <p
          role="alert"
          className="mx-auto max-w-md rounded-[28px] bg-[var(--accent-danger-bg)] p-6 text-center text-sm text-[var(--accent-danger)]"
        >
          {error}
        </p>
      ) : null}

      {!loading && !error && visibleLetters.length === 0 ? (
        <div className="mx-auto max-w-md rounded-[28px] letter-surface-paper p-10 text-center">
          <p className="font-display text-3xl text-[var(--ink-primary)]">
            {filter === 'all'
              ? 'Nothing on the wall yet.'
              : `No ${CATEGORY_META[filter].label.toLowerCase()} notes yet.`}
          </p>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Leave the first note above before 2026 ends.
          </p>
        </div>
      ) : null}

      {!loading && !error && visibleLetters.length > 0 ? (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {visibleLetters.map((letter) => (
            <LetterItem key={letter.id} letter={letter} isOwner={isOwner} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
