import React from 'react';
import { TemplatesModule } from '@/components/modules/TemplatesModule';

export default function OwnerTemplatesPage() {
  return <TemplatesModule basePath="/owner" readOnly={true} />;
}
