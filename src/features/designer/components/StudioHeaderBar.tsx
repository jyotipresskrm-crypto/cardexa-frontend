'use client';

import React from 'react';
import { Maximize2, Minimize2, Sparkles } from 'lucide-react';
import { IDCardTemplate } from '@/types';
import { Button, Card } from '@/components/ui/Primitives';

interface StudioHeaderBarProps {
  lockedSchoolId?: string;
  selectedTemplateId: string;
  templates: IDCardTemplate[];
  onSwitchTemplate: (id: string) => void;
  side: 'front' | 'back';
  onChangeSide: (side: 'front' | 'back') => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function StudioHeaderBar({
  lockedSchoolId,
  selectedTemplateId,
  templates,
  onSwitchTemplate,
  side,
  onChangeSide,
  isFullscreen,
  onToggleFullscreen,
}: StudioHeaderBarProps) {
  return (
    <Card className="relative flex min-w-0 flex-col items-stretch gap-2.5 px-4 py-2.5">
      <Button
        size="xs"
        variant="outline"
        onClick={onToggleFullscreen}
        title="Toggle fullscreen (F)"
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        aria-keyshortcuts="F"
        className="absolute right-4 top-2.5 z-20 shrink-0 whitespace-nowrap"
      >
        {isFullscreen ? (
          <Minimize2 className="h-3.5 w-3.5" />
        ) : (
          <Maximize2 className="h-3.5 w-3.5" />
        )}
        {isFullscreen ? 'Exit Full' : 'Full Screen'}
      </Button>

      <div className="flex min-w-0 items-center gap-2 overflow-x-auto pr-24">
        <div className="flex shrink-0 items-center gap-2 border-r border-slate-200 pr-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="whitespace-nowrap text-xs font-bold leading-tight text-slate-900">
              CARDEXA Design Studio
            </p>
            <p className="whitespace-nowrap text-[10px] text-slate-500">
              Click to select • Ctrl+corner keeps ratio • Shift scales from
              center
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
      </div>
    </Card>
  );
}
