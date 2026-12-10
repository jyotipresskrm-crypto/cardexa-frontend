'use client';

import React from 'react';
import { CardSideDesign } from '@/types';
import {
  CARD_THEMES,
  CardThemePreset,
  QUICK_SWATCHES,
} from '../../constants/designerPresets';

interface ThemesDrawerProps {
  sideDesign: CardSideDesign;
  applyTheme: (theme: CardThemePreset) => void;
  updateSideDesign: (
    updater: (prev: CardSideDesign) => CardSideDesign,
    skipHistory?: boolean
  ) => void;
}

export function ThemesDrawer({
  sideDesign,
  applyTheme,
  updateSideDesign,
}: ThemesDrawerProps) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
          1-Click Color Themes
        </p>
        <div className="grid grid-cols-2 gap-2">
          {CARD_THEMES.map((theme) => (
            <button
              key={theme.name}
              type="button"
              onClick={() => applyTheme(theme)}
              className="rounded-xl border border-slate-200 p-2 text-left hover:border-brand-400 transition"
            >
              <div
                className="h-8 w-full rounded-lg border border-slate-200 mb-1.5"
                style={{
                  background: theme.grad
                    ? `linear-gradient(135deg, ${theme.from}, ${theme.to})`
                    : theme.bg,
                }}
              />
              <span className="text-[11px] font-semibold text-slate-800 block truncate">
                {theme.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Solid or Gradient Background
        </p>
        <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer">
          <span>Use 2-Color Gradient</span>
          <input
            type="checkbox"
            checked={Boolean(sideDesign.backgroundGradient?.enabled)}
            onChange={(e) =>
              updateSideDesign((s) => ({
                ...s,
                backgroundGradient: {
                  enabled: e.target.checked,
                  from: s.backgroundGradient?.from || '#FFFFFF',
                  to: s.backgroundGradient?.to || '#EEF2FF',
                  angle: s.backgroundGradient?.angle ?? 135,
                },
              }))
            }
            className="h-4 w-4 accent-brand-600"
          />
        </label>

        {sideDesign.backgroundGradient?.enabled ? (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] text-slate-500 block">
                  Color 1
                </span>
                <input
                  type="color"
                  value={sideDesign.backgroundGradient.from}
                  onChange={(e) =>
                    updateSideDesign((s) => ({
                      ...s,
                      backgroundGradient: {
                        ...s.backgroundGradient!,
                        from: e.target.value,
                      },
                    }))
                  }
                  className="h-8 w-full rounded-lg border border-slate-200 cursor-pointer"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">
                  Color 2
                </span>
                <input
                  type="color"
                  value={sideDesign.backgroundGradient.to}
                  onChange={(e) =>
                    updateSideDesign((s) => ({
                      ...s,
                      backgroundGradient: {
                        ...s.backgroundGradient!,
                        to: e.target.value,
                      },
                    }))
                  }
                  className="h-8 w-full rounded-lg border border-slate-200 cursor-pointer"
                />
              </div>
            </div>
            <div>
              <span className="text-[10px] text-slate-500">
                Gradient Angle ({sideDesign.backgroundGradient.angle}°)
              </span>
              <input
                type="range"
                min={0}
                max={360}
                value={sideDesign.backgroundGradient.angle}
                onChange={(e) =>
                  updateSideDesign((s) => ({
                    ...s,
                    backgroundGradient: {
                      ...s.backgroundGradient!,
                      angle: Number(e.target.value),
                    },
                  }))
                }
                className="w-full accent-brand-600"
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={sideDesign.backgroundColor}
              onChange={(e) =>
                updateSideDesign((s) => ({
                  ...s,
                  backgroundColor: e.target.value,
                }))
              }
              className="h-9 w-12 rounded-lg border border-slate-200 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1">
              {QUICK_SWATCHES.slice(0, 6).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Select background color ${c}`}
                  onClick={() =>
                    updateSideDesign((s) => ({
                      ...s,
                      backgroundColor: c,
                    }))
                  }
                  className="h-5 w-5 rounded border border-slate-300"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
