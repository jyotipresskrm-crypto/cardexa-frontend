import React from 'react';
import { PrintCenterModule } from '@/components/printing/PrintCenterModule';
import { PageHeader } from '@/components/ui/Primitives';

export default function SubAdminPrintCenterPage() {
  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="Print Center"
          description="Print approved CR80 cards in 10-card A4 sheets."
        />
      </div>
      <PrintCenterModule adminScopeId="adm-1" />
    </div>
  );
}
