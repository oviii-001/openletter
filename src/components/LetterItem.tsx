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

interface LetterItemProps {
  letter: Letter;
  isOwner: boolean;
}

export function LetterItem({ letter, isOwner }: LetterItemProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyDraft, setReplyDraft] = useState(letter.reply?.body ?? '');
  const [savingReply, setSavingReply] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isShortNote = letter.body.length <= 95;

  function openReplyEditor() {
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
      setActionError(err instanceof Error ? err.message : 'Could not remove note.');
      setDeleting(false);
    }
  }

  return (
    <article
      className={`slab-focus letter-surface-${letter.surface} mb-5 break-inside-avoid rounded-2xl p-6 text-[var(--ink-on-slab)] sm:p-7`}
    >
      <p
        className={`whitespace-pre-wrap break-words text-[var(--ink-on-slab)] ${
          isShortNote
            ? 'font-display text-[1.9rem] leading-[1.16] sm:text-[2.1rem]'
            : 'text-[15.5px] leading-[1.68]'
        }`}
      >
        {letter.body}
      </p>

      <div className="mt-6 flex items-center justify-between gap-3">
        <span className="text-xs text-[var(--ink-on-slab-soft)]">
          {formatSenderAlias(letter.senderAlias)}
        </span>

        <time className="font-mono-meta text-[11px] text-[var(--ink-on-slab-muted)]">
          {formatLetterTimestamp(letter.createdAt)}
        </time>
      </div>

      {isOwner && !replyOpen && !confirmingDelete ? (
        <div className="hairline-slab-t mt-4 flex items-center gap-4 pt-3">
          <button
            type="button"
            onClick={openReplyEditor}
            className="control-flat cursor-pointer font-mono-meta text-[11px] text-[var(--ink-on-slab-soft)] underline-offset-4 hover:text-[var(--ink-on-slab)] hover:underline"
          >
            {letter.reply ? 'edit reply' : 'reply'}
          </button>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setConfirmingDelete(true);
            }}
            aria-label="Delete letter"
            className="control-flat cursor-pointer font-mono-meta text-[11px] text-[var(--ink-on-slab-muted)] hover:text-[var(--accent-danger)]"
          >
            remove
          </button>
        </div>
      ) : null}

      {confirmingDelete ? (
        <div className="hairline-slab-t mt-4 flex items-center justify-between gap-2 pt-3">
          <span className="text-xs text-[var(--accent-danger)]">
            remove permanently?
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="control-flat cursor-pointer rounded-full bg-[var(--accent-danger)] px-3 py-1 text-xs font-medium text-[var(--btn-slab-fg)] disabled:opacity-50"
            >
              {deleting ? 'removing' : 'confirm'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              disabled={deleting}
              className="control-flat cursor-pointer text-xs text-[var(--ink-on-slab-soft)] hover:text-[var(--ink-on-slab)]"
            >
              cancel
            </button>
          </div>
        </div>
      ) : null}

      {letter.reply && !replyOpen ? (
        <div className="hairline-slab-t mt-5 pt-4">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--ink-on-slab-soft)]">
            {letter.reply.body}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="font-mono-meta text-[11px] text-[var(--ink-on-slab)]">
              ovi
            </span>
            <time className="font-mono-meta text-[11px] text-[var(--ink-on-slab-muted)]">
              {formatLetterTimestamp(letter.reply.repliedAt)}
            </time>
          </div>
        </div>
      ) : null}

      {replyOpen ? (
        <form onSubmit={handleSaveReply} className="hairline-slab-t mt-5 pt-4">
          <label
            htmlFor={`reply-${letter.id}`}
            className="font-mono-meta block text-[11px] text-[var(--ink-on-slab-soft)]"
          >
            reply as ovi
          </label>
          <textarea
            id={`reply-${letter.id}`}
            rows={3}
            maxLength={REPLY_BODY_MAX}
            value={replyDraft}
            onChange={(event) => setReplyDraft(event.target.value)}
            placeholder="write back..."
            className="mt-2 w-full resize-none bg-transparent text-sm leading-relaxed text-[var(--ink-on-slab)] placeholder:text-[var(--ink-on-slab-muted)] focus:outline-none"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={savingReply}
                className="btn-slab control-flat cursor-pointer rounded-full px-3.5 py-1 text-xs font-medium disabled:opacity-50"
              >
                {savingReply ? 'saving' : 'save'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplyOpen(false);
                  setActionError(null);
                }}
                disabled={savingReply}
                className="control-flat cursor-pointer text-xs text-[var(--ink-on-slab-soft)] hover:text-[var(--ink-on-slab)]"
              >
                cancel
              </button>
            </div>
            {letter.reply ? (
              <button
                type="button"
                onClick={handleClearReply}
                disabled={savingReply}
                className="control-flat cursor-pointer text-xs text-[var(--ink-on-slab-muted)] hover:text-[var(--accent-danger)]"
              >
                delete reply
              </button>
            ) : null}
          </div>
        </form>
      ) : null}

      {actionError ? (
        <p role="alert" className="mt-3 text-xs text-[var(--accent-danger)]">
          {actionError}
        </p>
      ) : null}
    </article>
  );
}
