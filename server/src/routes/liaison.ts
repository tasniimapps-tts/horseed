import { Router } from 'express';
import { z } from 'zod';
import { ActivityType, AttendanceStatus } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { ok, fail } from '../utils/response.js';
import { requireRoles } from '../middleware/auth.js';
import { routeParam } from '../utils/params.js';

const router = Router();
const liaisonOnly = requireRoles('PARENT_LIAISON', 'ADMIN');

/** Present + absent (and late/excused) for parent follow-up — liaison cannot see exams. */
router.get('/attendance', liaisonOnly, async (req, res) => {
  const dateStr = String(req.query.date ?? new Date().toISOString().slice(0, 10));
  const periodId = req.query.periodId ? Number(req.query.periodId) : undefined;
  const focus = String(req.query.focus ?? 'all'); // all | absent | needs_call

  const date = new Date(dateStr);
  date.setHours(0, 0, 0, 0);

  const records = await prisma.attendanceRecord.findMany({
    where: {
      date,
      ...(periodId ? { periodId } : {}),
      status: { in: ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'] },
      student: { status: 'ACTIVE' },
    },
    include: {
      student: {
        select: {
          id: true,
          studentId: true,
          fullName: true,
          parentPhone: true,
          period: { select: { name: true } },
          batch: { select: { name: true } },
        },
      },
      parentCalledBy: { select: { fullName: true } },
    },
    orderBy: { student: { fullName: 'asc' } },
  });

  let rows = records;
  if (focus === 'absent') {
    rows = records.filter((r) => r.status === 'ABSENT' || r.status === 'LATE');
  } else if (focus === 'needs_call') {
    rows = records.filter(
      (r) =>
        (r.status === 'ABSENT' || r.status === 'LATE') &&
        !r.parentCalledAt &&
        r.student.parentPhone,
    );
  }

  return ok(res, { date: dateStr, rows });
});

router.patch('/attendance/:recordId/parent-call', liaisonOnly, async (req, res) => {
  const schema = z.object({
    parentCallReason: z.string().min(2),
    parentCallNotes: z.string().optional().nullable(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Reason from parent call is required');

  const recordId = routeParam(req, 'recordId');
  const existing = await prisma.attendanceRecord.findUnique({
    where: { id: recordId },
    include: { student: true },
  });
  if (!existing) return fail(res, 404, 'Attendance record not found');
  if (existing.status !== 'ABSENT' && existing.status !== 'LATE' && existing.status !== 'EXCUSED') {
    return fail(res, 400, 'Parent call is only logged for absent, late, or excused students');
  }

  const updated = await prisma.attendanceRecord.update({
    where: { id: recordId },
    data: {
      parentCallReason: parsed.data.parentCallReason,
      parentCallNotes: parsed.data.parentCallNotes ?? null,
      parentCalledAt: new Date(),
      parentCalledById: req.user!.userId,
    },
    include: {
      student: true,
      parentCalledBy: { select: { fullName: true } },
    },
  });

  await prisma.activityLog.create({
    data: {
      type: ActivityType.PARENT_CALLED,
      message: `Parent contacted for ${updated.student.fullName}: ${parsed.data.parentCallReason}`,
      metadata: { recordId: existing.id, studentId: existing.studentId },
    },
  });

  return ok(res, updated, 'Parent call recorded');
});

router.get('/parent-logs', liaisonOnly, async (req, res) => {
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