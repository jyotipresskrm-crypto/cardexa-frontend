import React from 'react';
import { StudentsModule } from '@/components/modules/StudentsModule';

export default function AdminStudentsPage() {
  return <StudentsModule basePath="/admin" adminScopeId="adm-1" />;
}
