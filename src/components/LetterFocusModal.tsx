'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';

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

interface LetterFocusModalProps {
  letter: Letter | null;
  isOwner: boolean;
  onClose: () => void;
}

export function LetterFocusModal({
  letter,
  isOwner,
  onClose,
}: LetterFocusModalProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyDraft, setReplyDraft] = useState(letter?.reply?.body ?? '');
  const [savingReply, setSavingReply] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!letter) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [letter, onClose]);

  if (!letter) {
    return null;
  }

  async function handleSaveReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!letter) {
      return;
    }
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
    if (!letter) {
      return;
    }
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
    if (!letter) {
      return;
    }
    setActionError(null);
    setDeleting(true);
    try {
      await deleteLetter(letter.id);
      onClose();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not remove note.');
      setDeleting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Focused note"
      className="modal-scrim fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <article
        className={`slab-focus letter-surface-${letter.surface} relative w-full max-w-[540px] rounded-2xl p-7 text-[var(--ink-on-slab)] sm:p-9`}
      >
        <div className="flex items-center justify-between gap-3">
          <time className="font-mono-meta text-xs text-[var(--ink-on-slab-muted)]">
            {formatLetterTimestamp(letter.createdAt)}
          </time>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close note"
            className="control-flat cursor-pointer rounded-full p-1 text-[var(--ink-on-slab-muted)] hover:text-[var(--ink-on-slab)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p
          className={`mt-5 whitespace-pre-wrap break-words text-[var(--ink-on-slab)] ${
            letter.body.length <= 120
              ? 'font-display text-3xl leading-[1.16] sm:text-4xl'
              : 'text-base leading-[1.7] sm:text-lg'
          }`}
        >
          {letter.body}
        </p>

        <p className="mt-6 text-sm text-[var(--ink-on-slab-soft)]">
          {formatSenderAlias(letter.senderAlias)}
        </p>

        {letter.reply && !replyOpen ? (
          <div className="hairline-slab-t mt-6 pt-5">
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--ink-on-slab-soft)] sm:text-base">
              {letter.reply.body}
            </p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="font-mono-meta text-xs text-[var(--ink-on-slab)]">
                ovi
              </span>
              <time className="font-mono-meta text-xs text-[var(--ink-on-slab-muted)]">
                {formatLetterTimestamp(letter.reply.repliedAt)}
              </time>
            </div>
          </div>
        ) : null}

        {isOwner && !replyOpen && !confirmingDelete ? (
          <div className="hairline-slab-t mt-6 flex items-center gap-5 pt-4">
            <button
              type="button"
              onClick={() => {
                setReplyDraft(letter.reply?.body ?? '');
                setReplyOpen(true);
              }}
              className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-on-slab)] underline-offset-4 hover:underline"
            >
              {letter.reply ? 'edit reply' : 'reply'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="control-flat cursor-pointer font-mono-meta text-xs text-[var(--ink-on-slab-muted)] hover:text-[var(--accent-danger)]"
            >
              remove
            </button>
          </div>
        ) : null}

        {confirmingDelete ? (
          <div className="hairline-slab-t mt-6 flex items-center justify-between gap-3 pt-4">
            <span className="text-xs text-[var(--accent-danger)]">
              remove permanently?
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="control-flat cursor-pointer rounded-full bg-[var(--accent-danger)] px-3.5 py-1 text-xs font-medium text-[var(--btn-slab-fg)] disabled:opacity-50"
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

        {replyOpen ? (
          <form onSubmit={handleSaveReply} className="hairline-slab-t mt-6 pt-4">
            <label
              htmlFor={`focus-reply-${letter.id}`}
              className="font-mono-meta block text-xs text-[var(--ink-on-slab-soft)]"
            >
              reply as ovi
            </label>
            <textarea
              id={`focus-reply-${letter.id}`}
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
                  className="btn-slab control-flat cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium disabled:opacity-50"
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
    </div>
  );
}
