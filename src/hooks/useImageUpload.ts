'use client';

import { useCallback } from 'react';
import { useToast } from '@/components/ui/ToastProvider';

export function useImageUpload(options?: { maxSizeMb?: number }) {
  const maxSizeMb = options?.maxSizeMb ?? 5;
  const { toast } = useToast();

  return useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, onSuccess: (dataUrl: string) => void) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        toast('Invalid Image', {
          description: 'Please upload a JPG or PNG image.',
          variant: 'error',
        });
        e.target.value = '';
        return;
      }
      if (file.size > maxSizeMb * 1024 * 1024) {
        toast('File Too Large', {
          description: `Maximum allowed photo size is ${maxSizeMb} MB.`,
          variant: 'error',
        });
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onSuccess(reader.result);
        }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    [maxSizeMb, toast]
  );
}
