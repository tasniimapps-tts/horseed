import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { ok, fail } from '../utils/response.js';
import { z } from 'zod';
import { validateExamConfig } from '../utils/exam.js';

const router = Router();

router.get('/', async (_req, res) => {
  const books = await prisma.book.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { examConfig: true },
  });
  return ok(res, books);
});

router.put('/:id/config', async (req, res) => {
  const bookId = Number(req.params.id);
  const schema = z.object({
    writingMax: z.number().int().min(0).max(100),
    practiceMax: z.number().int().min(0).max(100),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid config');

  const err = validateExamConfig(parsed.data.writingMax, parsed.data.practiceMax);
  if (err) return fail(res, 400, err);

  const config = await prisma.examBookConfig.upsert({
    where: { bookId },
    create: { bookId, ...parsed.data },
    update: parsed.data,
  });
  return ok(res, config, 'Examination configuration updated');
});

export default router;