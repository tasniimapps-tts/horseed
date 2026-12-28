# Horseed API — Express + Prisma + PostgreSQL
# Build:  docker build -t horseed-api ./server
# Dev:    docker build --target development -t horseed-api-dev ./server

FROM node:20-bookworm-slim AS base
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./

FROM base AS development
RUN npm install
COPY . .
RUN npx prisma generate
ENV NODE_ENV=development
ENV PORT=4000
EXPOSE 4000
CMD ["sh", "-c", "npx prisma migrate deploy && npm run dev"]

FROM base AS production
ENV PORT=4000
RUN npm ci
COPY . .
RUN npx prisma generate \
  && npm run build \
  && addgroup --system nodeapp \
  && adduser --system --ingroup nodeapp nodeapp \
  && chown -R nodeapp:nodeapp /app
ENV NODE_ENV=production
USER nodeapp
EXPOSE 4000
HEALTHCHECK --interval=15s --timeout=5s --retries=5 --start-period=40s \
  CMD node -e "fetch('http://127.0.0.1:4000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["sh", "-c", "npx prisma migrate deploy && if [ \"$SEED_ON_START\" = \"true\" ]; then npx prisma db seed; fi && node dist/index.js"]