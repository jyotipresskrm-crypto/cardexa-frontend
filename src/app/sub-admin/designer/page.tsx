import React from 'react';
import { IDCardDesigner } from '@/components/designer/IDCardDesigner';
import { PageHeader } from '@/components/ui/Primitives';

export default function SubAdminDesignerPage() {
  return (
    <div>
      <PageHeader
        title="ID Card Designer"
        description="Edit assigned CR80 ID card layouts."
      />
      <IDCardDesigner />
    </div>
  );
}
