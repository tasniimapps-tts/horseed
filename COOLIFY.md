# Deploy Horseed on Coolify (Docker Compose)

## Backend "unhealthy" / `JWT_SECRET` not set

Deploy logs show:

`The "JWT_SECRET" variable is not set. Defaulting to a blank string.`

That usually means **`JWT_SECRET` is not in Coolify’s environment list** for this app (not only “missing in compose”).

### Fix (step by step)

1. Coolify → **Projects** → your project → **horseed** (Docker Compose resource).
2. Open **Environment Variables** (or **Configuration → Environment**).
3. Click **+ Add** and create **exactly**:

   | Key | Value |
   |-----|--------|
   | `DB_PASSWORD` | (strong password — you may already have this) |
   | `JWT_SECRET` | random string, e.g. `openssl rand -hex 32` |
   | `CLIENT_ORIGIN` | `https://your-domain.com` (no trailing slash) |

4. If you see **Is Build Variable?** / **Is Runtime Variable?** → turn **both ON** for `DB_PASSWORD` and `JWT_SECRET`.
5. Click **Save**.
6. **Redeploy** (use **Force rebuild** once after changing `docker-compose.yml`).

7. Open **Logs** → container **backend** (not only the deploy summary). You want:
   - `[horseed] Syncing database schema (prisma db push)...`
   - `Horseed API listening on port 4000`  
   First boot can take **1–3 minutes** (schema sync). The health check allows **3 minutes** before marking unhealthy.  
   If you see **JWT_SECRET is missing**, fix env vars in Coolify.

**DB password:** special characters are OK — the API URL-encodes `DB_PASSWORD` automatically.

**Deploy failed on “backend unhealthy”:** older compose waited for backend health before starting the frontend. Current compose starts the frontend when the backend **container starts**. Check **backend logs** if the site loads but login/API fails.

### Why compose was changed

Setting `JWT_SECRET: ${JWT_SECRET}` in `docker-compose.yml` makes Compose inject **empty** `JWT_SECRET` when the key is missing from the deploy `.env`, which **overrides** Coolify. The backend now loads secrets via `env_file: .env` instead.

## Other variables

| Name | Default |
|------|---------|
| `DB_NAME` | `horseed` |
| `DB_USER` | `postgres` |
| `SEED_ON_START` | `true` **once**, then `false` |
| `VITE_API_URL` | `/api` |

## Domain

Map your domain to the **frontend** service, port **80**.

## Coolify “503 — site not available”

This is **Coolify’s proxy**, not your login page. Usually the **frontend container never started nginx** (common if a startup script waited for the API and exited).

1. Coolify → **Logs** → **frontend** — confirm nginx is running, not crashing on startup.
2. Confirm the domain is assigned to **frontend** (port **80**), status **Running**.
3. **Redeploy** with **Force rebuild** after the latest compose changes (frontend must start even when the API is still syncing the DB).

After the site loads, test `https://your-domain/health` then login. API still starting may show **502** on `/api` briefly — wait for backend logs to show `Ready`.

## Login after seed

Set `SEED_ON_START=true`, redeploy once, then set back to `false`.

| Role | Email | Password |
|------|--------|----------|
| Admin | `admin@horseed.academy` | `Admin@2025` |
| Teacher | `teacher@horseed.academy` | `Teacher@2025` |

**401 Invalid email or password** with `admin@horseed.academy`:

1. **Restart backend** — on an empty database it auto-creates admin + teacher on startup.
2. Or set **`RESET_DEFAULT_ADMIN=true`**, redeploy once, login with `Admin@2025`, then set it back to `false`.
3. Or set **`SEED_ON_START=true`** for full seed (periods, books, batch), then `false`.

## Stale images

If logs say **Build step skipped**, run **Redeploy** with **Rebuild** after pushing new commits.