import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { fail } from '../utils/response.js';
import { can, type ModuleKey, type PermissionAction } from '../utils/permissions.js';

export function requirePermission(module: ModuleKey, action: PermissionAction) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return fail(res, 401, 'Authentication required');
    if (req.user.role === 'ADMIN') return next();
    const dbUser = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { role: true, permissions: true },
    });
    if (!dbUser) return fail(res, 401, 'User not found');
    const custom = dbUser.permissions as Record<string, string[]> | null;
    if (!can(dbUser.role, custom, module, action)) {
      return fail(res, 403, `Missing permission: ${module}.${action}`);
    }
    next();
  };
}