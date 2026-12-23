'use client';

import Image from 'next/image';

import { LetterItem } from '@/components/LetterItem';
import type { Letter } from '@/lib/letters';

interface LetterWallProps {
  letters: Letter[];
  loading: boolean;
  error: string | null;
  isOwner: boolean;
}

const WALL_PHOTOS = [
  {
    src: '/images/ovi-2.jpg',
    alt: 'Ismam Hasan Ovi outdoors in the hills',
    aspect: 'aspect-[3/4]',
  },
  {
    src: '/images/ovi-3.jpg',
    alt: 'Ismam Hasan Ovi in the park',
    aspect: 'aspect-[4/5]',
  },
] as const;

function PhotoTile({
  src,
  alt,
  aspect,
}: {
  src: string;
  alt: string;
  aspect: string;
}) {
  return (
    <figure className="mb-5 break-inside-avoid overflow-hidden rounded-2xl">
      <div className={`relative w-full ${aspect}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized
          className="object-cover object-top"
        />
      </div>
    </figure>
  );
}

export function LetterWall({
  letters,
  loading,
  error,
  isOwner,
}: LetterWallProps) {
  return (
    <section
      id="wall"
      aria-label="Open wall"
      className="mx-auto max-w-[1140px] px-5 pt-2 pb-16 sm:px-8"
    >
      {loading ? (
        <div
          aria-live="polite"
          className="columns-1 gap-5 sm:columns-2 lg:columns-3"
        >
          <div className="letter-surface-sand mb-5 h-36 break-inside-avoid rounded-2xl opacity-35" />
          <PhotoTile {...WALL_PHOTOS[0]} />
          <div className="letter-surface-dusk mb-5 h-44 break-inside-avoid rounded-2xl opacity-35" />
          <PhotoTile {...WALL_PHOTOS[1]} />
        </div>
      ) : null}

      {!loading && error ? (
        <p
          role="alert"
          className="max-w-md rounded-2xl bg-[var(--accent-danger-bg)] p-6 text-sm text-[var(--ink-canvas)]"
        >
          {error}
        </p>
      ) : null}

      {!loading && !error && letters.length === 0 ? (
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          <div className="mb-5 break-inside-avoid rounded-2xl letter-surface-paper p-8 text-[var(--ink-on-slab)]">
            <p className="font-display text-3xl leading-tight">
              the wall is quiet.
            </p>
            <p className="mt-2 text-sm text-[var(--ink-on-slab-soft)]">
              be the first to leave something.
            </p>
          </div>
          <PhotoTile {...WALL_PHOTOS[0]} />
          <PhotoTile {...WALL_PHOTOS[1]} />
        </div>
      ) : null}

      {!loading && !error && letters.length > 0 ? (
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          {letters.map((letter, index) => (
            <div key={letter.id}>
              <LetterItem letter={letter} isOwner={isOwner} />
              {index === 1 ? <PhotoTile {...WALL_PHOTOS[0]} /> : null}
              {index === 4 ? <PhotoTile {...WALL_PHOTOS[1]} /> : null}
            </div>
          ))}
          {letters.length < 2 ? <PhotoTile {...WALL_PHOTOS[0]} /> : null}
          {letters.length < 5 ? <PhotoTile {...WALL_PHOTOS[1]} /> : null}
        </div>
      ) : null}
    </section>
  );
}
