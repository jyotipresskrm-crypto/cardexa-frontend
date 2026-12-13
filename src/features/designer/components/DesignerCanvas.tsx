'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlignHorizontalJustifyCenter,
  Braces,
  Crosshair,
  FlipHorizontal,
  Grid,
  Magnet,
  Radio,
  Ruler,
  ScanLine,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { DesignerElement, IDCardTemplate, School } from '@/types';
import {
  CardRenderData,
  ResizeHandleType,
  SVGCardRenderer,
} from '@/components/cards/SVGCardRenderer';
import { Button, Card } from '@/components/ui/Primitives';
import { CanvasRuler, RulerUnit } from './CanvasRulers';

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
  selectedElIds: string[];
  documentColors: string[];
  canApplyDocumentColor: boolean;
  onApplyDocumentColor: (color: string) => void;
  onSelectElement: (id: string | null, additive?: boolean) => void;
  onElementPointerDown: (
    e: React.PointerEvent<SVGGElement>,
    el: DesignerElement
  ) => void;
  onUpdateText: (id: string, text: string) => void;
  onResizePointerDown: (
    e: React.PointerEvent<SVGElement>,
    el: DesignerElement,
    handle: ResizeHandleType
  ) => void;
  snapGuides: { x?: number | null; y?: number | null };
  showGrid: boolean;
  showGuidelines: boolean;
  showAlignmentGuides: boolean;
  showRulers: boolean;
  onToggleGrid: () => void;
  onToggleGuidelines: () => void;
  onToggleAlignmentGuides: () => void;
  onToggleRulers: () => void;
  rulerUnit: RulerUnit;
  snapEnabled: boolean;
  onToggleSnap: () => void;
  snapToObjectsEnabled: boolean;
  onToggleSnapToObjects: () => void;
  isFullscreen: boolean;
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
  selectedElIds,
  documentColors,
  canApplyDocumentColor,
  onApplyDocumentColor,
  onSelectElement,
  onElementPointerDown,
  onUpdateText,
  onResizePointerDown,
  snapGuides,
  showGrid,
  showGuidelines,
  showAlignmentGuides,
  showRulers,
  onToggleGrid,
  onToggleGuidelines,
  onToggleAlignmentGuides,
  onToggleRulers,
  rulerUnit,
  snapEnabled,
  onToggleSnap,
  snapToObjectsEnabled,
  onToggleSnapToObjects,
  isFullscreen,
  svgWrapRef,
  onCanvasPointerMove,
  onCanvasPointerUp,
}: DesignerCanvasProps) {
  const scaledHeight = Math.round((scaledWidth * cardH) / cardW);
  const canvasViewportRef = useRef<HTMLDivElement>(null);
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const viewport = canvasViewportRef.current;
    if (!viewport) return;

    const updateViewportSize = () => {
      setViewportSize({
        width: viewport.clientWidth,
        height: viewport.clientHeight,
      });
    };
    const observer = new ResizeObserver(updateViewportSize);

    observer.observe(viewport);
    updateViewportSize();

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const viewport = canvasViewportRef.current;
    if (!viewport) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      onZoomChange(
        Math.max(25, Math.min(500, zoom + (event.deltaY < 0 ? 10 : -10)))
      );
    };

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', handleWheel);
  }, [onZoomChange, zoom]);

  const card = (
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
        selectedElementIds={selectedElIds}
        onSelectElement={onSelectElement}
        onElementPointerDown={onElementPointerDown}
        onUpdateText={onUpdateText}
        onResizePointerDown={onResizePointerDown}
        snapGuides={snapGuides}
        showGrid={showGrid}
        showGuidelines={showGuidelines}
        showAlignmentGuides={showAlignmentGuides}
        className="w-full h-full"
        selectionHandleScale={65 / zoom}
      />
    </div>
  );

  return (
    <Card
      className={`min-w-0 p-4 flex flex-col items-center bg-slate-100/90 ${
        isFullscreen
          ? 'h-full min-h-0'
          : 'min-h-[580px] justify-between'
      }`}
    >
      {/* Canvas Top Strip */}
      <div className="flex w-full min-w-0 items-center gap-2 overflow-x-auto border-b border-slate-200 pb-3">
        <div className="flex shrink-0 items-center gap-2">
          {!lockedSchoolId && (
            <select
              value={previewSchoolId}
              onChange={(e) => onChangePreviewSchoolId(e.target.value)}
              className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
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
            aria-label={
              showRawPlaceholders
                ? 'Show live data instead of field names'
                : 'Show field names instead of live data'
            }
            aria-pressed={!showRawPlaceholders}
            title={
              showRawPlaceholders
                ? 'Field names are shown; switch to live data'
                : 'Live data is shown; switch to field names'
            }
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border p-0 ${
              showRawPlaceholders
                ? 'border-slate-200 bg-white text-slate-600'
                : 'border-emerald-500 bg-emerald-500 text-white shadow-sm motion-safe:animate-pulse'
            }`}
          >
            {showRawPlaceholders ? (
              <Braces className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Radio className="h-3.5 w-3.5 text-current" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <div className="flex shrink-0 items-center gap-1">
            <Button
              size="xs"
              variant={showGrid ? 'secondary' : 'outline'}
              onClick={onToggleGrid}
              title="Toggle grid (G)"
              aria-label="Toggle grid"
              aria-pressed={showGrid}
              aria-keyshortcuts="G"
              className="shrink-0"
            >
              <Grid className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="xs"
              variant={showGuidelines ? 'secondary' : 'outline'}
              onClick={onToggleGuidelines}
              title="Toggle guidelines (Shift+G)"
              aria-label="Toggle guidelines"
              aria-pressed={showGuidelines}
              aria-keyshortcuts="Shift+G"
              className="shrink-0"
            >
              <ScanLine className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="xs"
              variant={showRulers ? 'secondary' : 'outline'}
              onClick={onToggleRulers}
              title="Toggle rulers (Shift+R)"
              aria-label="Toggle rulers"
              aria-pressed={showRulers}
              aria-keyshortcuts="Shift+R"
              className="shrink-0"
            >
              <Ruler className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="xs"
              variant={snapEnabled ? 'secondary' : 'outline'}
              onClick={onToggleSnap}
              title="Toggle canvas-center snapping (Shift+S)"
              aria-label="Toggle canvas-center snapping"
              aria-pressed={snapEnabled}
              aria-keyshortcuts="Shift+S"
              className="shrink-0"
            >
              <Crosshair className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="xs"
              variant={snapToObjectsEnabled ? 'secondary' : 'outline'}
              onClick={onToggleSnapToObjects}
              title="Snap to objects (Shift+O)"
              aria-label="Toggle snap to objects"
              aria-pressed={snapToObjectsEnabled}
              aria-keyshortcuts="Shift+O"
              className="shrink-0"
            >
              <Magnet className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="xs"
              variant={showAlignmentGuides ? 'secondary' : 'outline'}
              onClick={onToggleAlignmentGuides}
              title="Toggle alignment guides (Shift+A)"
              aria-label="Toggle alignment guides"
              aria-pressed={showAlignmentGuides}
              aria-keyshortcuts="Shift+A"
              className="shrink-0 whitespace-nowrap"
            >
              <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" /> Align
            </Button>
          </div>
          <Button
            size="xs"
            variant="outline"
            onClick={onFlipSide}
            title="Flip card side (X)"
            aria-keyshortcuts="X"
          >
            <FlipHorizontal className="h-3.5 w-3.5 text-brand-600" />
            Flip to {side === 'front' ? 'Back' : 'Front'}
          </Button>
          <Button
            size="xs"
            variant="outline"
            onClick={() => onZoomChange(Math.max(25, zoom - 20))}
            aria-label="Zoom out"
            title="Zoom out (-)"
            aria-keyshortcuts="-"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="text-xs font-bold text-slate-700 w-11 text-center">
            {zoom}%
          </span>
          <Button
            size="xs"
            variant="outline"
            onClick={() => onZoomChange(Math.min(500, zoom + 20))}
            aria-label="Zoom in"
            title="Zoom in (+)"
            aria-keyshortcuts="+"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Interactive 3D-Flip + Drag/Resize/Rotate Stage */}
      <div
        ref={canvasViewportRef}
        className={`relative flex min-h-0 w-full flex-1 items-center justify-center overflow-auto overscroll-contain touch-none select-none ${
          showRulers ? 'pt-6 pl-6' : ''
        }`}
        onPointerDown={(event) => {
          if (!svgWrapRef.current?.contains(event.target as Node)) {
            onSelectElement(null);
          }
        }}
        onPointerMove={onCanvasPointerMove}
        onPointerUp={onCanvasPointerUp}
        onPointerLeave={onCanvasPointerUp}
        style={{ perspective: '1400px' }}
      >
        {showRulers && viewportSize.width > 0 && viewportSize.height > 0 && (
          <>
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10">
              <CanvasRuler
                axis="horizontal"
                cardLength={(viewportSize.width * cardW) / scaledWidth}
                length={viewportSize.width}
                unit={rulerUnit}
              />
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10">
              <CanvasRuler
                axis="vertical"
                cardLength={(viewportSize.height * cardH) / scaledHeight}
                length={viewportSize.height}
                unit={rulerUnit}
              />
            </div>
          </>
        )}
        {card}
      </div>

      {documentColors.length > 0 && (
        <div className="flex w-full items-center gap-2 overflow-x-auto border-t border-slate-200 py-2">
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-slate-500">
            Document colors
          </span>
          <div
            role="group"
            aria-label="Document colors"
            className="flex items-center gap-1.5"
          >
            {documentColors.map((color) => (
              <button
                key={color}
                type="button"
                disabled={!canApplyDocumentColor}
                title={
                  canApplyDocumentColor
                    ? `Apply ${color} to selected object`
                    : 'Select an object to use document colors'
                }
                aria-label={`Apply document color ${color}`}
                onClick={() => onApplyDocumentColor(color)}
                className="h-6 w-6 shrink-0 rounded-md border border-slate-300 shadow-sm transition hover:scale-110 hover:ring-2 hover:ring-brand-400 disabled:cursor-not-allowed disabled:opacity-50"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      )}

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
          Ctrl+C/X/V Copy/Cut/Paste • Ctrl+Z Undo • Ctrl+Y/Shift+Z Redo • Ctrl+D
          Duplicate • Del Delete • Arrows Move, Shift+Arrows 2mm • Alt+Arrows
          Align • Alt+H/V Center • Ctrl+[ / ] Layer • Shift+PageUp/Down Layer
          • Ctrl+L Lock • Ctrl+B/I
          Text • 1/2 Side • H/V Orientation • G Grid • Shift+G Guides • Shift+A
          Align • Shift+R Ruler • M/I Units • Shift+S Center Snap • Shift+O
          Object Snap • Shift+Click Multi-select • F Fullscreen • X Flip • +/-
          Zoom • Ctrl+S Save • Ctrl+E
          Export
        </span>
      </div>
    </Card>
  );
}
