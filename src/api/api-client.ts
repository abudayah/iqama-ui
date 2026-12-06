import { getConfig } from '../store/config-store';
import { getSessionState, setSessionState } from '../store/session-store';
import i18n from '../i18n';
import { NetworkError, AuthError, ApiError, ParseError } from './errors';

function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const prefix = `${name}=`;
  const match = document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return match ? decodeURIComponent(match.slice(prefix.length)) : undefined;
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit & { requiresAuth?: boolean },
): Promise<T> {
  const { baseUrl, apiKey } = getConfig();
  const { requiresAuth, ...fetchOptions } = options ?? {};
  const headers = new Headers(fetchOptions.headers);
  headers.set('Cache-Control', 'no-store');
  if (requiresAuth && apiKey) headers.set('x-api-key', apiKey);
  const method = (fetchOptions.method ?? 'GET').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfToken = getCookie('iqama_csrf');
    if (csrfToken) headers.set('x-csrf-token', csrfToken);
  }
  const session = getSessionState();
  if (
    path.startsWith('/api/v1/partner/admin/') &&
    session.principal?.role === 'PLATFORM_ADMIN' &&
    session.activeMasjidId
  ) {
    headers.set('x-masjid-id', String(session.activeMasjidId));
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...fetchOptions,
      headers,
      credentials: 'include',
    });
  } catch (err) {
    throw new NetworkError('Network request failed', err);
  }

  if (response.status === 401 || response.status === 403) {
    const isAdminRoute =
      path.startsWith('/api/v1/auth/') ||
      path.startsWith('/api/v1/partner/admin/') ||
      path.startsWith('/api/v1/platform/') ||
      path.startsWith('/api/v1/onboarding/') ||
      path.startsWith('/api/v1/mcp/oauth/');
    if (response.status === 401 && isAdminRoute) setSessionState(null);
    let message = `Authentication failed: ${response.status}`;
    try {
      const body = (await response.json()) as { message?: string };
      if (body.message) message = body.message;
    } catch {
      /* ignore parse errors on error responses */
    }
    throw new AuthError(response.status, message);
  }
  if (!response.ok) {
    let message = `API error: ${response.status}`;
    let code: string | undefined;
    let errors: { path: string; message: string }[] | undefined;
    try {
      const body = (await response.json()) as {
        message?: string;
        code?: string;
        errors?: { path: string; message: string }[];
      };
      if (body.message) message = body.message;
      if (typeof body.code === 'string') code = body.code;
      if (Array.isArray(body.errors)) errors = body.errors;
    } catch {
      /* ignore parse errors on error responses */
    }
    if (response.status === 429) message = i18n.t('api.tooManyRequests');
    throw new ApiError(response.status, message, code, errors);
  }
  if (response.status === 204) return undefined as T;
  const contentLength = response.headers.get('content-length');
  const contentType = response.headers.get('content-type');
  if (contentLength === '0' || !contentType || !contentType.includes('application/json'))
    return undefined as T;
  try {
    return (await response.json()) as T;
  } catch (err) {
    throw new ParseError('Failed to parse response JSON', err);
  }
}
