import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { ok, fail } from '../utils/response.js';
import { staffOnly } from '../middleware/auth.js';
import { routeParam } from '../utils/params.js';

const router = Router();

router.get('/', staffOnly, async (_req, res) => {
  const batches = await prisma.academicBatch.findMany({
    orderBy: { startYear: 'desc' },
    include: { _count: { select: { students: true } } },
  });
  return ok(res, batches);
});

router.post('/', staffOnly, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    startYear: z.number().int().min(2000).max(2100),
    endYear: z.number().int().optional().nullable(),
    isActive: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid batch data');
  const batch = await prisma.academicBatch.create({
    data: {
      name: parsed.data.name,
      startYear: parsed.data.startYear,
      endYear: parsed.data.endYear ?? null,
      isActive: parsed.data.isActive ?? true,
    },
  });
  return ok(res, batch, 'Academic batch created');
});

router.delete('/:id', staffOnly, async (req, res) => {
  const id = routeParam(req, 'id');
  const count = await prisma.student.count({ where: { batchId: id } });
  if (count > 0) return fail(res, 400, 'Cannot delete a batch that still has students');
  await prisma.academicBatch.delete({ where: { id } });
  return ok(res, { deleted: true }, 'Batch deleted successfully');
});

router.put('/:id', staffOnly, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2).optional(),
    startYear: z.number().int().optional(),
    endYear: z.number().int().nullable().optional(),
    isActive: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid data');
  const batch = await prisma.academicBatch.update({
    where: { id: routeParam(req, 'id') },
    data: parsed.data,
  });
  return ok(res, batch, 'Batch updated successfully');
});

export default router;