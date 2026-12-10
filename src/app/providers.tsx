'use client';

import React from 'react';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { AuthProvider } from '@/services/auth/authContext';
import { GlobalErrorListener } from '@/components/system/GlobalErrorListener';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <GlobalErrorListener />
      <AuthProvider>{children}</AuthProvider>
    </ToastProvider>
  );
}
