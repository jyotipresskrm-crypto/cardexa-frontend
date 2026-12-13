'use client';

import React from 'react';
import {
  Database,
  Layers,
  Palette,
  Plus,
  Shapes,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  CardSideDesign,
  DesignerElement,
  DesignerElementType,
  CardOrientation,
  WatermarkConfig,
} from '@/types';
import { Card } from '@/components/ui/Primitives';
import { CardThemePreset, LeftToolTab } from '../constants/designerPresets';
import { AddElementsDrawer } from './drawers/AddElementsDrawer';
import { DynamicFieldsDrawer } from './drawers/DynamicFieldsDrawer';
import { ThemesDrawer } from './drawers/ThemesDrawer';
import { UploadDrawer } from './drawers/UploadDrawer';
import { WatermarkDrawer } from './drawers/WatermarkDrawer';
import { LayersDrawer } from './drawers/LayersDrawer';

const RAIL_TABS = [
  { id: 'add', label: 'Add', icon: Shapes },
  { id: 'fields', label: 'Fields', icon: Database },
  { id: 'themes', label: 'Themes', icon: Palette },
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'watermark', label: 'Mark', icon: Sparkles },
  { id: 'layers', label: 'Layers', icon: Layers },
] as const;

interface LeftToolDrawerProps {
  isFullscreen: boolean;
  leftTab: LeftToolTab;
  onChangeTab: (tab: LeftToolTab) => void;
  cardW: number;
  side: 'front' | 'back';
  sideDesign: CardSideDesign;
  watermark: WatermarkConfig;
  selectedElId: string | null;
  selectedElIds: string[];
  onSelectElement: (id: string | null, additive?: boolean) => void;
  addElement: (
    type: DesignerElementType,
    customText?: string,
    labelOverride?: string,
    extra?: Partial<DesignerElement>
  ) => void;
  applyTheme: (theme: CardThemePreset) => void;
  updateSideDesign: (
    updater: (prev: CardSideDesign) => CardSideDesign,
    skipHistory?: boolean
  ) => void;
  updateWatermark: (patch: Partial<WatermarkConfig>) => void;
  updateElement: (
    id: string,
    patch: Partial<DesignerElement>,
    skipHistory?: boolean
  ) => void;
  moveLayer: (id: string, dir: 'up' | 'down') => void;
  reorderLayers: (draggedId: string, targetId: string) => void;
  deleteElementById: (id: string) => void;
  onCreateBlankPage: (orientation: CardOrientation) => void | Promise<void>;
  onTriggerSvgUpload: () => void;
  onTriggerImageUpload: () => void;
  onTriggerBackgroundUpload: () => void;
  onTriggerWatermarkUpload: () => void;
}

