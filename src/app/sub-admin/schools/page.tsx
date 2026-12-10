'use client';

import React from 'react';
import { useWalletStore } from '@/stores/useWalletStore';
import { useAuth } from '@/services/auth/authContext';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';
import { SchoolsModule } from '@/components/modules/SchoolsModule';

export default function SubAdminSchoolsPage() {
  const { user } = useAuth();
  const activeAdminId = useActiveAdminId();
  const subAdmins = useWalletStore((s) => s.subAdmins);
  const activeSub =
    subAdmins.find((s) => s.id === user?.id) ||
    subAdmins.find((s) => s.adminId === activeAdminId);
  const perms = activeSub?.permissions.schools;

  return (
    <SchoolsModule
      basePath="/sub-admin"
      adminScopeId={activeAdminId}
      canAdd={Boolean(perms?.add)}
      canEdit={Boolean(perms?.edit)}
    />
  );
}
