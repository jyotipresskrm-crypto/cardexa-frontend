'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import { DYNAMIC_FIELDS } from '@/constants';
import { DesignerElement, DesignerElementType } from '@/types';

interface DynamicFieldsDrawerProps {
  addElement: (
    type: DesignerElementType,
    customText?: string,
    labelOverride?: string,
    extra?: Partial<DesignerElement>
  ) => void;
}

export function DynamicFieldsDrawer({ addElement }: DynamicFieldsDrawerProps) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Auto-Fill Student Fields
        </p>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Click any field to drop it onto the ID card. It automatically fills
          with each student&apos;s real info!
        </p>
      </div>
      <div className="space-y-1.5">
        {DYNAMIC_FIELDS.map((field) => (
          <button
            key={field.token}
            type="button"
            onClick={() => addElement('text', field.token, field.label)}
            className="w-full flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs hover:border-brand-400 hover:bg-brand-50/40 transition"
          >
            <span className="font-semibold text-slate-800 flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5 text-brand-600" />
              {field.label}
            </span>
            <code className="text-[10px] text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
              {field.token}
            </code>
          </button>
        ))}
      </div>
    </div>
  );
}
