'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import {
  AdminAccount,
  AppNotification,
  AuditLog,
  IDCardTemplate,
  OrderStatus,
  PlatformSettings,
  PrintMode,
  PrintOrder,
  RechargeRequest,
  School,
  SchoolPanelAccess,
  Student,
  StudentStatus,
  SubAdminAccount,
  SubAdminPermissions,
  WalletTransaction,
} from '@/types';
import {
  INITIAL_ADMINS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_RECHARGE_REQUESTS,
  DEFAULT_SCHOOL_PANEL_ACCESS,
  INITIAL_SCHOOLS,
  INITIAL_SETTINGS,
  INITIAL_STUDENTS,
  INITIAL_SUB_ADMINS,
  INITIAL_TEMPLATES,
  INITIAL_TRANSACTIONS,
} from './mockData';
import { generateId } from '@/lib/utils';
import { WALLET_CHARGE_NEW_STUDENT } from '@/constants';

interface SubmitNewStudentInput {
  schoolId: string;
  studentName: string;
  fatherName: string;
  motherName?: string;
  className: string;
  section: string;
  rollNumber: string;
  admissionNumber: string;
  dob: string;
  bloodGroup?: string;
  address?: string;
  mobile?: string;
  academicSession: string;
  photoUrl: string;
  submittedBy: 'School Portal' | 'Admin Manual' | 'CSV Import';
  idempotencyKey?: string;
}

