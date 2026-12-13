import { QUICK_SWATCHES } from '../constants/designerPresets';

interface QuickColorsPanelProps {
  canApplyColor: boolean;
  isFullscreen: boolean;
  onApplyColor: (color: string) => void;
}

export function QuickColorsPanel({
  canApplyColor,
  isFullscreen,
  onApplyColor,
}: QuickColorsPanelProps) {
  return (
    <aside
      aria-label="Quick color palette"
      className="flex w-11 min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm"
      style={{
        height: isFullscreen ? '100%' : 'min(680px, calc(100vh - 220px))',
      }}
    >
      <div
        role="group"
        aria-label="Quick colors"
        className="flex min-h-0 flex-1 flex-col items-center gap-1.5 overflow-y-auto"
      >
        {QUICK_SWATCHES.map((color) => (
          <button
            key={color}
            type="button"
            title={color}
            aria-label={`Apply color ${color}`}
            disabled={!canApplyColor}
            onClick={() => onApplyColor(color)}
            className="h-6 w-6 shrink-0 rounded-md border border-slate-300 shadow-sm transition hover:scale-110 hover:ring-2 hover:ring-brand-400 disabled:cursor-not-allowed disabled:opacity-50"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </aside>
  );
}