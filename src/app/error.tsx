'use client';

import { ErrorBoundaryFallback } from '@/components/system/ErrorBoundaryFallback';

export default function RootError({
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
      title="Something went wrong"
      description="We couldn't display this page right now. Your saved work is safe — please try again or return to your dashboard."
      dashboardHref="/"
      dashboardLabel="Go to Dashboard"
    />
  );
}
