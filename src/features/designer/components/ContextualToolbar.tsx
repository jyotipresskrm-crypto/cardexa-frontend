'use client';

import React from 'react';
import {
  AlignCenter,
  AlignCenterVertical,
  AlignEndVertical,
  AlignLeft,
  AlignRight,
  AlignStartVertical,
  ArrowDown,
  ArrowUp,
  Bold,
  ClipboardPaste,
  Copy,
  CopyPlus,
  Italic,
  Lock,
  MoveHorizontal,
  MoveVertical,
  MousePointerClick,
  RotateCw,
  Scissors,
  Trash2,
  Unlock,
} from 'lucide-react';
import { DesignerElement } from '@/types';
import { Button, Card } from '@/components/ui/Primitives';
import { FONT_FAMILIES } from '../constants/designerPresets';
import { RulerUnit } from './CanvasRulers';

const MM_PER_INCH = 25.4;

function displayMeasurement(mm: number, unit: RulerUnit): number {
  return unit === 'in' ? Number((mm / MM_PER_INCH).toFixed(3)) : mm;
}

function parseMeasurement(value: string, unit: RulerUnit): number {
  const measurement = Number(value);
  return unit === 'in'
    ? Number((measurement * MM_PER_INCH).toFixed(2))
    : measurement;
}

interface ContextualToolbarProps {
  selectedEl: DesignerElement | null;
  rulerUnit: RulerUnit;
  onChangeRulerUnit: (unit: RulerUnit) => void;
  canPaste: boolean;
  selectedElementLocked: boolean;
  copySelected: () => void;
  pasteCopied: () => void;
  cutSelected: () => void;
  duplicateSelected: () => void;
  updateElement: (
    id: string,
    patch: Partial<DesignerElement>,
    skipHistory?: boolean
  ) => void;
  alignSelected: (
    pos: 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom'
  ) => void;
  moveLayer: (id: string, dir: 'up' | 'down') => void;
  deleteElementById: (id: string) => void;
  selectedElementCount: number;
  alignMultiple: (
    pos: 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom'
  ) => void;
}

