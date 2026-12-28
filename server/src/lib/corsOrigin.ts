import type { CorsOptions } from 'cors';

export function resolveCorsOrigin(): CorsOptions['origin'] {
  const raw = process.env.CLIENT_ORIGIN?.trim();
  if (raw) {
    const list = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (list.length === 1) return list[0];
    if (list.length > 1) return list;
  }
  if (process.env.NODE_ENV === 'production') {
    return true;
  }
  return 'http://localhost:5173';
}