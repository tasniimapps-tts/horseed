import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';
import { prisma } from './lib/prisma.js';

export const DEFAULT_ADMIN_EMAIL = 'admin@horseed.academy';
export const DEFAULT_ADMIN_PASSWORD = 'Admin@2025';
const DEFAULT_TEACHER_EMAIL = 'teacher@horseed.academy';
const DEFAULT_TEACHER_PASSWORD = 'Teacher@2025';

/** Ensure default admin/teacher exist (fresh DB, missing admin, or RESET_DEFAULT_ADMIN=true). */
export async function ensureBootstrapUsers(): Promise<void> {
  const reset = process.env.RESET_DEFAULT_ADMIN === 'true';
  const userCount = await prisma.user.count();
  const adminExists = await prisma.user.findUnique({ where: { email: DEFAULT_ADMIN_EMAIL } });
  const teacherExists = await prisma.user.findUnique({ where: { email: DEFAULT_TEACHER_EMAIL } });

  const needAdmin = reset || !adminExists || userCount === 0;
  const needTeacher = reset || !teacherExists || userCount === 0;

  if (!needAdmin && !needTeacher) {
    console.log(`[horseed] Users in database: ${userCount}`);
    return;
  }

  if (reset) {
    console.log('[horseed] RESET_DEFAULT_ADMIN=true — updating default account passwords');
  } else if (!adminExists) {
    console.log('[horseed] Default admin missing — creating bootstrap accounts');
  } else {
    console.log('[horseed] Empty database — creating default admin & teacher');
  }

  const adminHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);
  const teacherHash = await bcrypt.hash(DEFAULT_TEACHER_PASSWORD, 10);

  if (needAdmin) {
    await prisma.user.upsert({
      where: { email: DEFAULT_ADMIN_EMAIL },
      update: {
        passwordHash: adminHash,
        fullName: 'System Admin',
        role: UserRole.ADMIN,
      },
      create: {
        email: DEFAULT_ADMIN_EMAIL,
        passwordHash: adminHash,
        fullName: 'System Admin',
        role: UserRole.ADMIN,
      },
    });
  }

  if (needTeacher) {
    await prisma.user.upsert({
      where: { email: DEFAULT_TEACHER_EMAIL },
      update: {
        passwordHash: teacherHash,
        fullName: 'Computer Teacher',
        role: UserRole.TEACHER,
      },
      create: {
        email: DEFAULT_TEACHER_EMAIL,
        passwordHash: teacherHash,
        fullName: 'Computer Teacher',
        role: UserRole.TEACHER,
      },
    });
  }

  await prisma.appSettings.upsert({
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

  console.log(`[horseed] Login: ${DEFAULT_ADMIN_EMAIL} / ${DEFAULT_ADMIN_PASSWORD}`);
}