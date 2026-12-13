'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CardSideDesign, DesignerElement, DesignerElementType } from '@/types';
import { ResizeHandleType } from '@/components/cards/SVGCardRenderer';

type SelectionMarquee = { x: number; y: number; width: number; height: number };

type PointerAction =
  | {
      mode: 'drag';
      elementId: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
    }
  | {
      mode: 'resize';
      elementId: string;
      handle: Exclude<ResizeHandleType, 'rotate'>;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
      origFontSize: number;
      elType: DesignerElementType;
    }
  | {
      mode: 'rotate';
      elementId: string;
      centerX: number;
      centerY: number;
    };

function findNearestSnap(
  positions: number[],
  targets: number[]
): { offset: number; position: number } | null {
  let nearest: { offset: number; position: number } | null = null;
  for (const position of positions) {
    for (const target of targets) {
      const offset = target - position;
      if (
        Math.abs(offset) <= 1.2 &&
        (!nearest || Math.abs(offset) < Math.abs(nearest.offset))
      ) {
        nearest = { offset, position: target };
      }
    }
  }
  return nearest;
}

export function useCanvasPointer({
  cardW,
  cardH,
  sideDesign,
  snapEnabled,
  snapToObjectsEnabled,
  updateElement,
  selectElement,
  selectElements,
  pushHistorySnapshot,
}: {
  cardW: number;
  cardH: number;
  sideDesign: CardSideDesign;
  snapEnabled: boolean;
  snapToObjectsEnabled: boolean;
  updateElement: (
    id: string,
    patch: Partial<DesignerElement>,
    skipHistory?: boolean
  ) => void;
  selectElement: (id: string | null, additive?: boolean) => void;
  selectElements: (ids: string[]) => void;
  pushHistorySnapshot: () => void;
}) {
  const svgWrapRef = useRef<HTMLDivElement | null>(null);
  const pointerActionRef = useRef<PointerAction | null>(null);
  const marqueeActionRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
  } | null>(null);
  const selectionMarqueeRef = useRef<SelectionMarquee | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const latestPointerRef = useRef<{
    clientX: number;
    clientY: number;
    shiftKey: boolean;
    ctrlKey: boolean;
  } | null>(null);

  const [snapGuides, setSnapGuides] = useState<{
    x?: number | null;
    y?: number | null;
  }>({});
  const [selectionMarquee, setSelectionMarquee] =
    useState<SelectionMarquee | null>(null);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const onElementPointerDown = useCallback(
    (e: React.PointerEvent<SVGGElement>, el: DesignerElement) => {
      if (e.button !== 0) return;
      selectElement(el.id, e.shiftKey);
      if (e.shiftKey) return;
      if (el.locked) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      pushHistorySnapshot();
      pointerActionRef.current = {
        mode: 'drag',
        elementId: el.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: el.x,
        origY: el.y,
      };
    },
    [pushHistorySnapshot, selectElement]
  );

  const onResizePointerDown = useCallback(
    (
      e: React.PointerEvent<SVGElement>,
      el: DesignerElement,
      handle: ResizeHandleType
    ) => {
      if (e.button !== 0 || el.locked) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      selectElement(el.id);
      pushHistorySnapshot();

      if (handle === 'rotate') {
        const svgEl = svgWrapRef.current?.querySelector('svg');
        if (!svgEl) return;
        const rect = svgEl.getBoundingClientRect();
        const centerX =
          rect.left + ((el.x + el.width / 2) / cardW) * rect.width;
        const centerY =
          rect.top + ((el.y + el.height / 2) / cardH) * rect.height;
        pointerActionRef.current = {
          mode: 'rotate',
          elementId: el.id,
          centerX,
          centerY,
        };
        return;
      }

      pointerActionRef.current = {
        mode: 'resize',
        elementId: el.id,
        handle,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: el.x,
        origY: el.y,
        origW: el.width,
        origH: el.height,
        origFontSize: el.fontSize || 3.2,
        elType: el.type,
      };
    },
    [cardH, cardW, pushHistorySnapshot, selectElement]
  );

  const onCanvasPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      marqueeActionRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
      };
      selectionMarqueeRef.current = null;
      setSelectionMarquee(null);
      selectElements([]);
    },
    [selectElements]
  );

  const getSelectionMarquee = useCallback(
    (
      startClientX: number,
      startClientY: number,
      clientX: number,
      clientY: number
    ): SelectionMarquee | null => {
      const svgEl = svgWrapRef.current?.querySelector('svg');
      if (!svgEl) return null;
      const rect = svgEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;

      const deltaX = clientX - startClientX;
      const deltaY = clientY - startClientY;
      if (Math.hypot(deltaX, deltaY) < 3) return null;

      const startX = ((startClientX - rect.left) / rect.width) * cardW;
      const startY = ((startClientY - rect.top) / rect.height) * cardH;
      const currentX = ((clientX - rect.left) / rect.width) * cardW;
      const currentY = ((clientY - rect.top) / rect.height) * cardH;
      const x = Math.max(0, Math.min(startX, currentX));
      const y = Math.max(0, Math.min(startY, currentY));
      const right = Math.min(cardW, Math.max(startX, currentX));
      const bottom = Math.min(cardH, Math.max(startY, currentY));

      return right > x && bottom > y
        ? { x, y, width: right - x, height: bottom - y }
        : null;
    },
    [cardH, cardW]
  );

  const applyPointerMove = (
    clientX: number,
    clientY: number,
    shiftKey: boolean,
    ctrlKey: boolean
  ) => {
    const action = pointerActionRef.current;
    if (!action || !svgWrapRef.current) return;
    const svgEl = svgWrapRef.current.querySelector('svg');
    if (!svgEl) return;
    const rect = svgEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    if (action.mode === 'rotate') {
      const angleRad = Math.atan2(
        clientY - action.centerY,
        clientX - action.centerX
      );
      let deg = Math.round((angleRad * 180) / Math.PI + 90);
      if (shiftKey) deg = Math.round(deg / 15) * 15;
      updateElement(action.elementId, { rotation: deg }, true);
      return;
    }

    const dxMm = ((clientX - action.startClientX) / rect.width) * cardW;
    const dyMm = ((clientY - action.startClientY) / rect.height) * cardH;

    if (action.mode === 'drag') {
      let nextX = Number((action.origX + dxMm).toFixed(1));
      let nextY = Number((action.origY + dyMm).toFixed(1));
      const el = sideDesign.elements.find(
        (item) => item.id === action.elementId
      );
      let guideX: number | null = null;
      let guideY: number | null = null;

      if (snapEnabled && el) {
        const centerX = nextX + el.width / 2;
        const centerY = nextY + el.height / 2;
        if (Math.abs(centerX - cardW / 2) < 1.2) {
          nextX = Number((cardW / 2 - el.width / 2).toFixed(1));
          guideX = cardW / 2;
        }
        if (Math.abs(centerY - cardH / 2) < 1.2) {
          nextY = Number((cardH / 2 - el.height / 2).toFixed(1));
          guideY = cardH / 2;
        }
      }

      if (snapToObjectsEnabled && el) {
        const targetElements = sideDesign.elements.filter(
          (item) => item.id !== el.id && item.visible
        );
        const targetX = targetElements.flatMap((item) => [
          item.x,
          item.x + item.width / 2,
          item.x + item.width,
        ]);
        const targetY = targetElements.flatMap((item) => [
          item.y,
          item.y + item.height / 2,
          item.y + item.height,
        ]);
        const xSnap = findNearestSnap(
          [nextX, nextX + el.width / 2, nextX + el.width],
          targetX
        );
        const ySnap = findNearestSnap(
          [nextY, nextY + el.height / 2, nextY + el.height],
          targetY
        );

        if (xSnap) {
          nextX = Number((nextX + xSnap.offset).toFixed(1));
          guideX = xSnap.position;
        }
        if (ySnap) {
          nextY = Number((nextY + ySnap.offset).toFixed(1));
          guideY = ySnap.position;
        }
      }

      setSnapGuides({ x: guideX, y: guideY });
      updateElement(action.elementId, { x: nextX, y: nextY }, true);
      return;
    }

    if (action.mode === 'resize') {
      const minW = 3;
      const minH = 2;
      let nextX = action.origX;
      let nextY = action.origY;
      let nextW = action.origW;
      let nextH = action.origH;

      const h = action.handle;
      const isCorner = h.length === 2;
      const horizontalDirection = h.includes('e') ? 1 : -1;
      const verticalDirection = h.includes('s') ? 1 : -1;

      if (isCorner && ctrlKey) {
        const scaleX =
          1 + (dxMm * horizontalDirection) / action.origW;
        const scaleY =
          1 + (dyMm * verticalDirection) / action.origH;
        const scale =
          Math.abs(scaleX - 1) >= Math.abs(scaleY - 1) ? scaleX : scaleY;
        const constrainedScale = Math.max(
          minW / action.origW,
          minH / action.origH,
          scale
        );
        nextW = action.origW * constrainedScale;
        nextH = action.origH * constrainedScale;
      } else {
        const resizeFactor = shiftKey ? 2 : 1;
        if (h.includes('e') || h.includes('w')) {
          nextW = Math.max(
            minW,
            action.origW +
              dxMm * horizontalDirection * resizeFactor
          );
        }
        if (h.includes('n') || h.includes('s')) {
          nextH = Math.max(
            minH,
            action.origH + dyMm * verticalDirection * resizeFactor
          );
        }
      }

      if (shiftKey) {
        nextX = action.origX + (action.origW - nextW) / 2;
        nextY = action.origY + (action.origH - nextH) / 2;
      } else {
        if (h.includes('w')) {
          nextX = action.origX + (action.origW - nextW);
        }
        if (h.includes('n')) {
          nextY = action.origY + (action.origH - nextH);
        }
      }

      const patch: Partial<DesignerElement> = {
        x: Number(nextX.toFixed(1)),
        y: Number(nextY.toFixed(1)),
        width: Number(nextW.toFixed(1)),
        height: Number(nextH.toFixed(1)),
      };

      if (action.elType === 'text' && (h.includes('n') || h.includes('s'))) {
        const scaleRatio = nextH / Math.max(action.origH, 1);
        patch.fontSize = Number(
          Math.max(1.6, Math.min(18, action.origFontSize * scaleRatio)).toFixed(
            1
          )
        );
      }

      updateElement(action.elementId, patch, true);
    }
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const marqueeAction = marqueeActionRef.current;
    if (marqueeAction) {
      if (e.pointerId !== marqueeAction.pointerId) return;
      const bounds = getSelectionMarquee(
        marqueeAction.startClientX,
        marqueeAction.startClientY,
        e.clientX,
        e.clientY
      );
      selectionMarqueeRef.current = bounds;
      setSelectionMarquee(bounds);
      return;
    }

    if (!pointerActionRef.current) return;
    latestPointerRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      shiftKey: e.shiftKey,
      ctrlKey: e.ctrlKey,
    };
    if (rafIdRef.current !== null) return;
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      const pt = latestPointerRef.current;
      if (!pt || !pointerActionRef.current) return;
      applyPointerMove(pt.clientX, pt.clientY, pt.shiftKey, pt.ctrlKey);
    });
  };

  const onCanvasPointerUp = useCallback(
    (e?: React.PointerEvent<HTMLDivElement>) => {
    const marqueeAction = marqueeActionRef.current;
    if (marqueeAction && (!e || e.pointerId === marqueeAction.pointerId)) {
      if (e) {
        selectionMarqueeRef.current = getSelectionMarquee(
          marqueeAction.startClientX,
          marqueeAction.startClientY,
          e.clientX,
          e.clientY
        );
      }

      const bounds = selectionMarqueeRef.current;
      if (bounds) {
        const selectedIds = sideDesign.elements
          .filter(
            (element) =>
              element.visible &&
              element.x < bounds.x + bounds.width &&
              element.x + element.width > bounds.x &&
              element.y < bounds.y + bounds.height &&
              element.y + element.height > bounds.y
          )
          .map((element) => element.id);
        selectElements(selectedIds);
      }

      marqueeActionRef.current = null;
      selectionMarqueeRef.current = null;
      setSelectionMarquee(null);
    }

    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    latestPointerRef.current = null;
    pointerActionRef.current = null;
    setSnapGuides({});
    },
    [getSelectionMarquee, selectElements, sideDesign.elements]
  );

  return {
    svgWrapRef,
    snapGuides,
    selectionMarquee,
    onCanvasPointerDown,
    onElementPointerDown,
    onResizePointerDown,
    onCanvasPointerMove,
    onCanvasPointerUp,
  };
}
