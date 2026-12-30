import { execSync } from 'node:child_process';
import { ensureBootstrapUsers } from './bootstrapUsers.js';
import { prisma } from './lib/prisma.js';
import { ensureReferenceData } from './referenceData.js';

export function ensureDatabaseUrl(): void {
  if (process.env.DATABASE_URL?.trim()) return;

  const user = process.env.DB_USER ?? 'postgres';
  const password = process.env.DB_PASSWORD ?? '';
  const host = process.env.DB_HOST ?? 'postgres';
  const port = process.env.DB_PORT ?? '5432';
  const name = process.env.DB_NAME ?? 'horseed';

  if (!password) {
    console.error('[horseed] DATABASE_URL is missing and DB_PASSWORD is empty.');
    process.exit(1);
  }

  const encoded = encodeURIComponent(password);
  process.env.DATABASE_URL = `postgresql://${user}:${encoded}@${host}:${port}/${name}?schema=public`;
}

export async function prepareDatabase(): Promise<void> {
  ensureDatabaseUrl();

  if (process.env.SKIP_DB_SETUP === 'true') {
    console.log('[horseed] SKIP_DB_SETUP=true — skipping database sync');
    return;
  }

  const useMigrate = process.env.USE_MIGRATE === 'true';
  console.log(
    useMigrate
      ? '[horseed] Applying Prisma migrations (USE_MIGRATE=true)...'
      : '[horseed] Syncing database schema (prisma db push)...',
  );

  try {
    if (useMigrate) {
      execSync('npx prisma migrate deploy', { stdio: 'inherit', env: process.env });
    } else {
      execSync('npx prisma db push --skip-generate', { stdio: 'inherit', env: process.env });
    }
  } catch {
    console.error('[horseed] Database setup failed. Check DATABASE_URL / DB_PASSWORD and Postgres logs.');
    process.exit(1);
  }

  await ensureBootstrapUsers();
  await ensureReferenceData(prisma);

  if (process.env.SEED_ON_START === 'true') {
    console.log('[horseed] SEED_ON_START=true — running full seed...');
    try {
      execSync('npx prisma db seed', { stdio: 'inherit', env: process.env });
    } catch (e) {
      console.error('[horseed] Seed failed:', e);
      process.exit(1);
    }
  }
}

export function requireProductionSecrets(): void {
  if (process.env.NODE_ENV !== 'production') return;

  const jwtOk = Boolean(process.env.JWT_SECRET?.trim());
  console.log(`[horseed] JWT_SECRET configured: ${jwtOk ? 'yes' : 'NO'}`);

  if (!jwtOk) {
    console.error('');
    console.error('============================================================');
    console.error('  HORSEED: JWT_SECRET is missing');
    console.error('  Coolify → Environment Variables → add JWT_SECRET');
    console.error('  (openssl rand -hex 32), Save, Redeploy');
    console.error('============================================================');
    console.error('');
    process.exit(1);
  }

  ensureDatabaseUrl();
}