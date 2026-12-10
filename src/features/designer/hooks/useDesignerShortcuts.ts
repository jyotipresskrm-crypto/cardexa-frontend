'use client';

import { useEffect } from 'react';
import { DesignerElement } from '@/types';

export function useDesignerShortcuts({
  selectedEl,
  handleUndo,
  handleRedo,
  duplicateSelected,
  deleteElementById,
  updateElement,
}: {
  selectedEl: DesignerElement | null;
  handleUndo: () => void;
  handleRedo: () => void;
  duplicateSelected: () => void;
  deleteElementById: (id: string) => void;
  updateElement: (
    id: string,
    patch: Partial<DesignerElement>,
    skipHistory?: boolean
  ) => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'd' &&
        selectedEl
      ) {
        e.preventDefault();
        duplicateSelected();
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
    selectedEl,
    handleUndo,
    handleRedo,
    duplicateSelected,
    deleteElementById,
    updateElement,
  ]);
}
