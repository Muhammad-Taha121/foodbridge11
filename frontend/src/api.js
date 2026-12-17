/* Tiny fetch helper. `credentials: 'include'` sends the httpOnly session cookie on every call. */
const BASE = '/api';

async function request(path, { method = 'GET', body } = {}) {
  try {
    const response = await fetch(`${BASE}${path}`, {
      method,
      credentials: 'include',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return { ok: false, error: data.error || `Request failed (${response.status}).` };
    return { ok: true, ...data };
  } catch {
    return { ok: false, error: 'Cannot reach the server. Is the backend running?' };
  }
}

export const apiGet = (path) => request(path);
export const apiPost = (path, body) => request(path, { method: 'POST', body });
export const apiPatch = (path, body) => request(path, { method: 'PATCH', body });
export const apiDelete = (path) => request(path, { method: 'DELETE' });
