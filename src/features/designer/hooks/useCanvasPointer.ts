'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CardSideDesign, DesignerElement, DesignerElementType } from '@/types';
import { ResizeHandleType } from '@/components/cards/SVGCardRenderer';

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
  pushHistorySnapshot: () => void;
}) {
  const svgWrapRef = useRef<HTMLDivElement | null>(null);
  const pointerActionRef = useRef<PointerAction | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const latestPointerRef = useRef<{
    clientX: number;
    clientY: number;
    shiftKey: boolean;
  } | null>(null);

  const [snapGuides, setSnapGuides] = useState<{
    x?: number | null;
    y?: number | null;
  }>({});

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const onElementPointerDown = useCallback(
    (e: React.PointerEvent<SVGGElement>, el: DesignerElement) => {
      selectElement(el.id, e.shiftKey);
      if (e.shiftKey) return;
      if (el.locked) return;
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
      if (el.locked) return;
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

  const applyPointerMove = (
    clientX: number,
    clientY: number,
    shiftKey: boolean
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
      if (h.includes('e')) {
        nextW = Math.max(minW, action.origW + dxMm);
      }
      if (h.includes('s')) {
        nextH = Math.max(minH, action.origH + dyMm);
      }
      if (h.includes('w')) {
        const candidateW = Math.max(minW, action.origW - dxMm);
        nextX = action.origX + (action.origW - candidateW);
        nextW = candidateW;
      }
      if (h.includes('n')) {
        const candidateH = Math.max(minH, action.origH - dyMm);
        nextY = action.origY + (action.origH - candidateH);
        nextH = candidateH;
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
    if (!pointerActionRef.current) return;
    latestPointerRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      shiftKey: e.shiftKey,
    };
    if (rafIdRef.current !== null) return;
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      const pt = latestPointerRef.current;
      if (!pt || !pointerActionRef.current) return;
      applyPointerMove(pt.clientX, pt.clientY, pt.shiftKey);
    });
  };

  const onCanvasPointerUp = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    latestPointerRef.current = null;
    pointerActionRef.current = null;
    setSnapGuides({});
  }, []);

  return {
    svgWrapRef,
    snapGuides,
    onElementPointerDown,
    onResizePointerDown,
    onCanvasPointerMove,
    onCanvasPointerUp,
  };
}
