'use client';

import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';

import { ComposeModal } from '@/components/ComposeModal';
import { FloatingDock, type BoardLayoutMode } from '@/components/FloatingDock';
import { LetterFocusModal } from '@/components/LetterFocusModal';
import { SpatialBoard } from '@/components/SpatialBoard';
import { getFirebaseAuth, isOwnerEmail } from '@/lib/firebase';
import { subscribeToLetters, type Letter } from '@/lib/letters';

export function OpenletterApp() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [wallError, setWallError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [layoutMode, setLayoutMode] = useState<BoardLayoutMode>('scatter');
  const [composeOpen, setComposeOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      return;
    }
    let frame = 0;
    function handleMove(event: MouseEvent) {
      if (frame) {
        return;
      }
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (!canvasRef.current) {
          return;
        }
        canvasRef.current.style.setProperty('--cursor-x', `${event.clientX}px`);
        canvasRef.current.style.setProperty('--cursor-y', `${event.clientY}px`);
      });
    }
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMove);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  const isOwner = Boolean(user && isOwnerEmail(user.email, user.emailVerified));
  const selectedLetter = selectedId
    ? letters.find((item) => item.id === selectedId) ?? null
    : null;

  return (
    <div ref={canvasRef} className="spatial-canvas relative min-h-screen w-full">
      {/* Whisper-quiet top-left identity */}
      <header className="pointer-events-none fixed top-5 left-5 z-40 sm:top-6 sm:left-7">
        <h1 className="font-display text-3xl leading-none font-normal text-[var(--ink-canvas)] sm:text-4xl">
          openletter
        </h1>
        <p className="font-mono-meta mt-1 text-[11px] text-[var(--ink-canvas-muted)]">
          dec 24, 2026{!loading && !wallError ? `, ${letters.length} ${letters.length === 1 ? 'note' : 'notes'}` : ''}
        </p>
      </header>

      {authError ? (
        <p
          role="alert"
          className="fixed top-5 right-5 z-40 max-w-xs rounded-2xl bg-[var(--accent-danger-bg)] px-4 py-2.5 text-xs text-[var(--ink-canvas)]"
        >
          {authError}
        </p>
      ) : null}

      <main>
        <SpatialBoard
          letters={letters}
          loading={loading}
          error={wallError}
          layoutMode={layoutMode}
          onSelectLetter={(letter) => setSelectedId(letter.id)}
        />
      </main>

      <FloatingDock
        layoutMode={layoutMode}
        onToggleLayout={() =>
          setLayoutMode((prev) => (prev === 'scatter' ? 'tidy' : 'scatter'))
        }
        onOpenCompose={() => setComposeOpen(true)}
        user={user}
        authReady={authReady || !getFirebaseAuth()}
        onAuthError={setAuthError}
      />

      <ComposeModal open={composeOpen} onClose={() => setComposeOpen(false)} />
      <LetterFocusModal
        key={selectedLetter?.id ?? 'none'}
        letter={selectedLetter}
        isOwner={isOwner}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
