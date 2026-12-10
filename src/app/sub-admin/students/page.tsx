'use client';

import React from 'react';
import { useMockStore } from '@/services/api/mockStore';
import { StudentsModule } from '@/components/modules/StudentsModule';

export default function SubAdminStudentsPage() {
  const { subAdmins } = useMockStore();
  const perms = subAdmins[0]?.permissions;

  return (
    <StudentsModule
      basePath="/sub-admin"
      adminScopeId="adm-1"
      canAdd={Boolean(perms?.students.add)}
      canEdit={Boolean(perms?.students.edit)}
      canApprove={Boolean(perms?.approveData)}
    />
  );
}
