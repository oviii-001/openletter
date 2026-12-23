import type { ReactionType } from '@/lib/letters';

export const REACTION_LABELS: Record<ReactionType, string> = {
  heart: 'Love',
  fire: 'Fire',
  laugh: 'Haha',
  wow: 'Whoa',
  tears: 'Feels',
};

interface ReactionIconProps {
  type: ReactionType;
  active?: boolean;
  className?: string;
}

export function ReactionIcon({
  type,
  active = false,
  className = 'h-4 w-4',
}: ReactionIconProps) {
  switch (type) {
    case 'heart':
      return (
        <svg
          viewBox="0 0 24 24"
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 20.4c-.3 0-.6-.1-.8-.3C7.2 16.5 3 13 3 8.8 3 6 5.2 4 7.8 4c1.6 0 3.1.8 4.2 2 1.1-1.2 2.6-2 4.2-2C18.8 4 21 6 21 8.8c0 4.2-4.2 7.7-8.2 11.3-.2.2-.5.3-.8.3Z" />
        </svg>
      );
    case 'fire':
      return (
        <svg
          viewBox="0 0 24 24"
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 2.5c2.5 3.2 5.5 6.3 5.5 10.7a5.5 5.5 0 1 1-11 0c0-2.1.8-4 2.1-5.6.3 1.4 1.2 2.4 2.3 2.7-.2-2.6.5-5.3 1.1-7.8Z" />
        </svg>
      );
    case 'laugh':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M8 14s1.5 3 4 3 4-3 4-3" />
          <path d="M8.5 9.5 10 10.5M15.5 9.5 14 10.5" />
        </svg>
      );
    case 'wow':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <circle cx="9" cy="9.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="9.5" r="1" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="15.2" rx="1.9" ry="2.3" />
        </svg>
      );
    case 'tears':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 10.2h2M13.5 10.2h2" />
          <path d="M9 15.8c.9-.9 2-1.3 3-1.3s2.1.4 3 1.3" />
          <path d="M16.5 13.5c0 1 .7 1.7.7 1.7s.7-.7.7-1.7a.7.7 0 0 0-1.4 0Z" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

export function CommentIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 12c0 4.4-4 8-9 8-1.4 0-2.7-.3-3.9-.8L3 20.5l1.3-3.9C3.5 15.2 3 13.7 3 12c0-4.4 4-8 9-8s9 3.6 9 8Z" />
    </svg>
  );
}

export function PlusIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
