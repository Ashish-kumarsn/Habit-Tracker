import AsyncStorage from '@react-native-async-storage/async-storage';

// 🔁 Replace with your PC's local IP (not localhost)
const BASE_URL = 'http://192.168.97.250:5000/api';

// ─────────────────────────────────────────────
// Core fetch wrapper
// Attaches Authorization header, parses JSON,
// and throws on non-2xx so callers can catch.
// ─────────────────────────────────────────────
const request = async (method, path, body = null, retry = true) => {
  const token = await AsyncStorage.getItem('@access_token');

  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const options = { method, headers };
  if (body !== null) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);

  // ── Auto-refresh on 401 ─────────────────────
  if (res.status === 401 && retry) {
    try {
      const refreshToken = await AsyncStorage.getItem('@refresh_token');
      const refreshRes   = await fetch(`${BASE_URL}/auth/refresh`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ refreshToken }),
      });

      if (!refreshRes.ok) throw new Error('Refresh failed');

      const data = await refreshRes.json();
      await AsyncStorage.setItem('@access_token',  data.accessToken);
      await AsyncStorage.setItem('@refresh_token', data.refreshToken);

      // Retry the original request once with the new token
      return request(method, path, body, false);
    } catch {
      await AsyncStorage.multiRemove(['@access_token', '@refresh_token']);
      throw new Error('Session expired. Please log in again.');
    }
  }

  // ── Parse response ──────────────────────────
  // Some endpoints (e.g. DELETE) return no body
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const message = json?.message || `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return { data: json, status: res.status };
};

// ─────────────────────────────────────────────
// Public API — matches axios instance interface
// so all callers (HabitContext, AuthContext etc.)
// work without any changes.
//
// Usage:
//   const { data } = await api.get('/habits')
//   const { data } = await api.post('/habits', { name })
//   const { data } = await api.put('/habits/123', { name })
//   await api.delete('/habits/123')
// ─────────────────────────────────────────────
const api = {
  get:    (path)               => request('GET',    path),
  post:   (path, body = null)  => request('POST',   path, body),
  put:    (path, body = null)  => request('PUT',    path, body),
  patch:  (path, body = null)  => request('PATCH',  path, body),
  delete: (path)               => request('DELETE', path),
};

export default api;