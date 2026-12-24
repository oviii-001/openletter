import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { z } from 'zod';

import { getDb } from '@/lib/firebase';

export const LETTER_CATEGORIES = ['advice', 'question', 'random'] as const;
export type LetterCategory = (typeof LETTER_CATEGORIES)[number];

export const LETTER_SURFACES = ['paper', 'sand', 'sage', 'blush', 'dusk'] as const;
export type LetterSurface = (typeof LETTER_SURFACES)[number];

export const REACTION_TYPES = ['heart', 'fire', 'laugh', 'wow', 'tears'] as const;
export type ReactionType = (typeof REACTION_TYPES)[number];
export type ReactionCounts = Record<ReactionType, number>;

export const LETTERS_COLLECTION = 'messages';
export const COMMENTS_SUBCOLLECTION = 'comments';
export const LETTER_BODY_MIN = 3;
export const LETTER_BODY_MAX = 500;
export const SENDER_ALIAS_MAX = 32;
export const REPLY_BODY_MIN = 1;
export const REPLY_BODY_MAX = 500;
export const COMMENT_BODY_MIN = 1;
export const COMMENT_BODY_MAX = 300;
export const WALL_QUERY_LIMIT = 100;
export const COMMENT_QUERY_LIMIT = 50;

export function createEmptyReactions(): ReactionCounts {
  return { heart: 0, fire: 0, laugh: 0, wow: 0, tears: 0 };
}

export const createLetterSchema = z.object({
  body: z
    .string()
    .trim()
    .min(LETTER_BODY_MIN, `Write at least ${LETTER_BODY_MIN} characters.`)
    .max(LETTER_BODY_MAX, `Keep it under ${LETTER_BODY_MAX} characters.`),
  category: z.enum(LETTER_CATEGORIES),
  senderAlias: z
    .string()
    .trim()
    .max(SENDER_ALIAS_MAX, `Alias must be ${SENDER_ALIAS_MAX} characters or fewer.`)
    .default(''),
  surface: z.enum(LETTER_SURFACES).default('paper'),
});

export type CreateLetterInput = z.infer<typeof createLetterSchema>;

export const replySchema = z.object({
  body: z
    .string()
    .trim()
    .min(REPLY_BODY_MIN, 'Write a reply before saving.')
    .max(REPLY_BODY_MAX, `Keep your reply under ${REPLY_BODY_MAX} characters.`),
});

export type ReplyInput = z.infer<typeof replySchema>;

export const createCommentSchema = z.object({
  body: z
    .string()
    .trim()
    .min(COMMENT_BODY_MIN, 'Write a comment before posting.')
    .max(COMMENT_BODY_MAX, `Keep your comment under ${COMMENT_BODY_MAX} characters.`),
  senderAlias: z
    .string()
    .trim()
    .max(SENDER_ALIAS_MAX, `Alias must be ${SENDER_ALIAS_MAX} characters or fewer.`)
    .default(''),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;

export interface LetterReply {
  body: string;
  repliedAt: Date | null;
}

export interface Letter {
  id: string;
  body: string;
  category: LetterCategory;
  senderAlias: string;
  surface: LetterSurface;
  createdAt: Date | null;
  reply: LetterReply | null;
  reactions: ReactionCounts;
  commentCount: number;
  sortOrder: number | null;
}

export type SortMode = 'newest' | 'oldest' | 'loved' | 'discussed' | 'custom';

export interface NoteComment {
  id: string;
  body: string;
  senderAlias: string;
  createdAt: Date | null;
}

function toDate(value: unknown): Date | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === 'object' && 'toDate' in value && typeof (value as Timestamp).toDate === 'function') {
    return (value as Timestamp).toDate();
  }
  return null;
}

function isLetterCategory(value: unknown): value is LetterCategory {
  return typeof value === 'string' && (LETTER_CATEGORIES as readonly string[]).includes(value);
}

function isLetterSurface(value: unknown): value is LetterSurface {
  return typeof value === 'string' && (LETTER_SURFACES as readonly string[]).includes(value);
}

function normalizeReactions(raw: unknown): ReactionCounts {
  const counts = createEmptyReactions();
  if (!raw || typeof raw !== 'object') {
    return counts;
  }
  const map = raw as Record<string, unknown>;
  for (const key of REACTION_TYPES) {
    const val = map[key];
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      counts[key] = Math.floor(val);
    }
  }
  return counts;
}

/**
 * Maps a Firestore document snapshot into a typed Letter domain model.
 * Safely defaults missing fields so older documents remain fully compatible.
 */
