import React from 'react';
import dynamic from 'next/dynamic';
import { PageHeader } from '@/components/ui/Primitives';

const PrintCenterModule = dynamic(
  () => import('@/components/printing/PrintCenterModule').then((m) => m.PrintCenterModule),
  {
    ssr: false,
    loading: () => (
      <div className="h-[640px] w-full animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
    ),
  }
);

export default function OwnerPrintCenterPage() {
  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="CR80 A4 Print Center"
          description="Preview and test 10-card A4 imposition across all schools."
        />
      </div>
      <PrintCenterModule />
    </div>
  );
}
