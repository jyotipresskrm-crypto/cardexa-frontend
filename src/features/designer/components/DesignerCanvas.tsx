'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlignHorizontalJustifyCenter,
  Braces,
  Crosshair,
  FlipHorizontal,
  Grid,
  Magnet,
  Maximize2,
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
import { CANVAS_ZOOM_FACTOR, MAX_CANVAS_ZOOM } from '../constants/canvas';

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
  onFitToPage: () => void;
  canvasViewportRef: React.RefObject<HTMLDivElement>;
  scaledWidth: number;
  cardW: number;
  cardH: number;
  draft: IDCardTemplate;
  previewData: CardRenderData;
  selectedElId: string | null;
  selectedElIds: string[];
  selectionMarquee: { x: number; y: number; width: number; height: number } | null;
  documentColors: string[];
  canApplyDocumentColor: boolean;
  onApplyDocumentColor: (color: string) => void;
  onSelectElement: (id: string | null, additive?: boolean) => void;
  onCanvasPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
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
  showSafeArea: boolean;
  showAlignmentGuides: boolean;
  showRulers: boolean;
  onToggleGrid: () => void;
  onToggleSafeArea: () => void;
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
  onCanvasPointerUp: (e?: React.PointerEvent<HTMLDivElement>) => void;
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
  onFitToPage,
  canvasViewportRef,
  scaledWidth,
  cardW,
  cardH,
  draft,
  previewData,
  selectedElId,
  selectedElIds,
  selectionMarquee,
  documentColors,
  canApplyDocumentColor,
  onApplyDocumentColor,
  onSelectElement,
  onCanvasPointerDown,
  onElementPointerDown,
  onUpdateText,
  onResizePointerDown,
  snapGuides,
  showGrid,
  showSafeArea,
  showAlignmentGuides,
  showRulers,
  onToggleGrid,
  onToggleSafeArea,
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
  const scaledHeight = (scaledWidth * cardH) / cardW;
  const rulerOffset = showRulers ? 24 : 0;
  const stageWidth = scaledWidth + rulerOffset;
  const stageHeight = scaledHeight + rulerOffset;
  const panPointerRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [rulerLayout, setRulerLayout] = useState({
    width: 0,
    height: 0,
    originX: 0,
    originY: 0,
    designWidth: 0,
    designHeight: 0,
  });
  const handleViewportPointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.button === 1) {
      event.preventDefault();
      const viewport = event.currentTarget;
      panPointerRef.current = {
        pointerId: event.pointerId,
        startClientX: event.clientX,
        startClientY: event.clientY,
        scrollLeft: viewport.scrollLeft,
        scrollTop: viewport.scrollTop,
      };
      viewport.setPointerCapture(event.pointerId);
      setIsPanning(true);
      return;
    }

    if (event.button === 0) onCanvasPointerDown(event);
  };

  const handleViewportPointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    const pan = panPointerRef.current;
    if (pan?.pointerId === event.pointerId) {
      event.preventDefault();
      event.currentTarget.scrollLeft =
        pan.scrollLeft - (event.clientX - pan.startClientX);
      event.currentTarget.scrollTop =
        pan.scrollTop - (event.clientY - pan.startClientY);
      return;
    }

    onCanvasPointerMove(event);
  };

  const finishViewportPointer = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    const pan = panPointerRef.current;
    if (pan?.pointerId === event.pointerId) {
      panPointerRef.current = null;
      setIsPanning(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }

    onCanvasPointerUp(event);
  };

  useEffect(() => {
    if (!showRulers) return;
    const viewport = canvasViewportRef.current;
    const cardWrapper = svgWrapRef.current;
    if (!viewport || !cardWrapper) return;

    const updateRulerLayout = () => {
      const svg = svgWrapRef.current?.querySelector('svg');
      if (!svg) return;
      const viewportRect = viewport.getBoundingClientRect();
      const designRect = svg.getBoundingClientRect();
      const next = {
        width: viewport.clientWidth,
        height: viewport.clientHeight,
        originX: designRect.left - viewportRect.left,
        originY: designRect.top - viewportRect.top,
        designWidth: designRect.width,
        designHeight: designRect.height,
      };

      setRulerLayout((current) =>
        Object.keys(next).every(
          (key) =>
            Math.abs(
              next[key as keyof typeof next] -
                current[key as keyof typeof current]
            ) < 0.1
        )
          ? current
          : next
      );
    };

    const observer = new ResizeObserver(updateRulerLayout);
    observer.observe(viewport);
    observer.observe(cardWrapper);
    viewport.addEventListener('scroll', updateRulerLayout, { passive: true });
    const mutationObserver = new MutationObserver(updateRulerLayout);
    mutationObserver.observe(viewport, { childList: true, subtree: true });
    updateRulerLayout();
    const frameId = requestAnimationFrame(updateRulerLayout);
    const timerId = window.setTimeout(updateRulerLayout, 100);

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      viewport.removeEventListener('scroll', updateRulerLayout);
    };
  }, [canvasViewportRef, scaledWidth, showRulers, side, svgWrapRef]);

  useEffect(() => {
    const viewport = canvasViewportRef.current;
    if (!viewport) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      onZoomChange(
        Math.max(
          25,
          Math.min(MAX_CANVAS_ZOOM, zoom + (event.deltaY < 0 ? 10 : -10))
        )
      );
    };

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', handleWheel);
  }, [canvasViewportRef, onZoomChange, zoom]);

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
        selectionMarquee={selectionMarquee}
        onSelectElement={onSelectElement}
        onElementPointerDown={onElementPointerDown}
        onUpdateText={onUpdateText}
        onResizePointerDown={onResizePointerDown}
        snapGuides={snapGuides}
        showGrid={showGrid}
        showSafeArea={showSafeArea}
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
              variant={showSafeArea ? 'secondary' : 'outline'}
              onClick={onToggleSafeArea}
              title="Toggle safe area (Shift+G)"
              aria-label="Toggle safe area"
              aria-pressed={showSafeArea}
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
            {Math.round(zoom / CANVAS_ZOOM_FACTOR)}%
          </span>
          <Button
            size="xs"
            variant="outline"
            onClick={() =>
              onZoomChange(Math.min(MAX_CANVAS_ZOOM, zoom + 20))
            }
            aria-label="Zoom in"
            title="Zoom in (+)"
            aria-keyshortcuts="+"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="xs"
            variant="outline"
            onClick={onFitToPage}
            aria-label="Fit to page"
            title="Fit the entire card to the canvas (F4)"
            aria-keyshortcuts="F4"
            className="shrink-0 whitespace-nowrap"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Fit to page</span>
          </Button>
        </div>
      </div>

      {/* Interactive 3D-Flip + Drag/Resize/Rotate Stage */}
      <div
        className={`relative min-h-0 w-full flex-1 ${
          isFullscreen ? '' : 'max-h-[calc(100vh-440px)] min-h-[260px]'
        }`}
      >
        <div
          ref={canvasViewportRef}
          className="absolute inset-0 flex min-h-0 w-full overflow-auto overscroll-contain touch-none select-none"
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={finishViewportPointer}
          onPointerCancel={finishViewportPointer}
          onAuxClick={(event) => {
            if (event.button === 1) event.preventDefault();
          }}
          style={{
            perspective: '1400px',
            cursor: isPanning ? 'grabbing' : undefined,
          }}
        >
          <div
            className="relative m-auto shrink-0"
            style={{ width: stageWidth, height: stageHeight }}
          >
            <div
              className="absolute"
              style={{ left: rulerOffset, top: rulerOffset }}
            >
              {card}
            </div>
          </div>
        </div>
        {showRulers &&
          rulerLayout.width > 0 &&
          rulerLayout.height > 0 &&
          rulerLayout.designWidth > 0 &&
          rulerLayout.designHeight > 0 && (
            <>
              <div className="pointer-events-none absolute inset-x-0 top-0 z-10">
                <CanvasRuler
                  axis="horizontal"
                  cardLength={
                    (rulerLayout.width * cardW) / rulerLayout.designWidth
                  }
                  length={rulerLayout.width}
                  originOffsetPx={rulerLayout.originX}
                  unit={rulerUnit}
                />
              </div>
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10">
                <CanvasRuler
                  axis="vertical"
                  cardLength={
                    (rulerLayout.height * cardH) / rulerLayout.designHeight
                  }
                  length={rulerLayout.height}
                  originOffsetPx={rulerLayout.originY}
                  unit={rulerUnit}
                />
              </div>
            </>
          )}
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
          • Ctrl + corner keeps ratio • Shift resizes from center
        </span>
        <span>
          Drag blank canvas to select • Middle-drag to pan • Ctrl+C/X/V
          Copy/Cut/Paste • Ctrl+Z Undo • Ctrl+Y/Shift+Z Redo • Ctrl+D
          Duplicate • Del Delete • Arrows Move, Shift+Arrows 2mm • Alt+Arrows
          Align • Alt+H/V Center • Ctrl+[ / ] Layer • Shift+PageUp/Down Layer
          • Ctrl+L Lock • Ctrl+B/I
          Text • 1/2 Side • H/V Orientation • G Grid • Shift+G Safe Area • Shift+A
          Align • Shift+R Ruler • M/I Units • Shift+S Center Snap • Shift+O
          Object Snap • Shift+Click Multi-select • F Fullscreen • X Flip • +/-
          Zoom • F4 Fit to Page • Ctrl+S Save • Ctrl+E
          Export
        </span>
      </div>
    </Card>
  );
}
