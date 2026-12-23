'use client';

import { useState, type FormEvent } from 'react';

import {
  clearLetterReply,
  deleteLetter,
  formatLetterTimestamp,
  formatSenderAlias,
  REPLY_BODY_MAX,
  replySchema,
  replyToLetter,
  type Letter,
} from '@/lib/letters';

interface MessageThreadProps {
  letter: Letter;
  isOwner: boolean;
}

export function MessageThread({ letter, isOwner }: MessageThreadProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyDraft, setReplyDraft] = useState(letter.reply?.body ?? '');
  const [savingReply, setSavingReply] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  function openReply() {
    setReplyDraft(letter.reply?.body ?? '');
    setActionError(null);
    setConfirmingDelete(false);
    setReplyOpen(true);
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

  return (
    <article className="thread-divider flex flex-col gap-4 py-6">
      {/* Incoming anonymous bubble */}
      <div className="mr-auto flex max-w-[88%] flex-col gap-1.5">
        <div className="bubble-incoming rounded-t-[1.15rem] rounded-r-[1.15rem] rounded-bl-[0.25rem] px-4 py-3">
          <p className="whitespace-pre-wrap break-words text-[14px] leading-relaxed text-[var(--ink-primary)]">
            {letter.body}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pl-1.5">
          <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
            {formatSenderAlias(letter.senderAlias)}
          </span>
          <time className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
            {formatLetterTimestamp(letter.createdAt)}
          </time>

          {isOwner && !replyOpen && !confirmingDelete ? (
            <>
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
            </>
          ) : null}
        </div>
      </div>

      {/* Inline owner delete confirmation */}
      {confirmingDelete ? (
        <div className="flex items-center gap-3 pl-1.5 text-xs">
          <span className="text-[var(--accent-danger)]">Remove this note?</span>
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
            className="control-flat cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            Cancel
          </button>
        </div>
      ) : null}

      {/* Outbound reply bubble */}
      {letter.reply && !replyOpen ? (
        <div className="ml-auto flex max-w-[88%] flex-col items-end gap-1.5">
          <div className="bubble-reply rounded-t-[1.15rem] rounded-l-[1.15rem] rounded-br-[0.25rem] px-4 py-3 text-left">
            <p className="whitespace-pre-wrap break-words text-[14px] leading-relaxed text-[var(--ink-primary)]">
              {letter.reply.body}
            </p>
          </div>
          <div className="flex items-center gap-3 pr-1.5">
            <span className="font-mono-meta text-[11px] text-[var(--ink-secondary)]">
              ovi
            </span>
            <time className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
              {formatLetterTimestamp(letter.reply.repliedAt)}
            </time>
          </div>
        </div>
      ) : null}

      {/* Inline reply form for owner */}
      {replyOpen ? (
        <form
          onSubmit={handleSaveReply}
          className="composer-surface ml-auto w-full max-w-[88%] rounded-2xl p-3.5"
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
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5">
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={savingReply}
                className="btn-accent control-flat cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold disabled:opacity-50"
              >
                {savingReply ? 'Saving' : 'Reply'}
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

      {actionError ? (
        <p role="alert" className="text-xs text-[var(--accent-danger)]">
          {actionError}
        </p>
      ) : null}
    </article>
  );
}
