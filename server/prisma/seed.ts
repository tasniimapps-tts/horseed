import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { ensureReferenceData } from '../src/referenceData.js';

const prisma = new PrismaClient();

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

  await ensureReferenceData(prisma);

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