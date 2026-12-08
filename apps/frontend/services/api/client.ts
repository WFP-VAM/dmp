import { create, isAxiosError } from 'axios';
import createAuthRefreshInterceptor, {
  AxiosAuthRefreshRequestConfig,
} from 'axios-auth-refresh';

import { env } from 'services/env';
import { CustomError } from 'services/errors/custom-error';

import { ApiRoutes } from './apiRoutes';
import {
  AuthenticationError,
  getAccessFromResponse,
  getAccessToken,
  removeAccessToken,
  setAccessToken,
} from './auth/utils';

export const apiBaseUrl = env('NEXT_PUBLIC_API_BASE_URL');

// Request timeout: 30 seconds
const REQUEST_TIMEOUT_MS = 30000;

export const apiClient = create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Only attach the stored token. The server decides whether it is still valid:
// an expired token gets a 401, which the refresh interceptor below handles.
apiClient.interceptors.request.use(
  config => {
    const access = getAccessToken();
    if (access !== null) {
      config.headers.Authorization = `Bearer ${access}`;
    }

    return config;
  },
  undefined,
  {
    runWhen: config =>
      config.url !== ApiRoutes.refresh &&
      config.url !== ApiRoutes.login &&
      config.url !== ApiRoutes.logout,
  },
);

/**
 * Clears authentication state (localStorage + cookie via logout endpoint)
 * This is called when refresh fails to prevent infinite loops with stale cookies
 */
const clearAuthState = async (): Promise<void> => {
  // Clear localStorage immediately
  removeAccessToken();

  // Try to clear the refresh token cookie via logout endpoint
  // Use a separate axios instance to avoid interceptor loops
  const logoutClient = create({
    baseURL: apiBaseUrl,
    withCredentials: true,
    timeout: 5000, // Shorter timeout for logout
  });

  try {
    await logoutClient.post<unknown>(ApiRoutes.logout);
  } catch {
    // Ignore errors - cookie might already be cleared or server unreachable
    // The important part is we cleared localStorage
  }
};

const REJECTED_REFRESH_STATUSES = [400, 401];

const isRejectedRefresh = (error: unknown): boolean =>
  error instanceof AuthenticationError ||
  (isAxiosError(error) &&
    REJECTED_REFRESH_STATUSES.includes(error.response?.status ?? 0));

// axios-auth-refresh shares one refresh call between concurrent 401s.
const refreshToken = async (): Promise<void> => {
  const options: AxiosAuthRefreshRequestConfig = { skipAuthRefresh: true };

  try {
    const response = await apiClient.post<unknown>(
      ApiRoutes.refresh,
      undefined,
      options,
    );
    setAccessToken(getAccessFromResponse(response));
  } catch (error) {
    // Network errors, timeouts and 5xx say nothing about the session: keep the
    // refresh cookie and let SWR decide whether to retry.
    if (!isRejectedRefresh(error)) {
      throw error;
    }

    // The refresh token itself was rejected: clear auth state so a stale
    // cookie cannot cause refresh loops, and let AuthContext redirect to login.
    await clearAuthState();
    throw new CustomError('authentication', 'invalid-token');
  }
};

createAuthRefreshInterceptor(apiClient, async () => await refreshToken(), {
  statusCodes: [401],
});
