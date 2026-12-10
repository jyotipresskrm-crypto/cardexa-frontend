'use client';

import React from 'react';
import { useWalletStore } from '@/stores/useWalletStore';
import { useAuth } from '@/services/auth/authContext';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';
import { StudentsModule } from '@/components/modules/StudentsModule';

export default function SubAdminStudentsPage() {
  const { user } = useAuth();
  const activeAdminId = useActiveAdminId();
  const subAdmins = useWalletStore((s) => s.subAdmins);
  const activeSub =
    subAdmins.find((s) => s.id === user?.id) ||
    subAdmins.find((s) => s.adminId === activeAdminId);
  const perms = activeSub?.permissions;

  return (
    <StudentsModule
      basePath="/sub-admin"
      adminScopeId={activeAdminId}
      canAdd={Boolean(perms?.students.add)}
      canEdit={Boolean(perms?.students.edit)}
      canApprove={Boolean(perms?.approveData)}
    />
  );
}
