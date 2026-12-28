import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.attendanceRecord.deleteMany();
  await prisma.studentBook.deleteMany();
  await prisma.student.deleteMany();
  await prisma.activityLog.deleteMany();
  console.log('Student demo data cleared.');
}

main()
  .finally(() => prisma.$disconnect());