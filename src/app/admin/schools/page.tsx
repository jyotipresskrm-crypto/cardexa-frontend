'use client';

import React from 'react';
import { SchoolsModule } from '@/components/modules/SchoolsModule';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';

export default function AdminSchoolsPage() {
  const activeAdminId = useActiveAdminId();
  return <SchoolsModule basePath="/admin" adminScopeId={activeAdminId} />;
}
