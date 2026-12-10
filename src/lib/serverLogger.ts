import { appendFile, mkdir, readdir, stat, unlink } from 'fs/promises';
import path from 'path';
import {
  ESSENTIAL_LEVELS,
  ErrorLogInput,
  LogLevel,
  formatConciseStack,
  normalizeErrorId,
  sanitizeLogString,
  sanitizeMetadata,
} from '@/lib/errorLoggingShared';

export type { ErrorLogInput, LogLevel };

interface PersistedLogRecord {
  timestamp: string;
  errorId: string;
  level: LogLevel;
  source: string;
  route: string;
  userRole?: string;
  message: string;
  stack?: string;
  metadata?: Record<string, unknown>;
}

const LOG_DIR = path.join(process.cwd(), 'logs');
const RETENTION_DAYS = 14;
const RETENTION_MS = RETENTION_DAYS * 24 * 60 * 60 * 1000;
const PRUNE_COOLDOWN_MS = 60 * 60 * 1000;

const ANSI = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  brightRed: '\x1b[1m\x1b[31m',
  magenta: '\x1b[1m\x1b[35m',
  white: '\x1b[37m',
};

const LEVEL_COLORS: Record<LogLevel, string> = {
  FATAL: ANSI.brightRed,
  SECURITY: ANSI.magenta,
  ERROR: ANSI.red,
  WARN: ANSI.yellow,
};

let lastPruneTimestamp = 0;
let writeQueue: Promise<void> = Promise.resolve();

function getDateStamp(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getLogFilePath(date = new Date()): string {
  return path.join(LOG_DIR, `essential-${getDateStamp(date)}.log`);
}

function formatTerminalEntry(record: PersistedLogRecord): string {
  const levelColor = LEVEL_COLORS[record.level] || ANSI.red;
  const header = [
    `${ANSI.dim}[${record.timestamp}]${ANSI.reset}`,
    `${levelColor}[${record.level}]${ANSI.reset}`,
    `${ANSI.bold}${ANSI.cyan}[${record.errorId}]${ANSI.reset}`,
    `${ANSI.white}[${record.source}]${ANSI.reset}`,
    `${ANSI.dim}[${record.route}]${ANSI.reset}`,
    record.message,
  ].join(' ');

  const lines = [header];
  if (record.userRole) {
    lines.push(`  ${ANSI.dim}Role:${ANSI.reset} ${record.userRole}`);
  }
  if (record.metadata && Object.keys(record.metadata).length > 0) {
    lines.push(`  ${ANSI.dim}Meta:${ANSI.reset} ${JSON.stringify(record.metadata)}`);
  }
  if (record.stack) {
    const indentedStack = record.stack
      .split('\n')
      .map((line) => `  ${ANSI.dim}${line}${ANSI.reset}`)
      .join('\n');
    lines.push(indentedStack);
  }
  return `${lines.join('\n')}\n`;
}

async function pruneOldLogFiles(): Promise<void> {
  const now = Date.now();
  if (now - lastPruneTimestamp < PRUNE_COOLDOWN_MS) return;
  lastPruneTimestamp = now;

  try {
    const entries = await readdir(LOG_DIR);
    const cutoff = now - RETENTION_MS;

    await Promise.all(
      entries
        .filter((name) => /^essential-\d{4}-\d{2}-\d{2}\.log$/.test(name))
        .map(async (name) => {
          const fullPath = path.join(LOG_DIR, name);
          try {
            const info = await stat(fullPath);
            if (info.mtimeMs < cutoff) {
              await unlink(fullPath);
            }
          } catch {
            // Ignore race conditions when pruning stale log files
          }
        })
    );
  } catch {
    // Directory may not exist yet or cannot be read
  }
}

async function persistEssentialRecord(record: PersistedLogRecord): Promise<void> {
  if (process.env.ENABLE_FILE_LOGS === 'false') return;

  try {
    await mkdir(LOG_DIR, { recursive: true });
    await appendFile(getLogFilePath(), `${JSON.stringify(record)}\n`, 'utf8');
    await pruneOldLogFiles();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(
      `${ANSI.yellow}[WARN] [LOGGER] Failed writing essential log file: ${msg}${ANSI.reset}\n`
    );
  }
}

/**
 * Logs an error, fatal crash, security event, or warning on the server.
 * Prints immediately to stderr and persists essential entries (ERROR, FATAL, SECURITY)
 * as JSON Lines in `<project-root>/logs/essential-YYYY-MM-DD.log` when ENABLE_FILE_LOGS !== 'false'.
 */
export async function logServerError(input: ErrorLogInput): Promise<string> {
  const level: LogLevel = input.level ?? 'ERROR';
  const errorId = normalizeErrorId(input.errorId);
  const sanitizedMeta = input.metadata
    ? (sanitizeMetadata(input.metadata) as Record<string, unknown>)
    : undefined;

  const record: PersistedLogRecord = {
    timestamp: new Date().toISOString(),
    errorId,
    level,
    source: sanitizeLogString(input.source || 'SERVER', 64),
    route: sanitizeLogString(input.route || 'unknown', 256),
    ...(input.userRole ? { userRole: sanitizeLogString(input.userRole, 64) } : {}),
    message: sanitizeLogString(input.message || 'Unhandled server error', 1500),
    ...(input.stack ? { stack: formatConciseStack(input.stack) } : {}),
    ...(sanitizedMeta && Object.keys(sanitizedMeta).length > 0
      ? { metadata: sanitizedMeta }
      : {}),
  };

  process.stderr.write(formatTerminalEntry(record));

  const fileLogsEnabled = process.env.ENABLE_FILE_LOGS !== 'false';
  if (fileLogsEnabled && ESSENTIAL_LEVELS.has(level)) {
    writeQueue = writeQueue
      .then(() => persistEssentialRecord(record))
      .catch(() => {
        // Never allow log persistence failures to break request handling
      });
    await writeQueue;
  }

  return errorId;
}

/**
 * Helper to log an unknown Error or thrown value from server code.
 */
export async function captureServerException(
  error: unknown,
  context: Omit<ErrorLogInput, 'message' | 'stack'> = {}
): Promise<string> {
  const err = error instanceof Error ? error : new Error(String(error));
  return logServerError({
    ...context,
    level: context.level ?? 'ERROR',
    message: err.message || 'Unexpected server error',
    stack: err.stack,
  });
}
