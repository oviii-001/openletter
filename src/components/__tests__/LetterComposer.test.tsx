import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CreateNoteForm } from '@/components/CreateNoteForm';
import { NoteTile } from '@/components/NoteTile';
import type { Letter } from '@/lib/letters';

vi.mock('@/lib/letters', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/letters')>();
  return {
    ...actual,
    createLetter: vi.fn().mockResolvedValue('mock-id'),
    toggleLetterReaction: vi.fn().mockResolvedValue(undefined),
    subscribeToComments: vi.fn((_id, onData) => {
      onData([]);
      return () => {};
    }),
    createComment: vi.fn().mockResolvedValue('mock-comment-id'),
  };
});

describe('CreateNoteForm', () => {
  it('shows validation error when submitting fewer than 3 characters', async () => {
    render(<CreateNoteForm />);

    fireEvent.change(screen.getByLabelText(/your note/i), {
      target: { value: 'hi' },
    });
    fireEvent.click(screen.getByRole('button', { name: /send anonymously/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /at least 3 characters/i,
    );
  });

  it('updates live character counter', () => {
    render(<CreateNoteForm />);

    fireEvent.change(screen.getByLabelText(/your note/i), {
      target: { value: 'Hope 2027 treats you kindly.' },
    });
    expect(screen.getByText('28/500')).toBeInTheDocument();
  });

  it('does not show category labels or filters', () => {
    render(<CreateNoteForm />);

    expect(screen.queryByText(/advice/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/question/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/random/i)).not.toBeInTheDocument();
  });
});

describe('NoteTile', () => {
  const repliedLetter: Letter = {
    id: '1',
    body: 'Keep building things that feel calm and honest.',
    category: 'random',
    senderAlias: '',
    surface: 'paper',
    createdAt: new Date(Date.now() - 120_000),
    reply: {
      body: 'Means a lot. Carrying that into 2027.',
      repliedAt: new Date(Date.now() - 60_000),
    },
    reactions: { heart: 3, fire: 1, laugh: 0, wow: 0, tears: 0 },
    commentCount: 2,
  };

  it('renders note body, reactions, comment count, anonymous fallback, and reply band', () => {
    render(<NoteTile letter={repliedLetter} isOwner={false} />);

    expect(screen.getByText(/Keep building things/i)).toBeInTheDocument();
    expect(screen.getByText('Anonymous')).toBeInTheDocument();
    expect(screen.getByText(/Means a lot/i)).toBeInTheDocument();
    expect(screen.getByText('ovi')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.queryByText(/advice/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/question/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/random/i)).not.toBeInTheDocument();
  });

  it('opens reaction picker, toggles heart optimistically, and opens comments inline', () => {
    render(<NoteTile letter={repliedLetter} isOwner={false} />);

    fireEvent.click(screen.getByRole('button', { name: /react with love/i }));
    expect(screen.getByText('4')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /add reaction/i }));
    expect(screen.getByRole('group', { name: /choose a reaction/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /toggle comments/i }));
    expect(screen.getByPlaceholderText(/write a comment/i)).toBeInTheDocument();
  });

  it('shows owner reply and delete controls only when isOwner is true', () => {
    render(<NoteTile letter={repliedLetter} isOwner={true} />);

    expect(screen.getByRole('button', { name: /edit reply/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete note/i })).toBeInTheDocument();
  });
});
