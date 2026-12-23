interface HeartIconProps {
  active?: boolean;
  className?: string;
}

export function HeartIcon({ active = false, className = 'h-4 w-4' }: HeartIconProps) {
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
