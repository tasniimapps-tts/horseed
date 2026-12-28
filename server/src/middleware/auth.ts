import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { UserRole } from '@prisma/client';
import { fail } from '../utils/response.js';

export type AuthUser = { userId: string; email: string; role: UserRole };

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return fail(res, 401, 'Authentication required');
  }
  const token = header.slice(7);
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET not configured');
    const payload = jwt.verify(token, secret) as AuthUser;
    req.user = payload;
    next();
  } catch {
    return fail(res, 401, 'Invalid or expired token');
  }
}

export function requireRoles(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return fail(res, 401, 'Authentication required');
    if (!roles.includes(req.user.role)) {
      return fail(res, 403, 'You do not have permission for this action');
    }
    next();
  };
}

/** Admin has full access; teacher for academic ops; liaison is attendance-only. */
export const staffOnly = requireRoles('ADMIN', 'TEACHER');
export const adminOnly = requireRoles('ADMIN');
export const liaisonOrStaff = requireRoles('ADMIN', 'TEACHER', 'PARENT_LIAISON');