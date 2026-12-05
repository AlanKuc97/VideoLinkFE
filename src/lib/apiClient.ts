'use client';

import { AuthTokenManager } from './authTokenManager';
import type { AccessToken } from './types';

const AUTH_PATH = '/authorization/';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** The backend's error code, such as ERR006. */
    readonly code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const request = (path: string, options: RequestInit) => {
  const headers = new Headers(options.headers);
  const token = AuthTokenManager.getAccessToken();

  if (token && !path.startsWith(AUTH_PATH)) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
};

let refreshing: Promise<boolean> | null = null;

const refreshAccessToken = async (): Promise<boolean> => {
  const refreshToken = AuthTokenManager.getRefreshToken();
  if (!refreshToken) return false;
  const response = await request(`${AUTH_PATH}v1/refresh-token`, {
    method: 'POST',
    body: JSON.stringify({ token: refreshToken }),
  });
  if (!response.ok) return false;
  const { token }: AccessToken = await response.json();
  AuthTokenManager.setTokens(token, refreshToken);
  return true;
};

const apiClient = async (path: string, options: RequestInit = {}) => {
  let response = await request(path, options);

  // A 401 from the auth endpoints means wrong credentials, not an expired session
  if (response.status === 401 && !path.startsWith(AUTH_PATH)) {
    // Concurrent requests share one refresh
    refreshing ??= refreshAccessToken().finally(() => {
      refreshing = null;
    });
    if (await refreshing) {
      response = await request(path, options);
    }
    if (response.status === 401) {
      AuthTokenManager.clearTokens();
      window.location.href = '/login';
      throw new ApiError(401, 'Your session has expired.');
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      error.message || error.detail || 'An API error occurred',
      error.code
    );
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
};

export default apiClient;
