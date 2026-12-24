'use client';

import { useRef, useState, type DragEvent } from 'react';

import { CommentIcon, HeartIcon, PinIcon3D, PinOutlineIcon } from '@/components/ReactionIcons';
import { useLoveReaction } from '@/hooks/useLoveReaction';
import {
  formatLetterTimestamp,
  formatSenderAlias,
  toggleLetterPin,
  type Letter,
} from '@/lib/letters';

interface NoteTileProps {
  letter: Letter;
  isOwner: boolean;
  onOpen: (letterId: string) => void;
  isDragging?: boolean;
  isDropTarget?: boolean;
  onDragStartCard?: (letterId: string) => void;
  onDragOverCard?: (letterId: string) => void;
  onDropCard?: (sourceId: string, targetId: string) => void;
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
  const [burstActive, setBurstActive] = useState(false);
  const [pinning, setPinning] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const didDragRef = useRef(false);

  async function handleTogglePin() {
    if (pinning) {
      return;
    }
    setPinError(null);
    setPinning(true);
    try {
      await toggleLetterPin(letter.id, !letter.pinned);
    } catch {
      setPinError('Could not update pin.');
    } finally {
      setPinning(false);
    }
  }

  const isLong = letter.body.length > 220;

  function triggerHeartBurst() {
    setBurstActive(true);
    window.setTimeout(() => setBurstActive(false), 520);
  }

  const { heartActive, heartCount, reactionError, toggleLove } = useLoveReaction(
    letter.id,
    letter.reactions?.heart ?? 0,
    { onActivate: triggerHeartBurst },
  );

  function handleDragStart(event: DragEvent<HTMLElement>) {
    if (!isOwner) {
      return;
    }
    didDragRef.current = true;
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
    event.stopPropagation();
    const sourceId = event.dataTransfer.getData('text/plain');
    onDropCard?.(sourceId, letter.id);
  }

  function handleDragEnd() {
    onDragEndCard?.();
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  }

  return (
    <article
      draggable={isOwner}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
      onClick={() => {
        if (didDragRef.current) {
          return;
        }
        onOpen(letter.id);
      }}
      onDoubleClick={() => void toggleLove(true)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(letter.id);
        }
      }}
      className={`note-tile control-flat overflow-hidden rounded-2xl text-left ${
        isOwner ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      } ${isDragging ? 'opacity-45' : ''} ${isDropTarget ? 'note-tile-drop-target' : ''}`}
    >
      <div className="relative p-5">
        {letter.pinned ? (
          <div className="pointer-events-none absolute top-2.5 right-2.5 z-10">
            <PinIcon3D className="h-6 w-6" />
          </div>
        ) : null}

        {burstActive ? (
          <div
            aria-hidden="true"
            className="heart-burst pointer-events-none absolute inset-0 flex items-center justify-center text-[var(--accent-solid)]"
          >
            <HeartIcon active className="h-11 w-11" />
          </div>
        ) : null}

        <p
          className={`line-clamp-6 whitespace-pre-wrap break-words text-[14.5px] leading-relaxed text-[var(--ink-primary)] ${
            letter.pinned ? 'pr-7' : ''
          }`}
        >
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
              void toggleLove();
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

          {isOwner ? (
            <button
              type="button"
              disabled={pinning}
              onClick={(event) => {
                event.stopPropagation();
                void handleTogglePin();
              }}
              onDoubleClick={(event) => event.stopPropagation()}
              aria-label={letter.pinned ? 'Unpin note' : 'Pin note'}
              aria-pressed={letter.pinned}
              className={`reaction-chip control-flat ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs disabled:opacity-50 ${
                letter.pinned ? 'reaction-chip-active' : ''
              }`}
            >
              <PinOutlineIcon active={letter.pinned} className="h-3.5 w-3.5" />
              <span className="font-mono-meta text-[11px]">
                {letter.pinned ? 'pinned' : 'pin'}
              </span>
            </button>
          ) : null}
        </div>

        {reactionError || pinError ? (
          <p role="alert" className="mt-2.5 text-xs text-[var(--accent-danger)]">
            {reactionError ?? pinError}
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
