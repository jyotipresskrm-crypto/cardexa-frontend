'use client';

import React from 'react';
import { StudentsModule } from '@/components/modules/StudentsModule';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';

export default function AdminStudentsPage() {
  const activeAdminId = useActiveAdminId();
  return <StudentsModule basePath="/admin" adminScopeId={activeAdminId} />;
}
