'use client';

import React from 'react';
import { PrintCenterModule } from '@/components/printing/PrintCenterModule';
import { PageHeader } from '@/components/ui/Primitives';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';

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
