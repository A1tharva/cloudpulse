const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options
    });
  } catch {
    throw new Error('Unable to reach CloudPulse API. Check that the server and MongoDB are running.');
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}

export const api = {
  list: (query = '') => request(`/incidents${query ? `?${query}` : ''}`),
  create: (incident) => request('/incidents', { method: 'POST', body: JSON.stringify(incident) }),
  update: (id, changes) => request(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(changes) }),
  remove: (id) => request(`/incidents/${id}`, { method: 'DELETE' })
};
