'use client';

import React from 'react';
import { useWalletStore } from '@/stores/useWalletStore';
import { useAuth } from '@/services/auth/authContext';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';
import { OrdersModule } from '@/components/modules/OrdersModule';

export default function SubAdminOrdersPage() {
  const { user } = useAuth();
  const activeAdminId = useActiveAdminId();
  const subAdmins = useWalletStore((s) => s.subAdmins);
  const activeSub =
    subAdmins.find((s) => s.id === user?.id) ||
    subAdmins.find((s) => s.adminId === activeAdminId);
  const canCreate = Boolean(activeSub?.permissions.orders.add);
  return <OrdersModule basePath="/sub-admin" adminScopeId={activeAdminId} canCreate={canCreate} />;
}
