import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { ok, fail } from '../utils/response.js';

const router = Router();

router.get('/', async (_req, res) => {
  const settings = await prisma.appSettings.findFirst();
  const teacher = await prisma.user.findFirst({
    select: { id: true, email: true, fullName: true },
  });
  return ok(res, { settings, teacher });
});

router.put('/academy', async (req, res) => {
  const schema = z.object({
    academyName: z.string().min(2),
    academyAddress: z.string(),
    academyPhone: z.string(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid data');
  const settings = await prisma.appSettings.upsert({
    where: { id: 1 },
    create: { id: 1, ...parsed.data },
    update: parsed.data,
  });
  return ok(res, settings);
});

router.put('/student-id', async (req, res) => {
  const schema = z.object({
    studentIdPrefix: z.string().min(2),
    studentIdNextSequence: z.number().int().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid data');
  const settings = await prisma.appSettings.update({
    where: { id: 1 },
    data: parsed.data,
  });
  return ok(res, settings);
});

router.put('/attendance', async (req, res) => {
  const schema = z.object({
    attendanceLateCountsAsPresent: z.boolean(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid data');
  const settings = await prisma.appSettings.update({
    where: { id: 1 },
    data: parsed.data,
  });
  return ok(res, settings);
});

router.put('/teacher', async (req, res) => {
  const schema = z.object({
    fullName: z.string().min(2).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid data');
  const user = await prisma.user.findFirst();
  if (!user) return fail(res, 404, 'Teacher not found');
  const data: { fullName?: string; email?: string; passwordHash?: string } = {};
  if (parsed.data.fullName) data.fullName = parsed.data.fullName;
  if (parsed.data.email) data.email = parsed.data.email;
  if (parsed.data.password) data.passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const updated = await prisma.user.update({ where: { id: user.id }, data });
  return ok(res, { id: updated.id, email: updated.email, fullName: updated.fullName });
});

export default router;