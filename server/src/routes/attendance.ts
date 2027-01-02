import { Router } from 'express';
import { z } from 'zod';
import { ActivityType, AttendanceStatus } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { ok, fail } from '../utils/response.js';
import { isTodayAttendanceDate } from '../utils/attendanceDate.js';

const router = Router();

const entrySchema = z.object({
  studentId: z.string(),
  status: z.nativeEnum(AttendanceStatus),
  remarks: z.string().optional().nullable(),
});

router.get('/session', async (req, res) => {
  const dateStr = String(req.query.date ?? '');
  const periodId = Number(req.query.periodId);
  if (!dateStr || !periodId) return fail(res, 400, 'date and periodId required');
  const date = new Date(dateStr);
  date.setHours(0, 0, 0, 0);

  const students = await prisma.student.findMany({
    where: { periodId, status: 'ACTIVE' },
    orderBy: { fullName: 'asc' },
  });
  const records = await prisma.attendanceRecord.findMany({
    where: { date, periodId },
  });
  const byStudent = new Map(records.map((r) => [r.studentId, r]));

  const rows = students.map((s) => ({
    student: s,
    record: byStudent.get(s.id) ?? null,
  }));

  const summary = {
    total: students.length,
    present: records.filter((r) => r.status === 'PRESENT').length,
    absent: records.filter((r) => r.status === 'ABSENT').length,
    late: records.filter((r) => r.status === 'LATE').length,
    excused: records.filter((r) => r.status === 'EXCUSED').length,
  };

  return ok(res, { date: dateStr, periodId, rows, summary });
});

router.post('/session', async (req, res) => {
  const bodySchema = z.object({
    date: z.string(),
    periodId: z.number().int(),
    entries: z.array(entrySchema),
  });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid attendance payload');

  if (!isTodayAttendanceDate(parsed.data.date)) {
    return fail(res, 400, 'Attendance can only be saved for today.');
  }

  const date = new Date(parsed.data.date);
  date.setHours(0, 0, 0, 0);

  await prisma.$transaction(
    parsed.data.entries.map((e) =>
      prisma.attendanceRecord.upsert({
        where: {
          studentId_date_periodId: {
            studentId: e.studentId,
            date,
            periodId: parsed.data.periodId,
          },
        },
        create: {
          studentId: e.studentId,
          date,
          periodId: parsed.data.periodId,
          status: e.status,
          remarks: e.remarks ?? null,
        },
        update: {
          status: e.status,
          remarks: e.remarks ?? null,
        },
      }),
    ),
  );

  await prisma.activityLog.create({
    data: {
      type: ActivityType.ATTENDANCE_RECORDED,
      message: `Attendance recorded for Period ${parsed.data.periodId} on ${parsed.data.date}`,
      metadata: { periodId: parsed.data.periodId, date: parsed.data.date },
    },
  });

  return ok(res, { saved: parsed.data.entries.length }, 'Attendance saved');
});

router.get('/history', async (req, res) => {
  const { from, to, studentId, periodId, status } = req.query;
  const where: Record<string, unknown> = {};
  if (from || to) {
    where.date = {};
    if (from) (where.date as Record<string, Date>).gte = new Date(String(from));
    if (to) (where.date as Record<string, Date>).lte = new Date(String(to));
  }
  if (studentId) where.studentId = String(studentId);
  if (periodId) where.periodId = Number(periodId);
  if (status) where.status = status;

  const records = await prisma.attendanceRecord.findMany({
    where,
    include: {
      student: { select: { studentId: true, fullName: true } },
      period: true,
    },
    orderBy: [{ date: 'desc' }, { student: { fullName: 'asc' } }],
    take: 500,
  });
  return ok(res, records);
});

router.get('/report', async (req, res) => {
  const { from, to, studentId, periodId, status } = req.query;
  const where: Record<string, unknown> = {};
  if (from || to) {
    where.date = {};
    if (from) (where.date as Record<string, Date>).gte = new Date(String(from));
    if (to) (where.date as Record<string, Date>).lte = new Date(String(to));
  }
  if (studentId) where.studentId = String(studentId);
  if (periodId) where.periodId = Number(periodId);
  if (status) where.status = status;

  const records = await prisma.attendanceRecord.findMany({
    where,
    include: {
      student: true,
      period: true,
    },
    orderBy: { date: 'desc' },
  });

  const settings = await prisma.appSettings.findFirst();
  let percentage: number | null = null;
  if (studentId && records.length) {
    const present = records.filter(
      (r) =>
        r.status === 'PRESENT' ||
        (r.status === 'LATE' && settings?.attendanceLateCountsAsPresent),
    ).length;
    percentage = Math.round((present / records.length) * 100);
  }

  return ok(res, { records, percentage });
});

router.get('/parent-logs', async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const studentId = req.query.studentId ? String(req.query.studentId) : undefined;
  const records = await prisma.attendanceRecord.findMany({
    where: {
      parentCalledAt: { not: null },
      ...(studentId ? { studentId } : {}),
    },
    include: {
      student: {
        select: {
          studentId: true,
          fullName: true,
          parentPhone: true,
          batch: { select: { name: true } },
        },
      },
      period: true,
      parentCalledBy: { select: { fullName: true } },
    },
    orderBy: { parentCalledAt: 'desc' },
    take: limit,
  });
  return ok(res, records);
});

export default router;