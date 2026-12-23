import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { LetterComposer } from '@/components/LetterComposer';
import { LetterWall } from '@/components/LetterWall';
import type { Letter } from '@/lib/letters';

vi.mock('@/lib/letters', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/letters')>();
  return {
    ...actual,
    createLetter: vi.fn().mockResolvedValue('mock-id'),
  };
});

describe('LetterComposer', () => {
  it('shows validation error when submitting fewer than 3 characters', async () => {
    render(<LetterComposer />);

    fireEvent.change(screen.getByLabelText(/your letter/i), {
      target: { value: 'hi' },
    });
    fireEvent.click(screen.getByRole('button', { name: /send anonymously/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /at least 3 characters/i,
    );
  });

  it('updates live character counter and toggles category', () => {
    render(<LetterComposer />);

    const questionBtn = screen.getByRole('button', { name: 'Question' });
    fireEvent.click(questionBtn);
    expect(questionBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.change(screen.getByLabelText(/your letter/i), {
      target: { value: 'What book changed 2026 for you?' },
    });
    expect(screen.getByText('31/500')).toBeInTheDocument();
  });

  it('shuffles a year-end prompt into the composer', () => {
    render(<LetterComposer />);

    fireEvent.click(screen.getByRole('button', { name: /shuffle prompt/i }));
    const textarea = screen.getByLabelText(/your letter/i) as HTMLTextAreaElement;
    expect(textarea.value.length).toBeGreaterThan(10);
  });
});

describe('LetterWall', () => {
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
      body: 'Favorite memory from this year?',
      category: 'question',
      senderAlias: 'Nadia',
      surface: 'dusk',
      createdAt: new Date(Date.now() - 3600_000),
      reply: null,
    },
  ];

  it('renders letters, anonymous fallback, replies, and filters by category', () => {
    render(
      <LetterWall
        letters={sampleLetters}
        loading={false}
        error={null}
        isOwner={false}
      />,
    );

    expect(screen.getByText(/Keep building things/i)).toBeInTheDocument();
    expect(screen.getByText('Anonymous')).toBeInTheDocument();
    expect(screen.getByText('Ovi replied')).toBeInTheDocument();
    expect(screen.getByText('Nadia')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Question \(1\)/i }));
    expect(screen.queryByText(/Keep building things/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Favorite memory/i)).toBeInTheDocument();
  });

  it('shows empty state when wall has no letters', () => {
    render(
      <LetterWall letters={[]} loading={false} error={null} isOwner={false} />,
    );

    expect(screen.getByText(/Nothing on the wall yet/i)).toBeInTheDocument();
  });
});
