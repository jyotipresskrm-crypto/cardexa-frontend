'use client';

import React from 'react';
import { BackgroundGradient, CardSideDesign } from '@/types';
import {
  BACKGROUND_SWATCHES,
  CARD_THEMES,
  CardThemePreset,
} from '../../constants/designerPresets';

interface ThemesDrawerProps {
  sideDesign: CardSideDesign;
  applyTheme: (theme: CardThemePreset) => void;
  updateSideDesign: (
    updater: (prev: CardSideDesign) => CardSideDesign,
    skipHistory?: boolean
  ) => void;
}

const DEFAULT_GRADIENT: BackgroundGradient = {
  enabled: false,
  from: '#FFFFFF',
  to: '#EEF2FF',
  angle: 135,
  stops: ['#FFFFFF', '#EEF2FF'],
};

const DEFAULT_GRADIENT_COLORS = [
  '#FFFFFF',
  '#EEF2FF',
  '#C7D2FE',
  '#7C3AED',
  '#312E81',
];

const CUSTOM_THEMES_STORAGE_KEY = 'cardexa-designer-custom-themes-v1';

function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

function isCardThemePreset(value: unknown): value is CardThemePreset {
  if (typeof value !== 'object' || value === null) return false;
  const theme = value as Record<string, unknown>;
  const stops = theme.stops;

  return (
    typeof theme.name === 'string' &&
    theme.name.trim().length > 0 &&
    theme.name.length <= 40 &&
    isHexColor(theme.bg) &&
    isHexColor(theme.from) &&
    isHexColor(theme.to) &&
    isHexColor(theme.accent) &&
    typeof theme.grad === 'boolean' &&
    (stops === undefined ||
      (Array.isArray(stops) &&
        stops.length >= 2 &&
        stops.length <= 5 &&
        stops.every(isHexColor)))
  );
}

function readSavedThemes(): {
  themes: CardThemePreset[];
  invalidCount: number;
} {
  let serialized: string | null;
  try {
    serialized = window.localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
  } catch (error) {
    if (error instanceof DOMException) {
      throw new Error(`Browser storage is unavailable: ${error.message}`);
    }
    throw error;
  }

  if (!serialized) return { themes: [], invalidCount: 0 };

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Saved custom theme data is invalid.');
    }
    throw error;
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Saved custom themes must be a list.');
  }

  const themes = parsed.filter(isCardThemePreset);
  return { themes, invalidCount: parsed.length - themes.length };
}

function getGradientStops(gradient?: BackgroundGradient): string[] {
  if (gradient?.stops && gradient.stops.length >= 2) {
    return gradient.stops;
  }
  return [
    gradient?.from || DEFAULT_GRADIENT.from,
    gradient?.to || DEFAULT_GRADIENT.to,
  ];
}

