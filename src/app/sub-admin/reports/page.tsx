'use client';

import React from 'react';
import { ReportsModule } from '@/components/modules/ReportsModule';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';

export default function SubAdminReportsPage() {
  const activeAdminId = useActiveAdminId();
  return <ReportsModule adminScopeId={activeAdminId} />;
}
