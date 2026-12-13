'use client';

import dynamic from 'next/dynamic';
import { DesignerElement } from '@/types';
import {
  formatColorWithOpacity,
  parseCssColor,
} from '../utils/colorUtils';

const Sketch = dynamic(() => import('@uiw/react-color-sketch'), {
  ssr: false,
  loading: () => (
    <div className="h-[240px] w-full animate-pulse rounded-xl bg-slate-100" />
  ),
});

interface ColorStudioProps {
  selectedEl: DesignerElement;
  onUpdateColor: (color: string) => void;
}

export function ColorStudio({
  selectedEl,
  onUpdateColor,
}: ColorStudioProps) {
  const colorValue =
    selectedEl.type === 'text'
      ? selectedEl.color || '#000000'
      : selectedEl.type === 'line'
        ? selectedEl.stroke || '#000000'
        : selectedEl.fill || '#ffffff';

  const { hex: currentColor, opacity: currentOpacity } =
    parseCssColor(colorValue);

  const applyColor = (value: string, opacity = currentOpacity) => {
    const color = formatColorWithOpacity(value, opacity);
    if (!color) return;
    onUpdateColor(color);
  };

  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1 flex items-center justify-between text-[11px] text-slate-600">
          <label htmlFor="color-opacity">Color opacity</label>
          <span className="font-semibold">
            {Math.round(currentOpacity * 100)}%
          </span>
        </div>
        <input
          id="color-opacity"
          aria-label="Color opacity"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={currentOpacity}
          onChange={(e) => applyColor(currentColor, Number(e.target.value))}
          className="w-full accent-brand-600"
        />
      </div>
      <div className="flex justify-center rounded-xl border border-slate-100 bg-white p-2">
        <Sketch
          color={currentColor}
          disableAlpha
          presetColors={false}
          onChange={(color) => applyColor(color.hex)}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
}