export function ThemesDrawer({
  sideDesign,
  applyTheme,
  updateSideDesign,
}: ThemesDrawerProps) {
  const gradient = sideDesign.backgroundGradient;
  const gradientStops = getGradientStops(gradient);
  const [customThemes, setCustomThemes] = React.useState<CardThemePreset[]>([]);
  const [customThemeName, setCustomThemeName] = React.useState('');
  const [customThemeMessage, setCustomThemeMessage] = React.useState('');
  const [customThemesLoaded, setCustomThemesLoaded] = React.useState(false);

  React.useEffect(() => {
    try {
      const { themes, invalidCount } = readSavedThemes();
      setCustomThemes(themes);
      if (invalidCount > 0) {
        setCustomThemeMessage(
          `${invalidCount} invalid saved theme${invalidCount === 1 ? '' : 's'} skipped.`
        );
      }
    } catch (error) {
      if (error instanceof Error) {
        setCustomThemeMessage(error.message);
      } else {
        throw error;
      }
    } finally {
      setCustomThemesLoaded(true);
    }
  }, []);

  const updateGradient = (
    updater: (current: BackgroundGradient) => BackgroundGradient
  ) => {
    updateSideDesign((side) => {
      const current = side.backgroundGradient || DEFAULT_GRADIENT;
      const next = updater({
        ...current,
        stops: getGradientStops(current),
      });
      const stops = getGradientStops(next);

      return {
        ...side,
        backgroundGradient: {
          ...next,
          from: stops[0],
          to: stops[stops.length - 1],
          stops,
        },
      };
    });
  };

  const updateStopCount = (count: number) => {
    updateGradient((current) => {
      const currentStops = getGradientStops(current);
      const stops = Array.from({ length: count }, (_, index) => {
        return (
          currentStops[index] ||
          DEFAULT_GRADIENT_COLORS[index] ||
          currentStops[currentStops.length - 1]
        );
      });

      return {
        ...current,
        enabled: true,
        from: stops[0],
        to: stops[stops.length - 1],
        stops,
      };
    });
  };

  const saveCustomTheme = () => {
    const name = customThemeName.trim();
    if (!name) {
      setCustomThemeMessage('Enter a name for your custom theme.');
      return;
    }

    const theme: CardThemePreset = {
      name,
      bg: sideDesign.backgroundColor,
      from: gradientStops[0],
      to: gradientStops[gradientStops.length - 1],
      stops: gradient?.enabled ? [...gradientStops] : undefined,
      accent: '#4338CA',
      grad: Boolean(gradient?.enabled),
    };
    const nextThemes = [
      theme,
      ...customThemes.filter(
        (savedTheme) => savedTheme.name.toLowerCase() !== name.toLowerCase()
      ),
    ];

    try {
      window.localStorage.setItem(
        CUSTOM_THEMES_STORAGE_KEY,
        JSON.stringify(nextThemes)
      );
    } catch (error) {
      if (error instanceof DOMException) {
        setCustomThemeMessage(`Could not save theme: ${error.message}`);
        return;
      }
      throw error;
    }

    setCustomThemes(nextThemes);
    setCustomThemeName('');
    setCustomThemeMessage(`Saved "${name}".`);
  };

  const deleteCustomTheme = (name: string) => {
    const nextThemes = customThemes.filter((theme) => theme.name !== name);
    try {
      window.localStorage.setItem(
        CUSTOM_THEMES_STORAGE_KEY,
        JSON.stringify(nextThemes)
      );
    } catch (error) {
      if (error instanceof DOMException) {
        setCustomThemeMessage(`Could not delete theme: ${error.message}`);
        return;
      }
      throw error;
    }

    setCustomThemes(nextThemes);
    setCustomThemeMessage(`Deleted "${name}".`);
  };

  return (
    <div className="space-y-4">
      <section>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          1-Click Color Themes ({CARD_THEMES.length})
        </p>
        <div className="grid max-h-[360px] grid-cols-2 gap-2 overflow-y-auto pr-1">
          {CARD_THEMES.map((theme) => (
            <button
              key={theme.name}
              type="button"
              onClick={() => applyTheme(theme)}
              className="rounded-xl border border-slate-200 p-2 text-left transition hover:border-brand-400"
            >
              <div
                className="mb-1.5 h-8 w-full rounded-lg border border-slate-200"
                style={{
                  background: theme.grad
                    ? `linear-gradient(135deg, ${(theme.stops || [
                        theme.from,
                        theme.to,
                      ]).join(', ')})`
                    : theme.bg,
                }}
              />
              <span className="block truncate text-[11px] font-semibold text-slate-800">
                {theme.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2.5 border-t border-slate-100 pt-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Custom Themes
        </p>
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            aria-label="Custom theme name"
            maxLength={40}
            value={customThemeName}
            onChange={(event) => setCustomThemeName(event.target.value)}
            placeholder="Name this theme"
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={saveCustomTheme}
            disabled={!customThemesLoaded}
            className="shrink-0 rounded-lg bg-brand-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            Save
          </button>
        </div>
        {customThemeMessage && (
          <p role="status" className="text-[10px] text-slate-500">
            {customThemeMessage}
          </p>
        )}
        {customThemes.length > 0 && (
          <div className="grid max-h-[180px] grid-cols-2 gap-2 overflow-y-auto pr-1">
            {customThemes.map((theme) => (
              <div
                key={theme.name}
                className="relative rounded-xl border border-slate-200 p-2"
              >
                <button
                  type="button"
                  onClick={() => applyTheme(theme)}
                  aria-label={`Apply custom theme ${theme.name}`}
                  className="w-full text-left"
                >
                  <div
                    className="mb-1.5 h-8 rounded-lg border border-slate-200"
                    style={{
                      background: theme.grad
                        ? `linear-gradient(135deg, ${(theme.stops || [
                            theme.from,
                            theme.to,
                          ]).join(', ')})`
                        : theme.bg,
                    }}
                  />
                  <span className="block truncate pr-4 text-[11px] font-semibold text-slate-800">
                    {theme.name}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteCustomTheme(theme.name)}
                  aria-label={`Delete custom theme ${theme.name}`}
                  title={`Delete ${theme.name}`}
                  className="absolute right-2 top-2 rounded bg-white/90 px-1 text-[10px] text-slate-500 hover:text-red-600"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-2.5 border-t border-slate-100 pt-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Solid Background
          </p>
          <p className="mb-2 text-[10px] text-slate-400">
            Used when the gradient is turned off.
          </p>
          <input
            type="color"
            aria-label="Solid background color"
            value={sideDesign.backgroundColor}
            onChange={(event) =>
              updateSideDesign((side) => ({
                ...side,
                backgroundColor: event.target.value,
              }))
            }
            className="h-8 w-full cursor-pointer rounded-lg border border-slate-200"
          />
        </div>
        <div className="grid grid-cols-8 gap-1">
          {BACKGROUND_SWATCHES.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Select solid background ${color}`}
              aria-pressed={
                sideDesign.backgroundColor.toLowerCase() ===
                color.toLowerCase()
              }
              onClick={() =>
                updateSideDesign((side) => ({
                  ...side,
                  backgroundColor: color,
                }))
              }
              className="h-6 w-full rounded border border-slate-300"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </section>

      <section className="space-y-2.5 border-t border-slate-100 pt-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Gradient Background
            </p>
            <p className="text-[10px] text-slate-400">
              Choose 2 to 5 color stops.
            </p>
          </div>
          <input
            type="checkbox"
            aria-label="Enable gradient background"
            checked={Boolean(gradient?.enabled)}
            onChange={(event) =>
              updateGradient((current) => ({
                ...current,
                enabled: event.target.checked,
              }))
            }
            className="h-4 w-4 accent-brand-600"
          />
        </div>

        {gradient?.enabled && (
          <div className="space-y-2.5">
            <div
              aria-label="Gradient preview"
              className="h-8 rounded-lg border border-slate-200"
              style={{
                background: `linear-gradient(${gradient.angle}deg, ${gradientStops.join(
                  ', '
                )})`,
              }}
            />
            <label className="flex items-center justify-between text-xs font-medium text-slate-700">
              <span>Gradient colors</span>
              <select
                aria-label="Gradient color count"
                value={gradientStops.length}
                onChange={(event) =>
                  updateStopCount(Number(event.target.value))
                }
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
              >
                {[2, 3, 4, 5].map((count) => (
                  <option key={count} value={count}>
                    {count} colors
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2">
              {gradientStops.map((color, index) => (
                <label
                  key={`gradient-stop-${index}`}
                  className="text-[10px] text-slate-500"
                >
                  <span className="mb-1 block">Color {index + 1}</span>
                  <input
                    type="color"
                    aria-label={`Gradient color ${index + 1}`}
                    value={color}
                    onChange={(event) => {
                      const nextColor = event.target.value;
                      updateGradient((current) => {
                        const stops = getGradientStops(current).map(
                          (stop, stopIndex) =>
                            stopIndex === index ? nextColor : stop
                        );
                        return { ...current, stops };
                      });
                    }}
                    className="h-8 w-full cursor-pointer rounded-lg border border-slate-200"
                  />
                </label>
              ))}
            </div>

            <label className="block text-[10px] text-slate-500">
              Gradient Angle ({gradient.angle}°)
              <input
                type="range"
                min={0}
                max={360}
                value={gradient.angle}
                onChange={(event) =>
                  updateGradient((current) => ({
                    ...current,
                    angle: Number(event.target.value),
                  }))
                }
                className="w-full accent-brand-600"
              />
            </label>
          </div>
        )}
      </section>
    </div>
  );
}
