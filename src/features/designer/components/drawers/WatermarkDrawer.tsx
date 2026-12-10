'use client';

import React from 'react';
import { Upload } from 'lucide-react';
import { WatermarkConfig } from '@/types';
import { Button } from '@/components/ui/Primitives';

interface WatermarkDrawerProps {
  watermark: WatermarkConfig;
  updateWatermark: (patch: Partial<WatermarkConfig>) => void;
  onTriggerLogoUpload: () => void;
}

export function WatermarkDrawer({
  watermark,
  updateWatermark,
  onTriggerLogoUpload,
}: WatermarkDrawerProps) {
  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          School Logo Watermark
        </p>
        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 cursor-pointer">
          <input
            type="checkbox"
            checked={watermark.enabled}
            onChange={(e) => updateWatermark({ enabled: e.target.checked })}
            className="h-4 w-4 rounded accent-brand-600"
          />
          {watermark.enabled ? 'ON' : 'OFF'}
        </label>
      </div>

      <Button
        size="xs"
        variant="outline"
        className="w-full"
        onClick={onTriggerLogoUpload}
      >
        <Upload className="h-3.5 w-3.5" /> Upload School Logo
      </Button>
      {watermark.customLogoUrl && (
        <Button
          size="xs"
          variant="ghost"
          className="w-full text-red-600"
          onClick={() => updateWatermark({ customLogoUrl: undefined })}
        >
          Reset to Default School Emblem
        </Button>
      )}

      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => updateWatermark({ enabled: true, tiled: false })}
          className={`rounded-lg border py-1.5 text-xs font-semibold ${
            !watermark.tiled
              ? 'border-brand-600 bg-brand-50 text-brand-700'
              : 'border-slate-200 text-slate-600'
          }`}
        >
          Center Crest
        </button>
        <button
          type="button"
          onClick={() => updateWatermark({ enabled: true, tiled: true })}
          className={`rounded-lg border py-1.5 text-xs font-semibold ${
            watermark.tiled
              ? 'border-brand-600 bg-brand-50 text-brand-700'
              : 'border-slate-200 text-slate-600'
          }`}
        >
          Tiled Pattern
        </button>
      </div>

      <div className="space-y-2.5 text-xs">
        <div>
          <div className="flex justify-between text-slate-600 mb-0.5">
            <span>Opacity</span>
            <span className="font-semibold">
              {Math.round(watermark.opacity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.03}
            max={0.35}
            step={0.01}
            value={watermark.opacity}
            onChange={(e) =>
              updateWatermark({
                enabled: true,
                opacity: Number(e.target.value),
              })
            }
            className="w-full accent-brand-600"
          />
        </div>
        <div>
          <div className="flex justify-between text-slate-600 mb-0.5">
            <span>Size</span>
            <span className="font-semibold">
              {Math.round(watermark.scale * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.4}
            max={1.6}
            step={0.05}
            value={watermark.scale}
            onChange={(e) =>
              updateWatermark({
                enabled: true,
                scale: Number(e.target.value),
              })
            }
            className="w-full accent-brand-600"
          />
        </div>
        <div>
          <div className="flex justify-between text-slate-600 mb-0.5">
            <span>Rotation</span>
            <span className="font-semibold">{watermark.rotation}°</span>
          </div>
          <input
            type="range"
            min={-45}
            max={45}
            step={1}
            value={watermark.rotation}
            onChange={(e) =>
              updateWatermark({
                enabled: true,
                rotation: Number(e.target.value),
              })
            }
            className="w-full accent-brand-600"
          />
        </div>
      </div>
    </div>
  );
}
