'use client';

import { useCallback } from 'react';
import { useToast } from '@/components/ui/ToastProvider';

export function useCopyToClipboard() {
  const { toast } = useToast();

  return useCallback(
    (text: string, title = 'Copied to Clipboard', description?: string) => {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      toast(title, { description: description ?? text, variant: 'info' });
    },
    [toast]
  );
}
