'use client';

import { useRef, useState, type PointerEvent } from 'react';
import Image from 'next/image';

import type { BoardLayoutMode } from '@/components/FloatingDock';
import {
  formatLetterTimestamp,
  formatSenderAlias,
  type Letter,
} from '@/lib/letters';

interface PhotoEntry {
  kind: 'photo';
  id: string;
  src: string;
  alt: string;
  caption: string;
  aspect: string;
}

interface LetterEntry {
  kind: 'letter';
  id: string;
  letter: Letter;
}

type BoardItem = PhotoEntry | LetterEntry;

interface TileTransform {
  x: number;
  y: number;
  rotate: number;
  z: number;
}

const OVI_PHOTOS: ReadonlyArray<PhotoEntry> = [
  {
    kind: 'photo',
    id: 'photo-ovi-1',
    src: '/images/ovi-1.jpg',
    alt: 'Ismam Hasan Ovi at sunset on campus',
    caption: 'nov 5, 2026',
    aspect: 'aspect-[4/5]',
  },
  {
    kind: 'photo',
    id: 'photo-ovi-2',
    src: '/images/ovi-2.jpg',
    alt: 'Ismam Hasan Ovi at the cinema in December 2026',
    caption: 'dec 22, 2026',
    aspect: 'aspect-[3/4]',
  },
  {
    kind: 'photo',
    id: 'photo-ovi-3',
    src: '/images/ovi-3.jpg',
    alt: 'Portrait of Ismam Hasan Ovi in November 2026',
    caption: 'nov 18, 2026',
    aspect: 'aspect-[4/5]',
  },
];

