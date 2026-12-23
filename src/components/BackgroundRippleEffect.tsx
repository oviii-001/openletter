'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

interface BackgroundRippleEffectProps {
  rows?: number;
  cols?: number;
  cellSize?: number;
}

export function BackgroundRippleEffect({
  rows = 14,
  cols = 28,
  cellSize = 56,
}: BackgroundRippleEffectProps) {
  const [clickedCell, setClickedCell] = useState<{
    row: number;
    col: number;
    id: number;
  } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (event.pointerType === 'touch' || !gridRef.current) {
        return;
      }
      const rect = gridRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) {
        return;
      }
      const col = Math.floor(x / cellSize);
      const row = Math.floor(y / cellSize);
      setClickedCell({ row, col, id: Date.now() });
    }

    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [cellSize]);

  const cells = useMemo(
    () => Array.from({ length: rows * cols }, (_, idx) => idx),
    [rows, cols],
  );

  return (
    <div
      aria-hidden="true"
      className="ripple-mask pointer-events-none fixed inset-x-0 top-0 z-0 h-[560px] overflow-hidden"
    >
      <div className="flex h-full w-full items-start justify-center">
        <div
          ref={gridRef}
          className="relative"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
            gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
          }}
        >
          {cells.map((idx) => {
            const rowIdx = Math.floor(idx / cols);
            const colIdx = idx % cols;
            const distance = clickedCell
              ? Math.hypot(clickedCell.row - rowIdx, clickedCell.col - colIdx)
              : 0;
            const delay = clickedCell ? Math.max(0, Math.round(distance * 42)) : 0;
            const duration = clickedCell ? Math.round(280 + distance * 55) : 0;

            return (
              <div
                key={`${idx}-${clickedCell?.id ?? 0}`}
                className="ripple-cell border-[0.5px] opacity-70"
                style={{
                  backgroundColor: 'var(--cell-fill)',
                  borderColor: 'var(--cell-border)',
                  ...(clickedCell
                    ? {
                        animation: `cell-ripple ${duration}ms ${delay}ms ease-out 1 normal none`,
                      }
                    : {}),
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
