import { describe, expect, it } from 'vitest';

import {
  COMMENT_BODY_MAX,
  createCommentSchema,
  createEmptyReactions,
  createLetterSchema,
  formatLetterTimestamp,
  formatSenderAlias,
  LETTER_BODY_MAX,
  replySchema,
  SENDER_ALIAS_MAX,
  sortLetters,
  type Letter,
} from '@/lib/letters';

function makeLetter(overrides: Partial<Letter> & { id: string }): Letter {
  return {
    body: 'Sample note body',
    category: 'random',
    senderAlias: '',
    surface: 'paper',
    createdAt: new Date('2026-12-24T00:00:00Z'),
    reply: null,
    reactions: { heart: 0 },
    commentCount: 0,
    sortOrder: null,
    pinned: false,
    ...overrides,
  };
}

describe('createLetterSchema', () => {
  it('accepts a valid advice letter with defaults', () => {
    const result = createLetterSchema.parse({
      body: 'Ship smaller, read more, rest properly.',
      category: 'advice',
    });

    expect(result.body).toBe('Ship smaller, read more, rest properly.');
    expect(result.category).toBe('advice');
    expect(result.senderAlias).toBe('');
    expect(result.surface).toBe('paper');
  });

  it('rejects whitespace-only or too-short body', () => {
    expect(createLetterSchema.safeParse({ body: '  ', category: 'random' }).success).toBe(false);
    expect(createLetterSchema.safeParse({ body: 'hi', category: 'question' }).success).toBe(false);
  });

  it('rejects body exceeding max length', () => {
    const tooLong = 'a'.repeat(LETTER_BODY_MAX + 1);
    expect(createLetterSchema.safeParse({ body: tooLong, category: 'advice' }).success).toBe(false);
  });

  it('rejects unknown category or surface', () => {
    expect(
      createLetterSchema.safeParse({ body: 'Valid letter', category: 'complaint' }).success,
    ).toBe(false);
    expect(
      createLetterSchema.safeParse({
        body: 'Valid letter',
        category: 'random',
        surface: 'neon',
      }).success,
    ).toBe(false);
  });

  it('rejects alias longer than 32 characters', () => {
    const result = createLetterSchema.safeParse({
      body: 'Hello from a friend',
      category: 'random',
      senderAlias: 'x'.repeat(SENDER_ALIAS_MAX + 1),
    });
    expect(result.success).toBe(false);
  });
});

describe('createCommentSchema', () => {
  it('accepts a valid comment with trimmed whitespace', () => {
    const result = createCommentSchema.parse({
      body: '  Same here!  ',
      senderAlias: '  Tariq  ',
    });
    expect(result.body).toBe('Same here!');
    expect(result.senderAlias).toBe('Tariq');
  });

  it('rejects empty comments and comments over max length', () => {
    expect(createCommentSchema.safeParse({ body: '   ' }).success).toBe(false);
    expect(
      createCommentSchema.safeParse({ body: 'a'.repeat(COMMENT_BODY_MAX + 1) }).success,
    ).toBe(false);
  });

  it('rejects comment alias over 32 characters', () => {
    expect(
      createCommentSchema.safeParse({
        body: 'Nice note',
        senderAlias: 'x'.repeat(SENDER_ALIAS_MAX + 1),
      }).success,
    ).toBe(false);
  });
});

describe('sortLetters', () => {
  const older = makeLetter({
    id: 'older',
    createdAt: new Date('2026-12-20T00:00:00Z'),
    reactions: { heart: 8 },
    commentCount: 1,
    sortOrder: 1,
  });
  const middle = makeLetter({
    id: 'middle',
    createdAt: new Date('2026-12-22T00:00:00Z'),
    reactions: { heart: 2 },
    commentCount: 5,
    sortOrder: 0,
  });
  const newest = makeLetter({
    id: 'newest',
    createdAt: new Date('2026-12-24T00:00:00Z'),
    reactions: { heart: 1 },
    commentCount: 0,
    sortOrder: null,
  });
  const list = [older, middle, newest];

  it('orders by custom sortOrder ascending, falling back to newest first', () => {
    expect(sortLetters(list).map((i) => i.id)).toEqual(['middle', 'older', 'newest']);
  });

  it('keeps pinned notes in their original position', () => {
    const pinnedOldest = makeLetter({ ...newest, id: 'pinned-last', createdAt: new Date('2026-12-10T00:00:00Z'), sortOrder: 2, pinned: true });
    const first = makeLetter({ ...older, id: 'first', sortOrder: 0, pinned: false });
    const second = makeLetter({ ...middle, id: 'second', sortOrder: 1, pinned: false });
    expect(sortLetters([pinnedOldest, second, first]).map((i) => i.id)).toEqual([
      'first',
      'second',
      'pinned-last',
    ]);
  });
});

describe('replySchema', () => {
  it('trims valid replies and rejects empty replies', () => {
    expect(replySchema.parse({ body: '  Thank you!  ' }).body).toBe('Thank you!');
    expect(replySchema.safeParse({ body: '   ' }).success).toBe(false);
  });
});

describe('formatting helpers', () => {
  it('defaults blank alias to Anonymous', () => {
    expect(formatSenderAlias('')).toBe('Anonymous');
    expect(formatSenderAlias('   ')).toBe('Anonymous');
    expect(formatSenderAlias('Rafi')).toBe('Rafi');
  });

  it('formats missing or recent timestamps safely', () => {
    expect(formatLetterTimestamp(null)).toBe('just now');
    expect(formatLetterTimestamp(new Date(Date.now() - 10_000))).toBe('just now');
    expect(formatLetterTimestamp(new Date(Date.now() - 5 * 60_000))).toBe('5m ago');
  });
});

describe('createEmptyReactions', () => {
  it('initializes only the heart reaction key', () => {
    expect(createEmptyReactions()).toEqual({ heart: 0 });
  });
});
