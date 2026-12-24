'use client';

import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';

import { BackgroundRippleEffect } from '@/components/BackgroundRippleEffect';
import { CreateNoteForm } from '@/components/CreateNoteForm';
import { FloatingHeader, type AccentTheme } from '@/components/FloatingHeader';
import { NoteModal } from '@/components/NoteModal';
import { NoteTile } from '@/components/NoteTile';
import { getFirebaseAuth, isOwnerEmail } from '@/lib/firebase';
import {
  saveLetterOrder,
  sortLetters,
  subscribeToLetters,
  type Letter,
  type SortMode,
} from '@/lib/letters';

const BASE_SORT_OPTIONS: ReadonlyArray<{ id: SortMode; label: string }> = [
  { id: 'newest', label: 'Newest' },
  { id: 'loved', label: 'Most loved' },
  { id: 'discussed', label: 'Most commented' },
  { id: 'oldest', label: 'Oldest' },
];

export function OpenletterApp() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [wallError, setWallError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [accent, setAccent] = useState<AccentTheme>('red');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const [reorderError, setReorderError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accent);
  }, [accent]);

  useEffect(() => {
    const unsubscribe = subscribeToLetters(
      (nextLetters) => {
        setLetters(nextLetters);
        setWallError(null);
        setLoading(false);
      },
      (error) => {
        setWallError(error.message);
        setLoading(false);
      },
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const isOwner = Boolean(user && isOwnerEmail(user.email, user.emailVerified));
  const hasCustomOrder = useMemo(
    () => letters.some((letter) => letter.sortOrder !== null),
    [letters],
  );

  const visibleLetters = useMemo(
    () => sortLetters(letters, sortMode),
    [letters, sortMode],
  );

  const selectedLetter = selectedId
    ? letters.find((item) => item.id === selectedId) ?? null
    : null;

  const sortOptions = hasCustomOrder || sortMode === 'custom'
    ? [...BASE_SORT_OPTIONS, { id: 'custom' as const, label: 'Custom' }]
    : BASE_SORT_OPTIONS;

  async function handleDropCard(targetId: string) {
    if (!isOwner || !draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDropTargetId(null);
      return;
    }

    const currentOrder = visibleLetters.map((item) => item.id);
    const fromIndex = currentOrder.indexOf(draggedId);
    const toIndex = currentOrder.indexOf(targetId);
    if (fromIndex === -1 || toIndex === -1) {
      setDraggedId(null);
      setDropTargetId(null);
      return;
    }

    const reordered = [...currentOrder];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);

    const orderMap = new Map<string, number>();
    reordered.forEach((id, idx) => orderMap.set(id, idx));

    const previousLetters = letters;
    setReorderError(null);
    setSortMode('custom');
    setLetters((prev) =>
      prev.map((item) => ({
        ...item,
        sortOrder: orderMap.get(item.id) ?? item.sortOrder,
      })),
    );
    setDraggedId(null);
    setDropTargetId(null);

    try {
      await saveLetterOrder(reordered);
    } catch (err) {
      setLetters(previousLetters);
      setReorderError(
        err instanceof Error ? err.message : 'Could not save card order.',
      );
    }
  }

  return (
    <div className="relative min-h-screen bg-[var(--canvas-bg)] text-[var(--ink-primary)]">
      <BackgroundRippleEffect />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 pt-4 pb-16 sm:px-8">
        <FloatingHeader
          accent={accent}
          onAccentChange={setAccent}
          user={user}
          authReady={authReady || !getFirebaseAuth()}
          onAuthError={setAuthError}
        />

        {authError ? (
          <p
            role="alert"
            className="mx-auto mb-6 max-w-md rounded-2xl bg-[var(--accent-danger-bg)] px-4 py-2.5 text-center text-xs text-[var(--accent-danger)]"
          >
            {authError}
          </p>
        ) : null}

        <main className="grid flex-1 grid-cols-1 items-start gap-10 lg:grid-cols-[370px_minmax(0,1fr)] lg:gap-12">
          {/* Left sticky column: identity + composer */}
          <aside className="flex flex-col gap-6 lg:sticky lg:top-24">
            <div>
              <p className="font-mono-meta text-xs text-[var(--ink-muted)]">
                dec 24, 2026
                {!loading && !wallError
                  ? `, ${letters.length} ${letters.length === 1 ? 'note' : 'notes'}`
                  : ''}
              </p>
              <h1 className="mt-2.5 text-3xl leading-[1.08] font-semibold tracking-[-0.04em] text-[var(--ink-primary)] sm:text-[2.45rem]">
                Leave a note for Ismam Hasan Ovi
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                2026 is almost over. Everything here stays anonymous and appears on the open wall.
              </p>
            </div>

            <CreateNoteForm />
          </aside>

          {/* Right column: sort bar + compact Google Keep masonry */}
          <section aria-label="Public notes" className="min-w-0">
            {!loading && !wallError && letters.length > 1 ? (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div
                  role="group"
                  aria-label="Sort notes"
                  className="flex flex-wrap items-center gap-1"
                >
                  {sortOptions.map((option) => {
                    const active = sortMode === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSortMode(option.id)}
                        aria-pressed={active}
                        className={`sort-pill control-flat cursor-pointer rounded-full px-3 py-1 font-mono-meta text-[11px] ${
                          active ? 'sort-pill-active' : ''
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                {isOwner ? (
                  <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                    drag to reorder
                  </span>
                ) : null}
              </div>
            ) : null}

            {reorderError ? (
              <p
                role="alert"
                className="mb-4 rounded-xl bg-[var(--accent-danger-bg)] px-3.5 py-2 text-xs text-[var(--accent-danger)]"
              >
                {reorderError}
              </p>
            ) : null}

            {loading ? (
              <div aria-live="polite" className="columns-1 gap-4 sm:columns-2">
                <div className="note-tile mb-4 h-36 break-inside-avoid rounded-2xl opacity-55" />
                <div className="note-tile mb-4 h-44 break-inside-avoid rounded-2xl opacity-45" />
                <div className="note-tile mb-4 h-28 break-inside-avoid rounded-2xl opacity-35" />
              </div>
            ) : null}

            {!loading && wallError ? (
              <p
                role="alert"
                className="rounded-2xl bg-[var(--accent-danger-bg)] p-5 text-sm text-[var(--accent-danger)]"
              >
                {wallError}
              </p>
            ) : null}

            {!loading && !wallError && letters.length === 0 ? (
              <div className="note-tile rounded-2xl p-10 text-center">
                <p className="text-sm font-medium text-[var(--ink-primary)]">
                  The wall is empty.
                </p>
                <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                  Be the first to leave a note before 2026 ends.
                </p>
              </div>
            ) : null}

            {!loading && !wallError && letters.length > 0 ? (
              <div className="columns-1 gap-4 sm:columns-2">
                {visibleLetters.map((letter) => (
                  <NoteTile
                    key={letter.id}
                    letter={letter}
                    isOwner={isOwner}
                    onOpen={(id) => setSelectedId(id)}
                    isDragging={draggedId === letter.id}
                    isDropTarget={
                      dropTargetId === letter.id && draggedId !== letter.id
                    }
                    onDragStartCard={(id) => setDraggedId(id)}
                    onDragOverCard={(id) => setDropTargetId(id)}
                    onDropCard={(id) => void handleDropCard(id)}
                    onDragEndCard={() => {
                      setDraggedId(null);
                      setDropTargetId(null);
                    }}
                  />
                ))}
              </div>
            ) : null}
          </section>
        </main>

        <footer className="mt-16 flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono-meta text-[var(--ink-muted)]">
            openletter, december 24, 2026
          </p>
          <p className="font-mono-meta text-[var(--ink-muted)]">
            made by{' '}
            <a
              href="https://ismam-hasan-ovi.web.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="control-flat text-[var(--ink-secondary)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline"
            >
              Ismam Hasan Ovi
            </a>
          </p>
        </footer>
      </div>

      {selectedLetter ? (
        <NoteModal
          key={selectedLetter.id}
          letter={selectedLetter}
          isOwner={isOwner}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </div>
  );
}
