import { Router } from 'express';
import { z } from 'zod';
import { ActivityType, ExamProgressStatus } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { ok, fail } from '../utils/response.js';
import {
  computeExamStatus,
  computeTotal,
  requiresPractice,
  requiresWriting,
} from '../utils/exam.js';

const router = Router();

router.get('/results', async (req, res) => {
  const { search, periodId, bookId, status, batchId } = req.query;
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
      ],
    },
    include: {
      period: true,
      batch: true,
      books: {
        include: { book: true },
        orderBy: { book: { sortOrder: 'asc' } },
        where: bookId ? { bookId: Number(bookId) } : undefined,
      },
    },
    orderBy: { fullName: 'asc' },
  });

  const rows = students
    .map((s) => {
      const books = s.books;
      const completed = books.filter((b) => b.status === ExamProgressStatus.COMPLETED).length;
      const pending = books.length - completed;
      const totalMarks = books.reduce((sum, b) => sum + (b.totalMarks ?? 0), 0);
      if (status && !books.some((b) => b.status === status)) return null;
      return {
        student: {
          id: s.id,
          studentId: s.studentId,
          fullName: s.fullName,
          period: s.period,
        },
        books,
        completedBooks: completed,
        pendingBooks: pending,
        totalMarks,
      };
    })
    .filter(Boolean);

  return ok(res, rows);
});

router.get('/student/:studentId/books', async (req, res) => {
  const books = await prisma.studentBook.findMany({
    where: { studentId: req.params.studentId },
    include: { book: { include: { examConfig: true } } },
    orderBy: { book: { sortOrder: 'asc' } },
  });
  return ok(res, books);
});

router.get('/student/:studentId/book/:bookId', async (req, res) => {
  const row = await prisma.studentBook.findUnique({
    where: {
      studentId_bookId: {
        studentId: req.params.studentId,
        bookId: Number(req.params.bookId),
      },
    },
    include: {
      book: { include: { examConfig: true } },
      student: true,
    },
  });
  if (!row?.book.examConfig) return fail(res, 404, 'Not found');
  return ok(res, row);
});

const marksSchema = z.object({
  writingMarks: z.number().int().min(0).optional().nullable(),
  practiceMarks: z.number().int().min(0).optional().nullable(),
  finalizeWriting: z.boolean().optional(),
  finalizePractice: z.boolean().optional(),
  finalizeAll: z.boolean().optional(),
});

router.put('/student/:studentId/book/:bookId', async (req, res) => {
  const studentId = req.params.studentId;
  const bookId = Number(req.params.bookId);
  const parsed = marksSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, 'Invalid marks');

  const row = await prisma.studentBook.findUnique({
    where: { studentId_bookId: { studentId, bookId } },
    include: { book: { include: { examConfig: true } }, student: true },
  });
  if (!row?.book.examConfig) return fail(res, 404, 'Not found');
  const config = row.book.examConfig;

  let writingMarks = row.writingMarks;
  let practiceMarks = row.practiceMarks;
  let writingFinalized = row.writingFinalized;
  let practiceFinalized = row.practiceFinalized;

  if (parsed.data.writingMarks !== undefined && parsed.data.writingMarks !== null) {
    if (!requiresWriting(config)) return fail(res, 400, 'Writing exam not applicable for this book');
    if (parsed.data.writingMarks > config.writingMax) {
      return fail(res, 400, `Writing marks cannot exceed ${config.writingMax}`);
    }
    writingMarks = parsed.data.writingMarks;
  }
  if (parsed.data.practiceMarks !== undefined && parsed.data.practiceMarks !== null) {
    if (!requiresPractice(config)) return fail(res, 400, 'Practice exam not applicable for this book');
    if (parsed.data.practiceMarks > config.practiceMax) {
      return fail(res, 400, `Practice marks cannot exceed ${config.practiceMax}`);
    }
    practiceMarks = parsed.data.practiceMarks;
  }

  if (parsed.data.finalizeWriting) writingFinalized = true;
  if (parsed.data.finalizePractice) practiceFinalized = true;
  if (parsed.data.finalizeAll) {
    writingFinalized = requiresWriting(config) ? true : writingFinalized;
    practiceFinalized = requiresPractice(config) ? true : practiceFinalized;
  }

  const status = computeExamStatus(
    config,
    writingMarks,
    practiceMarks,
    writingFinalized,
    practiceFinalized,
  );
  const totalMarks = computeTotal(config, writingMarks, practiceMarks);
  const completedAt = status === ExamProgressStatus.COMPLETED ? new Date() : null;

  const updated = await prisma.studentBook.update({
    where: { studentId_bookId: { studentId, bookId } },
    data: {
      writingMarks,
      practiceMarks,
      writingFinalized,
      practiceFinalized,
      status,
      totalMarks,
      completedAt,
    },
    include: { book: true },
  });

  await prisma.activityLog.create({
    data: {
      type:
        status === ExamProgressStatus.COMPLETED
          ? ActivityType.EXAM_COMPLETED
          : ActivityType.MARKS_ENTERED,
      message: `Examination marks entered for ${row.student.fullName} – ${row.book.name}`,
      metadata: { studentId, bookId, status },
    },
  });

  return ok(res, updated, 'Examination saved');
});

router.get('/print/:studentId', async (req, res) => {
  const student = await prisma.student.findUnique({
    where: { id: req.params.studentId },
    include: {
      period: true,
      books: {
        include: { book: { include: { examConfig: true } } },
        orderBy: { book: { sortOrder: 'asc' } },
      },
    },
  });
  if (!student) return fail(res, 404, 'Student not found');
  const settings = await prisma.appSettings.findFirst();
  return ok(res, { student, settings });
});

export default router;