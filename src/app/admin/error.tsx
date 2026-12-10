'use client';

import { ErrorBoundaryFallback } from '@/components/system/ErrorBoundaryFallback';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorBoundaryFallback
      error={error}
      reset={reset}
      level="ERROR"
      source="REACT_BOUNDARY"
      title="Unable to load this press workspace screen"
      description="An unexpected issue interrupted this view. Your school records, designs, and wallet balance are safe — try again or return to the Press Admin dashboard."
      dashboardHref="/admin/dashboard"
      dashboardLabel="Go to Dashboard"
    />
  );
}
