const BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.fieldErrors = data.errors || {};
    throw err;
  }
  return data;
}

const toQuery = (params) => new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();

export const api = {
  list: (params = {}) => request(`/applications?${toQuery(params)}`),
  stats: () => request('/applications/stats'),
  create: (body) => request('/applications', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id) => request(`/applications/${id}`, { method: 'DELETE' }),
};
