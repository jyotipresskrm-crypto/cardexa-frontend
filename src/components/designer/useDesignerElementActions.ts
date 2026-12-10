import { useCallback } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { CardSideDesign, DesignerElement } from "@/types";

type UpdateSideDesign = (
  updater: (previous: CardSideDesign) => CardSideDesign,
  skipHistory?: boolean,
) => void;

type UpdateElement = (
  id: string,
  patch: Partial<DesignerElement>,
  skipHistory?: boolean,
) => void;

interface UseDesignerElementActionsOptions {
  selectedEl: DesignerElement | null;
  selectedElId: string | null;
  copiedElement: DesignerElement | null;
  setCopiedElement: Dispatch<SetStateAction<DesignerElement | null>>;
  setSelectedElId: Dispatch<SetStateAction<string | null>>;
  updateSideDesign: UpdateSideDesign;
  updateElement: UpdateElement;
  cardW: number;
  cardH: number;
}

/** Provides clipboard, layer ordering, and alignment actions for selected layers. */
export function useDesignerElementActions({
  selectedEl,
  selectedElId,
  copiedElement,
  setCopiedElement,
  setSelectedElId,
  updateSideDesign,
  updateElement,
  cardW,
  cardH,
}: UseDesignerElementActionsOptions) {
  const createElementCopy = useCallback(
    (element: DesignerElement, unlock = false): DesignerElement => ({
      ...structuredClone(element),
      id: `el-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      label: `${element.label} Copy`,
      locked: unlock ? false : element.locked,
      x: Math.min(cardW - 4, Number((element.x + 2.5).toFixed(1))),
      y: Math.min(cardH - 4, Number((element.y + 2.5).toFixed(1))),
    }),
    [cardH, cardW],
  );

  const duplicateSelected = useCallback(() => {
    if (!selectedEl) return;
    const copy = createElementCopy(selectedEl);
    updateSideDesign((side) => ({ ...side, elements: [...side.elements, copy] }));
    setSelectedElId(copy.id);
  }, [createElementCopy, selectedEl, setSelectedElId, updateSideDesign]);

  const copySelected = useCallback(() => {
    if (!selectedEl) return;
    setCopiedElement(structuredClone(selectedEl));
  }, [selectedEl, setCopiedElement]);

  const pasteCopied = useCallback(() => {
    if (!copiedElement) return;
    const copy = createElementCopy(copiedElement, true);
    updateSideDesign((side) => ({ ...side, elements: [...side.elements, copy] }));
    setSelectedElId(copy.id);
  }, [copiedElement, createElementCopy, setSelectedElId, updateSideDesign]);

  const deleteElementById = useCallback(
    (id: string) => {
      updateSideDesign((side) => ({
        ...side,
        elements: side.elements.filter((element) => element.id !== id),
      }));
      if (selectedElId === id) setSelectedElId(null);
    },
    [selectedElId, setSelectedElId, updateSideDesign],
  );

  const cutSelected = useCallback(() => {
    if (!selectedEl || selectedEl.locked) return;
    setCopiedElement(structuredClone(selectedEl));
    deleteElementById(selectedEl.id);
  }, [deleteElementById, selectedEl, setCopiedElement]);

  const moveLayer = useCallback(
    (id: string, direction: "up" | "down") => {
      updateSideDesign((side) => {
        const index = side.elements.findIndex((element) => element.id === id);
        if (index === -1) return side;
        const target = direction === "up" ? index + 1 : index - 1;
        if (target < 0 || target >= side.elements.length) return side;
        const elements = [...side.elements];
        const [item] = elements.splice(index, 1);
        elements.splice(target, 0, item);
        return { ...side, elements };
      });
    },
    [updateSideDesign],
  );

  const reorderLayers = useCallback(
    (draggedId: string, targetId: string) => {
      if (draggedId === targetId) return;
      updateSideDesign((side) => {
        const visualOrder = [...side.elements].reverse();
        const fromIndex = visualOrder.findIndex(
          (element) => element.id === draggedId,
        );
        const toIndex = visualOrder.findIndex(
          (element) => element.id === targetId,
        );
        if (fromIndex < 0 || toIndex < 0) return side;
        const [moved] = visualOrder.splice(fromIndex, 1);
        visualOrder.splice(toIndex, 0, moved);
        return { ...side, elements: visualOrder.reverse() };
      });
      setSelectedElId(draggedId);
    },
    [setSelectedElId, updateSideDesign],
  );

  const alignSelected = (
    position: "left" | "centerX" | "right" | "top" | "centerY" | "bottom",
  ) => {
    if (!selectedEl || selectedEl.locked) return;
    const patch: Partial<DesignerElement> = {};
    if (position === "left") patch.x = 2;
    if (position === "centerX")
      patch.x = Number(((cardW - selectedEl.width) / 2).toFixed(1));
    if (position === "right")
      patch.x = Number((cardW - selectedEl.width - 2).toFixed(1));
    if (position === "top") patch.y = 2;
    if (position === "centerY")
      patch.y = Number(((cardH - selectedEl.height) / 2).toFixed(1));
    if (position === "bottom")
      patch.y = Number((cardH - selectedEl.height - 2).toFixed(1));
    updateElement(selectedEl.id, patch);
  };

  return {
    duplicateSelected,
    copySelected,
    pasteCopied,
    deleteElementById,
    cutSelected,
    moveLayer,
    reorderLayers,
    alignSelected,
  };
}