export function LeftToolDrawer({
  isFullscreen,
  leftTab,
  onChangeTab,
  cardW,
  side,
  sideDesign,
  watermark,
  selectedElId,
  selectedElIds,
  onSelectElement,
  addElement,
  applyTheme,
  updateSideDesign,
  updateWatermark,
  updateElement,
  moveLayer,
  reorderLayers,
  deleteElementById,
  onCreateBlankPage,
  onTriggerSvgUpload,
  onTriggerImageUpload,
  onTriggerBackgroundUpload,
  onTriggerWatermarkUpload,
}: LeftToolDrawerProps) {
  const [showNewPageDialog, setShowNewPageDialog] = React.useState(false);
  const selectedLayerName = sideDesign.elements.find(
    (element) => element.id === selectedElId
  )?.label;

  return (
    <Card
      className={`min-w-0 flex min-h-0 overflow-hidden border-transparent bg-transparent shadow-none ${
        isFullscreen ? 'h-full' : 'min-h-[580px]'
      }`}
    >
      {/* Vertical Icon Rail */}
      <div className="w-[62px] shrink-0 bg-navy-900 text-slate-300 flex flex-col items-center py-2.5 gap-1">
        <button
          type="button"
          onClick={() => setShowNewPageDialog(true)}
          title="Create a new blank page"
          aria-label="New page"
          className="mx-auto box-border flex w-[90%] shrink-0 flex-col items-center gap-0.5 whitespace-nowrap rounded-xl px-1.5 py-2 text-[10px] font-semibold text-slate-400 transition hover:bg-navy-800 hover:text-white"
        >
          <Plus className="h-4 w-4" />
          <span>New page</span>
        </button>
        {RAIL_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = leftTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`mx-auto box-border flex w-[90%] shrink-0 flex-col items-center gap-0.5 whitespace-nowrap rounded-xl px-1.5 py-2 text-[10px] font-semibold m-0 transition ${
                active
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-navy-800 hover:text-blue-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Drawer Panel */}
      <div
        className={`flex min-h-0 min-w-0 flex-1 flex-col rounded-r-2xl border-l border-slate-200 bg-white p-3.5 ${
          isFullscreen ? 'h-full' : 'max-h-[680px]'
        }`}
      >
        <div className="min-h-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto">
          {leftTab === 'add' && (
            <AddElementsDrawer cardW={cardW} addElement={addElement} />
          )}
          {leftTab === 'fields' && (
            <DynamicFieldsDrawer addElement={addElement} />
          )}
          {leftTab === 'themes' && (
            <ThemesDrawer
              sideDesign={sideDesign}
              applyTheme={applyTheme}
              updateSideDesign={updateSideDesign}
            />
          )}
          {leftTab === 'upload' && (
            <UploadDrawer
              side={side}
              sideDesign={sideDesign}
              onTriggerSvgUpload={onTriggerSvgUpload}
              onTriggerImageUpload={onTriggerImageUpload}
              onTriggerBackgroundUpload={onTriggerBackgroundUpload}
              onClearBackground={() =>
                updateSideDesign((s) => ({
                  ...s,
                  backgroundImage: undefined,
                }))
              }
            />
          )}
          {leftTab === 'watermark' && (
            <WatermarkDrawer
              watermark={watermark}
              updateWatermark={updateWatermark}
              onTriggerLogoUpload={onTriggerWatermarkUpload}
            />
          )}
          {leftTab === 'layers' && (
            <LayersDrawer
              elements={sideDesign.elements}
              selectedElId={selectedElId}
              selectedElIds={selectedElIds}
              onSelectElement={onSelectElement}
              moveLayer={moveLayer}
              reorderLayers={reorderLayers}
              updateElement={updateElement}
              deleteElementById={deleteElementById}
            />
          )}
        </div>

        <div className="mt-3 shrink-0 border-t border-slate-100 pt-2">
          <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
            Layer
          </p>
          <p
            className="truncate text-[10px] font-medium text-slate-700"
            title={selectedLayerName || 'No layer selected'}
          >
            {selectedLayerName || 'No layer selected'}
          </p>
        </div>
      </div>
      {showNewPageDialog && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowNewPageDialog(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-page-dialog-title"
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl"
          >
            <h2
              id="new-page-dialog-title"
              className="text-base font-bold text-slate-900"
            >
              Choose page orientation
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Start with a blank card page.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowNewPageDialog(false);
                  void onCreateBlankPage('horizontal');
                }}
                className="rounded-xl border border-slate-200 p-3 text-left transition hover:border-brand-500 hover:bg-brand-50"
              >
                <span className="block text-sm font-semibold text-slate-800">
                  Horizontal
                </span>
                <span className="mt-1 block text-[11px] text-slate-500">
                  85.6 × 54 mm
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNewPageDialog(false);
                  void onCreateBlankPage('vertical');
                }}
                className="rounded-xl border border-slate-200 p-3 text-left transition hover:border-brand-500 hover:bg-brand-50"
              >
                <span className="block text-sm font-semibold text-slate-800">
                  Vertical
                </span>
                <span className="mt-1 block text-[11px] text-slate-500">
                  54 × 85.6 mm
                </span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowNewPageDialog(false)}
              className="mt-4 w-full rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
