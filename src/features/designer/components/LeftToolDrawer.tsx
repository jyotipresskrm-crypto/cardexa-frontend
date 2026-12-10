'use client';

import React from 'react';
import {
  Database,
  Layers,
  Palette,
  Shapes,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  CardSideDesign,
  DesignerElement,
  DesignerElementType,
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
  leftTab: LeftToolTab;
  onChangeTab: (tab: LeftToolTab) => void;
  cardW: number;
  side: 'front' | 'back';
  sideDesign: CardSideDesign;
  watermark: WatermarkConfig;
  selectedElId: string | null;
  onSelectElement: (id: string) => void;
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
  deleteElementById: (id: string) => void;
  onTriggerSvgUpload: () => void;
  onTriggerImageUpload: () => void;
  onTriggerBackgroundUpload: () => void;
  onTriggerWatermarkUpload: () => void;
}

export function LeftToolDrawer({
  leftTab,
  onChangeTab,
  cardW,
  side,
  sideDesign,
  watermark,
  selectedElId,
  onSelectElement,
  addElement,
  applyTheme,
  updateSideDesign,
  updateWatermark,
  updateElement,
  moveLayer,
  deleteElementById,
  onTriggerSvgUpload,
  onTriggerImageUpload,
  onTriggerBackgroundUpload,
  onTriggerWatermarkUpload,
}: LeftToolDrawerProps) {
  return (
    <Card className="xl:col-span-3 flex overflow-hidden min-h-[580px]">
      {/* Vertical Icon Rail */}
      <div className="w-[62px] bg-navy-900 text-slate-300 flex flex-col items-center py-2.5 gap-1 shrink-0">
        {RAIL_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = leftTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`w-[90%] mx-auto box-border px-1.5 py-2 rounded-xl flex flex-col items-center gap-0.5 text-[10px] font-semibold m-0 transition ${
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
      <div className="flex-1 p-3.5 space-y-4 overflow-y-auto max-h-[680px]">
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
            onSelectElement={onSelectElement}
            moveLayer={moveLayer}
            updateElement={updateElement}
            deleteElementById={deleteElementById}
          />
        )}
      </div>
    </Card>
  );
}
