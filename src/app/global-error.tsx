'use client';

import './globals.css';
import { ErrorBoundaryFallback } from '@/components/system/ErrorBoundaryFallback';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="font-sans bg-[#F8FAFC] text-slate-900 min-h-screen flex items-center justify-center">
        <ErrorBoundaryFallback
          error={error}
          reset={reset}
          level="FATAL"
          source="REACT_BOUNDARY"
          title="We hit an unexpected snag"
          description="Something prevented the application from loading cleanly. Your saved data is safe — please try again or return to your dashboard."
          dashboardHref="/"
          dashboardLabel="Go to Dashboard"
        />
      </body>
    </html>
  );
}
