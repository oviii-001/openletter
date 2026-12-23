import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ComposeModal } from '@/components/ComposeModal';
import { SpatialBoard } from '@/components/SpatialBoard';
import type { Letter } from '@/lib/letters';

vi.mock('@/lib/letters', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/letters')>();
  return {
    ...actual,
    createLetter: vi.fn().mockResolvedValue('mock-id'),
  };
});

describe('ComposeModal', () => {
  it('shows validation error when submitting fewer than 3 characters', async () => {
    render(<ComposeModal open={true} onClose={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/your note/i), {
      target: { value: 'hi' },
    });
    fireEvent.click(screen.getByRole('button', { name: /leave it/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /at least 3 characters/i,
    );
  });

  it('updates live character counter and mood tone selection', () => {
    render(<ComposeModal open={true} onClose={vi.fn()} />);

    const duskBtn = screen.getByRole('button', { name: /dusk tone/i });
    fireEvent.click(duskBtn);
    expect(duskBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.change(screen.getByLabelText(/your note/i), {
      target: { value: 'Hope 2027 treats you kindly.' },
    });
    expect(screen.getByText('28/500')).toBeInTheDocument();
  });

  it('does not show category labels or filters', () => {
    render(<ComposeModal open={true} onClose={vi.fn()} />);

    expect(screen.queryByText(/advice/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/question/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/random/i)).not.toBeInTheDocument();
  });
});

describe('SpatialBoard', () => {
  const sampleLetters: Letter[] = [
    {
      id: '1',
      body: 'Keep building things that feel calm and honest.',
      category: 'advice',
      senderAlias: '',
      surface: 'sand',
      createdAt: new Date(Date.now() - 120_000),
      reply: {
        body: 'Means a lot. Carrying that into 2027.',
        repliedAt: new Date(Date.now() - 60_000),
      },
    },
    {
      id: '2',
      body: 'Still glad we met this year.',
      category: 'random',
      senderAlias: 'Nadia',
      surface: 'dusk',
      createdAt: new Date(Date.now() - 3600_000),
      reply: null,
    },
  ];

  it('renders notes, anonymous fallback, replies, and personal photos with no filters', () => {
    render(
      <SpatialBoard
        letters={sampleLetters}
        loading={false}
        error={null}
        layoutMode="tidy"
        onSelectLetter={vi.fn()}
      />,
    );

    expect(screen.getByText(/Keep building things/i)).toBeInTheDocument();
    expect(screen.getByText('Anonymous')).toBeInTheDocument();
    expect(screen.getByText('ovi')).toBeInTheDocument();
    expect(screen.getByText('Nadia')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /filter/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/advice/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/question/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/random/i)).not.toBeInTheDocument();
  });

  it('shows quiet empty state when wall has no notes', () => {
    render(
      <SpatialBoard
        letters={[]}
        loading={false}
        error={null}
        layoutMode="tidy"
        onSelectLetter={vi.fn()}
      />,
    );

    expect(screen.getByText(/the wall is quiet/i)).toBeInTheDocument();
  });
});
