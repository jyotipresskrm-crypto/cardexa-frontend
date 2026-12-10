import React from 'react';
import { IDCardDesigner } from '@/components/designer/IDCardDesigner';
import { PageHeader } from '@/components/ui/Primitives';

export default function AdminDesignerPage() {
  return (
    <div>
      <PageHeader
        title="SVG ID Card Designer"
        description="Design horizontal (85.6 × 54 mm) or vertical (54 × 85.6 mm) CR80 front & back templates."
      />
      <IDCardDesigner/>
    </div>
  );
}
