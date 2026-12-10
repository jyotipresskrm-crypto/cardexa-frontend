export type LogLevel = 'ERROR' | 'FATAL' | 'SECURITY' | 'WARN';

export type LogSource =
  | 'CLIENT'
  | 'REACT_BOUNDARY'
  | 'API_CLIENT'
  | 'API_ROUTE'
  | 'SERVER_COMPONENT'
  | 'MIDDLEWARE'
  | 'INSTRUMENTATION'
  | 'SERVER';

export interface ErrorLogInput {
  errorId?: string;
  level?: LogLevel;
  source?: LogSource | string;
  message: string;
  stack?: string;
  route?: string;
  userRole?: string;
  metadata?: Record<string, unknown>;
}

const ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const SENSITIVE_KEY_PATTERN =
  /(?:password|passwd|pwd|token|secret|cookie|authorization|auth_header|apikey|api_key|credential|session)/i;

const DATA_IMAGE_PATTERN = /data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=_-]+/gi;
const BEARER_PATTERN = /(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi;
const QUERY_SECRET_PATTERN =
  /([?&](?:token|password|secret|cookie|authorization|api_key|apikey)=)[^&\s]+/gi;

export const ESSENTIAL_LEVELS: ReadonlySet<LogLevel> = new Set<LogLevel>([
  'ERROR',
  'FATAL',
  'SECURITY',
]);

/** Generates a short reference ID formatted as ERR-XXXX. */
export function generateErrorId(): string {
  let suffix = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 4; i++) {
      suffix += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
    }
  } else {
    for (let i = 0; i < 4; i++) {
      suffix += ID_ALPHABET[Math.floor(Math.random() * ID_ALPHABET.length)];
    }
  }
  return `ERR-${suffix}`;
}

export function normalizeErrorId(errorId?: string): string {
  if (errorId && /^ERR-[A-Z0-9]{4,8}$/i.test(errorId.trim())) {
    return errorId.trim().toUpperCase();
  }
  return generateErrorId();
}

export function sanitizeLogString(input: string, maxLength = 2000): string {
  const cleaned = input
    .replace(DATA_IMAGE_PATTERN, '[BASE64_IMAGE_REDACTED]')
    .replace(BEARER_PATTERN, '$1[REDACTED]')
    .replace(QUERY_SECRET_PATTERN, '$1[REDACTED]');

  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength)}... [TRUNCATED]`;
}

export function formatConciseStack(stack?: string, maxLines = 8): string | undefined {
  if (!stack) return undefined;
  const sanitized = sanitizeLogString(stack, 4000);
  const lines = sanitized
    .split('\n')
    .map((line) => line.trimEnd())
    .filter(Boolean);
  if (lines.length <= maxLines) return lines.join('\n');
  return `${lines.slice(0, maxLines).join('\n')}\n    ... (${lines.length - maxLines} more frames)`;
}

export function sanitizeMetadata(
  value: unknown,
  depth = 0,
  seen = new WeakSet<object>()
): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return sanitizeLogString(value, 1000);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (typeof value === 'bigint') return value.toString();
  if (value instanceof Error) {
    return {
      name: value.name,
      message: sanitizeLogString(value.message, 500),
    };
  }
  if (depth >= 4) return '[MAX_DEPTH]';

  if (typeof value === 'object') {
    if (seen.has(value)) return '[CIRCULAR]';
    seen.add(value);

    if (Array.isArray(value)) {
      return value.slice(0, 20).map((item) => sanitizeMetadata(item, depth + 1, seen));
    }

    const result: Record<string, unknown> = {};
    const entries = Object.entries(value as Record<string, unknown>).slice(0, 30);
    for (const [key, entryVal] of entries) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        result[key] = '[REDACTED]';
      } else {
        result[key] = sanitizeMetadata(entryVal, depth + 1, seen);
      }
    }
    return result;
  }

  return String(value);
}
