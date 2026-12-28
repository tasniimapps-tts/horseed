import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { ok, fail } from '../utils/response.js';
import { adminOnly } from '../middleware/auth.js';
import { defaultPermissions, type UserPermissions } from '../utils/permissions.js';

const router = Router();

router.get('/', adminOnly, async (_req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      permissions: true,
      createdAt: true,
    },
  });
  return ok(res, users);
});

const userSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2),
  password: z.string().min(6).optional(),
  role: z.nativeEnum(UserRole),
  permissions: z.record(z.array(z.enum(['read', 'create', 'update', 'delete']))).optional(),
});

router.post('/', adminOnly, async (req, res) => {
  const parsed = userSchema.extend({ password: z.string().min(6) }).safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid user data');
  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return fail(res, 409, 'Email already in use');
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const permissions =
    parsed.data.permissions ??
    (defaultPermissions(parsed.data.role) as UserPermissions);
  const user = await prisma.user.create({
    data: {
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      passwordHash,
      role: parsed.data.role,
      permissions,
    },
    select: { id: true, email: true, fullName: true, role: true, permissions: true },
  });
  return ok(res, user, 'User created');
});

router.put('/:id', adminOnly, async (req, res) => {
  const parsed = userSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid data');
  const data: {
    email?: string;
    fullName?: string;
    role?: UserRole;
    passwordHash?: string;
    permissions?: UserPermissions;
  } = {};
  if (parsed.data.email) data.email = parsed.data.email;
  if (parsed.data.fullName) data.fullName = parsed.data.fullName;
  if (parsed.data.role) data.role = parsed.data.role;
  if (parsed.data.password) data.passwordHash = await bcrypt.hash(parsed.data.password, 10);
  if (parsed.data.permissions) data.permissions = parsed.data.permissions as UserPermissions;
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data,
    select: { id: true, email: true, fullName: true, role: true, permissions: true },
  });
  return ok(res, user, 'User updated successfully');
});

router.delete('/:id', adminOnly, async (req, res) => {
  if (req.params.id === req.user!.userId) {
    return fail(res, 400, 'You cannot delete your own account');
  }
  await prisma.user.delete({ where: { id: req.params.id } });
  return ok(res, { deleted: true }, 'User deleted successfully');
});

export default router;