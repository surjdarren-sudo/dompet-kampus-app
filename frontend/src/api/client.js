

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1';
const TOKEN_KEY = 'dk_token';

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    
  }
};

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN', details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}


export const newIdempotencyKey = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export async function request(path, { method = 'GET', body, query, headers = {} } = {}) {
  const url = new URL(`${BASE_URL}${path}`);
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  });

  const token = getToken();
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Tidak bisa terhubung ke server. Pastikan backend sudah berjalan.', {
      code: 'NETWORK_ERROR',
    });
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    
  }

  if (!res.ok || json?.success === false) {
   
    if (res.status === 401 && token) {
      setToken(null);
      window.dispatchEvent(new Event('dk:unauthorized'));
    }
    throw new ApiError(json?.error?.message ?? `Permintaan gagal (${res.status})`, {
      status: res.status,
      code: json?.error?.code,
      details: json?.error?.details,
    });
  }

  return json?.data;
}