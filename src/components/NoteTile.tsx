'use client';

import { useState, type FormEvent } from 'react';

import { NoteComments } from '@/components/NoteComments';
import {
  CommentIcon,
  PlusIcon,
  REACTION_LABELS,
  ReactionIcon,
} from '@/components/ReactionIcons';
import {
  clearLetterReply,
  deleteLetter,
  formatLetterTimestamp,
  formatSenderAlias,
  REACTION_TYPES,
  REPLY_BODY_MAX,
  replySchema,
  replyToLetter,
  toggleLetterReaction,
  type Letter,
  type ReactionType,
} from '@/lib/letters';
import { getUserReactions, setUserReaction } from '@/lib/reactions-storage';

interface NoteTileProps {
  letter: Letter;
  isOwner: boolean;
}

export function NoteTile({ letter, isOwner }: NoteTileProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyDraft, setReplyDraft] = useState(letter.reply?.body ?? '');
  const [savingReply, setSavingReply] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [activeReactions, setActiveReactions] = useState<ReactionType[]>(() =>
    getUserReactions(letter.id),
  );
  const [localDeltas, setLocalDeltas] = useState<Partial<Record<ReactionType, number>>>({});
  const [burstActive, setBurstActive] = useState(false);

  function openReply() {
    setReplyDraft(letter.reply?.body ?? '');
    setActionError(null);
    setConfirmingDelete(false);
    setReplyOpen(true);
  }

  function getReactionCount(type: ReactionType): number {
    return Math.max(0, (letter.reactions?.[type] ?? 0) + (localDeltas[type] ?? 0));
  }

  async function handleToggleReaction(type: ReactionType, forceAdd = false) {
    const alreadyActive = activeReactions.includes(type);
    if (forceAdd && alreadyActive) {
      triggerHeartBurst();
      return;
    }

    const nextActive = !alreadyActive;
    const delta: 1 | -1 = nextActive ? 1 : -1;

    setActionError(null);
    setActiveReactions((prev) =>
      nextActive ? [...prev, type] : prev.filter((item) => item !== type),
    );
    setLocalDeltas((prev) => ({ ...prev, [type]: (prev[type] ?? 0) + delta }));
    setUserReaction(letter.id, type, nextActive);
    setPickerOpen(false);
    if (type === 'heart' && nextActive) {
      triggerHeartBurst();
    }

    try {
      await toggleLetterReaction(letter.id, type, delta);
      setLocalDeltas((prev) => ({ ...prev, [type]: (prev[type] ?? 0) - delta }));
    } catch {
      // Roll back optimistic state on write failure.
      setActiveReactions((prev) =>
        nextActive ? prev.filter((item) => item !== type) : [...prev, type],
      );
      setLocalDeltas((prev) => ({ ...prev, [type]: (prev[type] ?? 0) - delta }));
      setUserReaction(letter.id, type, alreadyActive);
      setActionError('Could not save reaction.');
    }
  }

  function triggerHeartBurst() {
    setBurstActive(true);
    window.setTimeout(() => setBurstActive(false), 520);
  }

  async function handleSaveReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActionError(null);
    const parsed = replySchema.safeParse({ body: replyDraft });
    if (!parsed.success) {
      setActionError(parsed.error.issues[0]?.message ?? 'Write a reply first.');
      return;
    }

    setSavingReply(true);
    try {
      await replyToLetter(letter.id, parsed.data.body);
      setReplyOpen(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not save reply.');
    } finally {
      setSavingReply(false);
    }
  }

  async function handleClearReply() {
    setActionError(null);
    setSavingReply(true);
    try {
      await clearLetterReply(letter.id);
      setReplyDraft('');
      setReplyOpen(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not remove reply.');
    } finally {
      setSavingReply(false);
    }
  }

  async function handleDelete() {
    setActionError(null);
    setDeleting(true);
    try {
      await deleteLetter(letter.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete note.');
      setDeleting(false);
    }
  }

  const extraActiveCounts = REACTION_TYPES.filter(
    (type) => type !== 'heart' && getReactionCount(type) > 0,
  );
  const heartCount = getReactionCount('heart');
  const heartActive = activeReactions.includes('heart');

  return (
    <article className="note-tile control-flat mb-4 break-inside-avoid overflow-hidden rounded-2xl">
      <div
        className="relative p-5"
        onDoubleClick={() => void handleToggleReaction('heart', true)}
      >
        {burstActive ? (
          <div
            aria-hidden="true"
            className="heart-burst pointer-events-none absolute inset-0 flex items-center justify-center text-[var(--accent-solid)]"
          >
            <ReactionIcon type="heart" active className="h-12 w-12" />
          </div>
        ) : null}

        <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-[var(--ink-primary)]">
          {letter.body}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="font-mono-meta text-[11px] text-[var(--ink-secondary)]">
              {formatSenderAlias(letter.senderAlias)}
            </span>
            <time className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
              {formatLetterTimestamp(letter.createdAt)}
            </time>
          </div>

          {isOwner && !replyOpen && !confirmingDelete ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openReply}
                className="control-flat cursor-pointer font-mono-meta text-[11px] text-[var(--ink-secondary)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline"
              >
                {letter.reply ? 'edit reply' : 'reply'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActionError(null);
                  setConfirmingDelete(true);
                }}
                aria-label="Delete note"
                className="control-flat cursor-pointer font-mono-meta text-[11px] text-[var(--ink-muted)] hover:text-[var(--accent-danger)]"
              >
                delete
              </button>
            </div>
          ) : null}
        </div>

        {/* Instagram-style reaction & comment bar */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3">
          <button
            type="button"
            onClick={() => void handleToggleReaction('heart')}
            aria-label={heartActive ? 'Remove Love reaction' : 'React with Love'}
            aria-pressed={heartActive}
            className={`reaction-chip control-flat inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${
              heartActive ? 'reaction-chip-active' : ''
            }`}
          >
            <ReactionIcon type="heart" active={heartActive} className="h-3.5 w-3.5" />
            {heartCount > 0 ? <span className="font-mono-meta text-[11px] tabular-nums">{heartCount}</span> : null}
          </button>

          {extraActiveCounts.map((type) => {
            const active = activeReactions.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => void handleToggleReaction(type)}
                aria-label={`${active ? 'Remove' : 'React with'} ${REACTION_LABELS[type]}`}
                aria-pressed={active}
                className={`reaction-chip control-flat inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                  active ? 'reaction-chip-active' : ''
                }`}
              >
                <ReactionIcon type={type} active={active} className="h-3.5 w-3.5" />
                <span className="font-mono-meta text-[11px] tabular-nums">
                  {getReactionCount(type)}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setPickerOpen((prev) => !prev)}
            aria-label="Add reaction"
            aria-expanded={pickerOpen}
            className="reaction-chip control-flat inline-flex cursor-pointer items-center justify-center rounded-full p-1.5"
          >
            <PlusIcon className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setCommentsOpen((prev) => !prev)}
            aria-expanded={commentsOpen}
            aria-label="Toggle comments"
            className="reaction-chip control-flat ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs"
          >
            <CommentIcon className="h-3.5 w-3.5" />
            <span className="font-mono-meta text-[11px] tabular-nums">
              {letter.commentCount > 0 ? letter.commentCount : 'Comment'}
            </span>
          </button>
        </div>

        {pickerOpen ? (
          <div
            role="group"
            aria-label="Choose a reaction"
            className="mt-2.5 flex items-center gap-1.5 border-t border-[var(--border-hairline)] pt-2.5"
          >
            {REACTION_TYPES.map((type) => {
              const active = activeReactions.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => void handleToggleReaction(type)}
                  aria-label={REACTION_LABELS[type]}
                  aria-pressed={active}
                  title={REACTION_LABELS[type]}
                  className={`reaction-chip control-flat inline-flex cursor-pointer items-center justify-center rounded-full p-2 ${
                    active ? 'reaction-chip-active' : ''
                  }`}
                >
                  <ReactionIcon type={type} active={active} className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        ) : null}

        {actionError && !replyOpen && !confirmingDelete ? (
          <p role="alert" className="mt-3 text-xs text-[var(--accent-danger)]">
            {actionError}
          </p>
        ) : null}
      </div>

      {/* Attached flat accent reply band (same tile, never a nested card) */}
      {letter.reply && !replyOpen && !confirmingDelete ? (
        <div className="note-reply-band px-5 py-4">
          <p className="whitespace-pre-wrap break-words text-[14px] leading-relaxed text-[var(--ink-primary)]">
            {letter.reply.body}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="font-mono-meta text-[11px] text-[var(--ink-primary)]">
              ovi
            </span>
            <time className="font-mono-meta text-[11px] text-[var(--ink-secondary)]">
              {formatLetterTimestamp(letter.reply.repliedAt)}
            </time>
          </div>
        </div>
      ) : null}

      {/* Inline anonymous public comments section */}
      {commentsOpen ? (
        <NoteComments
          letterId={letter.id}
          commentCount={letter.commentCount}
          isOwner={isOwner}
        />
      ) : null}

      {/* Inline owner delete confirmation band */}
      {confirmingDelete ? (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--accent-danger-bg)] px-5 py-3">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="text-[var(--accent-danger)]">Remove this note?</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="control-flat cursor-pointer rounded-full bg-[var(--accent-danger)] px-3 py-1 font-medium text-[var(--canvas-bg)] disabled:opacity-50"
              >
                {deleting ? 'Removing' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={deleting}
                className="control-flat cursor-pointer text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Cancel
              </button>
            </div>
          </div>
          {actionError ? (
            <p role="alert" className="mt-2 text-xs text-[var(--accent-danger)]">
              {actionError}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Inline owner reply form band */}
      {replyOpen ? (
        <form
          onSubmit={handleSaveReply}
          className="border-t border-[var(--border-hairline)] px-5 py-4"
        >
          <label
            htmlFor={`reply-${letter.id}`}
            className="font-mono-meta block text-[11px] text-[var(--ink-muted)]"
          >
            reply as ovi
          </label>
          <textarea
            id={`reply-${letter.id}`}
            rows={3}
            maxLength={REPLY_BODY_MAX}
            value={replyDraft}
            onChange={(event) => setReplyDraft(event.target.value)}
            placeholder="Write your reply..."
            className="mt-1.5 w-full resize-none bg-transparent text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          {actionError ? (
            <p role="alert" className="mt-2 text-xs text-[var(--accent-danger)]">
              {actionError}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={savingReply}
                className="btn-accent control-flat cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold disabled:opacity-50"
              >
                {savingReply ? 'Saving' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplyOpen(false);
                  setActionError(null);
                }}
                disabled={savingReply}
                className="control-flat cursor-pointer text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                Cancel
              </button>
            </div>
            {letter.reply ? (
              <button
                type="button"
                onClick={handleClearReply}
                disabled={savingReply}
                className="control-flat cursor-pointer text-xs text-[var(--ink-muted)] hover:text-[var(--accent-danger)]"
              >
                Remove reply
              </button>
            ) : null}
          </div>
        </form>
      ) : null}
    </article>
  );
}
