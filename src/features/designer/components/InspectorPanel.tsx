'use client';

import React from 'react';
import { DesignerElement, IDCardTemplate } from '@/types';
import { Badge, Card, inputClass } from '@/components/ui/Primitives';
import { ColorStudio } from './ColorStudio';

interface InspectorPanelProps {
  draft: IDCardTemplate;
  selectedEl: DesignerElement | null;
  isFullscreen: boolean;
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
  isFullscreen,
  onUpdateTemplateName,
  updateElement,
}: InspectorPanelProps) {
  const showColorStudio =
    selectedEl &&
    (selectedEl.type === 'text' ||
      ['rect', 'circle', 'triangle', 'star', 'line'].includes(selectedEl.type));

  return (
    <Card
      className={`min-h-0 min-w-0 p-3 space-y-4 overflow-x-hidden overflow-y-auto ${
        isFullscreen ? 'h-full max-h-none' : 'max-h-[680px]'
      }`}
    >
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
          {selectedEl.type === 'text' && (
            <>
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

        </div>
      )}
    </Card>
  );
}
