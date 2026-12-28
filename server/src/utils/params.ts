import type { Request } from 'express';

/** Express 5 route params may be string | string[]. */
export function routeParam(req: Request, key: string): string {
  const v = req.params[key];
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v[0] ?? '';
  return '';
}