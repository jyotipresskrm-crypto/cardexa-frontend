'use client';

import React from 'react';
import {
  Download,
  Maximize2,
  Minimize2,
  Redo2,
  Save,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { CardOrientation, IDCardTemplate } from '@/types';
import { Button, Card } from '@/components/ui/Primitives';

interface StudioHeaderBarProps {
  lockedSchoolId?: string;
  selectedTemplateId: string;
  templates: IDCardTemplate[];
  onSwitchTemplate: (id: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  side: 'front' | 'back';
  onChangeSide: (side: 'front' | 'back') => void;
  orientation: CardOrientation;
  onChangeOrientation: (orientation: CardOrientation) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onExportSVG: () => void;
  onSave: () => void;
}

export function StudioHeaderBar({
  lockedSchoolId,
  selectedTemplateId,
  templates,
  onSwitchTemplate,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  side,
  onChangeSide,
  orientation,
  onChangeOrientation,
  isFullscreen,
  onToggleFullscreen,
  onExportSVG,
  onSave,
}: StudioHeaderBarProps) {
  return (
    <Card className="flex min-w-0 flex-col items-stretch gap-2.5 px-4 py-2.5">
      <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
        <div className="flex w-max min-w-max items-center gap-2">
        <div className="flex shrink-0 items-center gap-2 border-r border-slate-200 pr-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="whitespace-nowrap text-xs font-bold leading-tight text-slate-900">
              CARDEXA Design Studio
            </p>
            <p className="whitespace-nowrap text-[10px] text-slate-500">
              Click any item • Drag corners to resize • Top dot to rotate
            </p>
          </div>
        </div>

        {!lockedSchoolId && (
          <select
            value={selectedTemplateId}
            onChange={(e) => onSwitchTemplate(e.target.value)}
            className="shrink-0 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800"
          >
            {templates.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </select>
        )}

        {/* Undo / Redo */}
        <div className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white p-0.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            aria-keyshortcuts="Control+Z"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
            aria-keyshortcuts="Control+Y Control+Shift+Z"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Front / Back 3D Flip Toggle */}
        <div className="inline-flex shrink-0 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onChangeSide('front')}
            title="Front side (1)"
            aria-keyshortcuts="1"
            className={`rounded-lg px-3 py-1 font-semibold transition ${
              side === 'front'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600'
            }`}
          >
            Front Side
          </button>
          <button
            type="button"
            onClick={() => onChangeSide('back')}
            title="Back side (2)"
            aria-keyshortcuts="2"
            className={`rounded-lg px-3 py-1 font-semibold transition ${
              side === 'back'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600'
            }`}
          >
            Back Side
          </button>
        </div>

        <div className="inline-flex shrink-0 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onChangeOrientation('horizontal')}
            title="Horizontal orientation (H)"
            aria-keyshortcuts="H"
            className={`rounded-lg px-2.5 py-1 font-semibold ${
              orientation === 'horizontal'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            Horizontal
          </button>
          <button
            type="button"
            onClick={() => onChangeOrientation('vertical')}
            title="Vertical orientation (V)"
            aria-keyshortcuts="V"
            className={`rounded-lg px-2.5 py-1 font-semibold ${
              orientation === 'vertical'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            Vertical
          </button>
        </div>
      </div>

      </div>

      <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
        <div className="flex w-max min-w-max items-center gap-1.5">
        <Button
          size="xs"
          variant="outline"
          onClick={onToggleFullscreen}
          title="Toggle fullscreen (F)"
          aria-keyshortcuts="F"
          className="shrink-0 whitespace-nowrap"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          {isFullscreen ? 'Exit Full' : 'Full Screen'}
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={onExportSVG}
          title="Export vector design (Ctrl+E)"
          aria-keyshortcuts="Control+E"
          className="shrink-0 whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" /> Download Vector Design
        </Button>
        <Button
          size="xs"
          variant="primary"
          onClick={onSave}
          title="Save design (Ctrl+S)"
          aria-keyshortcuts="Control+S"
          className="shrink-0 whitespace-nowrap"
        >
          <Save className="h-3.5 w-3.5" /> Save Design
        </Button>
        </div>
      </div>
    </Card>
  );
}
