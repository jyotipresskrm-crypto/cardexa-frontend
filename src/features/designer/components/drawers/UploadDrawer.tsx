'use client';

import React from 'react';
import { Image as ImageIcon, Upload } from 'lucide-react';
import { CardSideDesign } from '@/types';
import { Button } from '@/components/ui/Primitives';

interface UploadDrawerProps {
  side: 'front' | 'back';
  sideDesign: CardSideDesign;
  onTriggerSvgUpload: () => void;
  onTriggerImageUpload: () => void;
  onTriggerBackgroundUpload: () => void;
  onClearBackground: () => void;
}

export function UploadDrawer({
  side,
  sideDesign,
  onTriggerSvgUpload,
  onTriggerImageUpload,
  onTriggerBackgroundUpload,
  onClearBackground,
}: UploadDrawerProps) {
  return (
    <div className="space-y-3">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
        Upload Graphics, Logos & Images
      </p>

      <div className="rounded-xl border border-dashed border-brand-300 bg-brand-50/40 p-3 space-y-2 text-center">
        <p className="text-xs font-semibold text-slate-800">
          Upload Vector Graphic
        </p>
        <p className="text-[10px] text-slate-500">
          Vector icons, crests, ribbons, badges — drag & resize freely
        </p>
        <Button
          size="xs"
          variant="primary"
          className="w-full"
          onClick={onTriggerSvgUpload}
        >
          <Upload className="h-3.5 w-3.5" /> Add Vector Graphic
        </Button>
      </div>

      <div className="rounded-xl border border-dashed border-violet-300 bg-violet-50/40 p-3 space-y-2 text-center">
        <p className="text-xs font-semibold text-slate-800">
          Upload PNG / JPG Image
        </p>
        <p className="text-[10px] text-slate-500">
          Principal signature, school stamp, sticker, or custom photo
        </p>
        <Button
          size="xs"
          variant="outline"
          className="w-full"
          onClick={onTriggerImageUpload}
        >
          <ImageIcon className="h-3.5 w-3.5 text-violet-600" /> Add Image Layer
        </Button>
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 space-y-2 text-center">
        <p className="text-xs font-semibold text-slate-800">
          Full Card Background
        </p>
        <p className="text-[10px] text-slate-500">
          Upload a full background image or vector file for the {side} side
        </p>
        <div className="flex gap-1.5">
          <Button
            size="xs"
            variant="outline"
            className="flex-1"
            onClick={onTriggerBackgroundUpload}
          >
            <Upload className="h-3.5 w-3.5" /> Set Backdrop
          </Button>
          {sideDesign.backgroundImage && (
            <Button size="xs" variant="danger" onClick={onClearBackground}>
              Clear
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
