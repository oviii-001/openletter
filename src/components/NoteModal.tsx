'use client';

import { useEffect, useState, type FormEvent } from 'react';

import { NoteComments } from '@/components/NoteComments';
import { HeartIcon, PinIcon3D } from '@/components/ReactionIcons';
import { useLoveReaction } from '@/hooks/useLoveReaction';
import {
  clearLetterReply,
  deleteLetter,
  formatLetterTimestamp,
  formatSenderAlias,
  REPLY_BODY_MAX,
  replySchema,
  replyToLetter,
  toggleLetterPin,
  type Letter,
} from '@/lib/letters';

interface NoteModalProps {
  letter: Letter;
  isOwner: boolean;
  onClose: () => void;
}

export function NoteModal({ letter, isOwner, onClose }: NoteModalProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyDraft, setReplyDraft] = useState(letter.reply?.body ?? '');
  const [savingReply, setSavingReply] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pinning, setPinning] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const {
    heartActive,
    heartCount,
    reactionError,
    clearReactionError,
    toggleLove,
  } = useLoveReaction(letter.id, letter.reactions?.heart ?? 0);

  const displayError = reactionError ?? actionError;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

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

  async function handleTogglePin() {
    if (pinning) {
      return;
    }
    setActionError(null);
    setPinning(true);
    try {
      await toggleLetterPin(letter.id, !letter.pinned);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update pin.');
    } finally {
      setPinning(false);
    }
  }

  async function handleDelete() {
    setActionError(null);
    setDeleting(true);
    try {
      await deleteLetter(letter.id);
      onClose();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete note.');
      setDeleting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full note"
      className="modal-scrim fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <article className="note-tile max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl">
        <div className="p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-mono-meta text-xs text-[var(--ink-secondary)]">
                {formatSenderAlias(letter.senderAlias)}
              </span>
              <time className="font-mono-meta text-xs text-[var(--ink-muted)]">
                {formatLetterTimestamp(letter.createdAt)}
              </time>
              {letter.pinned ? (
                <span className="inline-flex items-center gap-1 font-mono-meta text-[11px] text-[var(--accent-solid)]">
                  <PinIcon3D className="h-5 w-5" />
                  pinned
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close note"
              className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              close
            </button>
          </div>

          <p className="mt-5 whitespace-pre-wrap break-words text-[15.5px] leading-relaxed text-[var(--ink-primary)]">
            {letter.body}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={() => {
                setActionError(null);
                void toggleLove();
              }}
              aria-label={heartActive ? 'Remove Love reaction' : 'React with Love'}
              aria-pressed={heartActive}
              className={`reaction-chip control-flat inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs ${
                heartActive ? 'reaction-chip-active' : ''
              }`}
            >
              <HeartIcon active={heartActive} className="h-3.5 w-3.5" />
              <span className="font-mono-meta text-[11px] tabular-nums">
                {heartCount > 0 ? heartCount : 'Love'}
              </span>
            </button>

            {isOwner && !replyOpen && !confirmingDelete ? (
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  disabled={pinning}
                  onClick={() => void handleTogglePin()}
                  className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-secondary)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline disabled:opacity-50"
                >
                  {letter.pinned ? 'unpin' : 'pin'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplyDraft(letter.reply?.body ?? '');
                    setActionError(null);
                    clearReactionError();
                    setReplyOpen(true);
                  }}
                  className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-secondary)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline"
                >
                  {letter.reply ? 'edit reply' : 'reply'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActionError(null);
                    clearReactionError();
                    setConfirmingDelete(true);
                  }}
                  aria-label="Delete note"
                  className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-muted)] hover:text-[var(--accent-danger)]"
                >
                  delete
                </button>
              </div>
            ) : null}
          </div>

          {displayError && !replyOpen && !confirmingDelete ? (
            <p role="alert" className="mt-3 text-xs text-[var(--accent-danger)]">
              {displayError}
            </p>
          ) : null}
        </div>

        {/* Full attached reply band */}
        {letter.reply && !replyOpen && !confirmingDelete ? (
          <div className="note-reply-band px-6 py-4">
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

        {/* Inline owner delete confirmation */}
        {confirmingDelete ? (
          <div className="border-t border-[var(--border-hairline)] bg-[var(--accent-danger-bg)] px-6 py-3.5">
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

        {/* Inline owner reply form */}
        {replyOpen ? (
          <form
            onSubmit={handleSaveReply}
            className="border-t border-[var(--border-hairline)] px-6 py-4"
          >
            <label
              htmlFor={`modal-reply-${letter.id}`}
              className="font-mono-meta block text-[11px] text-[var(--ink-muted)]"
            >
              reply as ovi
            </label>
            <textarea
              id={`modal-reply-${letter.id}`}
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

        {/* Live public anonymous comments */}
        <NoteComments
          letterId={letter.id}
          commentCount={letter.commentCount}
          isOwner={isOwner}
        />
      </article>
    </div>
  );
}
