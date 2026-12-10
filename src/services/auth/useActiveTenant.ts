'use client';

import { useAuth } from './authContext';

export function useActiveAdminId(): string | undefined {
  const { user } = useAuth();
  if (!user || user.role === 'owner' || user.role === 'school') return undefined;
  return user.adminId || (user.role === 'admin' ? user.id : undefined);
}
