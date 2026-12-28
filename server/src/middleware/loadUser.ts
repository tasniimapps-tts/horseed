import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { fail } from '../utils/response.js';

/** Ensures JWT role matches database (optional refresh on each request). */
export async function attachUserRole(req: Request, res: Response, next: NextFunction) {
  if (!req.user?.userId) return next();
  const dbUser = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: { role: true, email: true },
  });
  if (!dbUser) return fail(res, 401, 'User not found');
  req.user.role = dbUser.role;
  req.user.email = dbUser.email;
  next();
}