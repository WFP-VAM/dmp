import { AxiosResponse } from 'axios';

import { isLoginResponse } from './authResponse';

export class AuthenticationError extends Error {}

const ACCESS_STORE_KEY = 'accessToken';

export const getAccessToken = () => localStorage.getItem(ACCESS_STORE_KEY);

export const hasAccessToken = (): boolean =>
  typeof window !== 'undefined' && Boolean(getAccessToken());

export const setAccessToken = (accessToken: string) =>
  localStorage.setItem(ACCESS_STORE_KEY, accessToken);

export const removeAccessToken = () =>
  localStorage.removeItem(ACCESS_STORE_KEY);

export const getAccessFromResponse = (response: AxiosResponse<unknown>) => {
  if (isLoginResponse(response.data)) {
    return response.data.token ?? response.data.access;
  }
  throw new AuthenticationError('No access token returned');
};
