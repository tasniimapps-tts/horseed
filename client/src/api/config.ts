/**
 * Production (Docker/nginx): same origin, path /api → proxied to backend:4000.
 * Development: VITE_API_URL=/api with Vite proxy, or http://localhost:4000/api.
 */
export function getApiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  if (import.meta.env.PROD) return '/api';
  return 'http://localhost:4000/api';
}