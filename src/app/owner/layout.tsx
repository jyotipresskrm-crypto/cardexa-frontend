import React from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell role="owner">{children}</DashboardShell>;
}
