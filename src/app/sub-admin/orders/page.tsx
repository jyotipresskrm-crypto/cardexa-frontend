'use client';

import React from 'react';
import { useMockStore } from '@/services/api/mockStore';
import { OrdersModule } from '@/components/modules/OrdersModule';

export default function SubAdminOrdersPage() {
  const { subAdmins } = useMockStore();
  const canCreate = Boolean(subAdmins[0]?.permissions.orders.add);
  return <OrdersModule basePath="/sub-admin" adminScopeId="adm-1" canCreate={canCreate} />;
}
