'use client';

import { create } from 'zustand';
import { School, SchoolPanelAccess } from '@/types';
import {
  DEFAULT_SCHOOL_PANEL_ACCESS,
  INITIAL_SCHOOLS,
} from '@/services/api/mockData';
import { generateId, generateSecureCode } from '@/lib/utils';
import { useWalletStore } from './useWalletStore';
import { useSystemStore } from './useSystemStore';

export interface SchoolStoreState {
  schools: School[];

  createSchool: (
    input: Omit<
      School,
      'id' | 'createdAt' | 'totalStudents' | 'formToken' | 'panelAccess'
    > & { panelAccess?: SchoolPanelAccess }
  ) => Promise<School>;
  updateSchoolPanelAccess: (
    schoolId: string,
    panelAccess: SchoolPanelAccess
  ) => Promise<void>;
  updateSchool: (id: string, patch: Partial<School>) => Promise<void>;
  regenerateSchoolToken: (id: string) => Promise<string>;
  incrementSchoolStudentsCount: (schoolId: string) => void;
  assignTemplateToSchool: (
    schoolId: string,
    templateId: string
  ) => Promise<void>;
}

export const useSchoolStore = create<SchoolStoreState>()((set) => ({
  schools: INITIAL_SCHOOLS,

  createSchool: async (input) => {
    const token = `${input.code
      .replace(/[^A-Z0-9]/gi, '')
      .toUpperCase()}-${generateSecureCode(8)}`;
    const created: School = {
      ...input,
      id: generateId('sch').toLowerCase(),
      totalStudents: 0,
      formToken: token,
      panelAccess: input.panelAccess || { ...DEFAULT_SCHOOL_PANEL_ACCESS },
      createdAt: new Date().toISOString().slice(0, 10),
    };

    set((state) => ({ schools: [created, ...state.schools] }));
    useWalletStore.getState().incrementAdminSchoolsCount(input.adminId);
    useSystemStore
      .getState()
      .appendAudit('Admin', 'Admin', 'SCHOOL_REGISTERED', created.name);

    return created;
  },

  updateSchoolPanelAccess: async (schoolId, panelAccess) => {
    set((state) => ({
      schools: state.schools.map((s) =>
        s.id === schoolId ? { ...s, panelAccess } : s
      ),
    }));
  },

  updateSchool: async (id, patch) => {
    set((state) => ({
      schools: state.schools.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  },

  regenerateSchoolToken: async (id) => {
    const newToken = `TOK-${generateSecureCode(10)}`;
    set((state) => ({
      schools: state.schools.map((s) =>
        s.id === id ? { ...s, formToken: newToken } : s
      ),
    }));
    return newToken;
  },

  incrementSchoolStudentsCount: (schoolId) => {
    set((state) => ({
      schools: state.schools.map((s) =>
        s.id === schoolId ? { ...s, totalStudents: s.totalStudents + 1 } : s
      ),
    }));
  },

  assignTemplateToSchool: async (schoolId, templateId) => {
    set((state) => ({
      schools: state.schools.map((s) =>
        s.id === schoolId ? { ...s, assignedTemplateId: templateId } : s
      ),
    }));
  },
}));