export function mapLetterDoc(snapshot: QueryDocumentSnapshot<DocumentData>): Letter {
  const data = snapshot.data();
  const rawReply = data.reply as { body?: unknown; repliedAt?: unknown } | null | undefined;
  const reply: LetterReply | null =
    rawReply && typeof rawReply.body === 'string'
      ? {
          body: rawReply.body,
          repliedAt: toDate(rawReply.repliedAt),
        }
      : null;

  const rawCount = data.commentCount;
  const commentCount =
    typeof rawCount === 'number' && Number.isFinite(rawCount) && rawCount > 0
      ? Math.floor(rawCount)
      : 0;

  const rawSort = data.sortOrder;
  const sortOrder =
    typeof rawSort === 'number' && Number.isFinite(rawSort) && rawSort >= 0
      ? Math.floor(rawSort)
      : null;

  return {
    id: snapshot.id,
    body: typeof data.body === 'string' ? data.body : '',
    category: isLetterCategory(data.category) ? data.category : 'random',
    senderAlias: typeof data.senderAlias === 'string' ? data.senderAlias.trim() : '',
    surface: isLetterSurface(data.surface) ? data.surface : 'paper',
    createdAt: toDate(data.createdAt),
    reply,
    reactions: normalizeReactions(data.reactions),
    commentCount,
    sortOrder,
  };
}

/**
 * Maps a Firestore comment document snapshot into a typed NoteComment model.
 */
export function mapCommentDoc(snapshot: QueryDocumentSnapshot<DocumentData>): NoteComment {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    body: typeof data.body === 'string' ? data.body : '',
    senderAlias: typeof data.senderAlias === 'string' ? data.senderAlias.trim() : '',
    createdAt: toDate(data.createdAt),
  };
}

/**
 * Returns the display name for a sender, falling back to "Anonymous".
 */
export function formatSenderAlias(alias: string): string {
  const trimmed = alias.trim();
  return trimmed.length > 0 ? trimmed : 'Anonymous';
}

/**
 * Formats a timestamp using a concise relative style.
 */
export function formatLetterTimestamp(date: Date | null): string {
  if (!date) {
    return 'just now';
  }
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 45) {
    return 'just now';
  }
  if (diffSeconds < 3600) {
    const mins = Math.max(1, Math.floor(diffSeconds / 60));
    return `${mins}m ago`;
  }
  if (diffSeconds < 86400) {
    const hours = Math.floor(diffSeconds / 3600);
    return `${hours}h ago`;
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  }).format(date);
}

function getCreatedTime(letter: Letter): number {
  return letter.createdAt ? letter.createdAt.getTime() : Number.MAX_SAFE_INTEGER;
}

/**
 * Returns a sorted copy of the Letters array according to the selected SortMode.
 */
export function sortLetters(letters: Letter[], mode: SortMode): Letter[] {
  const copy = [...letters];
  switch (mode) {
    case 'oldest':
      return copy.sort((a, b) => getCreatedTime(a) - getCreatedTime(b));
    case 'loved':
      return copy.sort((a, b) => {
        const diff = (b.reactions?.heart ?? 0) - (a.reactions?.heart ?? 0);
        return diff !== 0 ? diff : getCreatedTime(b) - getCreatedTime(a);
      });
    case 'discussed':
      return copy.sort((a, b) => {
        const diff = b.commentCount - a.commentCount;
        return diff !== 0 ? diff : getCreatedTime(b) - getCreatedTime(a);
      });
    case 'custom':
      return copy.sort((a, b) => {
        if (a.sortOrder !== null && b.sortOrder !== null) {
          return a.sortOrder - b.sortOrder;
        }
        if (a.sortOrder !== null) {
          return -1;
        }
        if (b.sortOrder !== null) {
          return 1;
        }
        return getCreatedTime(b) - getCreatedTime(a);
      });
    case 'newest':
    default:
      return copy.sort((a, b) => getCreatedTime(b) - getCreatedTime(a));
  }
}

/**
 * Persists custom card ordering (owner-only, protected by Firestore Rules).
 */
export async function saveLetterOrder(orderedIds: string[]): Promise<void> {
  const db = getDb();
  if (!db) {
    throw new Error('Firebase is not configured.');
  }

  const batch = writeBatch(db);
  orderedIds.forEach((id, index) => {
    batch.update(doc(db, LETTERS_COLLECTION, id), { sortOrder: index });
  });
  await batch.commit();
}

/**
 * Subscribes to public Letters on the Wall, ordered newest first.
 */
