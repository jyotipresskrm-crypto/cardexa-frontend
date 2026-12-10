'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AppNotification,
  AuditLog,
  PlatformSettings,
  PrintCalibration,
} from '@/types';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
} from '@/services/api/mockData';
import { A4 } from '@/constants';
import { generateId } from '@/lib/utils';

const DEFAULT_CALIBRATION: PrintCalibration = {
  marginTopMm: A4.DEFAULT_MARGIN_TOP_MM,
  marginLeftMm: A4.DEFAULT_MARGIN_LEFT_MM,
  gapXMm: A4.DEFAULT_GAP_X_MM,
  gapYMm: A4.DEFAULT_GAP_Y_MM,
  backOffsetXMm: 0,
  backOffsetYMm: 0,
  showCutGuides: true,
  showRegistrationMarks: true,
  duplexMode: 'long_edge',
};

export interface SystemStoreState {
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  settings: PlatformSettings;
  printCalibration: PrintCalibration;

  appendAudit: (
    actor: string,
    role: string,
    action: string,
    resource: string
  ) => void;
  pushNotification: (
    notification: Omit<AppNotification, 'id' | 'read' | 'createdAt'> & {
      createdAt?: string;
    }
  ) => void;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  updateSettings: (patch: Partial<PlatformSettings>) => Promise<void>;
  setPrintCalibration: (
    updater:
      | PrintCalibration
      | ((prev: PrintCalibration) => PrintCalibration)
  ) => void;
  resetPrintCalibration: () => void;
}

export const useSystemStore = create<SystemStoreState>()(
  persist(
    (set) => ({
      notifications: INITIAL_NOTIFICATIONS,
      auditLogs: INITIAL_AUDIT_LOGS,
      settings: INITIAL_SETTINGS,
      printCalibration: DEFAULT_CALIBRATION,

      appendAudit: (actor, role, action, resource) => {
        const entry: AuditLog = {
          id: generateId('AUD'),
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
          actor,
          role,
          action,
          resource,
          ipAddress: 'Local Session',
        };
        set((state) => ({ auditLogs: [entry, ...state.auditLogs] }));
      },

      pushNotification: (notification) => {
        const nowStr =
          notification.createdAt ||
          new Date().toISOString().replace('T', ' ').slice(0, 16);
        const entry: AppNotification = {
          ...notification,
          id: generateId('not'),
          read: false,
          createdAt: nowStr,
        };
        set((state) => ({ notifications: [entry, ...state.notifications] }));
      },

      markNotificationRead: async (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        }));
      },

      markAllNotificationsRead: async () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }));
      },

      updateSettings: async (patch) => {
        set((state) => ({
          settings: { ...state.settings, ...patch },
        }));
      },

      setPrintCalibration: (updater) => {
        set((state) => ({
          printCalibration:
            typeof updater === 'function'
              ? updater(state.printCalibration)
              : updater,
        }));
      },

      resetPrintCalibration: () => {
        set({ printCalibration: DEFAULT_CALIBRATION });
      },
    }),
    {
      name: 'cardexa-system-calibration',
      partialize: (state) => ({ printCalibration: state.printCalibration }),
    }
  )
);
