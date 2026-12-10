import React from 'react';
import { OrdersModule } from '@/components/modules/OrdersModule';

export default function AdminOrdersPage() {
  return <OrdersModule basePath="/admin" adminScopeId="adm-1" />;
}
