'use client';

import { useId } from 'react';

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

export function PinOutlineIcon({
  active = false,
  className = 'h-3.5 w-3.5',
}: {
  active?: boolean;
  className?: string;
}) {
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
      <path d="M12 17v5" />
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    </svg>
  );
}

/**
 * Tilted 3D-shaded pushpin rendered purely with SVG gradients (no CSS shadows).
 */
export function PinIcon3D({ className = 'h-6 w-6' }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const headId = `pin-head-${uid}`;
  const collarId = `pin-collar-${uid}`;
  const bodyId = `pin-body-${uid}`;
  const needleId = `pin-needle-${uid}`;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      role="img"
      aria-label="Pinned by ovi"
    >
      <defs>
        <radialGradient id={headId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ff8fa0" />
          <stop offset="42%" stopColor="#e63946" />
          <stop offset="100%" stopColor="#7f1422" />
        </radialGradient>
        <linearGradient id={bodyId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f45d6d" />
          <stop offset="50%" stopColor="#c92335" />
          <stop offset="100%" stopColor="#69101b" />
        </linearGradient>
        <linearGradient id={collarId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff9aa8" />
          <stop offset="45%" stopColor="#d62839" />
          <stop offset="100%" stopColor="#5c0d17" />
        </linearGradient>
        <linearGradient id={needleId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f3f4f6" />
          <stop offset="55%" stopColor="#9ca3af" />
          <stop offset="100%" stopColor="#4b5563" />
        </linearGradient>
      </defs>

      <g transform="rotate(34 16 16)">
        {/* Subtle flat contact ellipse on the card surface */}
        <ellipse cx="16" cy="27.2" rx="2.6" ry="0.9" fill="#000000" fillOpacity="0.45" />
        {/* Metallic tapered needle */}
        <path
          d="M14.9 18.2L17.1 18.2L16.35 26.8C16.25 27.3 15.75 27.3 15.65 26.8Z"
          fill={`url(#${needleId})`}
        />
        {/* Lower wide flange */}
        <ellipse cx="16" cy="17.2" rx="6.6" ry="2.2" fill={`url(#${collarId})`} />
        <ellipse cx="16" cy="16.8" rx="6.2" ry="1.8" fill={`url(#${bodyId})`} />
        {/* Tapered neck */}
        <path
          d="M12.2 10.6H19.8L18.4 16.8H13.6Z"
          fill={`url(#${bodyId})`}
        />
        {/* Top dome cap */}
        <ellipse cx="16" cy="8.4" rx="5.8" ry="3.2" fill={`url(#${headId})`} />
        <ellipse cx="16" cy="7.6" rx="5.5" ry="2.5" fill={`url(#${headId})`} />
        {/* Crisp specular highlight arc */}
        <path
          d="M12.3 6.9C13.4 5.9 15.2 5.6 16.8 6.0"
          stroke="#ffe4e8"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
      </g>
    </svg>
  );
}
