import React from 'react';
import { SchoolsModule } from '@/components/modules/SchoolsModule';

export default function AdminSchoolsPage() {
  return <SchoolsModule basePath="/admin" adminScopeId="adm-1" />;
}
