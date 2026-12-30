import type { PrismaClient } from '@prisma/client';

export const DEFAULT_PERIODS = [
  { id: 1, name: 'Period 1', startTime: '1:00 PM', endTime: '2:00 PM', sortOrder: 1 },
  { id: 2, name: 'Period 2', startTime: '2:00 PM', endTime: '3:00 PM', sortOrder: 2 },
  { id: 3, name: 'Period 3', startTime: '3:00 PM', endTime: '4:00 PM', sortOrder: 3 },
  { id: 4, name: 'Period 4', startTime: '4:00 PM', endTime: '5:00 PM', sortOrder: 4 },
  { id: 5, name: 'Period 5', startTime: '5:00 PM', endTime: '6:00 PM', sortOrder: 5 },
  { id: 6, name: 'Period 6', startTime: '6:00 PM', endTime: '7:00 PM', sortOrder: 6 },
] as const;

export const DEFAULT_BOOKS = [
  { name: 'MS Windows', slug: 'ms-windows', sortOrder: 1, writingMax: 40, practiceMax: 60 },
  { name: 'MS Word', slug: 'ms-word', sortOrder: 2, writingMax: 40, practiceMax: 60 },
  { name: 'MS Excel', slug: 'ms-excel', sortOrder: 3, writingMax: 0, practiceMax: 100 },
  { name: 'MS Access', slug: 'ms-access', sortOrder: 4, writingMax: 40, practiceMax: 60 },
  { name: 'MS PowerPoint', slug: 'ms-powerpoint', sortOrder: 5, writingMax: 40, practiceMax: 60 },
  { name: 'Computer Hardware', slug: 'computer-hardware', sortOrder: 6, writingMax: 100, practiceMax: 0 },
] as const;

type Db = Pick<PrismaClient, 'period' | 'book' | 'examBookConfig'>;

/** Periods 1–6 and six course books (required for student registration). */
export async function ensureReferenceData(db: Db): Promise<void> {
  for (const p of DEFAULT_PERIODS) {
    await db.period.upsert({
      where: { id: p.id },
      update: { name: p.name, startTime: p.startTime, endTime: p.endTime, sortOrder: p.sortOrder },
      create: { ...p },
    });
  }

  for (const b of DEFAULT_BOOKS) {
    const book = await db.book.upsert({
      where: { slug: b.slug },
      update: { name: b.name, sortOrder: b.sortOrder },
      create: { name: b.name, slug: b.slug, sortOrder: b.sortOrder },
    });
    await db.examBookConfig.upsert({
      where: { bookId: book.id },
      update: { writingMax: b.writingMax, practiceMax: b.practiceMax },
      create: { bookId: book.id, writingMax: b.writingMax, practiceMax: b.practiceMax },
    });
  }

  const periodCount = await db.period.count();
  const bookCount = await db.book.count();
  console.log(`[horseed] Reference data: ${periodCount} periods, ${bookCount} books`);
}