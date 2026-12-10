'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { PageHeader } from '@/components/ui/Primitives';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';

const PrintCenterModule = dynamic(
  () => import('@/components/printing/PrintCenterModule').then((m) => m.PrintCenterModule),
  {
    ssr: false,
    loading: () => (
      <div className="h-[640px] w-full animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
    ),
  }
);

export default function AdminPrintCenterPage() {
  const activeAdminId = useActiveAdminId();
  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="CR80 A4 Print Center"
          description="Impose 10 standard CR80 (85.6 × 54 mm) ID cards on A4 sheets with duplex alignment and printer calibration."
        />
      </div>
      <PrintCenterModule adminScopeId={activeAdminId} />
    </div>
  );
}
