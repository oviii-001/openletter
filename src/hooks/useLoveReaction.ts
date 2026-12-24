'use client';

import { useRef, useState } from 'react';

import { toggleLetterReaction } from '@/lib/letters';
import { hasLovedLetter, setLovedLetter } from '@/lib/reactions-storage';

interface UseLoveReactionOptions {
  onActivate?: () => void;
}

/**
 * Manages optimistic Love reaction state, local persistence, and rollback on failure.
 */
export function useLoveReaction(
  letterId: string,
  serverHeartCount: number,
  options?: UseLoveReactionOptions,
) {
  const [heartActive, setHeartActive] = useState<boolean>(() =>
    hasLovedLetter(letterId),
  );
  const [heartDelta, setHeartDelta] = useState(0);
  const [reactionError, setReactionError] = useState<string | null>(null);
  const reactingRef = useRef(false);

  const heartCount = Math.max(0, serverHeartCount + heartDelta);

  function clearReactionError() {
    setReactionError(null);
  }

  async function toggleLove(forceAdd = false) {
    if (forceAdd && heartActive) {
      options?.onActivate?.();
      return;
    }
    if (reactingRef.current) {
      return;
    }

    const prevActive = heartActive;
    const nextActive = !prevActive;
    const delta: 1 | -1 = nextActive ? 1 : -1;

    setReactionError(null);

    // Avoid sending an invalid -1 decrement when Firestore is already at 0.
    if (delta === -1 && serverHeartCount <= 0) {
      setHeartActive(false);
      setLovedLetter(letterId, false);
      return;
    }

    reactingRef.current = true;
    setHeartActive(nextActive);
    setHeartDelta((prev) => prev + delta);
    setLovedLetter(letterId, nextActive);
    if (nextActive) {
      options?.onActivate?.();
    }

    try {
      await toggleLetterReaction(letterId, delta);
      setHeartDelta((prev) => prev - delta);
    } catch {
      setHeartActive(prevActive);
      setHeartDelta((prev) => prev - delta);
      setLovedLetter(letterId, prevActive);
      setReactionError('Could not save reaction.');
    } finally {
      reactingRef.current = false;
    }
  }

  return {
    heartActive,
    heartCount,
    reactionError,
    clearReactionError,
    toggleLove,
  };
}
