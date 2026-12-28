import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const PERIODS = [
  { name: 'Period 1', startTime: '1:00 PM', endTime: '2:00 PM', sortOrder: 1 },
  { name: 'Period 2', startTime: '2:00 PM', endTime: '3:00 PM', sortOrder: 2 },
  { name: 'Period 3', startTime: '3:00 PM', endTime: '4:00 PM', sortOrder: 3 },
  { name: 'Period 4', startTime: '4:00 PM', endTime: '5:00 PM', sortOrder: 4 },
  { name: 'Period 5', startTime: '5:00 PM', endTime: '6:00 PM', sortOrder: 5 },
  { name: 'Period 6', startTime: '6:00 PM', endTime: '7:00 PM', sortOrder: 6 },
];

const BOOKS = [
  { name: 'MS Windows', slug: 'ms-windows', sortOrder: 1, writingMax: 40, practiceMax: 60 },
  { name: 'MS Word', slug: 'ms-word', sortOrder: 2, writingMax: 40, practiceMax: 60 },
  { name: 'MS Excel', slug: 'ms-excel', sortOrder: 3, writingMax: 0, practiceMax: 100 },
  { name: 'MS Access', slug: 'ms-access', sortOrder: 4, writingMax: 40, practiceMax: 60 },
  { name: 'MS PowerPoint', slug: 'ms-powerpoint', sortOrder: 5, writingMax: 40, practiceMax: 60 },
  { name: 'Computer Hardware', slug: 'computer-hardware', sortOrder: 6, writingMax: 100, practiceMax: 0 },
];

async function clearDemoData() {
  await prisma.attendanceRecord.deleteMany();
  await prisma.studentBook.deleteMany();
  await prisma.student.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.academicBatch.deleteMany();
}

async function main() {
  await clearDemoData();

  const adminHash = await bcrypt.hash('Admin@2025', 10);
  const teacherHash = await bcrypt.hash('Teacher@2025', 10);

  await prisma.user.upsert({
    where: { email: 'admin@horseed.academy' },
    update: { role: UserRole.ADMIN, passwordHash: adminHash, fullName: 'System Admin' },
    create: {
      email: 'admin@horseed.academy',
      passwordHash: adminHash,
      fullName: 'System Admin',
      role: UserRole.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'teacher@horseed.academy' },
    update: { role: UserRole.TEACHER, passwordHash: teacherHash, fullName: 'Computer Teacher' },
    create: {
      email: 'teacher@horseed.academy',
      passwordHash: teacherHash,
      fullName: 'Computer Teacher',
      role: UserRole.TEACHER,
    },
  });

  await prisma.appSettings.upsert({
    where: { id: 1 },
    update: { studentIdNextSequence: 1 },
    create: {
      id: 1,
      academyName: 'Horseed Academy – For Science and Languages',
      academyAddress: 'Mogadishu, Somalia',
      studentIdPrefix: 'HA-CS',
      studentIdNextSequence: 1,
    },
  });

  for (const p of PERIODS) {
    await prisma.period.upsert({
      where: { id: p.sortOrder },
      update: { name: p.name, startTime: p.startTime, endTime: p.endTime, sortOrder: p.sortOrder },
      create: { id: p.sortOrder, ...p },
    });
  }

  for (const b of BOOKS) {
    const book = await prisma.book.upsert({
      where: { slug: b.slug },
      update: { name: b.name, sortOrder: b.sortOrder },
      create: { name: b.name, slug: b.slug, sortOrder: b.sortOrder },
    });
    await prisma.examBookConfig.upsert({
      where: { bookId: book.id },
      update: { writingMax: b.writingMax, practiceMax: b.practiceMax },
      create: { bookId: book.id, writingMax: b.writingMax, practiceMax: b.practiceMax },
    });
  }

  const year = new Date().getFullYear();
  await prisma.academicBatch.create({
    data: {
      name: `Computer Studies ${year}-${year + 1}`,
      startYear: year,
      endYear: year + 1,
      isActive: true,
    },
  });

  console.log('Seed complete (demo data cleared).');
  console.log('Admin: admin@horseed.academy / Admin@2025');
  console.log('Teacher: teacher@horseed.academy / Teacher@2025');
  console.log('Create Parent Liaison users from Settings → Users (admin only).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());