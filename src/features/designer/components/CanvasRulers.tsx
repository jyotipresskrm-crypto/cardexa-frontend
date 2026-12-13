'use client';

import React from 'react';

export type RulerUnit = 'mm' | 'in';

export function CanvasRuler({
  axis,
  cardLength,
  length,
  unit,
  originOffsetPx = 0,
}: {
  axis: 'horizontal' | 'vertical';
  cardLength: number;
  length: number;
  unit: RulerUnit;
  originOffsetPx?: number;
}) {
  const step = unit === 'mm' ? 1 : 1.27;
  const labelInterval = unit === 'mm' ? 5 : 6.35;
  const ticksPerLabel = Math.round(labelInterval / step);
  const firstIndex = Math.floor(
    (-(originOffsetPx * cardLength) / length) / step
  );
  const lastIndex = Math.ceil(
    (cardLength - originOffsetPx * (cardLength / length)) / step
  );
  const count = Math.max(0, lastIndex - firstIndex);

  return (
    <div
      aria-label={`${axis} ruler in ${unit}`}
      className={`relative shrink-0 select-none overflow-hidden border-slate-300 bg-slate-50 text-[8px] text-slate-500 ${
        axis === 'horizontal' ? 'h-5 border-b' : 'w-5 border-r'
      }`}
      style={
        axis === 'horizontal'
          ? { width: length }
          : { height: length }
      }
    >
      {Array.from({ length: count + 1 }, (_, tickIndex) => {
        const index = firstIndex + tickIndex;
        const positionMm = index * step;
        const offset =
          originOffsetPx + (positionMm / cardLength) * length;
        const showLabel = index % ticksPerLabel === 0;
        const label =
          unit === 'mm'
            ? String(Math.round(positionMm))
            : (positionMm / 25.4).toFixed(2).replace(/\.?0+$/, '');
        const isMajorTick = index % ticksPerLabel === 0;

        return (
          <React.Fragment key={`${axis}-${index}`}>
            <span
              className={`absolute bg-slate-400 ${
                axis === 'horizontal'
                  ? 'bottom-0 w-px'
                  : 'right-0 h-px'
              }`}
              style={
                axis === 'horizontal'
                  ? {
                      left: `${offset}px`,
                      height: isMajorTick ? 7 : 3,
                    }
                  : {
                      top: `${offset}px`,
                      width: isMajorTick ? 7 : 3,
                    }
              }
            />
            {showLabel && (
              <span
                className={`absolute leading-none ${
                  axis === 'horizontal'
                    ? 'top-1 left-0.5'
                    : 'left-0.5 top-0.5'
                }`}
                style={
                  axis === 'horizontal'
                    ? { left: `${Math.min(offset + 2, length - 18)}px` }
                    : { top: `${Math.min(offset + 2, length - 12)}px` }
                }
              >
                {label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
