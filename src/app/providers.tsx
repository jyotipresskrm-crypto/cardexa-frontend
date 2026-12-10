'use client';

import React from 'react';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { AuthProvider } from '@/services/auth/authContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>{children}</AuthProvider>
    </ToastProvider>
  );
}
