import { execSync } from 'node:child_process';

export async function prepareDatabase(): Promise<void> {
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
    console.error('[horseed] Database setup failed. Check DATABASE_URL and Postgres logs.');
    process.exit(1);
  }

  if (process.env.SEED_ON_START === 'true') {
    console.log('[horseed] SEED_ON_START=true — running seed...');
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
  if (!process.env.JWT_SECRET?.trim()) {
    console.error('');
    console.error('============================================================');
    console.error('  HORSEED: JWT_SECRET is missing');
    console.error('  Coolify → Environment Variables → add JWT_SECRET');
    console.error('  (openssl rand -hex 32), Save, Redeploy');
    console.error('============================================================');
    console.error('');
    process.exit(1);
  }
  if (!process.env.DATABASE_URL?.trim()) {
    console.error('[horseed] DATABASE_URL is not set.');
    process.exit(1);
  }
}