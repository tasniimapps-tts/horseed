import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { fail } from '../utils/response.js';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  console.error(err);
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return fail(res, 409, 'A record with this data already exists.', 'DUPLICATE_RECORD');
    }
    if (err.code === 'P2003') {
      return fail(
        res,
        400,
        'Invalid period or batch. Redeploy the backend so default periods and books are created.',
        'FOREIGN_KEY',
      );
    }
  }
  if (err instanceof Error) {
    return fail(res, 500, err.message);
  }
  return fail(res, 500, 'Unexpected server error');
}