'use client';

import { create } from 'zustand';
import { OrderStatus, PrintMode, PrintOrder } from '@/types';
import { INITIAL_ORDERS } from '@/services/api/mockData';
import { generateId, generateSecureCode } from '@/lib/utils';
import { useSchoolStore } from './useSchoolStore';
import { useTemplateStore } from './useTemplateStore';
import { useSystemStore } from './useSystemStore';

export interface OrderStoreState {
  orders: PrintOrder[];

  createOrder: (input: {
    adminId: string;
    schoolId: string;
    templateId: string;
    studentIds: string[];
    printMode: PrintMode;
    notes?: string;
  }) => Promise<PrintOrder>;

  updateOrderStatus: (
    id: string,
    status: OrderStatus,
    actor: string
  ) => Promise<void>;
}

export const useOrderStore = create<OrderStoreState>()((set) => ({
  orders: INITIAL_ORDERS,

  createOrder: async (input) => {
    const school = useSchoolStore
      .getState()
      .schools.find((s) => s.id === input.schoolId);
    const template = useTemplateStore
      .getState()
      .templates.find((t) => t.id === input.templateId);
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);

    const created: PrintOrder = {
      id: generateId('ord').toLowerCase(),
      orderNumber: `ORD-2026-${generateSecureCode(5)}`,
      adminId: input.adminId,
      schoolId: input.schoolId,
      schoolName: school?.name || 'School',
      templateId: input.templateId,
      templateName: template?.name || 'Standard Template',
      studentIds: input.studentIds,
      totalStudents: input.studentIds.length,
      totalCards: input.studentIds.length,
      printMode: input.printMode,
      status: 'Ready to Print',
      amount: input.studentIds.length * 90,
      orderDate: new Date().toISOString().slice(0, 10),
      notes: input.notes,
      activity: [
        { id: generateId('act'), time: nowStr, text: 'Printing order created' },
      ],
    };

    set((state) => ({ orders: [created, ...state.orders] }));

    const sys = useSystemStore.getState();
    sys.pushNotification({
      roleTarget: 'admin',
      title: 'New Printing Order Created',
      message: `${created.orderNumber} for ${created.schoolName} (${created.totalCards} cards).`,
      type: 'order',
      createdAt: nowStr,
    });
    sys.appendAudit('Admin', 'Admin', 'PRINT_ORDER_CREATED', created.orderNumber);

    return created;
  },

  updateOrderStatus: async (id, status, actor) => {
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === id
          ? {
              ...o,
              status,
              activity: [
                {
                  id: generateId('act'),
                  time: nowStr,
                  text: `Status changed to ${status} by ${actor}`,
                },
                ...o.activity,
              ],
            }
          : o
      ),
    }));
    useSystemStore
      .getState()
      .appendAudit(actor, 'Admin', 'ORDER_STATUS_UPDATED', `${id} → ${status}`);
  },
}));
