import { Router } from 'express';
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { prisma } from '../lib/prisma.js';
import { ok } from '../utils/response.js';

const router = Router();

async function attendanceData(query: Record<string, string | undefined>) {
  const { from, to, studentId, periodId, status } = query;
  const where: Record<string, unknown> = {};
  if (from || to) {
    where.date = {};
    if (from) (where.date as Record<string, Date>).gte = new Date(from);
    if (to) (where.date as Record<string, Date>).lte = new Date(to);
  }
  if (studentId) where.studentId = studentId;
  if (periodId) where.periodId = Number(periodId);
  if (status) where.status = status;
  return prisma.attendanceRecord.findMany({
    where,
    include: { student: true, period: true },
    orderBy: { date: 'desc' },
  });
}

router.get('/attendance', async (req, res) => {
  const records = await attendanceData(req.query as Record<string, string>);
  return ok(res, records);
});

router.get('/examination', async (req, res) => {
  const batchId = req.query.batchId ? String(req.query.batchId) : undefined;
  const students = await prisma.student.findMany({
    where: batchId ? { batchId } : undefined,
    include: {
      period: true,
      batch: true,
      books: { include: { book: true }, orderBy: { book: { sortOrder: 'asc' } } },
    },
    orderBy: { fullName: 'asc' },
  });
  return ok(res, students);
});

router.get('/attendance/export', async (req, res) => {
  const format = String(req.query.format ?? 'xlsx');
  const records = await attendanceData(req.query as Record<string, string>);
  const settings = await prisma.appSettings.findFirst();

  if (format === 'pdf') {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="attendance-report.pdf"');
    const doc = new PDFDocument({ margin: 40 });
    doc.pipe(res);
    doc.fontSize(16).text(settings?.academyName ?? 'Horseed Academy', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text('Attendance Report', { align: 'center' });
    doc.moveDown();
    for (const r of records) {
      doc.fontSize(10).text(
        `${r.date.toISOString().slice(0, 10)} | ${r.student.studentId} | ${r.student.fullName} | ${r.period.name} | ${r.status}`,
      );
    }
    doc.end();
    return;
  }

  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Attendance');
  sheet.addRow(['Date', 'Student ID', 'Name', 'Period', 'Status', 'Remarks']);
  for (const r of records) {
    sheet.addRow([
      r.date.toISOString().slice(0, 10),
      r.student.studentId,
      r.student.fullName,
      r.period.name,
      r.status,
      r.remarks ?? '',
    ]);
  }
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader('Content-Disposition', 'attachment; filename="attendance-report.xlsx"');
  await wb.xlsx.write(res);
});

router.get('/examination/export', async (req, res) => {
  const format = String(req.query.format ?? 'xlsx');
  const students = await prisma.student.findMany({
    include: {
      period: true,
      books: { include: { book: true }, orderBy: { book: { sortOrder: 'asc' } } },
    },
    orderBy: { fullName: 'asc' },
  });

  if (format === 'pdf') {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="examination-report.pdf"');
    const doc = new PDFDocument({ margin: 40 });
    doc.pipe(res);
    doc.fontSize(16).text('Examination Report', { align: 'center' });
    doc.moveDown();
    for (const s of students) {
      doc.fontSize(11).text(`${s.studentId} – ${s.fullName} (${s.period.name})`);
      for (const b of s.books) {
        doc.fontSize(9).text(
          `  ${b.book.name}: ${b.totalMarks ?? '–'}/100 [${b.status}]`,
        );
      }
      doc.moveDown(0.5);
    }
    doc.end();
    return;
  }

  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Examination');
  sheet.addRow([
    'Student ID',
    'Name',
    'Period',
    'Book',
    'Writing',
    'Practice',
    'Total',
    'Status',
  ]);
  for (const s of students) {
    for (const b of s.books) {
      sheet.addRow([
        s.studentId,
        s.fullName,
        s.period.name,
        b.book.name,
        b.writingMarks ?? '',
        b.practiceMarks ?? '',
        b.totalMarks ?? '',
        b.status,
      ]);
    }
  }
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader('Content-Disposition', 'attachment; filename="examination-report.xlsx"');
  await wb.xlsx.write(res);
});

export default router;