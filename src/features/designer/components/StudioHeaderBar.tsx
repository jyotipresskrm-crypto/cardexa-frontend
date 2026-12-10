'use client';

import React from 'react';
import {
  Download,
  Grid,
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
  showGrid: boolean;
  onToggleGrid: () => void;
  snapEnabled: boolean;
  onToggleSnap: () => void;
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
  showGrid,
  onToggleGrid,
  snapEnabled,
  onToggleSnap,
  isFullscreen,
  onToggleFullscreen,
  onExportSVG,
  onSave,
}: StudioHeaderBarProps) {
  return (
    <Card className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 pr-2 border-r border-slate-200">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 leading-tight">
              CARDEXA Design Studio
            </p>
            <p className="text-[10px] text-slate-500">
              Click any item • Drag corners to resize • Top dot to rotate
            </p>
          </div>
        </div>

        {!lockedSchoolId && (
          <select
            value={selectedTemplateId}
            onChange={(e) => onSwitchTemplate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800"
          >
            {templates.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </select>
        )}

        {/* Undo / Redo */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-0.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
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
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Front / Back 3D Flip Toggle */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onChangeSide('front')}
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
            className={`rounded-lg px-3 py-1 font-semibold transition ${
              side === 'back'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600'
            }`}
          >
            Back Side
          </button>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onChangeOrientation('horizontal')}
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

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          size="xs"
          variant={showGrid ? 'secondary' : 'outline'}
          onClick={onToggleGrid}
        >
          <Grid className="h-3.5 w-3.5" /> Grid
        </Button>
        <Button
          size="xs"
          variant={snapEnabled ? 'secondary' : 'outline'}
          onClick={onToggleSnap}
        >
          Snap: {snapEnabled ? 'ON' : 'OFF'}
        </Button>
        <Button size="xs" variant="outline" onClick={onToggleFullscreen}>
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          {isFullscreen ? 'Exit Full' : 'Full Screen'}
        </Button>
        <Button size="xs" variant="outline" onClick={onExportSVG}>
          <Download className="h-3.5 w-3.5" /> Download Vector Design
        </Button>
        <Button size="xs" variant="primary" onClick={onSave}>
          <Save className="h-3.5 w-3.5" /> Save Design
        </Button>
      </div>
    </Card>
  );
}
