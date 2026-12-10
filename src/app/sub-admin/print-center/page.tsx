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

export default function SubAdminPrintCenterPage() {
  const activeAdminId = useActiveAdminId();
  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="Print Center"
          description="Print approved CR80 cards in 10-card A4 sheets."
        />
      </div>
      <PrintCenterModule adminScopeId={activeAdminId} />
    </div>
  );
}
