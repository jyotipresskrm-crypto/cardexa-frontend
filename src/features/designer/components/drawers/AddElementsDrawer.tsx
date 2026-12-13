'use client';

import React from 'react';
import {
  Barcode,
  Circle,
  Image as ImageIcon,
  Minus,
  QrCode,
  Sparkles,
  Square,
  Star,
  Triangle,
  Type,
} from 'lucide-react';
import { DesignerElement, DesignerElementType } from '@/types';

interface AddElementsDrawerProps {
  cardW: number;
  addElement: (
    type: DesignerElementType,
    customText?: string,
    labelOverride?: string,
    extra?: Partial<DesignerElement>
  ) => void;
}

export function AddElementsDrawer({ cardW, addElement }: AddElementsDrawerProps) {
  const shapeTools = [
    {
      label: 'Rectangle',
      icon: Square,
      run: () => addElement('rect', undefined, 'Rectangle'),
    },
    {
      label: 'Header Bar',
      icon: Square,
      run: () =>
        addElement('rect', undefined, 'Header Banner', {
          x: 0,
          y: 0,
          width: cardW,
          height: 14,
          fill: '#1E3A8A',
          borderRadius: 0,
        }),
    },
    {
      label: 'Circle',
      icon: Circle,
      run: () => addElement('circle', undefined, 'Circle'),
    },
    {
      label: 'Triangle',
      icon: Triangle,
      run: () => addElement('triangle', undefined, 'Triangle'),
    },
    {
      label: 'Star Badge',
      icon: Star,
      run: () => addElement('star', undefined, 'Star'),
    },
    {
      label: 'Pill Badge',
      icon: Square,
      run: () =>
        addElement('rect', undefined, 'Pill Badge', {
          width: 32,
          height: 6.5,
          borderRadius: 3.2,
          fill: '#4F46E5',
        }),
    },
    {
      label: 'Divider Line',
      icon: Minus,
      run: () => addElement('line', undefined, 'Divider Line'),
    },
    {
      label: 'Photo Box',
      icon: ImageIcon,
      run: () => addElement('photo', undefined, 'Student Photo'),
    },
    {
      label: 'School Logo',
      icon: Sparkles,
      run: () => addElement('logo', undefined, 'School Logo'),
    },
    {
      label: 'QR Code',
      icon: QrCode,
      run: () => addElement('qr', undefined, 'QR Code'),
    },
    {
      label: 'Barcode',
      icon: Barcode,
      run: () => addElement('barcode', undefined, 'Barcode'),
    },
    {
      label: 'Signature',
      icon: Type,
      run: () =>
        addElement('text', 'Principal Signature', 'Signature', {
          fontSize: 2.3,
          fontStyle: 'italic',
          color: '#475569',
          width: 28,
          height: 4,
        }),
    },
  ];

  return (
    <>
      <div className="w-full">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
          1-Click Text
        </p>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() =>
              addElement('text', 'SCHOOL NAME', 'Heading', {
                fontSize: 5,
                fontWeight: 'bold',
                width: 54,
                height: 7,
              })
            }
            className="w-full text-left rounded-xl border border-slate-200 px-3 py-2 hover:border-brand-400 hover:bg-brand-50/40 transition"
          >
            <span className="block text-sm font-bold text-slate-900">
              Add a Heading
            </span>
            <span className="text-[10px] text-slate-500">Large bold title</span>
          </button>
          <button
            type="button"
            onClick={() =>
              addElement('text', 'Subheading Text', 'Subheading', {
                fontSize: 3.5,
                fontWeight: 'semibold',
                width: 46,
                height: 5.5,
              })
            }
            className="w-full text-left rounded-xl border border-slate-200 px-3 py-1.5 hover:border-brand-400 hover:bg-brand-50/40 transition"
          >
            <span className="block text-xs font-semibold text-slate-800">
              Add a Subheading
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              addElement('text', 'Label: Value', 'Body Text', {
                fontSize: 2.7,
                fontWeight: 'normal',
                width: 40,
                height: 4.5,
              })
            }
            className="w-full text-left rounded-xl border border-slate-200 px-3 py-1.5 hover:border-brand-400 hover:bg-brand-50/40 transition"
          >
            <span className="block text-[11px] text-slate-600">
              Add small body text
            </span>
          </button>
        </div>
      </div>

      <div className="w-full">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
          Shapes & Graphics
        </p>
        <div className="space-y-1.5">
          {shapeTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.label}
                type="button"
                onClick={tool.run}
                className="flex w-full items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-[11px] font-medium text-slate-700 hover:border-brand-400 hover:bg-brand-50/40 transition"
              >
                <Icon className="h-3.5 w-3.5 text-brand-600 shrink-0" />
                <span className="min-w-0 break-words leading-tight">
                  {tool.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
