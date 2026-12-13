'use client';

import { useCallback, useRef, useState } from 'react';
import {
  CardSideDesign,
  DesignerElement,
  IDCardTemplate,
  WatermarkConfig,
} from '@/types';

export function useDesignerHistory({
  templates,
  initialTemplateId,
}: {
  templates: IDCardTemplate[];
  initialTemplateId?: string;
}) {
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    initialTemplateId || templates[0]?.id || 'tpl-1'
  );
  const baseTemplate =
    templates.find((t) => t.id === selectedTemplateId) || templates[0];

  const [draft, setDraft] = useState<IDCardTemplate>(() =>
    structuredClone(baseTemplate)
  );
  const draftRef = useRef(draft);
  draftRef.current = draft;

  const [history, setHistory] = useState<IDCardTemplate[]>([]);
  const [future, setFuture] = useState<IDCardTemplate[]>([]);
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [selectedElId, setSelectedElId] = useState<string | null>(
    baseTemplate.front.elements[0]?.id || null
  );

  // Store large base64 data URIs once outside the undo/redo stack so drag/resize
  // snapshots only keep tiny asset reference IDs instead of cloning multi-MB strings.
  const assetStoreRef = useRef<Map<string, string>>(new Map());
  const assetReverseRef = useRef<Map<string, string>>(new Map());
  const assetSeqRef = useRef(0);

  const internAsset = useCallback((value: string | undefined): string | undefined => {
    if (!value || !value.startsWith('data:')) return value;
    const existingId = assetReverseRef.current.get(value);
    if (existingId) return existingId;
    const id = `__asset_${++assetSeqRef.current}`;
    assetReverseRef.current.set(value, id);
    assetStoreRef.current.set(id, value);
    return id;
  }, []);

  const resolveAsset = useCallback((value: string | undefined): string | undefined => {
    if (!value || !value.startsWith('__asset_')) return value;
    return assetStoreRef.current.get(value) ?? value;
  }, []);

  const dehydrateSide = useCallback(
    (s: CardSideDesign): CardSideDesign => ({
      ...s,
      backgroundGradient: s.backgroundGradient
        ? {
            ...s.backgroundGradient,
            stops: s.backgroundGradient.stops
              ? [...s.backgroundGradient.stops]
              : undefined,
          }
        : undefined,
      backgroundImage: internAsset(s.backgroundImage),
      watermark: s.watermark
        ? {
            ...s.watermark,
            customLogoUrl: internAsset(s.watermark.customLogoUrl),
          }
        : undefined,
      elements: s.elements.map((el) => ({
        ...el,
        imageUrl: internAsset(el.imageUrl),
      })),
    }),
    [internAsset]
  );

  const rehydrateSide = useCallback(
    (s: CardSideDesign): CardSideDesign => ({
      ...s,
      backgroundGradient: s.backgroundGradient
        ? {
            ...s.backgroundGradient,
            stops: s.backgroundGradient.stops
              ? [...s.backgroundGradient.stops]
              : undefined,
          }
        : undefined,
      backgroundImage: resolveAsset(s.backgroundImage),
      watermark: s.watermark
        ? {
            ...s.watermark,
            customLogoUrl: resolveAsset(s.watermark.customLogoUrl),
          }
        : undefined,
      elements: s.elements.map((el) => ({
        ...el,
        imageUrl: resolveAsset(el.imageUrl),
      })),
    }),
    [resolveAsset]
  );

  const dehydrateTemplate = useCallback(
    (tpl: IDCardTemplate): IDCardTemplate => ({
      ...tpl,
      front: dehydrateSide(tpl.front),
      back: dehydrateSide(tpl.back),
    }),
    [dehydrateSide]
  );

  const rehydrateTemplate = useCallback(
    (tpl: IDCardTemplate): IDCardTemplate => ({
      ...tpl,
      front: rehydrateSide(tpl.front),
      back: rehydrateSide(tpl.back),
    }),
    [rehydrateSide]
  );

  const pushHistorySnapshot = useCallback(() => {
    setHistory((h) => [...h.slice(-24), dehydrateTemplate(draftRef.current)]);
    setFuture([]);
  }, [dehydrateTemplate]);

  const commitDraft = useCallback(
    (
      updater: (prev: IDCardTemplate) => IDCardTemplate,
      skipHistory = false
    ) => {
      setDraft((prev) => {
        if (!skipHistory) {
          setHistory((h) => [...h.slice(-24), dehydrateTemplate(prev)]);
          setFuture([]);
        }
        return updater(prev);
      });
    },
    [dehydrateTemplate]
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setDraft((curr) => {
        setFuture((f) => [dehydrateTemplate(curr), ...f.slice(0, 24)]);
        return rehydrateTemplate(previous);
      });
      return h.slice(0, -1);
    });
  }, [dehydrateTemplate, rehydrateTemplate]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setDraft((curr) => {
        setHistory((h) => [...h.slice(-24), dehydrateTemplate(curr)]);
        return rehydrateTemplate(next);
      });
      return f.slice(1);
    });
  }, [dehydrateTemplate, rehydrateTemplate]);

  const openTemplate = useCallback(
    (template: IDCardTemplate) => {
      setSelectedTemplateId(template.id);
      setDraft(rehydrateTemplate(dehydrateTemplate(template)));
      setHistory([]);
      setFuture([]);
      setSide('front');
      setSelectedElId(template.front.elements[0]?.id || null);
    },
    [dehydrateTemplate, rehydrateTemplate]
  );

  const switchTemplate = useCallback(
    (id: string) => {
      const found = templates.find((template) => template.id === id);
      if (found) openTemplate(found);
    },
    [openTemplate, templates]
  );

  const updateSideDesign = useCallback(
    (
      updater: (prev: CardSideDesign) => CardSideDesign,
      skipHistory = false
    ) => {
      commitDraft(
        (prev) => ({
          ...prev,
          [side]: updater(side === 'front' ? prev.front : prev.back),
        }),
        skipHistory
      );
    },
    [commitDraft, side]
  );

  const updateElement = useCallback(
    (id: string, patch: Partial<DesignerElement>, skipHistory = false) => {
      updateSideDesign(
        (s) => ({
          ...s,
          elements: s.elements.map((el) =>
            el.id === id ? { ...el, ...patch } : el
          ),
        }),
        skipHistory
      );
    },
    [updateSideDesign]
  );

  const updateWatermark = useCallback(
    (patch: Partial<WatermarkConfig>) => {
      updateSideDesign((s) => ({
        ...s,
        watermark: {
          ...(s.watermark || {
            enabled: false,
            opacity: 0.08,
            scale: 1,
            rotation: -18,
            tiled: false,
          }),
          ...patch,
        },
      }));
    },
    [updateSideDesign]
  );

  return {
    selectedTemplateId,
    draft,
    side,
    setSide,
    selectedElId,
    setSelectedElId,
    canUndo: history.length > 0,
    canRedo: future.length > 0,
    pushHistorySnapshot,
    commitDraft,
    handleUndo,
    handleRedo,
    openTemplate,
    switchTemplate,
    updateSideDesign,
    updateElement,
    updateWatermark,
  };
}
