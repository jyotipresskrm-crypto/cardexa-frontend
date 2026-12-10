import React from 'react';
import { PrintCenterModule } from '@/components/printing/PrintCenterModule';
import { PageHeader } from '@/components/ui/Primitives';

export default function AdminPrintCenterPage() {
  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="CR80 A4 Print Center"
          description="Impose 10 standard CR80 (85.6 × 54 mm) ID cards on A4 sheets with duplex alignment and printer calibration."
        />
      </div>
      <PrintCenterModule adminScopeId="adm-1" />
    </div>
  );
}
