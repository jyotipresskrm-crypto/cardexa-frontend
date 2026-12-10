interface RequestInfoLike {
  path: string;
  method: string;
  headers: Record<string, string | string[] | undefined>;
}

interface ErrorContextLike {
  routerKind?: string;
  routePath?: string;
  routeType?: string;
  renderSource?: string;
}

const GLOBAL_HOOK_KEY = '__cardexaServerProcessHooksRegistered';

function mapRouteSource(routeType?: string, routerKind?: string): string {
  if (routeType === 'middleware') return 'MIDDLEWARE';
  if (routeType === 'route') return 'API_ROUTE';
  if (routeType === 'render') return 'SERVER_COMPONENT';
  if (routerKind) return `SERVER_${routerKind.toUpperCase()}`;
  return 'SERVER';
}

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const globalRef = globalThis as Record<string, unknown>;
    if (globalRef[GLOBAL_HOOK_KEY]) return;
    globalRef[GLOBAL_HOOK_KEY] = true;

    const { captureServerException } = await import('@/lib/serverLogger');

    process.on('unhandledRejection', (reason) => {
      void captureServerException(reason, {
        level: 'FATAL',
        source: 'INSTRUMENTATION',
        route: 'process:unhandledRejection',
      });
    });

    process.on('uncaughtException', (error) => {
      void captureServerException(error, {
        level: 'FATAL',
        source: 'INSTRUMENTATION',
        route: 'process:uncaughtException',
      });
    });
  }
}

export async function onRequestError(
  error: unknown,
  request: RequestInfoLike,
  context: ErrorContextLike
) {
  const err = error instanceof Error ? error : new Error(String(error));
  const source = mapRouteSource(context.routeType, context.routerKind);
  const route = context.routePath || request.path || 'unknown';

  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { logServerError } = await import('@/lib/serverLogger');
    await logServerError({
      level: 'ERROR',
      source,
      route,
      message: err.message || 'Unhandled server request error',
      stack: err.stack,
      metadata: {
        method: request.method,
        path: request.path,
        routeType: context.routeType,
        renderSource: context.renderSource,
      },
    });
  } else {
    console.error(`[ERROR] [${source}] [${route}] ${err.message}`);
  }
}
