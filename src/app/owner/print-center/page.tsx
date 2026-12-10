import React from 'react';
import { PrintCenterModule } from '@/components/printing/PrintCenterModule';
import { PageHeader } from '@/components/ui/Primitives';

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
