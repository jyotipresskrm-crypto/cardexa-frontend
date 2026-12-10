'use client';

import { create } from 'zustand';
import { IDCardTemplate } from '@/types';
import { INITIAL_TEMPLATES } from '@/services/api/mockData';
import { generateId } from '@/lib/utils';

export interface TemplateStoreState {
  templates: IDCardTemplate[];

  saveTemplate: (template: IDCardTemplate) => Promise<void>;
  duplicateTemplate: (id: string) => Promise<IDCardTemplate | undefined>;
  deleteTemplate: (id: string) => Promise<void>;
}

export const useTemplateStore = create<TemplateStoreState>()((set, get) => ({
  templates: INITIAL_TEMPLATES,

  saveTemplate: async (template) => {
    set((state) => {
      const exists = state.templates.some((t) => t.id === template.id);
      const updated = {
        ...template,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      return {
        templates: exists
          ? state.templates.map((t) => (t.id === template.id ? updated : t))
          : [updated, ...state.templates],
      };
    });
  },

  duplicateTemplate: async (id) => {
    const found = get().templates.find((t) => t.id === id);
    if (!found) return undefined;
    const copy: IDCardTemplate = {
      ...structuredClone(found),
      id: generateId('tpl').toLowerCase(),
      name: `${found.name} (Copy)`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    set((state) => ({ templates: [copy, ...state.templates] }));
    return copy;
  },

  deleteTemplate: async (id) => {
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== id),
    }));
  },
}));
