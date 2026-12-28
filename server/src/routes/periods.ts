import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { ok, fail } from '../utils/response.js';

const router = Router();

router.get('/', async (_req, res) => {
  const periods = await prisma.period.findMany({
    orderBy: { sortOrder: 'asc' },
    include: {
      _count: { select: { students: true } },
    },
  });
  return ok(res, periods);
});

router.get('/:id/students', async (req, res) => {
  const id = Number(req.params.id);
  const students = await prisma.student.findMany({
    where: { periodId: id },
    orderBy: { fullName: 'asc' },
  });
  return ok(res, students);
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const period = await prisma.period.findUnique({
    where: { id },
    include: {
      students: { orderBy: { fullName: 'asc' } },
      _count: { select: { students: true } },
    },
  });
  if (!period) return fail(res, 404, 'Period not found');
  return ok(res, period);
});

export default router;