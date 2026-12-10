'use client';

import React from 'react';
import { FlipHorizontal, ZoomIn, ZoomOut } from 'lucide-react';
import { DesignerElement, IDCardTemplate, School } from '@/types';
import {
  CardRenderData,
  ResizeHandleType,
  SVGCardRenderer,
} from '@/components/cards/SVGCardRenderer';
import { Button, Card } from '@/components/ui/Primitives';

interface DesignerCanvasProps {
  lockedSchoolId?: string;
  schools: School[];
  previewSchoolId: string;
  onChangePreviewSchoolId: (id: string) => void;
  showRawPlaceholders: boolean;
  onToggleRawPlaceholders: () => void;
  side: 'front' | 'back';
  onFlipSide: () => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  scaledWidth: number;
  cardW: number;
  cardH: number;
  draft: IDCardTemplate;
  previewData: CardRenderData;
  selectedElId: string | null;
  onSelectElement: (id: string | null) => void;
  onElementPointerDown: (
    e: React.PointerEvent<SVGGElement>,
    el: DesignerElement
  ) => void;
  onResizePointerDown: (
    e: React.PointerEvent<SVGElement>,
    el: DesignerElement,
    handle: ResizeHandleType
  ) => void;
  snapGuides: { x?: number | null; y?: number | null };
  showGrid: boolean;
  svgWrapRef: React.RefObject<HTMLDivElement>;
  onCanvasPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onCanvasPointerUp: () => void;
}

export function DesignerCanvas({
  lockedSchoolId,
  schools,
  previewSchoolId,
  onChangePreviewSchoolId,
  showRawPlaceholders,
  onToggleRawPlaceholders,
  side,
  onFlipSide,
  zoom,
  onZoomChange,
  scaledWidth,
  cardW,
  cardH,
  draft,
  previewData,
  selectedElId,
  onSelectElement,
  onElementPointerDown,
  onResizePointerDown,
  snapGuides,
  showGrid,
  svgWrapRef,
  onCanvasPointerMove,
  onCanvasPointerUp,
}: DesignerCanvasProps) {
  return (
    <Card className="xl:col-span-6 p-4 flex flex-col items-center justify-between min-h-[580px] bg-slate-100/90">
      {/* Canvas Top Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          {!lockedSchoolId && (
            <select
              value={previewSchoolId}
              onChange={(e) => onChangePreviewSchoolId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  Preview: {s.name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={onToggleRawPlaceholders}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              showRawPlaceholders
                ? 'border-brand-400 bg-brand-50 text-brand-700'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {showRawPlaceholders ? 'Field Names' : 'Live Data'}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <Button size="xs" variant="outline" onClick={onFlipSide}>
            <FlipHorizontal className="h-3.5 w-3.5 text-brand-600" />
            Flip to {side === 'front' ? 'Back' : 'Front'}
          </Button>
          <Button
            size="xs"
            variant="outline"
            onClick={() => onZoomChange(Math.max(75, zoom - 20))}
            aria-label="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="text-xs font-bold text-slate-700 w-11 text-center">
            {zoom}%
          </span>
          <Button
            size="xs"
            variant="outline"
            onClick={() => onZoomChange(Math.min(250, zoom + 20))}
            aria-label="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Interactive 3D-Flip + Drag/Resize/Rotate Stage */}
      <div
        className="flex-1 w-full flex items-center justify-center py-10 overflow-auto touch-none select-none"
        onPointerMove={onCanvasPointerMove}
        onPointerUp={onCanvasPointerUp}
        onPointerLeave={onCanvasPointerUp}
        style={{ perspective: '1400px' }}
      >
        <div
          key={side}
          ref={svgWrapRef}
          className={`rounded-xl shadow-2xl border border-slate-300 bg-white shrink-0 ${
            side === 'back' ? 'animate-card-flip-back' : 'animate-card-flip-front'
          }`}
          style={{
            width: `${scaledWidth}px`,
            aspectRatio:
              draft.orientation === 'vertical' ? '54 / 85.6' : '85.6 / 54',
          }}
        >
          <SVGCardRenderer
            template={draft}
            side={side}
            data={previewData}
            showRawPlaceholders={showRawPlaceholders}
            selectedElementId={selectedElId}
            onSelectElement={onSelectElement}
            onElementPointerDown={onElementPointerDown}
            onResizePointerDown={onResizePointerDown}
            snapGuides={snapGuides}
            showGrid={showGrid}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Bottom Helper Bar */}
      <div className="w-full pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          CR80:{' '}
          <strong>
            {cardW} × {cardH} mm
          </strong>{' '}
          • Drag white corner/edge arrows to resize
        </span>
        <span>
          Shortcuts: <strong>Ctrl+Z</strong> Undo • <strong>Ctrl+D</strong>{' '}
          Duplicate • <strong>Del</strong> Delete
        </span>
      </div>
    </Card>
  );
}
