'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CardOrientation,
  DesignerElement,
  DesignerElementType,
  WatermarkConfig,
} from '@/types';
import { CR80 } from '@/constants';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useStudentStore } from '@/stores/useStudentStore';
import { useToast } from '@/components/ui/ToastProvider';
import { buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { svgToSafeDataUrl } from '@/lib/sanitizeSvg';
import { CardThemePreset, LeftToolTab } from './constants/designerPresets';
import { useDesignerHistory } from './hooks/useDesignerHistory';
import { useCanvasPointer } from './hooks/useCanvasPointer';
import { useDesignerShortcuts } from './hooks/useDesignerShortcuts';
import { StudioHeaderBar } from './components/StudioHeaderBar';
import { ContextualToolbar } from './components/ContextualToolbar';
import { LeftToolDrawer } from './components/LeftToolDrawer';
import { DesignerCanvas } from './components/DesignerCanvas';
import { InspectorPanel } from './components/InspectorPanel';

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
    switchTemplate,
    updateSideDesign,
    updateElement,
    updateWatermark,
  } = useDesignerHistory({ templates, initialTemplateId });

  const [hexDraft, setHexDraft] = useState('');
  useEffect(() => {
    setHexDraft('');
  }, [selectedElId, side]);

  const [leftTab, setLeftTab] = useState<LeftToolTab>('add');
  const [showGrid, setShowGrid] = useState(true);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [showRawPlaceholders, setShowRawPlaceholders] = useState(false);
  const [zoom, setZoom] = useState(145);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [previewSchoolId, setPreviewSchoolId] = useState(
    lockedSchoolId || schools[0]?.id || ''
  );

  const svgFileInputRef = useRef<HTMLInputElement | null>(null);
  const imageFileInputRef = useRef<HTMLInputElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);
  const wmFileInputRef = useRef<HTMLInputElement | null>(null);

  const previewSchool = schools.find((s) => s.id === previewSchoolId);
  const previewStudent = previewSchool
    ? students.find((s) => s.schoolId === previewSchool.id)
    : undefined;
  const previewData = buildCardDataFromStudent(previewStudent, previewSchool);

  const sideDesign = side === 'front' ? draft.front : draft.back;
  const selectedEl =
    sideDesign.elements.find((e) => e.id === selectedElId) || null;
  const cardW =
    draft.orientation === 'vertical'
      ? CR80.VERTICAL_WIDTH_MM
      : CR80.HORIZONTAL_WIDTH_MM;
  const cardH =
    draft.orientation === 'vertical'
      ? CR80.VERTICAL_HEIGHT_MM
      : CR80.HORIZONTAL_HEIGHT_MM;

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
    onElementPointerDown,
    onResizePointerDown,
    onCanvasPointerMove,
    onCanvasPointerUp,
  } = useCanvasPointer({
    cardW,
    cardH,
    sideDesign,
    snapEnabled,
    updateElement,
    setSelectedElId,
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
    setSelectedElId(id);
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
    setSelectedElId(copy.id);
  }, [cardH, cardW, selectedEl, setSelectedElId, updateSideDesign]);

  const deleteElementById = useCallback(
    (id: string) => {
      updateSideDesign((s) => ({
        ...s,
        elements: s.elements.filter((el) => el.id !== id),
      }));
      if (selectedElId === id) setSelectedElId(null);
    },
    [selectedElId, setSelectedElId, updateSideDesign]
  );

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

  useDesignerShortcuts({
    selectedEl,
    handleUndo,
    handleRedo,
    duplicateSelected,
    deleteElementById,
    updateElement,
  });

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
      },
    }));
    toast(`Theme Applied: ${theme.name}`, { variant: 'success' });
  };

  const toggleOrientation = (orientation: CardOrientation) => {
    commitDraft((prev) => ({ ...prev, orientation }));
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

  const handleExportSVG = () => {
    const svgNode = svgWrapRef.current?.querySelector('svg');
    if (!svgNode) return;
    const blob = new Blob([svgNode.outerHTML], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft.name.toLowerCase().replace(/\s+/g, '-')}-${side}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Vector Design Downloaded', { variant: 'info' });
  };

  const basePxWidth = draft.orientation === 'vertical' ? 270 : 450;
  const scaledWidth = Math.round((basePxWidth * zoom) / 100);

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#F1F5F9] p-3 sm:p-4 overflow-y-auto flex flex-col gap-3'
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
        onSwitchTemplate={switchTemplate}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={handleUndo}
        onRedo={handleRedo}
        side={side}
        onChangeSide={(nextSide) => {
          setSide(nextSide);
          setSelectedElId(null);
        }}
        orientation={draft.orientation}
        onChangeOrientation={toggleOrientation}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        snapEnabled={snapEnabled}
        onToggleSnap={() => setSnapEnabled((v) => !v)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen((v) => !v)}
        onExportSVG={handleExportSVG}
        onSave={handleSave}
      />

      <ContextualToolbar
        selectedEl={selectedEl}
        updateElement={updateElement}
        alignSelected={alignSelected}
        moveLayer={moveLayer}
        duplicateSelected={duplicateSelected}
        deleteElementById={deleteElementById}
      />

      {/* Main 3-Zone Studio Grid */}
      <div className="grid gap-3 xl:grid-cols-12 items-start">
        <LeftToolDrawer
          leftTab={leftTab}
          onChangeTab={setLeftTab}
          cardW={cardW}
          side={side}
          sideDesign={sideDesign}
          watermark={watermark}
          selectedElId={selectedElId}
          onSelectElement={setSelectedElId}
          addElement={addElement}
          applyTheme={applyTheme}
          updateSideDesign={updateSideDesign}
          updateWatermark={updateWatermark}
          updateElement={updateElement}
          moveLayer={moveLayer}
          deleteElementById={deleteElementById}
          onTriggerSvgUpload={() => svgFileInputRef.current?.click()}
          onTriggerImageUpload={() => imageFileInputRef.current?.click()}
          onTriggerBackgroundUpload={() => bgFileInputRef.current?.click()}
          onTriggerWatermarkUpload={() => wmFileInputRef.current?.click()}
        />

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
            setSelectedElId(null);
          }}
          zoom={zoom}
          onZoomChange={setZoom}
          scaledWidth={scaledWidth}
          cardW={cardW}
          cardH={cardH}
          draft={draft}
          previewData={previewData}
          selectedElId={selectedElId}
          onSelectElement={setSelectedElId}
          onElementPointerDown={onElementPointerDown}
          onResizePointerDown={onResizePointerDown}
          snapGuides={snapGuides}
          showGrid={showGrid}
          svgWrapRef={svgWrapRef}
          onCanvasPointerMove={onCanvasPointerMove}
          onCanvasPointerUp={onCanvasPointerUp}
        />

        <InspectorPanel
          draft={draft}
          selectedEl={selectedEl}
          hexDraft={hexDraft}
          setHexDraft={setHexDraft}
          onUpdateTemplateName={(name) =>
            commitDraft((d) => ({ ...d, name }))
          }
          updateElement={updateElement}
        />
      </div>
    </div>
  );
}
