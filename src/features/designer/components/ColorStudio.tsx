'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { DesignerElement } from '@/types';
import { QUICK_SWATCHES } from '../constants/designerPresets';
import {
  formatColorWithOpacity,
  normalizeHex,
  parseCssColor,
} from '../utils/colorUtils';

const Sketch = dynamic(() => import('@uiw/react-color-sketch'), {
  ssr: false,
  loading: () => (
    <div className="h-[240px] w-full animate-pulse rounded-xl bg-slate-100" />
  ),
});

const Wheel = dynamic(() => import('@uiw/react-color-wheel'), {
  ssr: false,
  loading: () => (
    <div className="h-[200px] w-[200px] animate-pulse rounded-full bg-slate-100" />
  ),
});

interface ColorStudioProps {
  selectedEl: DesignerElement;
  hexDraft: string;
  setHexDraft: (val: string) => void;
  onUpdateColor: (color: string) => void;
}

export function ColorStudio({
  selectedEl,
  hexDraft,
  setHexDraft,
  onUpdateColor,
}: ColorStudioProps) {
  const [pickerMode, setPickerMode] = useState<'square' | 'wheel'>('square');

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
    setHexDraft('');
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <label className="text-sm font-bold text-slate-800">Quick Colors</label>
        <span className="text-[10px] text-slate-400">Custom Color Studio</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_SWATCHES.map((hex) => (
          <button
            key={hex}
            type="button"
            title={hex}
            aria-label={`Select color ${hex}`}
            onClick={() => applyColor(hex)}
            className="h-7 w-7 rounded-lg border border-slate-300 shadow-sm transition hover:scale-110 hover:ring-2 hover:ring-brand-400"
            style={{ backgroundColor: hex }}
          />
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
          <div
            className="h-7 w-7 shrink-0 rounded-full border border-slate-300"
            style={{
              backgroundColor: currentColor,
              opacity: currentOpacity,
            }}
          />

          <input
            type="text"
            value={hexDraft || currentColor.toUpperCase()}
            onChange={(e) => {
              const value = e.target.value.toUpperCase();
              setHexDraft(value);
              if (/^#[0-9A-F]{6}$/.test(value)) {
                applyColor(value);
              }
            }}
            onBlur={() => {
              const hex = normalizeHex(hexDraft);
              if (hex) {
                applyColor(hex);
              } else {
                setHexDraft(currentColor.toUpperCase());
              }
            }}
            className="min-w-0 flex-1 bg-transparent font-mono text-sm font-semibold text-slate-700 outline-none"
            placeholder="#FFFFFF"
            maxLength={7}
            spellCheck={false}
          />

          <span className="shrink-0 text-[10px] font-bold text-green-600">
            LIVE
          </span>
        </div>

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

        <div className="flex justify-center rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setPickerMode('square')}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
              pickerMode === 'square'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            ▦ Square Picker
          </button>
        </div>

        {pickerMode === 'square' ? (
          <div className="flex justify-center rounded-xl border border-slate-100 bg-white p-2">
            <Sketch
              color={currentColor}
              disableAlpha
              onChange={(color) => applyColor(color.hex)}
              style={{ width: '100%' }}
            />
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-3 overflow-visible rounded-xl border border-slate-100 bg-white p-3">
            <Wheel
              color={currentColor}
              onChange={(color) => applyColor(color.hex)}
              width={200}
              height={200}
              className="shrink-0"
              style={{
                borderRadius: '50%',
                boxShadow:
                  '0 0 0 1px #cbd5e1, 0 8px 18px rgba(15, 23, 42, 0.14)',
              }}
            />
            <p className="text-xs text-slate-500">
              Select any color from the wheel
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
