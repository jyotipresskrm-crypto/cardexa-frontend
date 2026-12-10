'use client';

import React from 'react';
import { useMockStore } from '@/services/api/mockStore';
import { SchoolsModule } from '@/components/modules/SchoolsModule';

export default function SubAdminSchoolsPage() {
  const { subAdmins } = useMockStore();
  const perms = subAdmins[0]?.permissions.schools;

  return (
    <SchoolsModule
      basePath="/sub-admin"
      adminScopeId="adm-1"
      canAdd={Boolean(perms?.add)}
      canEdit={Boolean(perms?.edit)}
    />
  );
}
