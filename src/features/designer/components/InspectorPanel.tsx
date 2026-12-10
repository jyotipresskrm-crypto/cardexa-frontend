'use client';

import React from 'react';
import { RotateCw } from 'lucide-react';
import { DesignerElement, IDCardTemplate } from '@/types';
import { FIELD_LABELS, formatDynamicFieldLabels } from '@/constants';
import { Badge, Card, inputClass } from '@/components/ui/Primitives';
import { ColorStudio } from './ColorStudio';

interface InspectorPanelProps {
  draft: IDCardTemplate;
  selectedEl: DesignerElement | null;
  hexDraft: string;
  setHexDraft: (val: string) => void;
  onUpdateTemplateName: (name: string) => void;
  updateElement: (
    id: string,
    patch: Partial<DesignerElement>,
    skipHistory?: boolean
  ) => void;
}

export function InspectorPanel({
  draft,
  selectedEl,
  hexDraft,
  setHexDraft,
  onUpdateTemplateName,
  updateElement,
}: InspectorPanelProps) {
  const showColorStudio =
    selectedEl &&
    (selectedEl.type === 'text' ||
      ['rect', 'circle', 'triangle', 'star', 'line'].includes(selectedEl.type));

  return (
    <Card className="xl:col-span-3 p-4 space-y-4 max-h-[680px] overflow-y-auto">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {selectedEl ? 'Edit Selected Object' : 'Card Properties'}
        </h3>
        {selectedEl && <Badge variant="info">{selectedEl.type}</Badge>}
      </div>

      {!selectedEl ? (
        <div className="space-y-3 text-xs">
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">
              Template Name
            </label>
            <input
              value={draft.name}
              onChange={(e) => onUpdateTemplateName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="rounded-xl bg-brand-50/70 border border-brand-100 p-3 text-[11px] text-brand-900 space-y-1.5">
            <p className="font-bold">How to Design in 3 Easy Steps:</p>
            <p>
              1. Pick any item from the left{' '}
              <strong>Add / Fields / Upload</strong> tabs.
            </p>
            <p>
              2. Click it on the card and drag the{' '}
              <strong>white corner/side handles</strong> to resize.
            </p>
            <p>
              3. Use the <strong>top handle</strong> to rotate, then click{' '}
              <strong>Save Design</strong>.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">
              Layer Name
            </label>
            <input
              value={selectedEl.label}
              onChange={(e) =>
                updateElement(selectedEl.id, { label: e.target.value })
              }
              className={inputClass}
            />
          </div>

          {selectedEl.type === 'text' && (
            <>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Text Content
                </label>
                {selectedEl.text && /\{\{[a-z_]+\}\}/.test(selectedEl.text) ? (
                  <div className="space-y-2 rounded-xl border border-brand-200 bg-brand-50/50 p-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedEl.text.match(/\{\{[a-z_]+\}\}/g) || []).map(
                        (token, idx) => (
                          <span
                            key={`${token}-${idx}`}
                            className="inline-flex items-center rounded-full bg-white border border-brand-200 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700"
                          >
                            {FIELD_LABELS[token] || token}
                          </span>
                        )
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500">
                      Auto-fills: {formatDynamicFieldLabels(selectedEl.text)}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        updateElement(selectedEl.id, {
                          text: formatDynamicFieldLabels(selectedEl.text),
                        })
                      }
                      className="text-[11px] font-semibold text-brand-700 hover:underline"
                    >
                      Convert to static text
                    </button>
                  </div>
                ) : (
                  <input
                    value={selectedEl.text || ''}
                    onChange={(e) =>
                      updateElement(selectedEl.id, { text: e.target.value })
                    }
                    className={inputClass}
                  />
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Align
                  </label>
                  <select
                    value={selectedEl.align || 'left'}
                    onChange={(e) =>
                      updateElement(selectedEl.id, {
                        align: e.target.value as 'left' | 'center' | 'right',
                      })
                    }
                    className={inputClass}
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Letter Space
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={2}
                    value={selectedEl.letterSpacing || 0}
                    onChange={(e) =>
                      updateElement(selectedEl.id, {
                        letterSpacing: Number(e.target.value),
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </>
          )}

          {showColorStudio && (
            <ColorStudio
              selectedEl={selectedEl}
              hexDraft={hexDraft}
              setHexDraft={setHexDraft}
              onUpdateColor={(color) =>
                updateElement(
                  selectedEl.id,
                  selectedEl.type === 'text'
                    ? { color }
                    : selectedEl.type === 'line'
                      ? { stroke: color }
                      : { fill: color }
                )
              }
            />
          )}

          {['rect', 'photo', 'image', 'circle', 'triangle', 'star'].includes(
            selectedEl.type
          ) && (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-slate-500 block">
                  Border
                </label>
                <input
                  type="color"
                  value={selectedEl.stroke || '#4338CA'}
                  onChange={(e) =>
                    updateElement(selectedEl.id, { stroke: e.target.value })
                  }
                  className="h-8 w-full rounded-lg border border-slate-200 cursor-pointer"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block">
                  Stroke mm
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={3}
                  value={selectedEl.strokeWidth || 0}
                  onChange={(e) =>
                    updateElement(selectedEl.id, {
                      strokeWidth: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block">
                  Radius
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={20}
                  value={selectedEl.borderRadius || 0}
                  onChange={(e) =>
                    updateElement(selectedEl.id, {
                      borderRadius: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* Exact Size & Position */}
          <div className="pt-2 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-600 mb-1.5">
              Size & Position (mm)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400">Width</label>
                <input
                  type="number"
                  step="0.5"
                  min={2}
                  value={selectedEl.width}
                  onChange={(e) =>
                    updateElement(selectedEl.id, {
                      width: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400">Height</label>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  value={selectedEl.height}
                  onChange={(e) =>
                    updateElement(selectedEl.id, {
                      height: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400">X</label>
                <input
                  type="number"
                  step="0.5"
                  value={selectedEl.x}
                  onChange={(e) =>
                    updateElement(selectedEl.id, { x: Number(e.target.value) })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400">Y</label>
                <input
                  type="number"
                  step="0.5"
                  value={selectedEl.y}
                  onChange={(e) =>
                    updateElement(selectedEl.id, { y: Number(e.target.value) })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Rotation & Opacity */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-600 mb-0.5">
                <span className="flex items-center gap-1">
                  <RotateCw className="h-3 w-3" /> Rotate
                </span>
                <span className="font-semibold">
                  {selectedEl.rotation || 0}°
                </span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                value={selectedEl.rotation || 0}
                onChange={(e) =>
                  updateElement(selectedEl.id, {
                    rotation: Number(e.target.value),
                  })
                }
                className="w-full accent-brand-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-600 mb-0.5">
                <span>Opacity</span>
                <span className="font-semibold">
                  {Math.round((selectedEl.opacity ?? 1) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={selectedEl.opacity ?? 1}
                onChange={(e) =>
                  updateElement(selectedEl.id, {
                    opacity: Number(e.target.value),
                  })
                }
                className="w-full accent-brand-600"
              />
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
