'use client';

import { create } from 'zustand';
import {
  AdminAccount,
  RechargeRequest,
  SubAdminAccount,
  SubAdminPermissions,
  WalletTransaction,
} from '@/types';
import {
  INITIAL_ADMINS,
  INITIAL_RECHARGE_REQUESTS,
  INITIAL_STUDENTS,
  INITIAL_SUB_ADMINS,
  INITIAL_TRANSACTIONS,
} from '@/services/api/mockData';
import { WALLET_CHARGE_NEW_STUDENT } from '@/constants';
import { generateId } from '@/lib/utils';
import { useSystemStore } from './useSystemStore';

export interface WalletStoreState {
  admins: AdminAccount[];
  subAdmins: SubAdminAccount[];
  transactions: WalletTransaction[];
  rechargeRequests: RechargeRequest[];
  processedIdempotencyKeys: string[];

  createAdmin: (
    input: Omit<
      AdminAccount,
      | 'id'
      | 'createdAt'
      | 'lastActive'
      | 'assignedSchoolsCount'
      | 'totalRecharge'
      | 'totalUsed'
    >
  ) => Promise<AdminAccount>;
  updateAdmin: (id: string, patch: Partial<AdminAccount>) => Promise<void>;
  toggleAdminStatus: (id: string) => Promise<void>;
  deleteAdmin: (id: string) => Promise<void>;
  incrementAdminSchoolsCount: (adminId: string) => void;

  createSubAdmin: (
    input: Omit<SubAdminAccount, 'id' | 'createdAt'>
  ) => Promise<SubAdminAccount>;
  updateSubAdminPermissions: (
    id: string,
    permissions: SubAdminPermissions
  ) => Promise<void>;
  toggleSubAdminStatus: (id: string) => Promise<void>;

  chargeForNewStudent: (input: {
    adminId: string;
    studentName: string;
    submissionRef: string;
    idempotencyKey: string;
  }) => { success: boolean; chargedAmount: number; error?: string };

  adjustAdminWallet: (
    adminId: string,
    type: 'credit' | 'debit',
    amount: number,
    reason: string,
    actor: string
  ) => Promise<{ success: boolean; error?: string }>;

  createRechargeRequest: (input: {
    adminId: string;
    amount: number;
    method: RechargeRequest['method'];
    referenceId: string;
  }) => Promise<RechargeRequest>;

  processRechargeRequest: (
    id: string,
    decision: 'Approved' | 'Rejected',
    actor: string
  ) => Promise<void>;
}

