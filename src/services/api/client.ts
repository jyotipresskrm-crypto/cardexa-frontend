/**
 * CARDEXA Centralized API Service Client
 * --------------------------------------
 * Backend integration point for Node.js + Express.js + PostgreSQL REST API.
 * Currently operates in frontend preview mode when NEXT_PUBLIC_USE_MOCK_API !== 'false'.
 */
import { logClientError } from '@/lib/clientLogger';

export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api/v1',
  useMockApi: process.env.NEXT_PUBLIC_USE_MOCK_API !== 'false',
  logEndpoint: process.env.NEXT_PUBLIC_LOG_ENDPOINT || '/api/logs',
};

export interface ApiMeta {
  page?: number;
  pageSize?: number;
  total?: number;
  [key: string]: unknown;
}

export type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'MOCK_MODE_ACTIVE'
  | 'REQUEST_FAILED'
  | string;

export interface ApiSuccess<T> {
  success: true;
  status: number;
  data: T;
  meta?: ApiMeta;
}

export interface ApiError {
  success: false;
  status: number;
  error: string;
  code: ApiErrorCode;
  errorId?: string;
  details?: unknown;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface RequestOptions extends RequestInit {
  idempotencyKey?: string;
  autoIdempotency?: boolean;
  token?: string;
  skipAuthRedirect?: boolean;
}

interface RawEnvelope {
  message?: string;
  error?: string;
  code?: string;
  details?: unknown;
  data?: unknown;
  meta?: ApiMeta;
}

const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function resolveHeaders(
  options: Pick<RequestOptions, 'headers' | 'body' | 'token' | 'idempotencyKey' | 'autoIdempotency' | 'method'>
): Headers {
  const merged = new Headers(options.headers);
  const method = (options.method || 'GET').toUpperCase();
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  if (!isFormData && !merged.has('Content-Type')) {
    merged.set('Content-Type', 'application/json');
  }

  if (options.token && !merged.has('Authorization')) {
    merged.set('Authorization', `Bearer ${options.token}`);
  }

  const shouldAttachIdempotency =
    Boolean(options.idempotencyKey) ||
    (MUTATION_METHODS.has(method) && options.autoIdempotency !== false);

  if (shouldAttachIdempotency && !merged.has('Idempotency-Key')) {
    merged.set('Idempotency-Key', options.idempotencyKey || generateIdempotencyKey());
  }

  return merged;
}

function handleUnauthorizedRedirect(skipAuthRedirect?: boolean): void {
  if (typeof window === 'undefined') return;
  document.cookie = 'cardexa_session=; path=/; max-age=0; SameSite=Lax';
  if (!skipAuthRedirect && window.location.pathname !== '/login') {
    const nextPath = `${window.location.pathname}${window.location.search}`;
    const loginUrl =
      nextPath && nextPath !== '/'
        ? `/login?next=${encodeURIComponent(nextPath)}`
        : '/login';
    window.location.assign(loginUrl);
  }
}

function buildErrorEnvelope(
  status: number,
  endpoint: string,
  method: string,
  payload: RawEnvelope | null,
  skipAuthRedirect?: boolean
): ApiError {
  const rawMessage = payload?.message || payload?.error;

  if (status === 401) {
    handleUnauthorizedRedirect(skipAuthRedirect);
    return {
      success: false,
      status,
      error: rawMessage || 'Your session has expired. Please sign in again.',
      code: payload?.code || 'UNAUTHORIZED',
      details: payload?.details,
    };
  }

  if (status === 403) {
    return {
      success: false,
      status,
      error: rawMessage || 'Permission denied for this action.',
      code: payload?.code || 'FORBIDDEN',
      details: payload?.details,
    };
  }

  if (status === 409) {
    return {
      success: false,
      status,
      error: rawMessage || 'A conflicting or duplicate record already exists.',
      code: payload?.code || 'CONFLICT',
      details: payload?.details,
    };
  }

  if (status >= 500) {
    const serverMessage =
      rawMessage || `Server error occurred (HTTP ${status}). Please try again.`;
    const errorId =
      typeof window !== 'undefined'
        ? logClientError(new Error(serverMessage), {
            source: 'API_CLIENT',
            level: 'ERROR',
            metadata: {
              endpoint,
              method,
              status,
              code: payload?.code,
            },
          })
        : undefined;

    return {
      success: false,
      status,
      error: serverMessage,
      code: payload?.code || 'SERVER_ERROR',
      errorId,
      details: payload?.details,
    };
  }

  const defaultCode: ApiErrorCode =
    status === 404
      ? 'NOT_FOUND'
      : status === 400 || status === 422
        ? 'VALIDATION_ERROR'
        : 'REQUEST_FAILED';

  return {
    success: false,
    status,
    error: rawMessage || `Request failed with status ${status}`,
    code: payload?.code || defaultCode,
    details: payload?.details,
  };
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const {
    idempotencyKey,
    autoIdempotency = true,
    token,
    skipAuthRedirect = false,
    headers,
    ...rest
  } = options;

  const method = (rest.method || 'GET').toUpperCase();

  if (API_CONFIG.useMockApi) {
    return {
      success: false,
      status: 503,
      error:
        'Frontend is currently running in local preview mode. Set NEXT_PUBLIC_USE_MOCK_API=false once the backend server is connected.',
      code: 'MOCK_MODE_ACTIVE',
    };
  }

  const url = /^https?:\/\//i.test(endpoint)
    ? endpoint
    : `${API_CONFIG.baseUrl}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...rest,
      method,
      headers: resolveHeaders({
        headers,
        body: rest.body,
        token,
        idempotencyKey,
        autoIdempotency,
        method,
      }),
      credentials: 'include',
    });

    const payload =
      response.status === 204
        ? null
        : ((await response.json().catch(() => null)) as RawEnvelope | null);

    if (!response.ok) {
      return buildErrorEnvelope(
        response.status,
        endpoint,
        method,
        payload,
        skipAuthRedirect
      );
    }

    return {
      success: true,
      status: response.status,
      data: (payload && 'data' in payload ? payload.data : payload) as T,
      meta: payload?.meta,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Network connection failed';

    const errorId =
      typeof window !== 'undefined'
        ? logClientError(err, {
            source: 'API_CLIENT',
            level: 'ERROR',
            metadata: {
              endpoint,
              method,
              code: 'NETWORK_ERROR',
            },
          })
        : undefined;

    return {
      success: false,
      status: 0,
      error: message,
      code: 'NETWORK_ERROR',
      errorId,
    };
  }
}

export function apiGet<T>(
  endpoint: string,
  options?: Omit<RequestOptions, 'method' | 'body'>
) {
  return apiRequest<T>(endpoint, { ...options, method: 'GET' });
}

function sendMutation<T>(
  method: 'POST' | 'PUT' | 'PATCH',
  endpoint: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'method' | 'body'>
) {
  const serialized =
    body instanceof FormData || typeof body === 'string'
      ? body
      : body !== undefined
        ? JSON.stringify(body)
        : undefined;
  return apiRequest<T>(endpoint, { ...options, method, body: serialized });
}

export function apiPost<T>(
  endpoint: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'method' | 'body'>
) {
  return sendMutation<T>('POST', endpoint, body, options);
}

export function apiPut<T>(
  endpoint: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'method' | 'body'>
) {
  return sendMutation<T>('PUT', endpoint, body, options);
}

export function apiPatch<T>(
  endpoint: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'method' | 'body'>
) {
  return sendMutation<T>('PATCH', endpoint, body, options);
}

export function apiDelete<T>(
  endpoint: string,
  options?: Omit<RequestOptions, 'method'>
) {
  return apiRequest<T>(endpoint, { ...options, method: 'DELETE' });
}
