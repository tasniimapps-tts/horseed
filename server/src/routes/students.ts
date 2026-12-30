import { Router } from 'express';
import { z } from 'zod';
import { ActivityType, Gender, Prisma, StudentStatus } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { ok, fail } from '../utils/response.js';
import { adminOnly, staffOnly } from '../middleware/auth.js';
import { routeParam } from '../utils/params.js';

const router = Router();
router.use(staffOnly);

const studentSchema = z.object({
  fullName: z.string().min(2),
  gender: z.nativeEnum(Gender),
  phone: z.string().optional().nullable(),
  parentPhone: z.string().optional().nullable(),
  batchId: z.string().min(1),
  periodId: z.number().int().min(1).max(6),
  registrationDate: z.string(),
  status: z.nativeEnum(StudentStatus).optional(),
});

async function nextStudentId(tx: Prisma.TransactionClient) {
  await tx.appSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      academyName: 'Horseed Academy – For Science and Languages',
      academyAddress: 'Mogadishu, Somalia',
      studentIdPrefix: 'HA-CS',
      studentIdNextSequence: 1,
    },
  });
  const settings = await tx.appSettings.update({
    where: { id: 1 },
    data: { studentIdNextSequence: { increment: 1 } },
  });
  const seq = settings.studentIdNextSequence - 1;
  return `${settings.studentIdPrefix}-${String(seq).padStart(4, '0')}`;
}

router.get('/', async (req, res) => {
  const { search, periodId, status, batchId } = req.query;
  const students = await prisma.student.findMany({
    where: {
      AND: [
        search
          ? {
              OR: [
                { fullName: { contains: String(search), mode: 'insensitive' } },
                { studentId: { contains: String(search), mode: 'insensitive' } },
              ],
            }
          : {},
        periodId ? { periodId: Number(periodId) } : {},
        batchId ? { batchId: String(batchId) } : {},
        status ? { status: status as StudentStatus } : {},
      ],
    },
    include: { period: true, batch: true },
    orderBy: { createdAt: 'desc' },
  });
  return ok(res, students);
});

router.get('/:id/profile', async (req, res) => {
  const student = await prisma.student.findUnique({
    where: { id: routeParam(req, 'id') },
    include: {
      period: true,
      batch: true,
      books: { include: { book: { include: { examConfig: true } } }, orderBy: { book: { sortOrder: 'asc' } } },
    },
  });
  if (!student) return fail(res, 404, 'Student not found');

  const records = await prisma.attendanceRecord.findMany({
    where: { studentId: student.id },
  });
  const settings = await prisma.appSettings.findFirst();
  const presentCount = records.filter(
    (r) =>
      r.status === 'PRESENT' ||
      (r.status === 'LATE' && settings?.attendanceLateCountsAsPresent),
  ).length;
  const absent = records.filter((r) => r.status === 'ABSENT').length;
  const late = records.filter((r) => r.status === 'LATE').length;
  const pct = records.length ? Math.round((presentCount / records.length) * 100) : 0;

  return ok(res, {
    student,
    attendanceSummary: {
      totalSessions: records.length,
      present: presentCount,
      absent,
      late,
      percentage: pct,
    },
  });
});

router.get('/:id', async (req, res) => {
  const student = await prisma.student.findUnique({
    where: { id: routeParam(req, 'id') },
    include: {
      period: true,
      batch: true,
      books: { include: { book: { include: { examConfig: true } } }, orderBy: { book: { sortOrder: 'asc' } } },
    },
  });
  if (!student) return fail(res, 404, 'Student not found');
  return ok(res, student);
});

router.post('/', async (req, res) => {
  const parsed = studentSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, parsed.error.issues[0]?.message ?? 'Invalid data');

  const batch = await prisma.academicBatch.findUnique({ where: { id: parsed.data.batchId } });
  if (!batch) return fail(res, 400, 'Academic batch not found');

  const period = await prisma.period.findUnique({ where: { id: parsed.data.periodId } });
  if (!period) {
    return fail(res, 400, 'That period does not exist yet. Redeploy the backend or set SEED_ON_START=true once.');
  }

  const books = await prisma.book.findMany({ orderBy: { sortOrder: 'asc' } });
  if (books.length === 0) {
    return fail(
      res,
      400,
      'Exam books are not set up yet. Redeploy the backend or set SEED_ON_START=true once.',
    );
  }
  const created = await prisma.$transaction(async (tx) => {
    const studentId = await nextStudentId(tx);
    const student = await tx.student.create({
      data: {
        studentId,
        fullName: parsed.data.fullName,
        gender: parsed.data.gender,
        phone: parsed.data.phone ?? null,
        parentPhone: parsed.data.parentPhone ?? null,
        batchId: parsed.data.batchId,
        periodId: parsed.data.periodId,
        registrationDate: new Date(parsed.data.registrationDate),
        status: parsed.data.status ?? StudentStatus.ACTIVE,
        books: {
          create: books.map((b) => ({ bookId: b.id })),
        },
      },
      include: { period: true, batch: true },
    });
    await tx.activityLog.create({
      data: {
        type: ActivityType.STUDENT_REGISTERED,
        message: `Student registered: ${student.fullName} (${student.studentId}) — ${batch.name}`,
        metadata: { studentId: student.id, batchId: batch.id },
      },
    });
    return student;
  });

  return ok(res, created, 'Student registered successfully');
});

router.put('/:id', async (req, res) => {
  const parsed = studentSchema.partial().safeParse(req.body);
  if (!parsed.success) return fail(res, 400, parsed.error.issues[0]?.message ?? 'Invalid data');

  const studentId = routeParam(req, 'id');
  const existing = await prisma.student.findUnique({ where: { id: studentId } });
  if (!existing) return fail(res, 404, 'Student not found');

  if (parsed.data.batchId) {
    const batch = await prisma.academicBatch.findUnique({ where: { id: parsed.data.batchId } });
    if (!batch) return fail(res, 400, 'Academic batch not found');
  }
  if (parsed.data.periodId) {
    const period = await prisma.period.findUnique({ where: { id: parsed.data.periodId } });
    if (!period) return fail(res, 400, 'That period does not exist');
  }

  const data: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.registrationDate) {
    data.registrationDate = new Date(parsed.data.registrationDate);
  }
  const student = await prisma.student.update({
    where: { id: studentId },
    data,
    include: { period: true, batch: true },
  });
  return ok(res, student, 'Student updated successfully');
});

router.patch('/:id/period', async (req, res) => {
  const periodId = z.number().int().min(1).max(6).parse(req.body.periodId);
  const student = await prisma.student.update({
    where: { id: routeParam(req, 'id') },
    data: { periodId },
    include: { period: true, batch: true },
  });
  return ok(res, student, 'Student period updated');
});

router.delete('/:id', adminOnly, async (req, res) => {
  const studentId = routeParam(req, 'id');
  const existing = await prisma.student.findUnique({ where: { id: studentId } });
  if (!existing) return fail(res, 404, 'Student not found');
  await prisma.student.delete({ where: { id: studentId } });
  return ok(res, { deleted: true }, 'Student deleted successfully');
});

router.patch('/:id/status', async (req, res) => {
  const status = z.nativeEnum(StudentStatus).parse(req.body.status);
  const student = await prisma.student.update({
    where: { id: routeParam(req, 'id') },
    data: { status },
    include: { batch: true },
  });
  return ok(res, student);
});

export default router;