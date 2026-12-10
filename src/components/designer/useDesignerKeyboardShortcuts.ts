import { useEffect } from "react";
import type { DesignerElement } from "@/types";

type UpdateElement = (
  id: string,
  patch: Partial<DesignerElement>,
) => void;

interface UseDesignerKeyboardShortcutsOptions {
  selectedEl: DesignerElement | null;
  copiedElement: DesignerElement | null;
  handleUndo: () => void;
  handleRedo: () => void;
  copySelected: () => void;
  cutSelected: () => void;
  pasteCopied: () => void;
  duplicateSelected: () => void;
  deleteElementById: (id: string) => void;
  updateElement: UpdateElement;
}

/** Registers designer keyboard shortcuts without intercepting text-field input. */
export function useDesignerKeyboardShortcuts({
  selectedEl,
  copiedElement,
  handleUndo,
  handleRedo,
  copySelected,
  cutSelected,
  pasteCopied,
  duplicateSelected,
  deleteElementById,
  updateElement,
}: UseDesignerKeyboardShortcutsOptions) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
        event.preventDefault();
        handleRedo();
        return;
      }
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "c" &&
        selectedEl
      ) {
        event.preventDefault();
        copySelected();
        return;
      }
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "x" &&
        selectedEl &&
        !selectedEl.locked
      ) {
        event.preventDefault();
        cutSelected();
        return;
      }
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "v" &&
        copiedElement
      ) {
        event.preventDefault();
        pasteCopied();
        return;
      }
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "d" &&
        selectedEl
      ) {
        event.preventDefault();
        duplicateSelected();
        return;
      }
      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        selectedEl &&
        !selectedEl.locked
      ) {
        event.preventDefault();
        deleteElementById(selectedEl.id);
        return;
      }
      if (!selectedEl || selectedEl.locked) return;

      const step = event.shiftKey ? 2 : 0.5;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        updateElement(selectedEl.id, {
          x: Number((selectedEl.x - step).toFixed(1)),
        });
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        updateElement(selectedEl.id, {
          x: Number((selectedEl.x + step).toFixed(1)),
        });
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        updateElement(selectedEl.id, {
          y: Number((selectedEl.y - step).toFixed(1)),
        });
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        updateElement(selectedEl.id, {
          y: Number((selectedEl.y + step).toFixed(1)),
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    selectedEl,
    copiedElement,
    handleUndo,
    handleRedo,
    copySelected,
    cutSelected,
    pasteCopied,
    duplicateSelected,
    deleteElementById,
    updateElement,
  ]);
}
