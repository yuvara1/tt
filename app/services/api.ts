import { toast } from "sonner";

/**
 * Lightweight fetch-based API client mirroring the KrishiSetu backend client.
 * Reference: https://github.com/yuvara1/KrishiSetu (src/services/api.js)
 *
 * Behaviour replicated:
 *  - baseURL from VITE_API_BASE_URL (fallback "/api")
 *  - Bearer token from localStorage attached to every request
 *  - 401 -> clear credentials + redirect to login (except logout/auth endpoints)
 *  - toast error with server message (except logout endpoint)
 */

export const API_BASE_URL =
  (import.meta as any).env?.VITE_API_BASE_URL || "/api";

const TOKEN_KEY = "ks_token";
const REFRESH_KEY = "ks_refresh_token";
const USER_KEY = "ks_user";

export const tokenStore = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  getRefreshToken: () => localStorage.getItem(REFRESH_KEY),
  setRefreshToken: (t: string) => localStorage.setItem(REFRESH_KEY, t),
  setUser: (u: unknown) => {
    try {
      if (u === undefined || u === null) {
        localStorage.removeItem(USER_KEY);
        return;
      }
      const str = JSON.stringify(u);
      if (typeof str === "string") localStorage.setItem(USER_KEY, str);
    } catch {
      // ignore storage errors
    }
  },
  getUser: <T = unknown>(): T | null => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    if (raw === "undefined" || raw === "null") return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

export type Query = Record<string, string | number | boolean | undefined>;

interface RequestOptions {
  /** Override / supply an explicit Authorization header (e.g. logout, refresh). */
  authToken?: string;
  /** Query string params. */
  params?: Query;
  /** Expect a binary blob response (e.g. invoice download). */
  blob?: boolean;
  /** Skip the global error toast. */
  silent?: boolean;
}

function buildUrl(path: string, params?: Query): string {
  const url = `${API_BASE_URL}${path}`;
  if (!params) return url;
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) search.append(k, String(v));
  });
  const qs = search.toString();
  return qs ? `${url}?${qs}` : url;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options: RequestOptions = {},
): Promise<T> {
  const isAuthEndpoint = path.startsWith("/auth/");
  const isLogout = path.startsWith("/auth/logout");

  const headers: Record<string, string> = {};
  if (!(body instanceof FormData)) headers["Content-Type"] = "application/json";

  const token = options.authToken ?? tokenStore.getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(buildUrl(path, options.params), {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    });
  } catch (networkErr) {
    if (!options.silent)
      toast.error("Network error. Please check your connection.");
    throw networkErr;
  }

  // Response interceptor behaviour.
  if (res.status === 401 && !isLogout && !isAuthEndpoint) {
    tokenStore.clear();
    if (typeof window !== "undefined") window.location.href = "/auth/login";
  }

  if (!res.ok) {
    let message = "Something went wrong";
    try {
      const data = await res.clone().json();
      message = (data as any)?.message || (data as any)?.error || message;
    } catch {
      /* non-JSON error body */
    }
    if (!isLogout && !options.silent) toast.error(message);
    throw new Error(message);
  }

  if (options.blob) return (await res.blob()) as unknown as T;
  if (res.status === 204) return undefined as unknown as T;

  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>("GET", path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("POST", path, body, options),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("PUT", path, body, options),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>("DELETE", path, undefined, options),
};

export default api;
