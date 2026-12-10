'use client';

import { ErrorBoundaryFallback } from '@/components/system/ErrorBoundaryFallback';

export default function OwnerError({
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
      title="Unable to load this platform screen"
      description="An unexpected issue interrupted this view. Platform settings and account data remain safe — try again or return to the Owner dashboard."
      dashboardHref="/owner/dashboard"
      dashboardLabel="Go to Dashboard"
    />
  );
}
