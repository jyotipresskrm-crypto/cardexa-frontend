'use client';

import { create } from 'zustand';
import { Student, StudentStatus } from '@/types';
import { INITIAL_STUDENTS } from '@/services/api/mockData';
import { generateId, generateSecureCode } from '@/lib/utils';
import { useSchoolStore } from './useSchoolStore';
import { useWalletStore } from './useWalletStore';
import { useSystemStore } from './useSystemStore';

export interface SubmitNewStudentInput {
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

export interface StudentStoreState {
  students: Student[];

  submitNewStudent: (input: SubmitNewStudentInput) => Promise<{
    success: boolean;
    student?: Student;
    chargedAmount: number;
    error?: string;
  }>;
  updateStudent: (
    id: string,
    patch: Partial<Student>,
    actorName: string
  ) => Promise<void>;
  bulkUpdateStudentStatus: (
    ids: string[],
    status: StudentStatus,
    actorName: string
  ) => Promise<void>;
}

export const useStudentStore = create<StudentStoreState>()((set, get) => ({
  students: INITIAL_STUDENTS,

  /**
   * CORE WALLET CHARGING RULE:
   * - Charge ₹2 (or configured fee) ONCE per unique new student submission.
   * - Duplicate idempotencyKey or duplicate admissionNumber in same school = no duplicate charge.
   * - Insufficient wallet balance = fail safely with zero deduction.
   */
  submitNewStudent: async (input) => {
    const school = useSchoolStore
      .getState()
      .schools.find((s) => s.id === input.schoolId);
    if (!school) {
      return {
        success: false,
        chargedAmount: 0,
        error: 'School record not found.',
      };
    }

    const idemKey =
      input.idempotencyKey ||
      `idem-${input.schoolId}-${input.admissionNumber.trim().toLowerCase()}-${input.rollNumber.trim()}`;

    const duplicateAdmission = get().students.some(
      (s) =>
        s.schoolId === input.schoolId &&
        s.admissionNumber.trim().toLowerCase() ===
          input.admissionNumber.trim().toLowerCase()
    );

    if (duplicateAdmission) {
      return {
        success: false,
        chargedAmount: 0,
        error:
          'A student with this Admission Number already exists for this school. No duplicate charge applied.',
      };
    }

    const subRef = `SUB-2026-${generateSecureCode(6)}`;
    const chargeRes = useWalletStore.getState().chargeForNewStudent({
      adminId: school.adminId,
      studentName: input.studentName,
      submissionRef: subRef,
      idempotencyKey: idemKey,
    });

    if (!chargeRes.success) {
      return {
        success: false,
        chargedAmount: 0,
        error: chargeRes.error,
      };
    }

    const fee = chargeRes.chargedAmount;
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

    set((state) => ({ students: [newStudent, ...state.students] }));
    useSchoolStore.getState().incrementSchoolStudentsCount(school.id);

    const sys = useSystemStore.getState();
    sys.pushNotification({
      roleTarget: 'admin',
      title: 'New Student Submission',
      message: `${newStudent.studentName} (${newStudent.className}-${newStudent.section}) submitted for ${school.name}. ₹${fee} deducted once.`,
      type: 'submission',
      createdAt: nowStr,
      whatsappPreview: `CARDEXA: New student ${newStudent.studentName} submitted by ${school.name} (Ref: ${subRef}).`,
    });
    sys.appendAudit(
      input.submittedBy,
      'Portal',
      'STUDENT_CREATED_WALLET_DEBIT',
      `${subRef} (-₹${fee})`
    );

    return { success: true, student: newStudent, chargedAmount: fee };
  },

  /**
   * Editing an existing student is ALWAYS FREE (₹0 wallet charge).
   */
  updateStudent: async (id, patch, actorName) => {
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    set((state) => ({
      students: state.students.map((s) => {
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
      }),
    }));
    useSystemStore
      .getState()
      .appendAudit(actorName, 'Admin', 'STUDENT_UPDATED_FREE', id);
  },

  bulkUpdateStudentStatus: async (ids, status, actorName) => {
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const idSet = new Set(ids);
    set((state) => ({
      students: state.students.map((s) =>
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
      ),
    }));
    useSystemStore
      .getState()
      .appendAudit(
        actorName,
        'Admin',
        'BULK_STUDENT_STATUS',
        `${ids.length} records → ${status}`
      );
  },
}));
