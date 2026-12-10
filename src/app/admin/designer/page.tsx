import React from 'react';
import dynamic from 'next/dynamic';
import { PageHeader } from '@/components/ui/Primitives';

const IDCardDesigner = dynamic(
  () => import('@/components/designer/IDCardDesigner').then((m) => m.IDCardDesigner),
  {
    ssr: false,
    loading: () => (
      <div className="h-[640px] w-full animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
    ),
  }
);

export default function AdminDesignerPage() {
  return (
    <div>
      <PageHeader
        title="ID Card Design Studio"
        description="Design horizontal (85.6 × 54 mm) or vertical (54 × 85.6 mm) CR80 front & back templates."
      />
      <IDCardDesigner/>
    </div>
  );
}
