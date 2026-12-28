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

7. Open **Logs** → container **backend**. You want:
   - `[horseed] Running database migrations...`
   - `[horseed] Starting API...`  
   If you see the big **JWT_SECRET is missing** box, the variable is still not reaching the container — double-check the key name is `JWT_SECRET` (all caps, underscore).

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

## Login after seed

`admin@horseed.academy` / `Admin@2025`

## Stale images

If logs say **Build step skipped**, run **Redeploy** with **Rebuild** after pushing new commits.