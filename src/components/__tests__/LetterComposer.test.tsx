import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CreateNoteForm } from '@/components/CreateNoteForm';
import { NoteModal } from '@/components/NoteModal';
import { NoteTile } from '@/components/NoteTile';
import { toggleLetterPin, type Letter } from '@/lib/letters';

vi.mock('@/lib/letters', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/letters')>();
  return {
    ...actual,
    createLetter: vi.fn().mockResolvedValue('mock-id'),
    toggleLetterReaction: vi.fn().mockResolvedValue(undefined),
    toggleLetterPin: vi.fn().mockResolvedValue(undefined),
    subscribeToComments: vi.fn((_id, onData) => {
      onData([]);
      return () => {};
    }),
    createComment: vi.fn().mockResolvedValue('mock-comment-id'),
  };
});

const repliedLetter: Letter = {
  id: '1',
  body: 'Keep building things that feel calm and honest. '.repeat(6),
  category: 'random',
  senderAlias: '',
  surface: 'paper',
  createdAt: new Date(Date.now() - 120_000),
  reply: {
    body: 'Means a lot. Carrying that into 2027.',
    repliedAt: new Date(Date.now() - 60_000),
  },
  reactions: { heart: 3 },
  commentCount: 2,
  sortOrder: null,
  pinned: false,
};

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
  it('renders compact card with Read more cue, Love count, comment count, and reply preview', () => {
    const onOpen = vi.fn();
    render(<NoteTile letter={repliedLetter} isOwner={false} onOpen={onOpen} />);

    expect(screen.getByText('Read more')).toBeInTheDocument();
    expect(screen.getByText('Anonymous')).toBeInTheDocument();
    expect(screen.getByText('ovi')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /open note comments/i }));
    expect(onOpen).toHaveBeenCalledWith('1');
  });

  it('toggles Love inline without opening the modal', () => {
    const onOpen = vi.fn();
    render(<NoteTile letter={repliedLetter} isOwner={false} onOpen={onOpen} />);

    fireEvent.click(screen.getByRole('button', { name: /react with love/i }));
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('enables drag-to-reorder only for the owner and passes source and target ids on drop', () => {
    const onDropCard = vi.fn();
    const { rerender } = render(
      <NoteTile
        letter={repliedLetter}
        isOwner={false}
        onOpen={vi.fn()}
        onDropCard={onDropCard}
      />,
    );

    const card = screen.getByRole('button', { name: /keep building things/i });
    expect(card).toHaveAttribute('draggable', 'false');

    rerender(
      <NoteTile
        letter={repliedLetter}
        isOwner={true}
        onOpen={vi.fn()}
        onDropCard={onDropCard}
      />,
    );

    expect(card).toHaveAttribute('draggable', 'true');
    fireEvent.drop(card, {
      dataTransfer: {
        getData: (type: string) => (type === 'text/plain' ? 'source-note-99' : ''),
      },
    });
    expect(onDropCard).toHaveBeenCalledWith('source-note-99', '1');
  });

  it('shows the 3D pin badge when pinned and restricts the pin toggle to the owner', () => {
    const pinnedLetter: Letter = { ...repliedLetter, pinned: true };
    const { rerender } = render(
      <NoteTile letter={pinnedLetter} isOwner={false} onOpen={vi.fn()} />,
    );

    expect(screen.getByRole('img', { name: /pinned by ovi/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /unpin note/i })).not.toBeInTheDocument();

    rerender(<NoteTile letter={pinnedLetter} isOwner={true} onOpen={vi.fn()} />);
    const toggle = screen.getByRole('button', { name: /unpin note/i });
    fireEvent.click(toggle);
    expect(toggleLetterPin).toHaveBeenCalledWith('1', false);
  });
});

describe('NoteModal', () => {
  it('shows full note, reply, inline comments, and owner controls only for owner', () => {
    render(<NoteModal letter={repliedLetter} isOwner={true} onClose={vi.fn()} />);

    expect(screen.getByRole('dialog', { name: /full note/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/write a comment/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^pin$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit reply/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete note/i })).toBeInTheDocument();
  });

  it('hides pin control from visitors', () => {
    render(<NoteModal letter={repliedLetter} isOwner={false} onClose={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /^pin$/i })).not.toBeInTheDocument();
  });
});
