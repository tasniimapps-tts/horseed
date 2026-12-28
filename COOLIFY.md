# Deploy Horseed on Coolify (Docker Compose)

## Why backend shows "unhealthy"

If logs contain:

`The "JWT_SECRET" variable is not set`

the API **never starts**. Fix: add the variables below in Coolify, **Save**, then **Redeploy**.

Open **backend** container logs in Coolify — you should see a boxed message if `JWT_SECRET` is missing.

## Environment variables (required)

In Coolify → your Docker Compose resource → **Environment Variables**:

| Name | Example | Notes |
|------|---------|--------|
| `DB_PASSWORD` | long random password | Postgres + `DATABASE_URL` |
| `JWT_SECRET` | run `openssl rand -hex 32` | **Required at runtime** |
| `CLIENT_ORIGIN` | `https://your-domain.com` | Exact URL in the browser (CORS) |

Optional:

| Name | Default |
|------|---------|
| `DB_NAME` | `horseed` |
| `DB_USER` | `postgres` |
| `SEED_ON_START` | `true` **once**, then `false` |
| `VITE_API_URL` | `/api` (leave default) |

If Coolify has **Available at Buildtime** and **Available at Runtime**, enable **both** for `DB_PASSWORD` and `JWT_SECRET`.

## Domain

Attach your domain to the **frontend** service, port **80**.

## After first successful deploy

Login: `admin@horseed.academy` / `Admin@2025` (only if `SEED_ON_START=true` ran once).

## Force rebuild

If Coolify says "Build step skipped" but you changed code, use **Redeploy** with **Rebuild** / clear cache so images refresh.