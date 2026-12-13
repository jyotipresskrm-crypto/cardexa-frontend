'use client';

import { useEffect } from 'react';
import { CardOrientation, DesignerElement } from '@/types';
import { MAX_CANVAS_ZOOM } from '../constants/canvas';

export function useDesignerShortcuts({
  alignSelected,
  selectedEl,
  side,
  onChangeSide,
  onChangeOrientation,
  toggleGrid,
  toggleSafeArea,
  toggleAlignmentGuides,
  toggleRulers,
  toggleSnap,
  toggleSnapToObjects,
  toggleFullscreen,
  setRulerUnit,
  save,
  exportSVG,
  setZoom,
  fitToPage,
  handleUndo,
  handleRedo,
  duplicateSelected,
  copySelected,
  cutSelected,
  pasteCopied,
  canPaste,
  deleteElementById,
  moveLayer,
  updateElement,
}: {
  alignSelected: (
    pos: 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom'
  ) => void;
  selectedEl: DesignerElement | null;
  side: 'front' | 'back';
  onChangeSide: (side: 'front' | 'back') => void;
  onChangeOrientation: (orientation: CardOrientation) => void;
  toggleGrid: () => void;
  toggleSafeArea: () => void;
  toggleAlignmentGuides: () => void;
  toggleRulers: () => void;
  toggleSnap: () => void;
  toggleSnapToObjects: () => void;
  toggleFullscreen: () => void;
  setRulerUnit: (unit: 'mm' | 'in') => void;
  save: () => void;
  exportSVG: () => void;
  setZoom: (update: (zoom: number) => number) => void;
  fitToPage: () => void;
  handleUndo: () => void;
  handleRedo: () => void;
  duplicateSelected: () => void;
  copySelected: () => void;
  cutSelected: () => void;
  pasteCopied: () => void;
  canPaste: boolean;
  deleteElementById: (id: string) => void;
  moveLayer: (id: string, dir: 'up' | 'down') => void;
  updateElement: (
    id: string,
    patch: Partial<DesignerElement>,
    skipHistory?: boolean
  ) => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        target?.isContentEditable ||
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT'
      )
        return;

      const modifier = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (modifier && key === 'c' && selectedEl) {
        e.preventDefault();
        copySelected();
        return;
      }
      if (modifier && key === 'x' && selectedEl && !selectedEl.locked) {
        e.preventDefault();
        cutSelected();
        return;
      }
      if (modifier && key === 'v' && canPaste) {
        e.preventDefault();
        pasteCopied();
        return;
      }
      if (modifier && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (modifier && key === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (
        modifier &&
        key === 'd' &&
        selectedEl
      ) {
        e.preventDefault();
        duplicateSelected();
        return;
      }
      if (modifier && key === 's') {
        e.preventDefault();
        save();
        return;
      }
      if (modifier && key === 'e') {
        e.preventDefault();
        exportSVG();
        return;
      }
      if (modifier && key === 'l' && selectedEl) {
        e.preventDefault();
        updateElement(selectedEl.id, { locked: !selectedEl.locked });
        return;
      }
      if (modifier && e.key === ']' && selectedEl) {
        e.preventDefault();
        moveLayer(selectedEl.id, 'up');
        return;
      }
      if (modifier && e.key === '[' && selectedEl) {
        e.preventDefault();
        moveLayer(selectedEl.id, 'down');
        return;
      }
      if (
        e.shiftKey &&
        !modifier &&
        (e.key === 'PageUp' || e.key === 'PageDown') &&
        selectedEl
      ) {
        e.preventDefault();
        moveLayer(selectedEl.id, e.key === 'PageUp' ? 'up' : 'down');
        return;
      }
      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        selectedEl &&
        !selectedEl.locked
      ) {
        e.preventDefault();
        deleteElementById(selectedEl.id);
        return;
      }

      if (e.altKey && !modifier) {
        const alignShortcuts: Record<string, Parameters<typeof alignSelected>[0]> = {
          arrowleft: 'left',
          arrowright: 'right',
          arrowup: 'top',
          arrowdown: 'bottom',
          h: 'centerX',
          v: 'centerY',
        };
        const align = alignShortcuts[key];
        if (align) {
          e.preventDefault();
          alignSelected(align);
          return;
        }
      }

      if (key === 'g' && !modifier && !e.altKey) {
        e.preventDefault();
        if (e.shiftKey) toggleSafeArea();
        else toggleGrid();
        return;
      }
      if (key === 'a' && e.shiftKey && !modifier) {
        e.preventDefault();
        toggleAlignmentGuides();
        return;
      }
      if (key === 'r' && e.shiftKey && !modifier) {
        e.preventDefault();
        toggleRulers();
        return;
      }
      if (key === 'm' && !modifier && !e.shiftKey) {
        e.preventDefault();
        setRulerUnit('mm');
        return;
      }
      if (key === 'i' && !modifier && !e.shiftKey) {
        e.preventDefault();
        setRulerUnit('in');
        return;
      }
      if (key === 's' && e.shiftKey && !modifier) {
        e.preventDefault();
        toggleSnap();
        return;
      }
      if (key === 'o' && e.shiftKey && !modifier) {
        e.preventDefault();
        toggleSnapToObjects();
        return;
      }
      if (key === 'f4' && !modifier && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        fitToPage();
        return;
      }
      if (key === 'f' && !modifier && !e.altKey) {
        e.preventDefault();
        toggleFullscreen();
        return;
      }
      if (key === 'x' && !modifier && !e.altKey) {
        e.preventDefault();
        onChangeSide(side === 'front' ? 'back' : 'front');
        return;
      }
      if (key === '1' && !modifier) {
        onChangeSide('front');
        return;
      }
      if (key === '2' && !modifier) {
        onChangeSide('back');
        return;
      }
      if (key === 'h' && !modifier && !e.altKey) {
        onChangeOrientation('horizontal');
        return;
      }
      if (key === 'v' && !modifier && !e.altKey) {
        onChangeOrientation('vertical');
        return;
      }
      if (key === '+' || key === '=') {
        e.preventDefault();
        setZoom((zoom) => Math.min(MAX_CANVAS_ZOOM, zoom + 10));
        return;
      }
      if (key === '-' || key === '_') {
        e.preventDefault();
        setZoom((zoom) => Math.max(25, zoom - 10));
        return;
      }
      if (modifier && key === 'b' && selectedEl?.type === 'text') {
        e.preventDefault();
        updateElement(selectedEl.id, {
          fontWeight: selectedEl.fontWeight === 'bold' ? 'normal' : 'bold',
        });
        return;
      }
      if (modifier && key === 'i' && selectedEl?.type === 'text') {
        e.preventDefault();
        updateElement(selectedEl.id, {
          fontStyle: selectedEl.fontStyle === 'italic' ? 'normal' : 'italic',
        });
        return;
      }
      if (!selectedEl || selectedEl.locked) return;

      const step = e.shiftKey ? 2 : 0.5;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateElement(selectedEl.id, {
          x: Number((selectedEl.x - step).toFixed(1)),
        });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateElement(selectedEl.id, {
          x: Number((selectedEl.x + step).toFixed(1)),
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        updateElement(selectedEl.id, {
          y: Number((selectedEl.y - step).toFixed(1)),
        });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        updateElement(selectedEl.id, {
          y: Number((selectedEl.y + step).toFixed(1)),
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    alignSelected,
    selectedEl,
    side,
    onChangeSide,
    onChangeOrientation,
    toggleGrid,
    toggleSafeArea,
    toggleAlignmentGuides,
    toggleRulers,
    toggleSnap,
    toggleSnapToObjects,
    toggleFullscreen,
    setRulerUnit,
    save,
    exportSVG,
    setZoom,
    fitToPage,
    handleUndo,
    handleRedo,
    duplicateSelected,
    copySelected,
    cutSelected,
    pasteCopied,
    canPaste,
    deleteElementById,
    moveLayer,
    updateElement,
  ]);
}
