'use client';

import { useRef, useState, type DragEvent } from 'react';

import { CommentIcon, HeartIcon } from '@/components/ReactionIcons';
import {
  formatLetterTimestamp,
  formatSenderAlias,
  toggleLetterReaction,
  type Letter,
} from '@/lib/letters';
import { getUserReactions, setUserReaction } from '@/lib/reactions-storage';

interface NoteTileProps {
  letter: Letter;
  isOwner: boolean;
  onOpen: (letterId: string) => void;
  isDragging?: boolean;
  isDropTarget?: boolean;
  onDragStartCard?: (letterId: string) => void;
  onDragOverCard?: (letterId: string) => void;
  onDropCard?: (targetId: string) => void;
  onDragEndCard?: () => void;
}

export function NoteTile({
  letter,
  isOwner,
  onOpen,
  isDragging = false,
  isDropTarget = false,
  onDragStartCard,
  onDragOverCard,
  onDropCard,
  onDragEndCard,
}: NoteTileProps) {
  const [heartActive, setHeartActive] = useState<boolean>(() =>
    getUserReactions(letter.id).includes('heart'),
  );
  const [heartDelta, setHeartDelta] = useState(0);
  const [burstActive, setBurstActive] = useState(false);
  const [reactionError, setReactionError] = useState<string | null>(null);
  const reactingRef = useRef(false);

  const serverHeartCount = letter.reactions?.heart ?? 0;
  const heartCount = Math.max(0, serverHeartCount + heartDelta);
  const isLong = letter.body.length > 220;

  function triggerHeartBurst() {
    setBurstActive(true);
    window.setTimeout(() => setBurstActive(false), 520);
  }

  async function handleToggleLove(forceAdd = false) {
    if (forceAdd && heartActive) {
      triggerHeartBurst();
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
      setUserReaction(letter.id, 'heart', false);
      return;
    }

    reactingRef.current = true;
    setHeartActive(nextActive);
    setHeartDelta((prev) => prev + delta);
    setUserReaction(letter.id, 'heart', nextActive);
    if (nextActive) {
      triggerHeartBurst();
    }

    try {
      await toggleLetterReaction(letter.id, 'heart', delta);
      setHeartDelta((prev) => prev - delta);
    } catch {
      setHeartActive(prevActive);
      setHeartDelta((prev) => prev - delta);
      setUserReaction(letter.id, 'heart', prevActive);
      setReactionError('Could not save reaction.');
    } finally {
      reactingRef.current = false;
    }
  }

  function handleDragStart(event: DragEvent<HTMLElement>) {
    if (!isOwner) {
      return;
    }
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', letter.id);
    onDragStartCard?.(letter.id);
  }

  function handleDragOver(event: DragEvent<HTMLElement>) {
    if (!isOwner) {
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    onDragOverCard?.(letter.id);
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    if (!isOwner) {
      return;
    }
    event.preventDefault();
    onDropCard?.(letter.id);
  }

  return (
    <article
      draggable={isOwner}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnd={onDragEndCard}
      onClick={() => onOpen(letter.id)}
      onDoubleClick={() => void handleToggleLove(true)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(letter.id);
        }
      }}
      className={`note-tile control-flat mb-4 break-inside-avoid overflow-hidden rounded-2xl text-left ${
        isOwner ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      } ${isDragging ? 'opacity-45' : ''} ${isDropTarget ? 'note-tile-drop-target' : ''}`}
    >
      <div className="relative p-5">
        {burstActive ? (
          <div
            aria-hidden="true"
            className="heart-burst pointer-events-none absolute inset-0 flex items-center justify-center text-[var(--accent-solid)]"
          >
            <HeartIcon active className="h-11 w-11" />
          </div>
        ) : null}

        <p className="line-clamp-6 whitespace-pre-wrap break-words text-[14.5px] leading-relaxed text-[var(--ink-primary)]">
          {letter.body}
        </p>

        {isLong ? (
          <span className="font-mono-meta mt-1.5 inline-block text-[11px] text-[var(--accent-solid)]">
            Read more
          </span>
        ) : null}

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="font-mono-meta text-[11px] text-[var(--ink-secondary)]">
              {formatSenderAlias(letter.senderAlias)}
            </span>
            <time className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
              {formatLetterTimestamp(letter.createdAt)}
            </time>
          </div>
        </div>

        {/* Compact Google Keep action strip */}
        <div className="mt-3.5 flex items-center gap-2 border-t border-[var(--border-hairline)] pt-3">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              void handleToggleLove();
            }}
            onDoubleClick={(event) => event.stopPropagation()}
            aria-label={heartActive ? 'Remove Love reaction' : 'React with Love'}
            aria-pressed={heartActive}
            className={`reaction-chip control-flat inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${
              heartActive ? 'reaction-chip-active' : ''
            }`}
          >
            <HeartIcon active={heartActive} className="h-3.5 w-3.5" />
            {heartCount > 0 ? (
              <span className="font-mono-meta text-[11px] tabular-nums">
                {heartCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(letter.id);
            }}
            onDoubleClick={(event) => event.stopPropagation()}
            aria-label="Open note comments"
            className="reaction-chip control-flat inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs"
          >
            <CommentIcon className="h-3.5 w-3.5" />
            <span className="font-mono-meta text-[11px] tabular-nums">
              {letter.commentCount > 0 ? letter.commentCount : 'Comment'}
            </span>
          </button>
        </div>

        {reactionError ? (
          <p role="alert" className="mt-2.5 text-xs text-[var(--accent-danger)]">
            {reactionError}
          </p>
        ) : null}
      </div>

      {/* Compact attached reply preview band */}
      {letter.reply ? (
        <div className="note-reply-band px-5 py-3">
          <p className="line-clamp-2 whitespace-pre-wrap break-words text-[13px] leading-relaxed text-[var(--ink-primary)]">
            {letter.reply.body}
          </p>
          <span className="font-mono-meta mt-1.5 block text-[11px] text-[var(--ink-secondary)]">
            ovi
          </span>
        </div>
      ) : null}
    </article>
  );
}
