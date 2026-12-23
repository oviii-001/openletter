import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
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

export const LETTERS_COLLECTION = 'messages';
export const LETTER_BODY_MIN = 3;
export const LETTER_BODY_MAX = 500;
export const SENDER_ALIAS_MAX = 32;
export const REPLY_BODY_MIN = 1;
export const REPLY_BODY_MAX = 500;

export const CATEGORY_META: Record<
  LetterCategory,
  { label: string; prompt: string }
> = {
  advice: {
    label: 'Advice',
    prompt: 'Something to carry into 2027.',
  },
  question: {
    label: 'Question',
    prompt: 'Ask anything before the year closes.',
  },
  random: {
    label: 'Random',
    prompt: 'A note, memory, or stray thought.',
  },
};

export const SURFACE_META: Record<
  LetterSurface,
  { label: string; cssVar: string }
> = {
  paper: { label: 'Paper', cssVar: 'var(--surface-paper)' },
  sand: { label: 'Sand', cssVar: 'var(--surface-sand)' },
  sage: { label: 'Sage', cssVar: 'var(--surface-sage)' },
  blush: { label: 'Blush', cssVar: 'var(--surface-blush)' },
  dusk: { label: 'Dusk', cssVar: 'var(--surface-dusk)' },
};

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

/**
 * Maps a Firestore document snapshot into a typed Letter domain model.
 * Safely defaults missing/unrecognized presentation fields.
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

  return {
    id: snapshot.id,
    body: typeof data.body === 'string' ? data.body : '',
    category: isLetterCategory(data.category) ? data.category : 'random',
    senderAlias: typeof data.senderAlias === 'string' ? data.senderAlias.trim() : '',
    surface: isLetterSurface(data.surface) ? data.surface : 'paper',
    createdAt: toDate(data.createdAt),
    reply,
  };
}

/**
 * Returns the display name for a letter's sender, falling back to "Anonymous".
 */
export function formatSenderAlias(alias: string): string {
  const trimmed = alias.trim();
  return trimmed.length > 0 ? trimmed : 'Anonymous';
}

/**
 * Formats a timestamp for the editorial wall using a concise Dec 2026-friendly style.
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

/**
 * Subscribes to all public Letters on the Wall, ordered newest first.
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
  });
  return docRef.id;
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
