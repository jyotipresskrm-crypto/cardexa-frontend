'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  CardOrientation,
  DesignerElement,
  DesignerElementType,
  IDCardTemplate,
  WatermarkConfig,
} from '@/types';
import { CR80 } from '@/constants';
import { generateId } from '@/lib/utils';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useStudentStore } from '@/stores/useStudentStore';
import { useToast } from '@/components/ui/ToastProvider';
import { buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { svgToSafeDataUrl } from '@/lib/sanitizeSvg';
import { CardThemePreset, LeftToolTab } from './constants/designerPresets';
import { CANVAS_ZOOM_FACTOR, MAX_CANVAS_ZOOM } from './constants/canvas';
import { useDesignerHistory } from './hooks/useDesignerHistory';
import { useCanvasPointer } from './hooks/useCanvasPointer';
import { useDesignerShortcuts } from './hooks/useDesignerShortcuts';
import { StudioHeaderBar } from './components/StudioHeaderBar';
import { ContextualToolbar } from './components/ContextualToolbar';
import { LeftToolDrawer } from './components/LeftToolDrawer';
import { DesignerCanvas } from './components/DesignerCanvas';
import { InspectorPanel } from './components/InspectorPanel';
import { QuickColorsPanel } from './components/QuickColorsPanel';
import { RulerUnit } from './components/CanvasRulers';
import {
  formatColorWithOpacity,
  normalizeHex,
  parseCssColor,
} from './utils/colorUtils';

const MIN_LEFT_PANEL_WIDTH = 190;
const MIN_RIGHT_PANEL_WIDTH = 250;
const MIN_CANVAS_PANEL_WIDTH = 360;
const RESIZE_HANDLE_WIDTH = 8;
const STUDIO_GRID_GAP = 8;
const QUICK_COLORS_PANEL_WIDTH = 44;
const CANVAS_FIT_MARGIN = 16;
const GRID_FIXED_WIDTH =
  2 * RESIZE_HANDLE_WIDTH +
  5 * STUDIO_GRID_GAP +
  QUICK_COLORS_PANEL_WIDTH;

type StudioGridStyle = React.CSSProperties & {
  '--designer-left-panel-width': string;
  '--designer-right-panel-width': string;
};

function getFitToPageZoom(
  viewport: HTMLDivElement,
  basePxWidth: number,
  cardW: number,
  cardH: number,
  rulerOffset: number
) {
  const availableWidth =
    viewport.clientWidth - rulerOffset - CANVAS_FIT_MARGIN * 2;
  const availableHeight =
    viewport.clientHeight - rulerOffset - CANVAS_FIT_MARGIN * 2;
  if (availableWidth <= 0 || availableHeight <= 0) return 25;

  const widthZoom = availableWidth / basePxWidth;
  const heightZoom = availableHeight / (basePxWidth * (cardH / cardW));
  return Math.max(
    25,
    Math.min(
      MAX_CANVAS_ZOOM,
      Math.floor(Math.min(widthZoom, heightZoom) * 100)
    )
  );
}

export function IDCardDesigner({
  initialTemplateId,
  lockedSchoolId,
}: {
  initialTemplateId?: string;
  lockedSchoolId?: string;
}) {
  const templates = useTemplateStore((s) => s.templates);
  const saveTemplate = useTemplateStore((s) => s.saveTemplate);
  const schools = useSchoolStore((s) => s.schools);
  const students = useStudentStore((s) => s.students);
  const { toast } = useToast();

  const {
    selectedTemplateId,
    draft,
    side,
    setSide,
    selectedElId,
    setSelectedElId,
    canUndo,
    canRedo,
    pushHistorySnapshot,
    commitDraft,
    handleUndo,
    handleRedo,
    openTemplate,
    switchTemplate,
    updateSideDesign,
    updateElement,
    updateWatermark,
  } = useDesignerHistory({ templates, initialTemplateId });

  const [selectedElIds, setSelectedElIds] = useState<string[]>(() =>
    selectedElId ? [selectedElId] : []
  );
  const selectElement = useCallback(
    (id: string | null, additive = false) => {
      if (!id) {
        setSelectedElIds([]);
        setSelectedElId(null);
        return;
      }

      if (!additive) {
        setSelectedElIds([id]);
        setSelectedElId(id);
        return;
      }

      const alreadySelected = selectedElIds.includes(id);
      const next = alreadySelected
        ? selectedElIds.filter((selectedId) => selectedId !== id)
        : [...selectedElIds, id];
      setSelectedElIds(next);
      setSelectedElId(next.length === 1 ? next[0] : null);
    },
    [selectedElIds, setSelectedElId]
  );
  const selectElements = useCallback(
    (ids: string[]) => {
      setSelectedElIds(ids);
      setSelectedElId(ids.length === 1 ? ids[0] : null);
    },
    [setSelectedElId]
  );
  const [leftTab, setLeftTab] = useState<LeftToolTab>('add');
  const [showGrid, setShowGrid] = useState(true);
  const [showSafeArea, setShowSafeArea] = useState(false);
  const [showAlignmentGuides, setShowAlignmentGuides] = useState(false);
  const [showRulers, setShowRulers] = useState(true);
  const [rulerUnit, setRulerUnit] = useState<RulerUnit>('mm');
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [snapToObjectsEnabled, setSnapToObjectsEnabled] = useState(true);
  const [clipboardElement, setClipboardElement] =
    useState<DesignerElement | null>(null);
  const [showRawPlaceholders, setShowRawPlaceholders] = useState(false);
  const [zoom, setZoom] = useState(100 * CANVAS_ZOOM_FACTOR);
  const [fitToPageActive, setFitToPageActive] = useState(false);
  const setManualZoom = useCallback<
    React.Dispatch<React.SetStateAction<number>>
  >((nextZoom) => {
    setFitToPageActive(false);
    setZoom(nextZoom);
  }, []);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [leftPanelWidth, setLeftPanelWidth] = useState(
    MIN_LEFT_PANEL_WIDTH
  );
  const [rightPanelWidth, setRightPanelWidth] = useState(
    MIN_RIGHT_PANEL_WIDTH
  );
  const [resizingPanel, setResizingPanel] = useState<'left' | 'right' | null>(
    null
  );
  const [previewSchoolId, setPreviewSchoolId] = useState(
    lockedSchoolId || schools[0]?.id || ''
  );
  const studioGridRef = useRef<HTMLDivElement | null>(null);
  const canvasViewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isFullscreen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isFullscreen]);

  const svgFileInputRef = useRef<HTMLInputElement | null>(null);
  const imageFileInputRef = useRef<HTMLInputElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);
  const wmFileInputRef = useRef<HTMLInputElement | null>(null);

  const getMaxPanelWidth = (panel: 'left' | 'right') => {
    const gridWidth = studioGridRef.current?.getBoundingClientRect().width ?? 0;
    const minWidth =
      panel === 'left' ? MIN_LEFT_PANEL_WIDTH : MIN_RIGHT_PANEL_WIDTH;
    const otherPanelWidth =
      panel === 'left' ? rightPanelWidth : leftPanelWidth;

    return Math.max(
      minWidth,
      gridWidth -
        GRID_FIXED_WIDTH -
        MIN_CANVAS_PANEL_WIDTH -
        otherPanelWidth
    );
  };

  const startPanelResize = (
    panel: 'left' | 'right',
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setResizingPanel(panel);
  };

  const resizePanelAtPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!resizingPanel || !studioGridRef.current) return;

    const bounds = studioGridRef.current.getBoundingClientRect();
    const maxWidth = getMaxPanelWidth(resizingPanel);

    if (resizingPanel === 'left') {
      const nextWidth =
        event.clientX -
        bounds.left -
        STUDIO_GRID_GAP -
        RESIZE_HANDLE_WIDTH / 2;
      setLeftPanelWidth(
        Math.min(maxWidth, Math.max(MIN_LEFT_PANEL_WIDTH, nextWidth))
      );
      return;
    }

    const nextWidth =
      bounds.right -
      event.clientX -
      STUDIO_GRID_GAP -
      RESIZE_HANDLE_WIDTH / 2;
    setRightPanelWidth(
      Math.min(maxWidth, Math.max(MIN_RIGHT_PANEL_WIDTH, nextWidth))
    );
  };

  const resizePanelWithKeyboard = (
    panel: 'left' | 'right',
    event: React.KeyboardEvent<HTMLDivElement>
  ) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();

    const increment = event.shiftKey ? 30 : 10;
    const delta =
      panel === 'left'
        ? event.key === 'ArrowRight'
          ? increment
          : -increment
        : event.key === 'ArrowLeft'
          ? increment
          : -increment;
    const maxWidth = getMaxPanelWidth(panel);

    if (panel === 'left') {
      setLeftPanelWidth((width) =>
        Math.min(
          maxWidth,
          Math.max(MIN_LEFT_PANEL_WIDTH, width + delta)
        )
      );
    } else {
      setRightPanelWidth((width) =>
        Math.min(
          maxWidth,
          Math.max(MIN_RIGHT_PANEL_WIDTH, width + delta)
        )
      );
    }
  };

  const studioGridStyle: StudioGridStyle = {
    '--designer-left-panel-width': `${leftPanelWidth}px`,
    '--designer-right-panel-width': `${rightPanelWidth}px`,
  };

  const renderResizeHandle = (panel: 'left' | 'right') => {
    const panelWidth =
      panel === 'left' ? leftPanelWidth : rightPanelWidth;
    const minWidth =
      panel === 'left' ? MIN_LEFT_PANEL_WIDTH : MIN_RIGHT_PANEL_WIDTH;

    return (
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={
          panel === 'left'
            ? 'Resize left tools panel'
            : 'Resize right inspector panel'
        }
        aria-valuemin={minWidth}
        aria-valuenow={panelWidth}
        aria-valuemax={getMaxPanelWidth(panel)}
        tabIndex={0}
        onPointerDown={(event) => startPanelResize(panel, event)}
        onPointerMove={resizePanelAtPointer}
        onPointerUp={() => setResizingPanel(null)}
        onPointerCancel={() => setResizingPanel(null)}
        onKeyDown={(event) => resizePanelWithKeyboard(panel, event)}
        className={`group hidden self-stretch touch-none select-none cursor-col-resize items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 xl:flex ${
          resizingPanel === panel ? 'bg-brand-50' : 'bg-transparent'
        }`}
      >
        <span className="h-full w-1 rounded-full bg-slate-300 transition-colors group-hover:bg-brand-500 group-active:bg-brand-600" />
      </div>
    );
  };

  const currentDocumentColors = useMemo(() => {
    const colorValues = [draft.front, draft.back].flatMap((design) => [
      design.backgroundColor,
      design.backgroundGradient?.from,
      design.backgroundGradient?.to,
      ...(design.backgroundGradient?.stops || []),
      ...design.elements.flatMap((element) => [
        element.fill,
        element.color,
        element.stroke,
      ]),
    ]);

    return Array.from(
      new Set(
        colorValues.flatMap((value) => {
          if (!value) return [];
          const validColor =
            normalizeHex(value) ||
            (/^rgba?\(/i.test(value.trim()) ? value : null);
          return validColor ? [parseCssColor(validColor).hex] : [];
        })
      )
    );
  }, [draft]);

  const [documentColorHistory, setDocumentColorHistory] = useState<
    Record<string, string[]>
  >(() => ({ [selectedTemplateId]: currentDocumentColors }));

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDocumentColorHistory((previous) => {
        const existing = previous[selectedTemplateId] || [];
        const colors = Array.from(
          new Set([...existing, ...currentDocumentColors])
        );
        if (
          colors.length === existing.length &&
          colors.every((color, index) => color === existing[index])
        ) {
          return previous;
        }
        return { ...previous, [selectedTemplateId]: colors };
      });
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [currentDocumentColors, selectedTemplateId]);

  const documentColors = useMemo(
    () =>
      Array.from(
        new Set([
          ...(documentColorHistory[selectedTemplateId] || []),
          ...currentDocumentColors,
        ])
      ),
    [currentDocumentColors, documentColorHistory, selectedTemplateId]
  );

  const previewSchool = schools.find((s) => s.id === previewSchoolId);
  const previewStudent = previewSchool
    ? students.find((s) => s.schoolId === previewSchool.id)
    : undefined;
  const previewData = buildCardDataFromStudent(previewStudent, previewSchool);

  const sideDesign = side === 'front' ? draft.front : draft.back;
  const selectedEl =
    sideDesign.elements.find((e) => e.id === selectedElId) || null;
  const selectedElementCount = sideDesign.elements.filter((element) =>
    selectedElIds.includes(element.id)
  ).length;
  const canApplyDocumentColor =
    selectedEl !== null &&
    (selectedEl.type === 'text' ||
      selectedEl.type === 'line' ||
      ['rect', 'circle', 'triangle', 'star'].includes(selectedEl.type));

  const applyDocumentColor = useCallback(
    (hex: string) => {
      if (!selectedEl || !canApplyDocumentColor) return;
      const currentValue =
        selectedEl.type === 'text'
          ? selectedEl.color || '#000000'
          : selectedEl.type === 'line'
            ? selectedEl.stroke || '#000000'
            : selectedEl.fill || '#ffffff';
      const color = formatColorWithOpacity(
        hex,
        parseCssColor(currentValue).opacity
      );
      if (!color) {
        toast('Could not apply document color', { variant: 'error' });
        return;
      }

      const patch =
        selectedEl.type === 'text'
          ? { color }
          : selectedEl.type === 'line'
            ? { stroke: color }
            : { fill: color };
      updateElement(selectedEl.id, patch);
    },
    [canApplyDocumentColor, selectedEl, toast, updateElement]
  );

  const cardW =
    draft.orientation === 'vertical'
      ? CR80.VERTICAL_WIDTH_MM
      : CR80.HORIZONTAL_WIDTH_MM;
  const cardH =
    draft.orientation === 'vertical'
      ? CR80.VERTICAL_HEIGHT_MM
      : CR80.HORIZONTAL_HEIGHT_MM;
  const basePxWidth = draft.orientation === 'vertical' ? 270 : 450;
  const updateFitToPageZoom = useCallback(
    (viewport: HTMLDivElement) => {
      const rulerOffset = showRulers ? 24 : 0;
      const nextZoom = getFitToPageZoom(
        viewport,
        basePxWidth,
        cardW,
        cardH,
        rulerOffset
      );
      setZoom((currentZoom) =>
        currentZoom === nextZoom ? currentZoom : nextZoom
      );
    },
    [basePxWidth, cardH, cardW, showRulers]
  );
  const fitToPage = useCallback(() => {
    const viewport = canvasViewportRef.current;
    if (!viewport) return;

    setFitToPageActive(true);
    updateFitToPageZoom(viewport);
    viewport.scrollLeft = 0;
    viewport.scrollTop = 0;
  }, [updateFitToPageZoom]);

  useEffect(() => {
    if (!fitToPageActive) return;
    const viewport = canvasViewportRef.current;
    if (!viewport) return;

    const observer = new ResizeObserver(() => updateFitToPageZoom(viewport));
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [fitToPageActive, isFullscreen, updateFitToPageZoom]);

  const watermark: WatermarkConfig = sideDesign.watermark || {
    enabled: false,
    opacity: 0.08,
    scale: 1,
    rotation: -18,
    tiled: false,
  };

  const {
    svgWrapRef,
    snapGuides,
    selectionMarquee,
    onCanvasPointerDown,
    onElementPointerDown,
    onResizePointerDown,
    onCanvasPointerMove,
    onCanvasPointerUp,
  } = useCanvasPointer({
    cardW,
    cardH,
    sideDesign,
    snapEnabled,
    snapToObjectsEnabled,
    updateElement,
    selectElement,
    selectElements,
    pushHistorySnapshot,
  });

  const addElement = (
    type: DesignerElementType,
    customText?: string,
    labelOverride?: string,
    extra?: Partial<DesignerElement>
  ) => {
    const id = `el-${crypto.randomUUID().slice(0, 8)}`;
    const defaults: Record<DesignerElementType, Partial<DesignerElement>> = {
      text: {
        width: 44,
        height: 6,
        text: customText || 'Double-click or edit text',
        fontSize: 3.4,
        fontWeight: 'semibold',
        color: '#0F172A',
        align: 'left',
      },
      rect: {
        width: 28,
        height: 14,
        fill: '#4338CA',
        borderRadius: 2,
        opacity: 1,
      },
      circle: { width: 16, height: 16, fill: '#7C3AED', opacity: 0.9 },
      triangle: { width: 18, height: 15, fill: '#6366F1', opacity: 0.95 },
      star: { width: 14, height: 14, fill: '#F59E0B', opacity: 1 },
      line: { width: 42, height: 1.4, stroke: '#4338CA', strokeWidth: 0.7 },
      photo: {
        width: 20,
        height: 24,
        borderRadius: 2,
        stroke: '#4338CA',
        strokeWidth: 0.5,
      },
      logo: { width: 12, height: 12 },
      svg: { width: 24, height: 24, opacity: 1 },
      image: { width: 24, height: 16, borderRadius: 1, opacity: 1 },
      qr: { width: 15, height: 15 },
      barcode: { width: 34, height: 9 },
    };

    const newEl: DesignerElement = {
      id,
      type,
      label: labelOverride || `${type.toUpperCase()} Layer`,
      x: Number(((cardW - (defaults[type].width || 20)) / 2).toFixed(1)),
      y: Number(((cardH - (defaults[type].height || 10)) / 2).toFixed(1)),
      width: 20,
      height: 10,
      rotation: 0,
      locked: false,
      visible: true,
      ...defaults[type],
      ...extra,
    };

    updateSideDesign((s) => ({ ...s, elements: [...s.elements, newEl] }));
    selectElement(id);
  };

  const duplicateSelected = useCallback(() => {
    if (!selectedEl) return;
    const copy: DesignerElement = {
      ...selectedEl,
      id: `el-${Date.now()}`,
      label: `${selectedEl.label} Copy`,
      x: Math.min(cardW - 4, Number((selectedEl.x + 2.5).toFixed(1))),
      y: Math.min(cardH - 4, Number((selectedEl.y + 2.5).toFixed(1))),
    };
    updateSideDesign((s) => ({ ...s, elements: [...s.elements, copy] }));
    selectElement(copy.id);
  }, [cardH, cardW, selectedEl, selectElement, updateSideDesign]);

  const deleteElementById = useCallback(
    (id: string) => {
      updateSideDesign((s) => ({
        ...s,
        elements: s.elements.filter((el) => el.id !== id),
      }));
      const remainingSelections = selectedElIds.filter(
        (selectedId) => selectedId !== id
      );
      if (remainingSelections.length !== selectedElIds.length) {
        setSelectedElIds(remainingSelections);
        setSelectedElId(
          remainingSelections.length === 1 ? remainingSelections[0] : null
        );
      }
    },
    [selectedElIds, setSelectedElId, updateSideDesign]
  );

  const copySelected = useCallback(() => {
    if (selectedEl) setClipboardElement({ ...selectedEl });
  }, [selectedEl]);

  const cutSelected = useCallback(() => {
    if (!selectedEl || selectedEl.locked) return;
    setClipboardElement({ ...selectedEl });
    deleteElementById(selectedEl.id);
  }, [deleteElementById, selectedEl]);

  const pasteCopied = useCallback(() => {
    if (!clipboardElement) return;
    const copy: DesignerElement = {
      ...clipboardElement,
      id: `el-${crypto.randomUUID().slice(0, 8)}`,
      label: `${clipboardElement.label} Copy`,
      x: Math.min(cardW - 4, Number((clipboardElement.x + 2.5).toFixed(1))),
      y: Math.min(cardH - 4, Number((clipboardElement.y + 2.5).toFixed(1))),
    };
    updateSideDesign((s) => ({ ...s, elements: [...s.elements, copy] }));
    setClipboardElement(copy);
    selectElement(copy.id);
  }, [
    cardH,
    cardW,
    clipboardElement,
    selectElement,
    updateSideDesign,
  ]);

  const moveLayer = (id: string, dir: 'up' | 'down') => {
    updateSideDesign((s) => {
      const idx = s.elements.findIndex((e) => e.id === id);
      if (idx === -1) return s;
      const target = dir === 'up' ? idx + 1 : idx - 1;
      if (target < 0 || target >= s.elements.length) return s;
      const next = [...s.elements];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...s, elements: next };
    });
  };

  const reorderLayers = (draggedId: string, targetId: string) => {
    if (draggedId === targetId) return;
    const visualOrder = [...sideDesign.elements].reverse();
    const fromIndex = visualOrder.findIndex((element) => element.id === draggedId);
    const toIndex = visualOrder.findIndex((element) => element.id === targetId);
    if (fromIndex < 0 || toIndex < 0) return;

    const [draggedElement] = visualOrder.splice(fromIndex, 1);
    visualOrder.splice(toIndex, 0, draggedElement);
    const reorderedElements = [...visualOrder].reverse();
    updateSideDesign((s) => ({ ...s, elements: reorderedElements }));
    selectElement(draggedId);
  };

  const alignSelected = (
    pos: 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom'
  ) => {
    if (!selectedEl || selectedEl.locked) return;
    const patch: Partial<DesignerElement> = {};
    if (pos === 'left') patch.x = 2;
    if (pos === 'centerX')
      patch.x = Number(((cardW - selectedEl.width) / 2).toFixed(1));
    if (pos === 'right')
      patch.x = Number((cardW - selectedEl.width - 2).toFixed(1));
    if (pos === 'top') patch.y = 2;
    if (pos === 'centerY')
      patch.y = Number(((cardH - selectedEl.height) / 2).toFixed(1));
    if (pos === 'bottom')
      patch.y = Number((cardH - selectedEl.height - 2).toFixed(1));
    updateElement(selectedEl.id, patch);
  };

  const alignMultiple = (
    pos: 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom'
  ) => {
    const selectedElements = sideDesign.elements.filter((element) =>
      selectedElIds.includes(element.id)
    );
    if (selectedElements.length < 2) return;

    const left = Math.min(...selectedElements.map((element) => element.x));
    const right = Math.max(
      ...selectedElements.map((element) => element.x + element.width)
    );
    const top = Math.min(...selectedElements.map((element) => element.y));
    const bottom = Math.max(
      ...selectedElements.map((element) => element.y + element.height)
    );
    const centerX = (left + right) / 2;
    const centerY = (top + bottom) / 2;
    const selectedIds = new Set(selectedElements.map((element) => element.id));

    updateSideDesign((design) => ({
      ...design,
      elements: design.elements.map((element) => {
        if (!selectedIds.has(element.id) || element.locked) return element;

        const patch: Partial<DesignerElement> = {};
        if (pos === 'left') patch.x = left;
        if (pos === 'centerX')
          patch.x = Number((centerX - element.width / 2).toFixed(1));
        if (pos === 'right') patch.x = right - element.width;
        if (pos === 'top') patch.y = top;
        if (pos === 'centerY')
          patch.y = Number((centerY - element.height / 2).toFixed(1));
        if (pos === 'bottom') patch.y = bottom - element.height;
        return { ...element, ...patch };
      }),
    }));
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'svg_layer' | 'image_layer' | 'background' | 'watermark'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isSvg =
      file.name.toLowerCase().endsWith('.svg') ||
      file.type === 'image/svg+xml';
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = isSvg
        ? svgToSafeDataUrl(reader.result)
        : reader.result;
      if (mode === 'svg_layer') {
        addElement('svg', undefined, file.name.replace(/\.svg$/i, ''), {
          imageUrl: dataUrl,
          width: 26,
          height: 26,
        });
        toast('Vector Graphic Added', {
          description: 'Drag corners to resize or move anywhere on the card.',
          variant: 'success',
        });
      } else if (mode === 'image_layer') {
        addElement('image', undefined, file.name.replace(/\.[^.]+$/, ''), {
          imageUrl: dataUrl,
          width: 24,
          height: 18,
          borderRadius: 1,
        });
        toast('Image Added to Canvas', {
          description: 'Use corner arrows to resize freely.',
          variant: 'success',
        });
      } else if (mode === 'background') {
        updateSideDesign((s) => ({ ...s, backgroundImage: dataUrl }));
        toast('Card Background Applied', {
          description: `Applied ${file.name} to ${side} side.`,
          variant: 'success',
        });
      } else {
        updateWatermark({ enabled: true, customLogoUrl: dataUrl });
        toast('Watermark Logo Uploaded', {
          description: 'School logo watermark is now active.',
          variant: 'success',
        });
      }
    };
    if (isSvg) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const applyTheme = (theme: CardThemePreset) => {
    updateSideDesign((s) => ({
      ...s,
      backgroundColor: theme.bg,
      backgroundGradient: {
        enabled: theme.grad,
        from: theme.from,
        to: theme.to,
        angle: 135,
        stops: theme.stops || [theme.from, theme.to],
      },
    }));
    toast(`Theme Applied: ${theme.name}`, { variant: 'success' });
  };

  const toggleOrientation = (orientation: CardOrientation) => {
    commitDraft((prev) => ({ ...prev, orientation }));
  };

  const createBlankPage = async (orientation: CardOrientation) => {
    const blankSide = {
      backgroundColor: '#FFFFFF',
      elements: [],
    };
    const template: IDCardTemplate = {
      id: generateId('tpl').toLowerCase(),
      name: 'Untitled ID Card',
      category: 'School ID Cards',
      orientation,
      hasBackSide: true,
      accentColor: '#4338CA',
      front: { ...blankSide, elements: [] },
      back: { ...blankSide, elements: [] },
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    try {
      await saveTemplate(template);
      openTemplate(template);
      setSelectedElIds([]);
      setLeftTab('add');
      toast('Blank page created', {
        description: `${orientation === 'vertical' ? 'Vertical' : 'Horizontal'} card is ready to design.`,
        variant: 'success',
      });
    } catch (error) {
      toast('Could not create blank page', {
        description:
          error instanceof Error ? error.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  const handleSave = () => {
    saveTemplate({
      ...draft,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    toast('ID Card Design Saved!', {
      description: `"${draft.name}" updated for all assigned schools & A4 Print Center.`,
      variant: 'success',
    });
  };

  const handleExportSVG = async () => {
    const svgNode = svgWrapRef.current?.querySelector('svg');
    if (!svgNode) {
      toast('SVG Export Failed', {
        description: 'The card canvas is not ready yet.',
        variant: 'error',
      });
      return;
    }

    try {
      const exportSvg = svgNode.cloneNode(true) as SVGSVGElement;
      exportSvg
        .querySelectorAll('[data-editor-only="true"]')
        .forEach((node) => node.remove());
      exportSvg.removeAttribute('class');
      exportSvg.removeAttribute('style');
      exportSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      exportSvg.setAttribute('version', '1.1');
      exportSvg.setAttribute('width', `${cardW}mm`);
      exportSvg.setAttribute('height', `${cardH}mm`);
      exportSvg.setAttribute('viewBox', `0 0 ${cardW} ${cardH}`);
      exportSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

      const images = Array.from(exportSvg.querySelectorAll('image'));
      for (const image of images) {
        const href =
          image.getAttribute('href') ||
          image.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
        if (!href || /^(data:|#)/i.test(href)) continue;

        const response = await fetch(href);
        if (!response.ok) {
          throw new Error(`Could not load an image for export (${response.status}).`);
        }
        const imageBlob = await response.blob();
        const embeddedImage = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('Could not embed an image in the SVG.'));
          reader.onload = () => {
            if (typeof reader.result === 'string') resolve(reader.result);
            else reject(new Error('Could not read an image for SVG export.'));
          };
          reader.readAsDataURL(imageBlob);
        });
        image.setAttribute('href', embeddedImage);
        image.removeAttributeNS('http://www.w3.org/1999/xlink', 'href');
      }

      const svgMarkup = new XMLSerializer().serializeToString(exportSvg);
      const blob = new Blob(
        [`<?xml version="1.0" encoding="UTF-8"?>\n${svgMarkup}`],
        { type: 'image/svg+xml;charset=utf-8' }
      );
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${draft.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-') || 'id-card-design'}-${side}.svg`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('Vector Design Downloaded', {
        description: 'The SVG is self-contained and sized in millimetres.',
        variant: 'success',
      });
    } catch (error) {
      toast('SVG Export Failed', {
        description:
          error instanceof Error
            ? error.message
            : 'Could not create a standalone SVG file.',
        variant: 'error',
      });
    }
  };

  useDesignerShortcuts({
    selectedEl,
    side,
    onChangeSide: (nextSide) => {
      setSide(nextSide);
      selectElement(null);
    },
    onChangeOrientation: toggleOrientation,
    toggleGrid: () => setShowGrid((value) => !value),
    toggleSafeArea: () => setShowSafeArea((value) => !value),
    toggleAlignmentGuides: () =>
      setShowAlignmentGuides((value) => !value),
    toggleRulers: () => setShowRulers((value) => !value),
    toggleSnap: () => setSnapEnabled((value) => !value),
    toggleSnapToObjects: () =>
      setSnapToObjectsEnabled((value) => !value),
    toggleFullscreen: () => setIsFullscreen((value) => !value),
    setRulerUnit,
    save: handleSave,
    exportSVG: () => {
      void handleExportSVG();
    },
    setZoom: setManualZoom,
    fitToPage,
    alignSelected,
    moveLayer,
    handleUndo,
    handleRedo,
    duplicateSelected,
    copySelected,
    cutSelected,
    pasteCopied,
    canPaste: Boolean(clipboardElement),
    deleteElementById,
    updateElement,
  });

  const scaledWidth = Math.round((basePxWidth * zoom) / 100);

  const workspace = (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#F1F5F9] p-3 sm:p-4 overflow-hidden flex flex-col gap-3'
          : 'space-y-3'
      }
    >
      {/* Hidden File Inputs */}
      <input
        ref={svgFileInputRef}
        type="file"
        accept=".svg,image/svg+xml"
        onChange={(e) => handleFileUpload(e, 'svg_layer')}
        className="hidden"
      />
      <input
        ref={imageFileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={(e) => handleFileUpload(e, 'image_layer')}
        className="hidden"
      />
      <input
        ref={bgFileInputRef}
        type="file"
        accept=".svg,image/svg+xml,image/png,image/jpeg"
        onChange={(e) => handleFileUpload(e, 'background')}
        className="hidden"
      />
      <input
        ref={wmFileInputRef}
        type="file"
        accept="image/*,.svg"
        onChange={(e) => handleFileUpload(e, 'watermark')}
        className="hidden"
      />

      <StudioHeaderBar
        lockedSchoolId={lockedSchoolId}
        selectedTemplateId={selectedTemplateId}
        templates={templates}
        onSwitchTemplate={(templateId) => {
          switchTemplate(templateId);
          const nextSelectedId = templates.find(
            (template) => template.id === templateId
          )?.front.elements[0]?.id;
          setSelectedElIds(nextSelectedId ? [nextSelectedId] : []);
        }}
        side={side}
        onChangeSide={(nextSide) => {
          setSide(nextSide);
          selectElement(null);
        }}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen((v) => !v)}
      />

      <ContextualToolbar
        selectedEl={selectedEl}
        selectedElementCount={selectedElementCount}
        orientation={draft.orientation}
        onChangeOrientation={toggleOrientation}
        onExportSVG={handleExportSVG}
        onSave={handleSave}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={handleUndo}
        onRedo={handleRedo}
        rulerUnit={rulerUnit}
        onChangeRulerUnit={setRulerUnit}
        canPaste={Boolean(clipboardElement)}
        selectedElementLocked={Boolean(selectedEl?.locked)}
        copySelected={copySelected}
        pasteCopied={pasteCopied}
        cutSelected={cutSelected}
        duplicateSelected={duplicateSelected}
        updateElement={updateElement}
        alignSelected={alignSelected}
        alignMultiple={alignMultiple}
        moveLayer={moveLayer}
        deleteElementById={deleteElementById}
      />

      {/* Main 3-Zone Studio Grid */}
      <div
        ref={studioGridRef}
        style={studioGridStyle}
        className={`designer-studio-grid grid gap-y-2 ${
          isFullscreen
            ? 'min-h-0 flex-1 overflow-auto xl:items-stretch'
            : 'items-start'
        }`}
      >
        <LeftToolDrawer
          isFullscreen={isFullscreen}
          leftTab={leftTab}
          onChangeTab={setLeftTab}
          cardW={cardW}
          side={side}
          sideDesign={sideDesign}
          watermark={watermark}
          selectedElId={selectedElId}
          selectedElIds={selectedElIds}
          onSelectElement={selectElement}
          reorderLayers={reorderLayers}
          addElement={addElement}
          applyTheme={applyTheme}
          updateSideDesign={updateSideDesign}
          updateWatermark={updateWatermark}
          updateElement={updateElement}
          moveLayer={moveLayer}
          deleteElementById={deleteElementById}
          onCreateBlankPage={createBlankPage}
          onTriggerSvgUpload={() => svgFileInputRef.current?.click()}
          onTriggerImageUpload={() => imageFileInputRef.current?.click()}
          onTriggerBackgroundUpload={() => bgFileInputRef.current?.click()}
          onTriggerWatermarkUpload={() => wmFileInputRef.current?.click()}
        />

        {renderResizeHandle('left')}

        <DesignerCanvas
          lockedSchoolId={lockedSchoolId}
          schools={schools}
          previewSchoolId={previewSchoolId}
          onChangePreviewSchoolId={setPreviewSchoolId}
          showRawPlaceholders={showRawPlaceholders}
          onToggleRawPlaceholders={() => setShowRawPlaceholders((v) => !v)}
          side={side}
          onFlipSide={() => {
            setSide((s) => (s === 'front' ? 'back' : 'front'));
            selectElement(null);
          }}
          zoom={zoom}
          onZoomChange={setManualZoom}
          onFitToPage={fitToPage}
          canvasViewportRef={canvasViewportRef}
          scaledWidth={scaledWidth}
          cardW={cardW}
          cardH={cardH}
          draft={draft}
          previewData={previewData}
          selectedElId={selectedElId}
          selectedElIds={selectedElIds}
          documentColors={documentColors}
          canApplyDocumentColor={canApplyDocumentColor}
          onApplyDocumentColor={applyDocumentColor}
          onSelectElement={selectElement}
          selectionMarquee={selectionMarquee}
          onCanvasPointerDown={onCanvasPointerDown}
          onElementPointerDown={onElementPointerDown}
          onUpdateText={(id, text) => updateElement(id, { text })}
          onResizePointerDown={onResizePointerDown}
          snapGuides={snapGuides}
          showGrid={showGrid}
          showSafeArea={showSafeArea}
          showAlignmentGuides={showAlignmentGuides}
          showRulers={showRulers}
          onToggleGrid={() => setShowGrid((v) => !v)}
          onToggleSafeArea={() => setShowSafeArea((v) => !v)}
          onToggleAlignmentGuides={() =>
            setShowAlignmentGuides((v) => !v)
          }
          onToggleRulers={() => setShowRulers((v) => !v)}
          rulerUnit={rulerUnit}
          snapEnabled={snapEnabled}
          onToggleSnap={() => setSnapEnabled((v) => !v)}
          snapToObjectsEnabled={snapToObjectsEnabled}
          onToggleSnapToObjects={() =>
            setSnapToObjectsEnabled((v) => !v)
          }
          isFullscreen={isFullscreen}
          svgWrapRef={svgWrapRef}
          onCanvasPointerMove={onCanvasPointerMove}
          onCanvasPointerUp={onCanvasPointerUp}
        />

        {renderResizeHandle('right')}

        <InspectorPanel
          draft={draft}
          selectedEl={selectedEl}
          isFullscreen={isFullscreen}
          onUpdateTemplateName={(name) =>
            commitDraft((d) => ({ ...d, name }))
          }
          updateElement={updateElement}
        />
        <QuickColorsPanel
          canApplyColor={canApplyDocumentColor}
          onApplyColor={applyDocumentColor}
          isFullscreen={isFullscreen}
        />
      </div>
    </div>
  );

  return isFullscreen ? createPortal(workspace, document.body) : workspace;
}
