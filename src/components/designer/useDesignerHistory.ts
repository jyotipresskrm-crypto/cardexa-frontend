import { useCallback, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { IDCardTemplate } from "@/types";

/** Keeps the template draft and bounded undo/redo stacks in sync. */
export function useDesignerHistory(
  setDraft: Dispatch<SetStateAction<IDCardTemplate>>,
) {
  const [history, setHistory] = useState<IDCardTemplate[]>([]);
  const [future, setFuture] = useState<IDCardTemplate[]>([]);

  const commitDraft = useCallback(
    (
      updater: (previous: IDCardTemplate) => IDCardTemplate,
      skipHistory = false,
    ) => {
      setDraft((previous) => {
        if (!skipHistory) {
          setHistory((items) => [...items.slice(-24), structuredClone(previous)]);
          setFuture([]);
        }
        return updater(previous);
      });
    },
    [setDraft],
  );

  const handleUndo = useCallback(() => {
    setHistory((items) => {
      if (items.length === 0) return items;
      const previous = items[items.length - 1];
      setDraft((current) => {
        setFuture((redoItems) => [
          structuredClone(current),
          ...redoItems.slice(0, 24),
        ]);
        return previous;
      });
      return items.slice(0, -1);
    });
  }, [setDraft]);

  const handleRedo = useCallback(() => {
    setFuture((items) => {
      if (items.length === 0) return items;
      const next = items[0];
      setDraft((current) => {
        setHistory((undoItems) => [
          ...undoItems.slice(-24),
          structuredClone(current),
        ]);
        return next;
      });
      return items.slice(1);
    });
  }, [setDraft]);

  return {
    history,
    future,
    setHistory,
    setFuture,
    commitDraft,
    handleUndo,
    handleRedo,
  };
}
