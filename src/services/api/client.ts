/**
 * CARDEXA Centralized API Service Client
 * --------------------------------------
 * Backend integration point for Node.js + Express.js + PostgreSQL REST API.
 * Currently operates in frontend mock mode when NEXT_PUBLIC_USE_MOCK_API !== 'false'.
 */

export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api/v1',
  useMockApi: process.env.NEXT_PUBLIC_USE_MOCK_API !== 'false',
};

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
  };
}

export interface RequestOptions extends RequestInit {
  idempotencyKey?: string;
  token?: string;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { idempotencyKey, token, headers, ...rest } = options;

  if (API_CONFIG.useMockApi) {
    return {
      success: false,
      error:
        'Frontend is running in mock preview mode. Connect a Node.js/Express backend and set NEXT_PUBLIC_USE_MOCK_API=false.',
      code: 'MOCK_MODE_ACTIVE',
    };
  }

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
        ...headers,
      },
      credentials: 'include',
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        error: payload?.message || `Request failed with status ${response.status}`,
        code: payload?.code || String(response.status),
      };
    }

    return {
      success: true,
      data: payload?.data ?? payload,
      meta: payload?.meta,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error occurred',
      code: 'NETWORK_ERROR',
    };
  }
}
