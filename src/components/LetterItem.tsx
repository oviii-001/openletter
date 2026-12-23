'use client';

import { useState, type FormEvent } from 'react';
import { MessageSquareReply, Trash2 } from 'lucide-react';

import {
  CATEGORY_META,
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
  wide?: boolean;
}

export function LetterItem({ letter, isOwner, wide = false }: LetterItemProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyDraft, setReplyDraft] = useState(letter.reply?.body ?? '');
  const [savingReply, setSavingReply] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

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
      setActionError(err instanceof Error ? err.message : 'Could not delete letter.');
      setDeleting(false);
    }
  }

  return (
    <article
      className={`letter-surface-${letter.surface} flex flex-col justify-between border-r border-b border-[var(--hairline)] p-5 sm:p-6 ${
        wide ? 'md:col-span-2' : 'md:col-span-1'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span
            className={`category-ink-${letter.category} text-sm font-medium`}
          >
            {CATEGORY_META[letter.category].label}
          </span>
          <time className="font-mono-meta text-xs text-[var(--ink-muted)]">
            {formatLetterTimestamp(letter.createdAt)}
          </time>
        </div>

        <p
          className={`mt-4 whitespace-pre-wrap break-words text-[var(--ink-primary)] ${
            wide
              ? 'font-display text-[1.75rem] leading-[1.2] sm:text-[2rem]'
              : 'text-base leading-relaxed'
          }`}
        >
          {letter.body}
        </p>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-[var(--ink-secondary)]">
            From {formatSenderAlias(letter.senderAlias)}
          </span>

          {isOwner && !replyOpen && !confirmingDelete ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openReplyEditor}
                className="control-flat inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--ink-primary)] underline-offset-4 hover:underline"
              >
                <MessageSquareReply className="h-3.5 w-3.5" aria-hidden="true" />
                {letter.reply ? 'Edit reply' : 'Reply'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActionError(null);
                  setConfirmingDelete(true);
                }}
                aria-label="Delete letter"
                className="control-flat inline-flex cursor-pointer items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--accent-danger)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </button>
            </div>
          ) : null}
        </div>

        {confirmingDelete ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3">
            <span className="text-xs text-[var(--accent-danger)]">
              Remove this letter permanently?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="control-flat cursor-pointer bg-[var(--accent-danger)] px-2.5 py-1 text-xs font-medium text-[var(--paper-elevated)] disabled:opacity-50"
              >
                {deleting ? 'Deleting' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={deleting}
                className="control-flat cursor-pointer border border-[var(--hairline)] px-2.5 py-1 text-xs text-[var(--ink-secondary)] hover:border-[var(--ink-primary)]"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : null}

        {letter.reply && !replyOpen ? (
          <div className="mt-4 border-t border-[var(--hairline)] pt-4">
            <div className="border-l-2 border-[var(--ink-primary)] pl-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--ink-primary)]">
                  Ovi replied
                </span>
                <time className="font-mono-meta text-xs text-[var(--ink-muted)]">
                  {formatLetterTimestamp(letter.reply.repliedAt)}
                </time>
              </div>
              <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--ink-secondary)]">
                {letter.reply.body}
              </p>
            </div>
          </div>
        ) : null}

        {replyOpen ? (
          <form
            onSubmit={handleSaveReply}
            className="mt-4 border-t border-[var(--hairline)] pt-4"
          >
            <label
              htmlFor={`reply-${letter.id}`}
              className="block text-xs font-semibold text-[var(--ink-primary)]"
            >
              Reply as Ovi
            </label>
            <textarea
              id={`reply-${letter.id}`}
              rows={3}
              maxLength={REPLY_BODY_MAX}
              value={replyDraft}
              onChange={(event) => setReplyDraft(event.target.value)}
              placeholder="Write your reply..."
              className="mt-1.5 w-full resize-y border-b border-[var(--hairline)] bg-transparent px-0 py-1.5 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink-primary)] focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={savingReply}
                  className="control-flat cursor-pointer bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-medium text-[var(--paper-ground)] hover:bg-[var(--ink-secondary)] disabled:opacity-50"
                >
                  {savingReply ? 'Saving' : 'Save reply'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplyOpen(false);
                    setActionError(null);
                  }}
                  disabled={savingReply}
                  className="control-flat cursor-pointer border border-[var(--hairline)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:border-[var(--ink-primary)]"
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
          <p
            role="alert"
            className="mt-3 text-xs text-[var(--accent-danger)]"
          >
            {actionError}
          </p>
        ) : null}
      </div>
    </article>
  );
}
