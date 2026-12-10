'use client';

import React, { useState } from 'react';
import { FlipHorizontal } from 'lucide-react';
import { IDCardTemplate } from '@/types';
import { CardRenderData, SVGCardRenderer } from './SVGCardRenderer';
import { Button } from '@/components/ui/Primitives';

/**
 * Reusable 3D Flippable ID Card Component
 * Smoothly rotates 180deg along Y-axis to reveal the Back Side of the CR80 card.
 */
export function FlippableIDCard({
  template,
  data,
  maxWidth = 380,
  verticalMaxWidth = 230,
  showFlipButton = true,
  initialSide = 'front',
}: {
  template: IDCardTemplate;
  data: CardRenderData;
  maxWidth?: number;
  verticalMaxWidth?: number;
  showFlipButton?: boolean;
  initialSide?: 'front' | 'back';
}) {
  const [isBack, setIsBack] = useState(initialSide === 'back');
  const isVertical = template.orientation === 'vertical';

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <button
        type="button"
        className="w-full cursor-pointer select-none text-left focus:outline-none focus:ring-2 focus:ring-brand-500/40 rounded-xl"
        style={{
          perspective: '1200px',
          maxWidth: `${isVertical ? verticalMaxWidth : maxWidth}px`,
        }}
        onClick={() => template.hasBackSide && setIsBack((v) => !v)}
        aria-label={template.hasBackSide ? 'Flip ID card front and back' : 'ID card preview'}
        title={template.hasBackSide ? 'Click card to flip Front / Back' : undefined}
      >
        <div
          style={{
            transformStyle: 'preserve-3d',
            transform: isBack ? 'rotateY(180deg)' : 'rotateY(0deg)',
            aspectRatio: isVertical ? '54 / 85.6' : '85.6 / 54',
          }}
          className="relative w-full transition-transform duration-500 ease-out"
        >
          {/* Front Face */}
          <div
            className="absolute inset-0 rounded-xl overflow-hidden shadow-xl border border-slate-200 bg-white"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <SVGCardRenderer template={template} side="front" data={data} className="w-full h-full" />
          </div>

          {/* Back Face */}
          <div
            className="absolute inset-0 rounded-xl overflow-hidden shadow-xl border border-slate-200 bg-white"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <SVGCardRenderer template={template} side="back" data={data} className="w-full h-full" />
          </div>
        </div>
      </button>

      {showFlipButton && template.hasBackSide && (
        <Button
          type="button"
          size="xs"
          variant="outline"
          onClick={() => setIsBack((v) => !v)}
        >
          <FlipHorizontal className="h-3.5 w-3.5 text-brand-600" />
          {isBack ? 'Flip to Front Side' : 'Flip to Back Side'}
        </Button>
      )}
    </div>
  );
}
