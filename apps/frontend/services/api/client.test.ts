import axios, {
  AxiosAdapter,
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
  isAxiosError,
} from 'axios';

import { CustomError } from 'services/errors/custom-error';

import { ApiRoutes } from './apiRoutes';
import { getAccessToken, setAccessToken } from './auth/utils';
import { apiClient } from './client';

const toBase64Url = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

const makeToken = (name: string, expInSeconds: number) =>
  [
    toBase64Url({ alg: 'HS256', typ: 'JWT' }),
    toBase64Url({
      sub: name,
      exp: Math.floor(Date.now() / 1000) + expInSeconds,
    }),
    'signature',
  ].join('.');

type Call = { url: string | undefined; authorization: string | undefined };

/**
 * Minimal fake backend: accepts only the tokens listed in `validTokens`,
 * answers 401 otherwise, and issues `nextToken` on refresh.
 */
const createServer = () => {
  const state = {
    validTokens: new Set<string>(),
    nextToken: '',
    refreshStatus: 200,
    calls: [] as Call[],
  };

  const respond = (
    config: InternalAxiosRequestConfig,
    status: number,
    data: unknown,
  ): Promise<AxiosResponse> => {
    const response: AxiosResponse = {
      data,
      status,
      statusText: String(status),
      headers: {},
      config,
    };
    if (status >= 400) {
      return Promise.reject(
        new AxiosError(
          `Request failed with status code ${status}`,
          AxiosError.ERR_BAD_REQUEST,
          config,
          undefined,
          response,
        ),
      );
    }

    return Promise.resolve(response);
  };

  const adapter: AxiosAdapter = async config => {
    const authorization = config.headers.Authorization as string | undefined;
    state.calls.push({ url: config.url, authorization });
    // Let concurrent requests interleave like real network calls
    await new Promise(resolve => setTimeout(resolve, 0));

    if (config.url === ApiRoutes.refresh) {
      if (state.refreshStatus !== 200) {
        return respond(config, state.refreshStatus, {
          detail: 'refresh failed',
        });
      }
      state.validTokens.add(state.nextToken);

      return respond(config, 200, { access: state.nextToken });
    }
    if (config.url === ApiRoutes.logout) {
      return respond(config, 200, {});
    }

    const token = authorization?.replace('Bearer ', '');
    if (token === undefined || !state.validTokens.has(token)) {
      return respond(config, 401, { detail: 'unauthorized' });
    }

    return respond(config, 200, { url: config.url });
  };

  return { state, adapter };
};

const callsTo = (calls: Call[], url: string) =>
  calls.filter(call => call.url === url);

describe('apiClient authentication', () => {
  let server: ReturnType<typeof createServer>;
  const originalAdapter = axios.defaults.adapter;

  beforeEach(() => {
    localStorage.clear();
    server = createServer();
    apiClient.defaults.adapter = server.adapter;
    // The logout call in clearAuthState uses a fresh axios instance
    axios.defaults.adapter = server.adapter;
  });

  afterAll(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it('sends the stored token as a Bearer header', async () => {
    const token = makeToken('valid', 3600);
    server.state.validTokens.add(token);
    setAccessToken(token);

    const response = await apiClient.get(ApiRoutes.me);

    expect(response.status).toBe(200);
    expect(server.state.calls).toEqual([
      { url: ApiRoutes.me, authorization: `Bearer ${token}` },
    ]);
  });

  it('sends no Authorization header when no token is stored', async () => {
    await expect(apiClient.get(ApiRoutes.me)).rejects.toBeDefined();

    expect(callsTo(server.state.calls, ApiRoutes.me)[0]).toEqual({
      url: ApiRoutes.me,
      authorization: undefined,
    });
  });

  it('does not refresh a token the server still accepts, whatever the client clock says', async () => {
    // A client clock running ahead makes a valid token look expired locally
    const token = makeToken('looks-expired', -60);
    server.state.validTokens.add(token);
    setAccessToken(token);

    const response = await apiClient.get(ApiRoutes.me);

    expect(response.status).toBe(200);
    expect(callsTo(server.state.calls, ApiRoutes.refresh)).toHaveLength(0);
  });

  it('refreshes after a 401 and retries with the new token', async () => {
    const stale = makeToken('stale', -60);
    const fresh = makeToken('fresh', 3600);
    server.state.nextToken = fresh;
    setAccessToken(stale);

    const response = await apiClient.get(ApiRoutes.me);

    expect(response.status).toBe(200);
    expect(getAccessToken()).toBe(fresh);
    expect(server.state.calls).toEqual([
      { url: ApiRoutes.me, authorization: `Bearer ${stale}` },
      { url: ApiRoutes.refresh, authorization: undefined },
      { url: ApiRoutes.me, authorization: `Bearer ${fresh}` },
    ]);
  });

  it('refreshes once for concurrent 401s', async () => {
    const fresh = makeToken('fresh', 3600);
    server.state.nextToken = fresh;
    setAccessToken(makeToken('stale', -60));

    const responses = await Promise.all([
      apiClient.get(ApiRoutes.me),
      apiClient.get(ApiRoutes.forms),
      apiClient.get(ApiRoutes.users),
    ]);

    expect(responses.map(response => response.status)).toEqual([200, 200, 200]);
    expect(callsTo(server.state.calls, ApiRoutes.refresh)).toHaveLength(1);
  });

  it('clears the session and raises an authentication error when refresh fails', async () => {
    server.state.refreshStatus = 401;
    setAccessToken(makeToken('stale', -60));

    const error = await apiClient
      .get(ApiRoutes.me)
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(CustomError);
    expect((error as CustomError).name).toBe('authentication');
    expect(getAccessToken()).toBeNull();
    expect(callsTo(server.state.calls, ApiRoutes.logout)).toHaveLength(1);
    expect(callsTo(server.state.calls, ApiRoutes.refresh)).toHaveLength(1);
  });

  it('keeps the session when refresh fails with a server error', async () => {
    server.state.refreshStatus = 503;
    const stale = makeToken('stale', -60);
    setAccessToken(stale);

    const error = await apiClient
      .get(ApiRoutes.me)
      .catch((caught: unknown) => caught);

    expect(error).not.toBeInstanceOf(CustomError);
    expect(isAxiosError(error) && error.response?.status).toBe(503);
    expect(getAccessToken()).toBe(stale);
    expect(callsTo(server.state.calls, ApiRoutes.logout)).toHaveLength(0);
  });
});
