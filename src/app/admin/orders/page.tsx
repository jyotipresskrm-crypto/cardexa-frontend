'use client';

import React from 'react';
import { OrdersModule } from '@/components/modules/OrdersModule';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';

export default function AdminOrdersPage() {
  const activeAdminId = useActiveAdminId();
  return <OrdersModule basePath="/admin" adminScopeId={activeAdminId} />;
}
