export type Language = 'en' | 'hi';

export function text(language: Language, en: string, hi: string): string {
  return language === 'hi' ? hi : en;
}

/**
 * Resolves a public static asset path against Vite's configured base URL
 * so images work both at `/` (dev) and `/KhetSathi-Hub/` (GitHub Pages).
 */
export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim() || '';
  return raw.replace(/\/+$/, '');
}

export function resolveApiUrl(url: string): string {
  if (!url.startsWith('/')) return url;
  const baseUrl = getApiBaseUrl();
  return baseUrl ? `${baseUrl}${url}` : url;
}

type AuthTokenGetter = () => Promise<string | null> | string | null;
let _apiAuthTokenGetter: AuthTokenGetter | null = null;

export function setApiAuthTokenGetter(getter: AuthTokenGetter | null): void {
  _apiAuthTokenGetter = getter;
}

const CLIENT_ID_STORAGE_KEY = 'khetsathi-client-id';

export function getClientSessionId(): string {
  try {
    const existing = localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : `ks_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(CLIENT_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return 'ks_guest_session';
  }
}

export async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('x-khetsathi-client-id', getClientSessionId());
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (_apiAuthTokenGetter && !headers.has('Authorization')) {
    const token = await _apiAuthTokenGetter();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(resolveApiUrl(url), {
    ...init,
    headers,
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  const hasBody = response.status !== 204 && response.status !== 304 && response.headers.get('content-length') !== '0';
  const isJson = contentType.includes('application/json') || contentType.includes('+json');

  const data = hasBody && isJson ? await response.json().catch(() => null) : null;
  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : null) || `Request failed (${response.status})`;
    throw new Error(message);
  }
  if (hasBody && !isJson) {
    throw new Error(
      'Backend API returned an unexpected response instead of JSON. Please verify /api routing in your deployment.',
    );
  }
  if (hasBody && data === null) {
    throw new Error('Backend API returned an empty or unreadable JSON response.');
  }
  return data as T;
}