export function ContextualToolbar({
  selectedEl,
  rulerUnit,
  onChangeRulerUnit,
  canPaste,
  selectedElementLocked,
  copySelected,
  pasteCopied,
  cutSelected,
  duplicateSelected,
  updateElement,
  alignSelected,
  moveLayer,
  deleteElementById,
  selectedElementCount,
  alignMultiple,
}: ContextualToolbarProps) {
  const clipboardActions = (
    <div className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-slate-200 p-0.5">
      <Button
        size="xs"
        variant="outline"
        onClick={cutSelected}
        disabled={!selectedEl || selectedElementLocked}
        title="Cut selected object (Ctrl+X)"
        aria-label="Cut selected object"
        aria-keyshortcuts="Control+X"
      >
        <Scissors className="h-3.5 w-3.5" />
      </Button>
      <Button
        size="xs"
        variant="outline"
        onClick={copySelected}
        disabled={!selectedEl}
        title="Copy selected object (Ctrl+C)"
        aria-label="Copy selected object"
        aria-keyshortcuts="Control+C"
      >
        <Copy className="h-3.5 w-3.5" />
      </Button>
      <Button
        size="xs"
        variant="outline"
        onClick={pasteCopied}
        disabled={!canPaste}
        title="Paste copied object (Ctrl+V)"
        aria-label="Paste copied object"
        aria-keyshortcuts="Control+V"
      >
        <ClipboardPaste className="h-3.5 w-3.5" />
      </Button>
      <Button
        size="xs"
        variant="outline"
        onClick={duplicateSelected}
        disabled={!selectedEl}
        title="Duplicate selected object (Ctrl+D)"
        aria-label="Duplicate selected object"
        aria-keyshortcuts="Control+D"
      >
        <CopyPlus className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
  const rulerUnitSelect = (
    <select
      aria-label="Ruler unit"
      title="Ruler unit (M = mm, I = in)"
      value={rulerUnit}
      onChange={(e) => onChangeRulerUnit(e.target.value as RulerUnit)}
      className="shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700"
    >
      <option value="mm">mm</option>
      <option value="in">in</option>
    </select>
  );

  return (
    <Card className="flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto border-brand-100 bg-white px-3.5 py-2">
      {selectedEl ? (
        <>
          <div className="flex w-max min-w-max flex-nowrap items-center gap-2">
            <div
              className="flex shrink-0 items-center gap-1.5 border-r border-slate-200 pr-2"
              title={`Size & Position (${rulerUnit})`}
            >
              <label
                className="inline-flex items-center gap-1"
                title={`X position (${rulerUnit})`}
              >
                <span className="text-[10px] font-semibold text-slate-500">
                  X
                </span>
                <input
                  type="number"
                  aria-label={`X position (${rulerUnit})`}
                  step={rulerUnit === 'in' ? 0.02 : 0.5}
                  value={displayMeasurement(selectedEl.x, rulerUnit)}
                  onChange={(e) =>
                    updateElement(selectedEl.id, {
                      x: parseMeasurement(e.target.value, rulerUnit),
                    })
                  }
                  className="w-[58px] rounded-md border border-slate-200 px-1.5 py-1 text-[11px] text-slate-700"
                />
              </label>
              <label
                className="inline-flex items-center gap-1"
                title={`Y position (${rulerUnit})`}
              >
                <span className="text-[10px] font-semibold text-slate-500">
                  Y
                </span>
                <input
                  type="number"
                  aria-label={`Y position (${rulerUnit})`}
                  step={rulerUnit === 'in' ? 0.02 : 0.5}
                  value={displayMeasurement(selectedEl.y, rulerUnit)}
                  onChange={(e) =>
                    updateElement(selectedEl.id, {
                      y: parseMeasurement(e.target.value, rulerUnit),
                    })
                  }
                  className="w-[58px] rounded-md border border-slate-200 px-1.5 py-1 text-[11px] text-slate-700"
                />
              </label>
              <label
                className="inline-flex items-center gap-1"
                title={`Height (${rulerUnit})`}
              >
                <MoveVertical
                  className="h-3.5 w-3.5 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  type="number"
                  aria-label={`Height (${rulerUnit})`}
                  step={rulerUnit === 'in' ? 0.02 : 0.5}
                  min={displayMeasurement(1, rulerUnit)}
                  value={displayMeasurement(selectedEl.height, rulerUnit)}
                  onChange={(e) =>
                    updateElement(selectedEl.id, {
                      height: parseMeasurement(e.target.value, rulerUnit),
                    })
                  }
                  onFocus={(e) => e.currentTarget.select()}
                  onClick={(e) => e.currentTarget.select()}
                  className="w-[66px] rounded-md border border-slate-200 px-1.5 py-1 text-[11px] text-slate-700"
                />
                <span className="text-[9px] text-slate-400">{rulerUnit}</span>
              </label>
              <label
                className="inline-flex items-center gap-1"
                title={`Width (${rulerUnit})`}
              >
                <MoveHorizontal
                  className="h-3.5 w-3.5 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  type="number"
                  aria-label={`Width (${rulerUnit})`}
                  step={rulerUnit === 'in' ? 0.02 : 0.5}
                  min={displayMeasurement(2, rulerUnit)}
                  value={displayMeasurement(selectedEl.width, rulerUnit)}
                  onChange={(e) =>
                    updateElement(selectedEl.id, {
                      width: parseMeasurement(e.target.value, rulerUnit),
                    })
                  }
                  onFocus={(e) => e.currentTarget.select()}
                  onClick={(e) => e.currentTarget.select()}
                  className="w-[66px] rounded-md border border-slate-200 px-1.5 py-1 text-[11px] text-slate-700"
                />
                <span className="text-[9px] text-slate-400">{rulerUnit}</span>
              </label>
              {rulerUnitSelect}
              <label
                className="inline-flex items-center gap-1"
                title="Rotation in degrees; negative values rotate counterclockwise"
              >
                <RotateCw
                  className="h-3.5 w-3.5 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  type="number"
                  aria-label="Rotation (degrees)"
                  step={1}
                  value={selectedEl.rotation ?? 0}
                  onChange={(e) => {
                    const rotation = Number(e.target.value);
                    if (Number.isFinite(rotation)) {
                      updateElement(selectedEl.id, { rotation });
                    }
                  }}
                  className="w-[60px] rounded-md border border-slate-200 px-1.5 py-1 text-[11px] text-slate-700"
                />
              </label>
            </div>

            {selectedEl.type === 'text' && (
              <>
                <select
                  value={selectedEl.fontFamily || 'Inter, Arial, sans-serif'}
                  onChange={(e) =>
                    updateElement(selectedEl.id, {
                      fontFamily: e.target.value,
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800"
                >
                  {FONT_FAMILIES.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>

                {/* Font size quick stepper */}
                <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                  <button
                    type="button"
                    aria-label="Decrease font size"
                    onClick={() =>
                      updateElement(selectedEl.id, {
                        fontSize: Math.max(
                          1.5,
                          Number(
                            ((selectedEl.fontSize || 3.2) - 0.4).toFixed(1)
                          )
                        ),
                      })
                    }
                    className="px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    −
                  </button>
                  <span className="px-2 text-xs font-semibold text-slate-800">
                    {(selectedEl.fontSize || 3.2).toFixed(1)}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase font size"
                    onClick={() =>
                      updateElement(selectedEl.id, {
                        fontSize: Math.min(
                          18,
                          Number(
                            ((selectedEl.fontSize || 3.2) + 0.4).toFixed(1)
                          )
                        ),
                      })
                    }
                    className="px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    +
                  </button>
                </div>

                {/* Bold / Italic */}
                <button
                  type="button"
                  onClick={() =>
                    updateElement(selectedEl.id, {
                      fontWeight:
                        selectedEl.fontWeight === 'bold' ? 'normal' : 'bold',
                    })
                  }
                  className={`rounded-lg border p-1.5 ${
                    selectedEl.fontWeight === 'bold'
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                  title="Bold"
                  aria-label="Toggle bold"
                  aria-keyshortcuts="Control+B"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateElement(selectedEl.id, {
                      fontStyle:
                        selectedEl.fontStyle === 'italic' ? 'normal' : 'italic',
                    })
                  }
                  className={`rounded-lg border p-1.5 ${
                    selectedEl.fontStyle === 'italic'
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                  title="Italic"
                  aria-label="Toggle italic"
                  aria-keyshortcuts="Control+I"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>

                {/* Text Color */}
                <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs cursor-pointer">
                  <span className="text-[11px] text-slate-500">Color</span>
                  <input
                    type="color"
                    value={selectedEl.color || '#0F172A'}
                    onChange={(e) =>
                      updateElement(selectedEl.id, { color: e.target.value })
                    }
                    className="h-4 w-5 rounded border-0 cursor-pointer"
                  />
                </label>
              </>
            )}

            {['rect', 'circle', 'triangle', 'star'].includes(
              selectedEl.type
            ) && (
              <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs cursor-pointer">
                <span className="text-[11px] text-slate-500">Fill</span>
                <input
                  type="color"
                  value={selectedEl.fill || '#4338CA'}
                  onChange={(e) =>
                    updateElement(selectedEl.id, { fill: e.target.value })
                  }
                  className="h-4 w-5 rounded border-0 cursor-pointer"
                />
              </label>
            )}

            {selectedEl.type === 'line' && (
              <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs cursor-pointer">
                <span className="text-[11px] text-slate-500">Line Color</span>
                <input
                  type="color"
                  value={selectedEl.stroke || '#4338CA'}
                  onChange={(e) =>
                    updateElement(selectedEl.id, { stroke: e.target.value })
                  }
                  className="h-4 w-5 rounded border-0 cursor-pointer"
                />
              </label>
            )}

            {clipboardActions}

            {/* Quick Align */}
            <div className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 p-0.5">
              <button
                type="button"
                onClick={() => alignSelected('left')}
                title="Align Left"
                aria-label="Align Left"
                aria-keyshortcuts="Alt+ArrowLeft"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignLeft className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignSelected('centerX')}
                title="Center Horizontally"
                aria-label="Center Horizontally"
                aria-keyshortcuts="Alt+H"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignCenter className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignSelected('right')}
                title="Align Right"
                aria-label="Align Right"
                aria-keyshortcuts="Alt+ArrowRight"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignRight className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignSelected('top')}
                title="Align Top"
                aria-label="Align Top"
                aria-keyshortcuts="Alt+ArrowUp"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignStartVertical className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignSelected('centerY')}
                title="Center Vertically"
                aria-label="Center Vertically"
                aria-keyshortcuts="Alt+V"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignCenterVertical className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignSelected('bottom')}
                title="Align Bottom"
                aria-label="Align Bottom"
                aria-keyshortcuts="Alt+ArrowDown"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignEndVertical className="h-3.5 w-3.5 text-slate-600" />
              </button>
            </div>
            <div
              role="group"
              aria-label="Align selected objects"
              className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 p-0.5"
            >
              <button
                type="button"
                onClick={() => alignMultiple('left')}
                disabled={selectedElementCount < 2}
                title="Align selected objects left"
                aria-label="Align selected objects left"
                className="rounded p-1 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <AlignLeft className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignMultiple('centerX')}
                disabled={selectedElementCount < 2}
                title="Center selected objects horizontally"
                aria-label="Center selected objects horizontally"
                className="rounded p-1 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <AlignCenter className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignMultiple('right')}
                disabled={selectedElementCount < 2}
                title="Align selected objects right"
                aria-label="Align selected objects right"
                className="rounded p-1 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <AlignRight className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignMultiple('top')}
                disabled={selectedElementCount < 2}
                title="Align selected objects top"
                aria-label="Align selected objects top"
                className="rounded p-1 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <AlignStartVertical className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignMultiple('centerY')}
                disabled={selectedElementCount < 2}
                title="Center selected objects vertically"
                aria-label="Center selected objects vertically"
                className="rounded p-1 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <AlignCenterVertical className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignMultiple('bottom')}
                disabled={selectedElementCount < 2}
                title="Align selected objects bottom"
                aria-label="Align selected objects bottom"
                className="rounded p-1 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <AlignEndVertical className="h-3.5 w-3.5 text-slate-600" />
              </button>
            </div>
          </div>

          {/* Right Quick Actions */}
          <div className="ml-auto flex w-max min-w-max shrink-0 items-center gap-1">
            <Button
              size="xs"
              variant="outline"
              onClick={() => moveLayer(selectedEl.id, 'up')}
              title="Bring Forward"
              aria-label="Bring Forward"
              aria-keyshortcuts="Control+]"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() => moveLayer(selectedEl.id, 'down')}
              title="Send Backward"
              aria-label="Send Backward"
              aria-keyshortcuts="Control+["
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() =>
                updateElement(selectedEl.id, { locked: !selectedEl.locked })
              }
              title="Toggle lock (Ctrl+L)"
              aria-keyshortcuts="Control+L"
            >
              {selectedEl.locked ? (
                <Lock className="h-3.5 w-3.5 text-amber-600" />
              ) : (
                <Unlock className="h-3.5 w-3.5" />
              )}
              {selectedEl.locked ? 'Locked' : 'Lock'}
            </Button>
            <Button
              size="xs"
              variant="danger"
              onClick={() => deleteElementById(selectedEl.id)}
              disabled={selectedEl.locked}
              aria-label="Delete selected element"
              title="Delete selected element (Delete)"
              aria-keyshortcuts="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </>
      ) : (
        <div className="flex w-max min-w-max items-center gap-2 whitespace-nowrap text-xs text-slate-500">
          {clipboardActions}
          {rulerUnitSelect}
          <div className="flex items-center gap-2">
            <MousePointerClick className="h-4 w-4 text-brand-500" />
            <span>
              <strong>Tip:</strong> Click any text, photo, logo, or shape on the
              card to resize with the white corner/edge arrows, rotate, or
              change colors.
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}