export const useWalletStore = create<WalletStoreState>()((set, get) => ({
  admins: INITIAL_ADMINS,
  subAdmins: INITIAL_SUB_ADMINS,
  transactions: INITIAL_TRANSACTIONS,
  rechargeRequests: INITIAL_RECHARGE_REQUESTS,
  processedIdempotencyKeys: INITIAL_STUDENTS.map((s) => s.idempotencyKey),

  createAdmin: async (input) => {
    const created: AdminAccount = {
      ...input,
      id: generateId('adm').toLowerCase(),
      assignedSchoolsCount: 0,
      totalRecharge: input.walletBalance,
      totalUsed: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      lastActive: 'Just now',
    };
    set((state) => ({ admins: [created, ...state.admins] }));
    useSystemStore
      .getState()
      .appendAudit('Platform Owner', 'Owner', 'ADMIN_CREATED', created.name);
    return created;
  },

  updateAdmin: async (id, patch) => {
    set((state) => ({
      admins: state.admins.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
    useSystemStore
      .getState()
      .appendAudit('Platform Owner', 'Owner', 'ADMIN_UPDATED', id);
  },

  toggleAdminStatus: async (id) => {
    set((state) => ({
      admins: state.admins.map((a) =>
        a.id === id
          ? { ...a, status: a.status === 'Active' ? 'Suspended' : 'Active' }
          : a
      ),
    }));
    useSystemStore
      .getState()
      .appendAudit('Platform Owner', 'Owner', 'ADMIN_STATUS_TOGGLED', id);
  },

  deleteAdmin: async (id) => {
    set((state) => ({
      admins: state.admins.filter((a) => a.id !== id),
    }));
    useSystemStore
      .getState()
      .appendAudit('Platform Owner', 'Owner', 'ADMIN_DELETED', id);
  },

  incrementAdminSchoolsCount: (adminId) => {
    set((state) => ({
      admins: state.admins.map((a) =>
        a.id === adminId
          ? { ...a, assignedSchoolsCount: a.assignedSchoolsCount + 1 }
          : a
      ),
    }));
  },

  createSubAdmin: async (input) => {
    const created: SubAdminAccount = {
      ...input,
      id: generateId('sub').toLowerCase(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    set((state) => ({ subAdmins: [created, ...state.subAdmins] }));
    useSystemStore
      .getState()
      .appendAudit(input.adminName, 'Admin', 'SUB_ADMIN_CREATED', created.name);
    return created;
  },

  updateSubAdminPermissions: async (id, permissions) => {
    set((state) => ({
      subAdmins: state.subAdmins.map((s) =>
        s.id === id ? { ...s, permissions } : s
      ),
    }));
    useSystemStore
      .getState()
      .appendAudit('Admin', 'Admin', 'SUB_ADMIN_PERMISSIONS_UPDATED', id);
  },

  toggleSubAdminStatus: async (id) => {
    set((state) => ({
      subAdmins: state.subAdmins.map((s) =>
        s.id === id
          ? { ...s, status: s.status === 'Active' ? 'Suspended' : 'Active' }
          : s
      ),
    }));
  },

  /**
   * CORE WALLET CHARGING RULE:
   * - Charge ₹2 (or configured fee) ONCE per unique new student submission.
   * - Duplicate idempotencyKey = no duplicate charge.
   * - Insufficient wallet balance = fail safely with zero deduction.
   */
  chargeForNewStudent: ({
    adminId,
    studentName,
    submissionRef,
    idempotencyKey,
  }) => {
    const { admins, processedIdempotencyKeys } = get();
    const { settings } = useSystemStore.getState();
    const fee = settings.walletChargePerNewStudent || WALLET_CHARGE_NEW_STUDENT;

    if (processedIdempotencyKeys.includes(idempotencyKey)) {
      return {
        success: false,
        chargedAmount: 0,
        error:
          'A student with this Admission Number already exists for this school. No duplicate charge applied.',
      };
    }

    const admin = admins.find((a) => a.id === adminId);
    if (!admin) {
      return {
        success: false,
        chargedAmount: 0,
        error: 'Assigned printing press admin not found.',
      };
    }

    if (admin.walletBalance < fee) {
      return {
        success: false,
        chargedAmount: 0,
        error: `Insufficient admin wallet balance (₹${admin.walletBalance}). Minimum ₹${fee} required for a new student entry.`,
      };
    }

    const newBalance = admin.walletBalance - fee;
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);

    set((state) => ({
      processedIdempotencyKeys: [
        ...state.processedIdempotencyKeys,
        idempotencyKey,
      ],
      admins: state.admins.map((a) =>
        a.id === admin.id
          ? { ...a, walletBalance: newBalance, totalUsed: a.totalUsed + fee }
          : a
      ),
      transactions: [
        {
          id: generateId('TXN'),
          adminId: admin.id,
          adminName: admin.name,
          date: nowStr,
          description: `New Student ID Submission — ${studentName} (${submissionRef})`,
          credit: 0,
          debit: fee,
          balanceAfter: newBalance,
          status: 'Completed',
          idempotencyKey,
        },
        ...state.transactions,
      ],
    }));

    return { success: true, chargedAmount: fee };
  },

  adjustAdminWallet: async (adminId, type, amount, reason, actor) => {
    if (amount <= 0) {
      return { success: false, error: 'Amount must be greater than zero.' };
    }
    const target = get().admins.find((a) => a.id === adminId);
    if (!target) {
      return { success: false, error: 'Admin account not found.' };
    }
    if (type === 'debit' && target.walletBalance < amount) {
      return {
        success: false,
        error: 'Cannot deduct more than available wallet balance.',
      };
    }

    const newBalance =
      type === 'credit'
        ? target.walletBalance + amount
        : target.walletBalance - amount;
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);

    set((state) => ({
      admins: state.admins.map((a) =>
        a.id === adminId
          ? {
              ...a,
              walletBalance: newBalance,
              totalRecharge:
                type === 'credit' ? a.totalRecharge + amount : a.totalRecharge,
              totalUsed: type === 'debit' ? a.totalUsed + amount : a.totalUsed,
            }
          : a
      ),
      transactions: [
        {
          id: generateId('TXN'),
          adminId,
          adminName: target.name,
          date: nowStr,
          description: `${type === 'credit' ? 'Owner Credit' : 'Authorized Owner Deduction'}: ${reason}`,
          credit: type === 'credit' ? amount : 0,
          debit: type === 'debit' ? amount : 0,
          balanceAfter: newBalance,
          status: 'Completed',
          reason,
        },
        ...state.transactions,
      ],
    }));

    useSystemStore
      .getState()
      .appendAudit(
        actor,
        'Owner',
        `WALLET_${type.toUpperCase()}`,
        `${target.name} ₹${amount} (${reason})`
      );
    return { success: true };
  },

  createRechargeRequest: async (input) => {
    const admin = get().admins.find((a) => a.id === input.adminId);
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const req: RechargeRequest = {
      id: generateId('RCH'),
      adminId: input.adminId,
      adminName: admin?.name || 'Admin',
      amount: input.amount,
      method: input.method,
      referenceId: input.referenceId,
      status: 'Pending',
      createdAt: nowStr,
      isDemo: true,
    };

    set((state) => ({
      rechargeRequests: [req, ...state.rechargeRequests],
    }));

    useSystemStore.getState().pushNotification({
      roleTarget: 'owner',
      title: 'New Wallet Recharge Request',
      message: `${req.adminName} submitted a wallet recharge request of ₹${req.amount} via ${req.method}.`,
      type: 'wallet',
      createdAt: nowStr,
    });

    return req;
  },

  processRechargeRequest: async (id, decision, actor) => {
    const req = get().rechargeRequests.find((r) => r.id === id);
    if (!req || req.status !== 'Pending') return;

    set((state) => ({
      rechargeRequests: state.rechargeRequests.map((r) =>
        r.id === id ? { ...r, status: decision } : r
      ),
    }));

    if (decision === 'Approved') {
      await get().adjustAdminWallet(
        req.adminId,
        'credit',
        req.amount,
        `Recharge Approved (${req.method} • ${req.referenceId})`,
        actor
      );
    }

    useSystemStore
      .getState()
      .appendAudit(actor, 'Owner', `RECHARGE_${decision.toUpperCase()}`, req.id);
  },
}));
