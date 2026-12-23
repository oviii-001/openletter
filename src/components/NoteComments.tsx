'use client';

import { useEffect, useState, type FormEvent } from 'react';

import {
  COMMENT_BODY_MAX,
  createComment,
  createCommentSchema,
  deleteComment,
  formatLetterTimestamp,
  formatSenderAlias,
  SENDER_ALIAS_MAX,
  subscribeToComments,
  type NoteComment,
} from '@/lib/letters';

const COMMENT_COOLDOWN_SECONDS = 5;

interface NoteCommentsProps {
  letterId: string;
  commentCount: number;
  isOwner: boolean;
}

export function NoteComments({
  letterId,
  commentCount,
  isOwner,
}: NoteCommentsProps) {
  const [comments, setComments] = useState<NoteComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [body, setBody] = useState('');
  const [senderAlias, setSenderAlias] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToComments(
      letterId,
      (nextComments) => {
        setComments(nextComments);
        setLoadError(null);
        setLoading(false);
      },
      (error) => {
        setLoadError(error.message);
        setLoading(false);
      },
    );
    return () => unsubscribe();
  }, [letterId]);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || cooldown > 0) {
      return;
    }

    setFormError(null);
    const parsed = createCommentSchema.safeParse({ body, senderAlias });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Write a comment first.');
      return;
    }

    setSubmitting(true);
    try {
      await createComment(letterId, parsed.data);
      setBody('');
      setSenderAlias('');
      setCooldown(COMMENT_COOLDOWN_SECONDS);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not post comment.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(commentId: string) {
    setDeletingId(commentId);
    setFormError(null);
    try {
      await deleteComment(letterId, commentId, Math.max(commentCount, comments.length));
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not remove comment.',
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="border-t border-[var(--border-hairline)] px-5 py-4">
      {loading ? (
        <p className="font-mono-meta text-[11px] text-[var(--ink-muted)]" aria-live="polite">
          Loading comments...
        </p>
      ) : null}

      {!loading && loadError ? (
        <p role="alert" className="text-xs text-[var(--accent-danger)]">
          {loadError}
        </p>
      ) : null}

      {!loading && !loadError && comments.length === 0 ? (
        <p className="text-xs text-[var(--ink-muted)]">
          No comments yet. Say something.
        </p>
      ) : null}

      {!loading && !loadError && comments.length > 0 ? (
        <ul className="flex flex-col gap-3 pb-3.5">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="flex flex-col gap-1 border-b border-[var(--border-hairline)] pb-3 last:border-b-0 last:pb-0"
            >
              <p className="whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-[var(--ink-primary)]">
                {comment.body}
              </p>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-meta text-[11px] text-[var(--ink-secondary)]">
                    {formatSenderAlias(comment.senderAlias)}
                  </span>
                  <time className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                    {formatLetterTimestamp(comment.createdAt)}
                  </time>
                </div>

                {isOwner ? (
                  <button
                    type="button"
                    disabled={deletingId === comment.id}
                    onClick={() => handleDelete(comment.id)}
                    className="control-flat cursor-pointer font-mono-meta text-[11px] text-[var(--ink-muted)] hover:text-[var(--accent-danger)] disabled:opacity-50"
                  >
                    {deletingId === comment.id ? 'removing' : 'delete'}
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-3"
      >
        <label htmlFor={`comment-${letterId}`} className="sr-only">
          Write a comment
        </label>
        <input
          id={`comment-${letterId}`}
          type="text"
          maxLength={COMMENT_BODY_MAX}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          disabled={submitting}
          placeholder="Write a comment..."
          className="w-full bg-transparent text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
        />

        <div className="flex items-center justify-between gap-2">
          <input
            type="text"
            maxLength={SENDER_ALIAS_MAX}
            value={senderAlias}
            onChange={(event) => setSenderAlias(event.target.value)}
            disabled={submitting}
            placeholder="anonymous"
            aria-label="Comment alias"
            className="w-28 bg-transparent font-mono-meta text-[11px] text-[var(--ink-secondary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />

          <button
            type="submit"
            disabled={submitting || cooldown > 0 || !body.trim()}
            className="btn-accent control-flat cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-45"
          >
            {submitting ? 'Posting' : cooldown > 0 ? `${cooldown}s` : 'Post'}
          </button>
        </div>

        {formError ? (
          <p role="alert" className="text-xs text-[var(--accent-danger)]">
            {formError}
          </p>
        ) : null}
      </form>
    </div>
  );
}
