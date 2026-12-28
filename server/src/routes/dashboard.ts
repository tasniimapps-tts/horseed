import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { ok } from '../utils/response.js';
import { ExamProgressStatus, StudentStatus } from '@prisma/client';

const router = Router();

router.get('/', async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalStudents,
    activeStudents,
    todayAttendance,
    completedExams,
    pendingExams,
    periods,
    recentActivities,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.student.count({ where: { status: StudentStatus.ACTIVE } }),
    prisma.attendanceRecord.count({ where: { date: today } }),
    prisma.studentBook.count({ where: { status: ExamProgressStatus.COMPLETED } }),
    prisma.studentBook.count({
      where: { status: { in: [ExamProgressStatus.NOT_STARTED, ExamProgressStatus.IN_PROGRESS] } },
    }),
    prisma.period.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { students: true } } },
    }),
    prisma.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
  ]);

  const trend: { date: string; present: number; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const records = await prisma.attendanceRecord.findMany({
      where: { date },
      select: { status: true },
    });
    const present = records.filter((r) => r.status === 'PRESENT' || r.status === 'LATE').length;
    trend.push({
      date: date.toISOString().slice(0, 10),
      present,
      total: records.length,
    });
  }

  const periodOverview = periods.map((p) => ({
    id: p.id,
    name: p.name,
    startTime: p.startTime,
    endTime: p.endTime,
    studentCount: p._count.students,
  }));

  return ok(res, {
    summary: {
      totalStudents,
      activeStudents,
      todayAttendance,
      completedExaminations: completedExams,
      pendingExaminations: pendingExams,
    },
    attendanceTrend: trend,
    periodOverview,
    recentActivities,
    examProgress: { completed: completedExams, pending: pendingExams },
  });
});

export default router;