export function subscribeToLetters(
  onData: (letters: Letter[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const db = getDb();
  if (!db) {
    onError(new Error('Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* keys to .env.local.'));
    return () => {};
  }

  const lettersQuery = query(
    collection(db, LETTERS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(WALL_QUERY_LIMIT),
  );

  return onSnapshot(
    lettersQuery,
    (snapshot) => {
      onData(snapshot.docs.map(mapLetterDoc));
    },
    (error) => {
      onError(error instanceof Error ? error : new Error('Failed to load letters.'));
    },
  );
}

/**
 * Validates and publishes a new anonymous Letter to Firestore.
 */
export async function createLetter(input: CreateLetterInput): Promise<string> {
  const parsed = createLetterSchema.parse(input);
  const db = getDb();
  if (!db) {
    throw new Error('Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* keys to .env.local.');
  }

  const docRef = await addDoc(collection(db, LETTERS_COLLECTION), {
    body: parsed.body,
    category: parsed.category,
    senderAlias: parsed.senderAlias,
    surface: parsed.surface,
    createdAt: serverTimestamp(),
    reply: null,
    reactions: createEmptyReactions(),
    commentCount: 0,
  });
  return docRef.id;
}

/**
 * Atomically increments or decrements a single reaction counter on a Letter.
 */
export async function toggleLetterReaction(
  letterId: string,
  type: ReactionType,
  delta: 1 | -1,
): Promise<void> {
  const db = getDb();
  if (!db) {
    throw new Error('Firebase is not configured.');
  }

  await updateDoc(doc(db, LETTERS_COLLECTION, letterId), {
    [`reactions.${type}`]: increment(delta),
  });
}

/**
 * Attaches or updates the Owner's Reply on a Letter. Protected by Firestore Rules.
 */
export async function replyToLetter(letterId: string, body: string): Promise<void> {
  const parsed = replySchema.parse({ body });
  const db = getDb();
  if (!db) {
    throw new Error('Firebase is not configured.');
  }

  await updateDoc(doc(db, LETTERS_COLLECTION, letterId), {
    reply: {
      body: parsed.body,
      repliedAt: serverTimestamp(),
    },
  });
}

/**
 * Clears the Owner's Reply on a Letter. Protected by Firestore Rules.
 */
export async function clearLetterReply(letterId: string): Promise<void> {
  const db = getDb();
  if (!db) {
    throw new Error('Firebase is not configured.');
  }

  await updateDoc(doc(db, LETTERS_COLLECTION, letterId), {
    reply: null,
  });
}

/**
 * Permanently removes a Letter from the Wall. Protected by Firestore Rules.
 */
export async function deleteLetter(letterId: string): Promise<void> {
  const db = getDb();
  if (!db) {
    throw new Error('Firebase is not configured.');
  }

  await deleteDoc(doc(db, LETTERS_COLLECTION, letterId));
}

/**
 * Subscribes to public anonymous comments on a specific Letter, oldest first.
 */
export function subscribeToComments(
  letterId: string,
  onData: (comments: NoteComment[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const db = getDb();
  if (!db) {
    onError(new Error('Firebase is not configured.'));
    return () => {};
  }

  const commentsQuery = query(
    collection(db, LETTERS_COLLECTION, letterId, COMMENTS_SUBCOLLECTION),
    orderBy('createdAt', 'asc'),
    limit(COMMENT_QUERY_LIMIT),
  );

  return onSnapshot(
    commentsQuery,
    (snapshot) => {
      onData(snapshot.docs.map(mapCommentDoc));
    },
    (error) => {
      onError(error instanceof Error ? error : new Error('Failed to load comments.'));
    },
  );
}

/**
 * Creates a public anonymous comment and atomically increments commentCount.
 */
export async function createComment(
  letterId: string,
  input: CreateCommentInput,
): Promise<string> {
  const parsed = createCommentSchema.parse(input);
  const db = getDb();
  if (!db) {
    throw new Error('Firebase is not configured.');
  }

  const parentRef = doc(db, LETTERS_COLLECTION, letterId);
  const commentRef = doc(collection(parentRef, COMMENTS_SUBCOLLECTION));

  const batch = writeBatch(db);
  batch.set(commentRef, {
    body: parsed.body,
    senderAlias: parsed.senderAlias,
    createdAt: serverTimestamp(),
  });
  batch.update(parentRef, {
    commentCount: increment(1),
  });
  await batch.commit();
  return commentRef.id;
}

/**
 * Deletes a comment (owner-only) and decrements commentCount when positive.
 */
export async function deleteComment(
  letterId: string,
  commentId: string,
  currentCount: number,
): Promise<void> {
  const db = getDb();
  if (!db) {
    throw new Error('Firebase is not configured.');
  }

  const parentRef = doc(db, LETTERS_COLLECTION, letterId);
  const commentRef = doc(parentRef, COMMENTS_SUBCOLLECTION, commentId);

  const batch = writeBatch(db);
  batch.delete(commentRef);
  if (currentCount > 0) {
    batch.update(parentRef, {
      commentCount: increment(-1),
    });
  }
  await batch.commit();
}
