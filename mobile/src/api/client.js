const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1')
  .replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest(path, { method = 'GET', token, body } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });

  if (response.status === 204) return null;

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const error = result?.error;
    throw new ApiError(
      error?.message || `Zahtjev nije uspio (${response.status}).`,
      response.status,
      error?.code,
      error?.details
    );
  }

  return result?.data;
}

export { API_BASE_URL };
