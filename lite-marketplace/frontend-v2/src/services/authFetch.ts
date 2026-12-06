import { auth } from '../firebase';

let installed = false;

/** Attach the current Firebase ID token only to same-origin API requests. */
export function installAuthFetch() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const original = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const target = new URL(url, window.location.origin);
    const isApi = target.origin === window.location.origin && target.pathname.startsWith('/api/');
    if (!isApi) return original(input, init);
    const token = await auth.currentUser?.getIdToken();
    const headers = new Headers(input instanceof Request ? input.headers : undefined);
    new Headers(init?.headers).forEach((value, key) => headers.set(key, value));
    if (token) headers.set('Authorization', 'Bearer ' + token);
    return original(input, { ...init, headers });
  };
}