interface StoreContextValue {
  admins: AdminAccount[];
  subAdmins: SubAdminAccount[];
  schools: School[];
  students: Student[];
  templates: IDCardTemplate[];
  orders: PrintOrder[];
  transactions: WalletTransaction[];
  rechargeRequests: RechargeRequest[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  settings: PlatformSettings;

  // Admin management (Owner)
  createAdmin: (input: Omit<AdminAccount, 'id' | 'createdAt' | 'lastActive' | 'assignedSchoolsCount' | 'totalRecharge' | 'totalUsed'>) => AdminAccount;
  updateAdmin: (id: string, patch: Partial<AdminAccount>) => void;
  toggleAdminStatus: (id: string) => void;
  deleteAdmin: (id: string) => void;

  // Sub-admin management
  createSubAdmin: (input: Omit<SubAdminAccount, 'id' | 'createdAt'>) => SubAdminAccount;
  updateSubAdminPermissions: (id: string, permissions: SubAdminPermissions) => void;
  toggleSubAdminStatus: (id: string) => void;

  // Schools
  createSchool: (input: Omit<School, 'id' | 'createdAt' | 'totalStudents' | 'formToken' | 'panelAccess'> & { panelAccess?: SchoolPanelAccess }) => School;
  updateSchoolPanelAccess: (schoolId: string, access: SchoolPanelAccess) => void;
  updateSchool: (id: string, patch: Partial<School>) => void;
  regenerateSchoolToken: (id: string) => string;

  // Students (strict ₹2 new-submission rule, ₹0 on edit)
  submitNewStudent: (input: SubmitNewStudentInput) => {
    success: boolean;
    student?: Student;
    chargedAmount: number;
    error?: string;
  };
  updateStudent: (id: string, patch: Partial<Student>, actorName: string) => void;
  bulkUpdateStudentStatus: (ids: string[], status: StudentStatus, actorName: string) => void;

  // Templates
  saveTemplate: (template: IDCardTemplate) => void;
  duplicateTemplate: (id: string) => IDCardTemplate | undefined;
  deleteTemplate: (id: string) => void;
  assignTemplateToSchool: (schoolId: string, templateId: string) => void;

  // Orders
  createOrder: (input: {
    adminId: string;
    schoolId: string;
    templateId: string;
    studentIds: string[];
    printMode: PrintMode;
    notes?: string;
  }) => PrintOrder;
  updateOrderStatus: (id: string, status: OrderStatus, actor: string) => void;

  // Wallet & Recharge
  adjustAdminWallet: (
    adminId: string,
    type: 'credit' | 'debit',
    amount: number,
    reason: string,
    actor: string
  ) => { success: boolean; error?: string };
  createRechargeRequest: (input: {
    adminId: string;
    amount: number;
    method: RechargeRequest['method'];
    referenceId: string;
  }) => RechargeRequest;
  processRechargeRequest: (id: string, decision: 'Approved' | 'Rejected', actor: string) => void;

  // Notifications & Settings
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (patch: Partial<PlatformSettings>) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function MockStoreProvider({ children }: { children: React.ReactNode }) {
  const [admins, setAdmins] = useState<AdminAccount[]>(INITIAL_ADMINS);
  const [subAdmins, setSubAdmins] = useState<SubAdminAccount[]>(INITIAL_SUB_ADMINS);
  const [schools, setSchools] = useState<School[]>(INITIAL_SCHOOLS);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [templates, setTemplates] = useState<IDCardTemplate[]>(INITIAL_TEMPLATES);
  const [orders, setOrders] = useState<PrintOrder[]>(INITIAL_ORDERS);
  const [transactions, setTransactions] = useState<WalletTransaction[]>(INITIAL_TRANSACTIONS);
  const [rechargeRequests, setRechargeRequests] = useState<RechargeRequest[]>(INITIAL_RECHARGE_REQUESTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [settings, setSettings] = useState<PlatformSettings>(INITIAL_SETTINGS);
  const [processedIdempotencyKeys, setProcessedIdempotencyKeys] = useState<Set<string>>(
    () => new Set(INITIAL_STUDENTS.map((s) => s.idempotencyKey))
  );

  const appendAudit = useCallback((actor: string, role: string, action: string, resource: string) => {
    const entry: AuditLog = {
      id: generateId('AUD'),
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      actor,
      role,
      action,
      resource,
      ipAddress: '127.0.0.1 (demo)',
    };
    setAuditLogs((prev) => [entry, ...prev]);
  }, []);

  const createAdmin: StoreContextValue['createAdmin'] = useCallback(
    (input) => {
      const created: AdminAccount = {
        ...input,
        id: generateId('adm').toLowerCase(),
        assignedSchoolsCount: 0,
        totalRecharge: input.walletBalance,
        totalUsed: 0,
        createdAt: new Date().toISOString().slice(0, 10),
        lastActive: 'Just now',
      };
      setAdmins((prev) => [created, ...prev]);
      appendAudit('Platform Owner', 'Owner', 'ADMIN_CREATED', created.name);
      return created;
    },
    [appendAudit]
  );

  const updateAdmin: StoreContextValue['updateAdmin'] = useCallback(
    (id, patch) => {
      setAdmins((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
      appendAudit('Platform Owner', 'Owner', 'ADMIN_UPDATED', id);
    },
    [appendAudit]
  );

  const toggleAdminStatus = useCallback(
    (id: string) => {
      setAdmins((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, status: a.status === 'Active' ? 'Suspended' : 'Active' }
            : a
        )
      );
      appendAudit('Platform Owner', 'Owner', 'ADMIN_STATUS_TOGGLED', id);
    },
    [appendAudit]
  );

  const deleteAdmin = useCallback(
    (id: string) => {
      setAdmins((prev) => prev.filter((a) => a.id !== id));
      appendAudit('Platform Owner', 'Owner', 'ADMIN_DELETED', id);
    },
    [appendAudit]
  );

  const createSubAdmin: StoreContextValue['createSubAdmin'] = useCallback(
    (input) => {
      const created: SubAdminAccount = {
        ...input,
        id: generateId('sub').toLowerCase(),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setSubAdmins((prev) => [created, ...prev]);
      appendAudit(input.adminName, 'Admin', 'SUB_ADMIN_CREATED', created.name);
      return created;
    },
    [appendAudit]
  );

  const updateSubAdminPermissions = useCallback(
    (id: string, permissions: SubAdminPermissions) => {
      setSubAdmins((prev) =>
        prev.map((s) => (s.id === id ? { ...s, permissions } : s))
      );
      appendAudit('Admin', 'Admin', 'SUB_ADMIN_PERMISSIONS_UPDATED', id);
    },
    [appendAudit]
  );

  const toggleSubAdminStatus = useCallback((id: string) => {
    setSubAdmins((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'Active' ? 'Suspended' : 'Active' } : s
      )
    );
  }, []);

  const createSchool: StoreContextValue['createSchool'] = useCallback(
    (input) => {
      const token = `${input.code.replace(/[^A-Z0-9]/gi, '').toUpperCase()}-${Math.random()
        .toString(36)
        .substring(2, 7)
        .toUpperCase()}`;
      const created: School = {
        ...input,
        id: generateId('sch').toLowerCase(),
        totalStudents: 0,
        formToken: token,
        panelAccess: input.panelAccess || { ...DEFAULT_SCHOOL_PANEL_ACCESS },
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setSchools((prev) => [created, ...prev]);
      setAdmins((prev) =>
        prev.map((a) =>
          a.id === input.adminId
            ? { ...a, assignedSchoolsCount: a.assignedSchoolsCount + 1 }
            : a
        )
      );
      appendAudit('Admin', 'Admin', 'SCHOOL_REGISTERED', created.name);
      return created;
    },
    [appendAudit]
  );

  const updateSchoolPanelAccess = useCallback((schoolId: string, panelAccess: SchoolPanelAccess) => {
    setSchools((prev) => prev.map((s) => (s.id === schoolId ? { ...s, panelAccess } : s)));
  }, []);

  const updateSchool: StoreContextValue['updateSchool'] = useCallback((id, patch) => {
    setSchools((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const regenerateSchoolToken = useCallback((id: string) => {
    const newToken = `TOK-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    setSchools((prev) => prev.map((s) => (s.id === id ? { ...s, formToken: newToken } : s)));
    return newToken;
  }, []);

  /**
   * CORE WALLET CHARGING RULE (Section 11):
   * - Charge ₹2 (or configured fee) ONCE per unique new student submission.
   * - Duplicate idempotencyKey or duplicate admissionNumber in same school = no duplicate charge.
   * - Insufficient wallet balance = fail safely with zero deduction.
   */
  const submitNewStudent: StoreContextValue['submitNewStudent'] = useCallback(
    (input) => {
      const school = schools.find((s) => s.id === input.schoolId);
      if (!school) {
        return { success: false, chargedAmount: 0, error: 'School record not found.' };
      }

      const fee = settings.walletChargePerNewStudent || WALLET_CHARGE_NEW_STUDENT;
      const idemKey =
        input.idempotencyKey ||
        `idem-${input.schoolId}-${input.admissionNumber.trim().toLowerCase()}-${input.rollNumber.trim()}`;

      // Prevent duplicate submission / duplicate charge
      const duplicateExists =
        processedIdempotencyKeys.has(idemKey) ||
        students.some(
          (s) =>
            s.schoolId === input.schoolId &&
            s.admissionNumber.trim().toLowerCase() === input.admissionNumber.trim().toLowerCase()
        );

      if (duplicateExists) {
        return {
          success: false,
          chargedAmount: 0,
          error:
            'A student with this Admission Number already exists for this school. No duplicate charge applied.',
        };
      }

      const admin = admins.find((a) => a.id === school.adminId);
      if (!admin) {
        return { success: false, chargedAmount: 0, error: 'Assigned printing press admin not found.' };
      }

      if (admin.walletBalance < fee) {
        return {
          success: false,
          chargedAmount: 0,
          error: `Insufficient admin wallet balance (₹${admin.walletBalance}). Minimum ₹${fee} required for a new student entry.`,
        };
      }

      const subRef = `SUB-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);

      const newStudent: Student = {
        id: generateId('stu').toLowerCase(),
        submissionRef: subRef,
        schoolId: school.id,
        adminId: school.adminId,
        studentName: input.studentName,
        fatherName: input.fatherName,
        motherName: input.motherName,
        className: input.className,
        section: input.section,
        rollNumber: input.rollNumber,
        admissionNumber: input.admissionNumber,
        dob: input.dob,
        bloodGroup: input.bloodGroup,
        address: input.address,
        mobile: input.mobile,
        academicSession: input.academicSession || school.academicSession,
        photoUrl: input.photoUrl,
        status: 'Pending Approval',
        printStatus: 'Not Printed',
        submittedAt: new Date().toISOString().slice(0, 10),
        submittedBy: input.submittedBy,
        walletCharged: true,
        idempotencyKey: idemKey,
        editHistory: [
          {
            id: generateId('eh'),
            timestamp: nowStr,
            actor: input.submittedBy,
            action: `New student ID submitted (₹${fee} charged once)`,
            walletCharged: fee,
          },
        ],
      };

      const newBalance = admin.walletBalance - fee;

      setProcessedIdempotencyKeys((prev) => new Set(prev).add(idemKey));
      setStudents((prev) => [newStudent, ...prev]);
      setSchools((prev) =>
        prev.map((s) => (s.id === school.id ? { ...s, totalStudents: s.totalStudents + 1 } : s))
      );
      setAdmins((prev) =>
        prev.map((a) =>
          a.id === admin.id
            ? { ...a, walletBalance: newBalance, totalUsed: a.totalUsed + fee }
            : a
        )
      );
      setTransactions((prev) => [
        {
          id: generateId('TXN'),
          adminId: admin.id,
          adminName: admin.name,
          date: nowStr,
          description: `New Student ID Submission — ${newStudent.studentName} (${subRef})`,
          credit: 0,
          debit: fee,
          balanceAfter: newBalance,
          status: 'Completed',
          idempotencyKey: idemKey,
        },
        ...prev,
      ]);
      setNotifications((prev) => [
        {
          id: generateId('not'),
          roleTarget: 'admin',
          title: 'New Student Submission',
          message: `${newStudent.studentName} (${newStudent.className}-${newStudent.section}) submitted for ${school.name}. ₹${fee} deducted once.`,
          type: 'submission',
          read: false,
          createdAt: nowStr,
          whatsappPreview: `CARDEXA: New student ${newStudent.studentName} submitted by ${school.name} (Ref: ${subRef}).`,
        },
        ...prev,
      ]);
      appendAudit(input.submittedBy, 'Portal', 'STUDENT_CREATED_WALLET_DEBIT', `${subRef} (-₹${fee})`);

      return { success: true, student: newStudent, chargedAmount: fee };
    },
    [admins, appendAudit, processedIdempotencyKeys, schools, settings.walletChargePerNewStudent, students]
  );

  /**
   * Editing an existing student is ALWAYS FREE (₹0 wallet charge).
   */
  const updateStudent: StoreContextValue['updateStudent'] = useCallback(
    (id, patch, actorName) => {
      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          return {
            ...s,
            ...patch,
            editHistory: [
              {
                id: generateId('eh'),
                timestamp: nowStr,
                actor: actorName,
                action: 'Updated student details / photograph (FREE — ₹0)',
                walletCharged: 0,
              },
              ...s.editHistory,
            ],
          };
        })
      );
      appendAudit(actorName, 'Admin', 'STUDENT_UPDATED_FREE', id);
    },
    [appendAudit]
  );

  const bulkUpdateStudentStatus: StoreContextValue['bulkUpdateStudentStatus'] = useCallback(
    (ids, status, actorName) => {
      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
      const idSet = new Set(ids);
      setStudents((prev) =>
        prev.map((s) =>
          idSet.has(s.id)
            ? {
                ...s,
                status,
                printStatus: status === 'Printed' ? 'Printed' : s.printStatus,
                editHistory: [
                  {
                    id: generateId('eh'),
                    timestamp: nowStr,
                    actor: actorName,
                    action: `Status updated to ${status} (₹0)`,
                    walletCharged: 0,
                  },
                  ...s.editHistory,
                ],
              }
            : s
        )
      );
      appendAudit(actorName, 'Admin', 'BULK_STUDENT_STATUS', `${ids.length} records → ${status}`);
    },
    [appendAudit]
  );

  const saveTemplate = useCallback((template: IDCardTemplate) => {
    setTemplates((prev) => {
      const exists = prev.some((t) => t.id === template.id);
      const updated = { ...template, updatedAt: new Date().toISOString().slice(0, 10) };
      return exists
        ? prev.map((t) => (t.id === template.id ? updated : t))
        : [updated, ...prev];
    });
  }, []);

  const duplicateTemplate = useCallback(
    (id: string) => {
      const found = templates.find((t) => t.id === id);
      if (!found) return undefined;
      const copy: IDCardTemplate = {
        ...JSON.parse(JSON.stringify(found)),
        id: generateId('tpl').toLowerCase(),
        name: `${found.name} (Copy)`,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setTemplates((prev) => [copy, ...prev]);
      return copy;
    },
    [templates]
  );

  const deleteTemplate = useCallback((id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const assignTemplateToSchool = useCallback((schoolId: string, templateId: string) => {
    setSchools((prev) =>
      prev.map((s) => (s.id === schoolId ? { ...s, assignedTemplateId: templateId } : s))
    );
  }, []);

  const createOrder: StoreContextValue['createOrder'] = useCallback(
    (input) => {
      const school = schools.find((s) => s.id === input.schoolId);
      const template = templates.find((t) => t.id === input.templateId);
      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
      const created: PrintOrder = {
        id: generateId('ord').toLowerCase(),
        orderNumber: `ORD-2026-${Math.floor(410 + Math.random() * 580)}`,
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
        activity: [{ id: generateId('act'), time: nowStr, text: 'Printing order created' }],
      };
      setOrders((prev) => [created, ...prev]);
      setNotifications((prev) => [
        {
          id: generateId('not'),
          roleTarget: 'admin',
          title: 'New Printing Order Created',
          message: `${created.orderNumber} for ${created.schoolName} (${created.totalCards} cards).`,
          type: 'order',
          read: false,
          createdAt: nowStr,
        },
        ...prev,
      ]);
      appendAudit('Admin', 'Admin', 'PRINT_ORDER_CREATED', created.orderNumber);
      return created;
    },
    [appendAudit, schools, templates]
  );

  const updateOrderStatus = useCallback(
    (id: string, status: OrderStatus, actor: string) => {
      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? {
                ...o,
                status,
                activity: [
                  { id: generateId('act'), time: nowStr, text: `Status changed to ${status} by ${actor}` },
                  ...o.activity,
                ],
              }
            : o
        )
      );
      appendAudit(actor, 'Admin', 'ORDER_STATUS_UPDATED', `${id} → ${status}`);
    },
    [appendAudit]
  );

  const adjustAdminWallet: StoreContextValue['adjustAdminWallet'] = useCallback(
    (adminId, type, amount, reason, actor) => {
      if (amount <= 0) return { success: false, error: 'Amount must be greater than zero.' };
      const target = admins.find((a) => a.id === adminId);
      if (!target) return { success: false, error: 'Admin account not found.' };
      if (type === 'debit' && target.walletBalance < amount) {
        return { success: false, error: 'Cannot deduct more than available wallet balance.' };
      }

      const newBalance =
        type === 'credit' ? target.walletBalance + amount : target.walletBalance - amount;
      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);

      setAdmins((prev) =>
        prev.map((a) =>
          a.id === adminId
            ? {
                ...a,
                walletBalance: newBalance,
                totalRecharge: type === 'credit' ? a.totalRecharge + amount : a.totalRecharge,
                totalUsed: type === 'debit' ? a.totalUsed + amount : a.totalUsed,
              }
            : a
        )
      );

      setTransactions((prev) => [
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
        ...prev,
      ]);

      appendAudit(actor, 'Owner', `WALLET_${type.toUpperCase()}`, `${target.name} ₹${amount} (${reason})`);
      return { success: true };
    },
    [admins, appendAudit]
  );

  const createRechargeRequest: StoreContextValue['createRechargeRequest'] = useCallback(
    (input) => {
      const admin = admins.find((a) => a.id === input.adminId);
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
      setRechargeRequests((prev) => [req, ...prev]);
      setNotifications((prev) => [
        {
          id: generateId('not'),
          roleTarget: 'owner',
          title: 'New Demo Recharge Request',
          message: `${req.adminName} submitted a demo recharge of ₹${req.amount} via ${req.method}.`,
          type: 'wallet',
          read: false,
          createdAt: nowStr,
        },
        ...prev,
      ]);
      return req;
    },
    [admins]
  );

  const processRechargeRequest = useCallback(
    (id: string, decision: 'Approved' | 'Rejected', actor: string) => {
      const req = rechargeRequests.find((r) => r.id === id);
      if (!req || req.status !== 'Pending') return;

      setRechargeRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: decision } : r))
      );

      if (decision === 'Approved') {
        adjustAdminWallet(
          req.adminId,
          'credit',
          req.amount,
          `Demo Recharge Approved (${req.method} • ${req.referenceId})`,
          actor
        );
      }
      appendAudit(actor, 'Owner', `RECHARGE_${decision.toUpperCase()}`, req.id);
    },
    [adjustAdminWallet, appendAudit, rechargeRequests]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updateSettings = useCallback((patch: Partial<PlatformSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      admins,
      subAdmins,
      schools,
      students,
      templates,
      orders,
      transactions,
      rechargeRequests,
      notifications,
      auditLogs,
      settings,
      createAdmin,
      updateAdmin,
      toggleAdminStatus,
      deleteAdmin,
      createSubAdmin,
      updateSubAdminPermissions,
      toggleSubAdminStatus,
      createSchool,
      updateSchool,
      updateSchoolPanelAccess,
      regenerateSchoolToken,
      submitNewStudent,
      updateStudent,
      bulkUpdateStudentStatus,
      saveTemplate,
      duplicateTemplate,
      deleteTemplate,
      assignTemplateToSchool,
      createOrder,
      updateOrderStatus,
      adjustAdminWallet,
      createRechargeRequest,
      processRechargeRequest,
      markNotificationRead,
      markAllNotificationsRead,
      updateSettings,
    }),
    [
      admins,
      subAdmins,
      schools,
      students,
      templates,
      orders,
      transactions,
      rechargeRequests,
      notifications,
      auditLogs,
      settings,
      createAdmin,
      updateAdmin,
      toggleAdminStatus,
      deleteAdmin,
      createSubAdmin,
      updateSubAdminPermissions,
      toggleSubAdminStatus,
      createSchool,
      updateSchool,
      updateSchoolPanelAccess,
      regenerateSchoolToken,
      submitNewStudent,
      updateStudent,
      bulkUpdateStudentStatus,
      saveTemplate,
      duplicateTemplate,
      deleteTemplate,
      assignTemplateToSchool,
      createOrder,
      updateOrderStatus,
      adjustAdminWallet,
      createRechargeRequest,
      processRechargeRequest,
      markNotificationRead,
      markAllNotificationsRead,
      updateSettings,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useMockStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useMockStore must be used within MockStoreProvider');
  return ctx;
}
