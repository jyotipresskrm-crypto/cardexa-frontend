import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { logServerError } from '@/lib/serverLogger';

export const runtime = 'nodejs';

const MAX_BODY_BYTES = 16 * 1024; // 16 KB cap

const LogPayloadSchema = z.object({
  errorId: z
    .string()
    .trim()
    .regex(/^ERR-[A-Z0-9]{4,8}$/i)
    .optional(),
  level: z.enum(['ERROR', 'FATAL', 'SECURITY', 'WARN']).optional().default('ERROR'),
  source: z.string().trim().min(1).max(64).optional().default('CLIENT'),
  message: z.string().trim().min(1).max(2000),
  stack: z.string().max(4000).optional(),
  route: z.string().trim().max(256).optional().default('unknown'),
  userRole: z.string().trim().max(64).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const contentLengthHeader = request.headers.get('content-length');
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
        return NextResponse.json(
          { ok: false, error: 'Log payload exceeds 16 KB limit' },
          { status: 413 }
        );
      }
    }

    const rawBody = await request.text();
    if (!rawBody || Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
      return NextResponse.json(
        {
          ok: false,
          error: !rawBody
            ? 'Empty request body'
            : 'Log payload exceeds 16 KB limit',
        },
        { status: !rawBody ? 400 : 413 }
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Malformed JSON payload' },
        { status: 400 }
      );
    }

    const validation = LogPayloadSchema.safeParse(parsedJson);
    if (!validation.success) {
      return NextResponse.json(
        { ok: false, error: 'Invalid log payload structure' },
        { status: 400 }
      );
    }

    const data = validation.data;
    const errorId = await logServerError({
      errorId: data.errorId,
      level: data.level,
      source: data.source,
      message: data.message,
      stack: data.stack,
      route: data.route,
      userRole: data.userRole,
      metadata: data.metadata,
    });

    return NextResponse.json({ ok: true, errorId }, { status: 200 });
  } catch (err) {
    const fallbackId = await logServerError({
      level: 'ERROR',
      source: 'API_ROUTE',
      route: '/api/logs',
      message:
        err instanceof Error ? err.message : 'Unexpected failure in /api/logs',
      stack: err instanceof Error ? err.stack : undefined,
    });

    return NextResponse.json(
      { ok: false, errorId: fallbackId, error: 'Failed to process log entry' },
      { status: 500 }
    );
  }
}
