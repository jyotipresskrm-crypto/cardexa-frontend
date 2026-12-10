'use client';

import { useEffect } from 'react';
import { logClientError } from '@/lib/clientLogger';

export function GlobalErrorListener() {
  useEffect(() => {
    const handleWindowError = (event: ErrorEvent) => {
      const error =
        event.error instanceof Error
          ? event.error
          : new Error(event.message || 'Unhandled window error');

      logClientError(error, {
        source: 'CLIENT',
        metadata: {
          type: 'window.error',
          filename: event.filename || undefined,
          lineno: event.lineno || undefined,
          colno: event.colno || undefined,
        },
      });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const error =
        event.reason instanceof Error
          ? event.reason
          : new Error(
              typeof event.reason === 'string'
                ? event.reason
                : 'Unhandled promise rejection'
            );

      logClientError(error, {
        source: 'CLIENT',
        metadata: {
          type: 'window.unhandledrejection',
        },
      });
    };

    window.addEventListener('error', handleWindowError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleWindowError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  return null;
}
