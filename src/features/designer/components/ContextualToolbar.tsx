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
  Copy,
  Italic,
  Lock,
  MousePointerClick,
  Trash2,
  Unlock,
} from 'lucide-react';
import { DesignerElement } from '@/types';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { FONT_FAMILIES } from '../constants/designerPresets';

interface ContextualToolbarProps {
  selectedEl: DesignerElement | null;
  updateElement: (
    id: string,
    patch: Partial<DesignerElement>,
    skipHistory?: boolean
  ) => void;
  alignSelected: (
    pos: 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom'
  ) => void;
  moveLayer: (id: string, dir: 'up' | 'down') => void;
  duplicateSelected: () => void;
  deleteElementById: (id: string) => void;
}

export function ContextualToolbar({
  selectedEl,
  updateElement,
  alignSelected,
  moveLayer,
  duplicateSelected,
  deleteElementById,
}: ContextualToolbarProps) {
  return (
    <Card className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 bg-white border-brand-100">
      {selectedEl ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="violet" className="capitalize">
              {selectedEl.label}
            </Badge>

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

            {/* Quick Align */}
            <div className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 p-0.5">
              <button
                type="button"
                onClick={() => alignSelected('left')}
                title="Align Left"
                aria-label="Align Left"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignLeft className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignSelected('centerX')}
                title="Center Horizontally"
                aria-label="Center Horizontally"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignCenter className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignSelected('right')}
                title="Align Right"
                aria-label="Align Right"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignRight className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignSelected('top')}
                title="Align Top"
                aria-label="Align Top"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignStartVertical className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignSelected('centerY')}
                title="Center Vertically"
                aria-label="Center Vertically"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignCenterVertical className="h-3.5 w-3.5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => alignSelected('bottom')}
                title="Align Bottom"
                aria-label="Align Bottom"
                className="p-1 rounded hover:bg-slate-100"
              >
                <AlignEndVertical className="h-3.5 w-3.5 text-slate-600" />
              </button>
            </div>
          </div>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-1">
            <Button
              size="xs"
              variant="outline"
              onClick={() => moveLayer(selectedEl.id, 'up')}
              title="Bring Forward"
              aria-label="Bring Forward"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() => moveLayer(selectedEl.id, 'down')}
              title="Send Backward"
              aria-label="Send Backward"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={duplicateSelected}
              title="Duplicate (Ctrl+D)"
            >
              <Copy className="h-3.5 w-3.5" /> Duplicate
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() =>
                updateElement(selectedEl.id, { locked: !selectedEl.locked })
              }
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
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <MousePointerClick className="h-4 w-4 text-brand-500" />
          <span>
            <strong>Tip:</strong> Click any text, photo, logo, or shape on the
            card to resize with the white corner/edge arrows, rotate, or change
            colors.
          </span>
        </div>
      )}
    </Card>
  );
}