// Curated opening coordinates (%) for the 3 photos so the wall feels composed immediately
const PHOTO_SPOTS: Record<string, { left: number; top: number; rotate: number }> = {
  'photo-ovi-1': { left: 66, top: 10, rotate: 2.2 },
  'photo-ovi-2': { left: 7, top: 36, rotate: -2.6 },
  'photo-ovi-3': { left: 42, top: 44, rotate: 1.6 },
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function getDefaultSpot(
  item: BoardItem,
  index: number,
  total: number,
): { leftPct: number; topPx: number; rotate: number } {
  if (item.kind === 'photo' && PHOTO_SPOTS[item.id]) {
    const spot = PHOTO_SPOTS[item.id];
    return {
      leftPct: spot.left,
      topPx: Math.round((spot.top / 100) * 620) + 40,
      rotate: spot.rotate,
    };
  }

  const h = hashString(item.id);
  const col = index % 3;
  const row = Math.floor(index / 3);
  const colBase = [6, 36, 65][col] ?? 10;
  const jitterX = (h % 9) - 4;
  const jitterY = ((h >> 4) % 44) - 18;
  const rotate = (((h >> 8) % 64) - 32) / 10;

  return {
    leftPct: Math.max(4, Math.min(72, colBase + jitterX)),
    topPx: Math.max(96, 130 + row * 235 + jitterY + (total < 6 && col === 1 ? 30 : 0)),
    rotate,
  };
}

interface SpatialBoardProps {
  letters: Letter[];
  loading: boolean;
  error: string | null;
  layoutMode: BoardLayoutMode;
  onSelectLetter: (letter: Letter) => void;
}

export function SpatialBoard({
  letters,
  loading,
  error,
  layoutMode,
  onSelectLetter,
}: SpatialBoardProps) {
  const [offsets, setOffsets] = useState<Record<string, TileTransform>>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const zCounterRef = useRef(20);
  const dragStateRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    rotate: number;
    moved: boolean;
    letter?: Letter;
  } | null>(null);

  const items: BoardItem[] = [
    ...OVI_PHOTOS,
    ...letters.map((letter) => ({
      kind: 'letter' as const,
      id: letter.id,
      letter,
    })),
  ];

  const rowsNeeded = Math.max(1, Math.ceil(items.length / 3));
  const canvasMinHeight = Math.max(720, 260 + rowsNeeded * 245);

  function handlePointerDown(
    event: PointerEvent<HTMLElement>,
    item: BoardItem,
    baseRotate: number,
  ) {
    if (event.button !== 0) {
      return;
    }
    const existing = offsets[item.id];
    const nextZ = ++zCounterRef.current;
    const originX = existing?.x ?? 0;
    const originY = existing?.y ?? 0;
    const rotate = existing?.rotate ?? baseRotate;

    dragStateRef.current = {
      id: item.id,
      startX: event.clientX,
      startY: event.clientY,
      originX,
      originY,
      rotate,
      moved: false,
      letter: item.kind === 'letter' ? item.letter : undefined,
    };

    setDraggingId(item.id);
    setOffsets((prev) => ({
      ...prev,
      [item.id]: { x: originX, y: originY, rotate, z: nextZ },
    }));

    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const drag = dragStateRef.current;
    if (!drag) {
      return;
    }
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true;
    }
    if (!drag.moved) {
      return;
    }
    setOffsets((prev) => ({
      ...prev,
      [drag.id]: {
        x: drag.originX + dx,
        y: drag.originY + dy,
        rotate: drag.rotate,
        z: prev[drag.id]?.z ?? zCounterRef.current,
      },
    }));
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>) {
    const drag = dragStateRef.current;
    if (!drag) {
      return;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragStateRef.current = null;
    setDraggingId(null);

    if (!drag.moved && drag.letter) {
      onSelectLetter(drag.letter);
    }
  }

  if (loading) {
    return (
      <div
        aria-live="polite"
        className="mx-auto max-w-[1140px] columns-1 gap-5 px-5 pt-28 pb-32 sm:columns-2 sm:px-8 lg:columns-3"
      >
        {OVI_PHOTOS.map((photo) => (
          <figure
            key={photo.id}
            className="mb-5 break-inside-avoid overflow-hidden rounded-2xl opacity-70"
          >
            <div className={`relative w-full ${photo.aspect}`}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                unoptimized
                className="object-cover object-top"
              />
            </div>
          </figure>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md px-5 pt-32 pb-32">
        <p
          role="alert"
          className="rounded-2xl bg-[var(--accent-danger-bg)] p-6 text-sm text-[var(--ink-canvas)]"
        >
          {error}
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Open wall">
      {/* Tidy masonry view (also default on mobile screens) */}
      <div
        className={`mx-auto max-w-[1140px] px-5 pt-28 pb-32 sm:px-8 ${
          layoutMode === 'scatter' ? 'md:hidden' : 'block'
        }`}
      >
        {letters.length === 0 ? (
          <p className="font-display mb-8 text-3xl text-[var(--ink-canvas-soft)]">
            the wall is quiet. leave the first note below.
          </p>
        ) : null}

        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          {items.map((item) => {
            if (item.kind === 'photo') {
              return (
                <figure
                  key={item.id}
                  className="mb-5 break-inside-avoid overflow-hidden rounded-2xl"
                >
                  <div className={`relative w-full ${item.aspect}`}>
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      unoptimized
                      className="object-cover object-top"
                    />
                  </div>
                  <figcaption className="font-mono-meta mt-2 text-[11px] text-[var(--ink-canvas-muted)]">
                    {item.caption}
                  </figcaption>
                </figure>
              );
            }

            const { letter } = item;
            return (
              <button
                key={letter.id}
                type="button"
                onClick={() => onSelectLetter(letter)}
                className={`slab-focus letter-surface-${letter.surface} mb-5 block w-full cursor-pointer break-inside-avoid rounded-2xl p-6 text-left text-[var(--ink-on-slab)]`}
              >
                <p
                  className={`whitespace-pre-wrap break-words ${
                    letter.body.length <= 95
                      ? 'font-display text-[1.8rem] leading-[1.16]'
                      : 'text-[15.5px] leading-[1.65]'
                  }`}
                >
                  {letter.body}
                </p>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="text-xs text-[var(--ink-on-slab-soft)]">
                    {formatSenderAlias(letter.senderAlias)}
                  </span>
                  <time className="font-mono-meta text-[11px] text-[var(--ink-on-slab-muted)]">
                    {formatLetterTimestamp(letter.createdAt)}
                  </time>
                </div>
                {letter.reply ? (
                  <div className="hairline-slab-t mt-4 pt-3">
                    <p className="line-clamp-2 text-xs leading-relaxed text-[var(--ink-on-slab-soft)]">
                      {letter.reply.body}
                    </p>
                    <span className="font-mono-meta mt-1.5 block text-[11px] text-[var(--ink-on-slab)]">
                      ovi
                    </span>
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop interactive scatter spatial wall */}
      {layoutMode === 'scatter' ? (
        <div
          className="relative mx-auto hidden w-full max-w-[1440px] pb-32 md:block"
          style={{ minHeight: `${canvasMinHeight}px` }}
        >
          {letters.length === 0 ? (
            <div className="pointer-events-none absolute top-[155px] left-[8%] max-w-xs">
              <p className="font-display text-4xl leading-tight text-[var(--ink-canvas-soft)]">
                the wall is quiet.
              </p>
              <p className="mt-2 text-sm text-[var(--ink-canvas-muted)]">
                drag the photos around or leave the first note below.
              </p>
            </div>
          ) : null}

          {items.map((item, index) => {
            const spot = getDefaultSpot(item, index, items.length);
            const t = offsets[item.id];
            const isDragging = draggingId === item.id;
            const translateX = t?.x ?? 0;
            const translateY = t?.y ?? 0;
            const rotate = t?.rotate ?? spot.rotate;
            const zIndex = t?.z ?? (item.kind === 'photo' ? 4 + index : 8 + (index % 5));

            if (item.kind === 'photo') {
              return (
                <figure
                  key={item.id}
                  onPointerDown={(e) => handlePointerDown(e, item, spot.rotate)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{
                    left: `${spot.leftPct}%`,
                    top: `${spot.topPx}px`,
                    zIndex,
                    transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg)`,
                  }}
                  className={`spatial-tile absolute w-[225px] cursor-grab overflow-hidden rounded-2xl lg:w-[255px] ${
                    isDragging ? 'spatial-tile-dragging' : ''
                  }`}
                >
                  <div className={`relative w-full ${item.aspect} pointer-events-none`}>
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="260px"
                      draggable={false}
                      unoptimized
                      className="object-cover object-top"
                    />
                  </div>
                  <figcaption className="font-mono-meta mt-2 text-[11px] text-[var(--ink-canvas-muted)]">
                    {item.caption}
                  </figcaption>
                </figure>
              );
            }

            const { letter } = item;
            return (
              <article
                key={letter.id}
                role="button"
                tabIndex={0}
                onPointerDown={(e) => handlePointerDown(e, item, spot.rotate)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectLetter(letter);
                  }
                }}
                style={{
                  left: `${spot.leftPct}%`,
                  top: `${spot.topPx}px`,
                  zIndex,
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg)`,
                }}
                className={`spatial-tile slab-focus letter-surface-${letter.surface} absolute w-[290px] cursor-grab rounded-2xl p-6 text-[var(--ink-on-slab)] lg:w-[325px] ${
                  isDragging ? 'spatial-tile-dragging' : ''
                }`}
              >
                <p
                  className={`whitespace-pre-wrap break-words ${
                    letter.body.length <= 95
                      ? 'font-display text-[1.85rem] leading-[1.15]'
                      : 'text-[15px] leading-[1.62]'
                  }`}
                >
                  {letter.body}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="text-xs text-[var(--ink-on-slab-soft)]">
                    {formatSenderAlias(letter.senderAlias)}
                  </span>
                  <time className="font-mono-meta text-[11px] text-[var(--ink-on-slab-muted)]">
                    {formatLetterTimestamp(letter.createdAt)}
                  </time>
                </div>

                {letter.reply ? (
                  <div className="hairline-slab-t mt-4 pt-3">
                    <p className="line-clamp-2 text-xs leading-relaxed text-[var(--ink-on-slab-soft)]">
                      {letter.reply.body}
                    </p>
                    <span className="font-mono-meta mt-1 block text-[11px] text-[var(--ink-on-slab)]">
                      ovi
                    </span>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
