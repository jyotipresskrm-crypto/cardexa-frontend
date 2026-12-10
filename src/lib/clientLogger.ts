'use client';

import {
  ESSENTIAL_LEVELS,
  ErrorLogInput,
  LogLevel,
  formatConciseStack,
  normalizeErrorId,
  sanitizeLogString,
  sanitizeMetadata,
} from '@/lib/errorLoggingShared';

export interface ClientErrorContext {
  errorId?: string;
  level?: LogLevel;
  source?: string;
  route?: string;
  userRole?: string;
  metadata?: Record<string, unknown>;
}

const DEDUP_WINDOW_MS = 3000;
const LOG_ENDPOINT =
  process.env.NEXT_PUBLIC_LOG_ENDPOINT?.trim() || '/api/logs';
const recentErrorMap = new Map<string, number>();

function getCurrentRoute(explicitRoute?: string): string {
  if (explicitRoute) return sanitizeLogString(explicitRoute, 256);
  if (typeof window !== 'undefined' && window.location) {
    return sanitizeLogString(`${window.location.pathname}${window.location.search}`, 256);
  }
  return 'unknown';
}

function getSessionRole(explicitRole?: string): string | undefined {
  if (explicitRole) return sanitizeLogString(explicitRole, 64);
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith('cardexa_session='));
  if (!match) return undefined;
  return sanitizeLogString(decodeURIComponent(match.split('=')[1] || ''), 64) || undefined;
}

function isDuplicateError(fingerprint: string): boolean {
  const now = Date.now();
  const previous = recentErrorMap.get(fingerprint);
  if (previous && now - previous < DEDUP_WINDOW_MS) {
    return true;
  }
  recentErrorMap.set(fingerprint, now);

  if (recentErrorMap.size > 100) {
    recentErrorMap.forEach((ts, key) => {
      if (now - ts >= DEDUP_WINDOW_MS) {
        recentErrorMap.delete(key);
      }
    });
  }
  return false;
}

function dispatchLogBeacon(payload: ErrorLogInput): void {
  if (typeof window === 'undefined') return;
  const body = JSON.stringify(payload);

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      const queued = navigator.sendBeacon(LOG_ENDPOINT, blob);
      if (queued) return;
    }

    void fetch(LOG_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body,
      keepalive: true,
    }).catch(() => {
      // Never throw from client logger transport
    });
  } catch {
    // Swallow browser transport errors
  }
}

/**
 * Logs an unexpected client error cleanly:
 * - Generates a short ERR-XXXX reference ID
 * - Deduplicates identical errors within 3 seconds
 * - Logs sanitized output in development console
 * - Sends essential errors (ERROR, FATAL, SECURITY) via non-blocking beacon to /api/logs
 */
export function logClientError(
  error: unknown,
  context: ClientErrorContext = {}
): string {
  const level: LogLevel = context.level ?? 'ERROR';
  const errorId = normalizeErrorId(context.errorId);
  const errObj =
    error instanceof Error
      ? error
      : new Error(typeof error === 'string' ? error : 'Unexpected client error');

  const route = getCurrentRoute(context.route);
  const source = sanitizeLogString(context.source || 'CLIENT', 64);
  const message = sanitizeLogString(errObj.message || 'Unexpected client error', 1500);
  const stack = formatConciseStack(errObj.stack);
  const userRole = getSessionRole(context.userRole);
  const metadata = context.metadata
    ? (sanitizeMetadata(context.metadata) as Record<string, unknown>)
    : undefined;

  const fingerprint = `${level}|${source}|${route}|${message}`;
  const isDuplicate = isDuplicateError(fingerprint);

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[${level}] [${errorId}] [${source}] [${route}] ${message}`, {
      ...(metadata ? { metadata } : {}),
    });
  }

  if (!isDuplicate && ESSENTIAL_LEVELS.has(level)) {
    dispatchLogBeacon({
      errorId,
      level,
      source,
      message,
      ...(stack ? { stack } : {}),
      route,
      ...(userRole ? { userRole } : {}),
      ...(metadata ? { metadata } : {}),
    });
  }

  return errorId;
}
