'use client';

import React from 'react';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { MockStoreProvider } from '@/services/api/mockStore';
import { AuthProvider } from '@/services/auth/authContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <MockStoreProvider>
        <AuthProvider>{children}</AuthProvider>
      </MockStoreProvider>
    </ToastProvider>
  );
}
