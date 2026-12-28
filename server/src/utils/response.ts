import type { Response } from 'express';

export function ok<T>(res: Response, data: T, message?: string) {
  return res.json({ data, error: null, message: message ?? null });
}

export function fail(res: Response, status: number, message: string, error?: string) {
  return res.status(status).json({ data: null, error: error ?? message, message });
}