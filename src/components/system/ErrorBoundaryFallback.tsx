'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, LayoutDashboard } from 'lucide-react';
import { logClientError } from '@/lib/clientLogger';
import { generateErrorId, LogLevel } from '@/lib/errorLoggingShared';

interface ErrorBoundaryFallbackProps {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
  description?: string;
  dashboardHref?: string;
  dashboardLabel?: string;
  source?: string;
  level?: LogLevel;
}

export function ErrorBoundaryFallback({
  error,
  reset,
  title = 'Something went wrong',
  description = 'An unexpected issue interrupted this screen. Your saved records are safe — please try refreshing the view or return to your dashboard.',
  dashboardHref = '/',
  dashboardLabel = 'Go to Dashboard',
  source = 'REACT_BOUNDARY',
  level = 'ERROR',
}: ErrorBoundaryFallbackProps) {
  const errorId = useMemo(() => {
    void error;
    return generateErrorId();
  }, [error]);

  useEffect(() => {
    logClientError(error, {
      errorId,
      level,
      source,
      metadata: error.digest ? { digest: error.digest } : undefined,
    });
  }, [error, errorId, level, source]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-12 bg-[#F8FAFC]">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Error Reference ID
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900 select-all">
            {errorId}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Share this reference ID with support if the issue persists.
          </p>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>

          <Link
            href={dashboardHref}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            {dashboardLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
