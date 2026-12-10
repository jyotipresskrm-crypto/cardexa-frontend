import React from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';

export default function SubAdminLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell role="sub_admin">{children}</DashboardShell>;
}
