# syntax=docker/dockerfile:1

################################################################################
# base: shared by all stages.
################################################################################
FROM node:24-slim AS base
# node:24-slim ships with no libssl. Without it, Prisma can't detect which
# OpenSSL version to link against. Only the deps and builder stages need it
# (prisma generate, migrate).
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@10 --activate
WORKDIR /app

################################################################################
# deps: all dependencies, devDependencies included (next build type-checks
# and lints, and the dev stack runs `next dev` from this stage).
#
# SKIP_ENV_VALIDATION=1 tells src/lib/env.ts to skip its Zod validation.
# prisma.config.ts imports that module, so even `prisma generate` (run by
# postinstall) would otherwise need a real-looking DATABASE_URL. Real values
# come from the homelab stack at runtime, where this flag is never set.
################################################################################
FROM base AS deps

ENV SKIP_ENV_VALIDATION=1 \
    NODE_ENV=development

COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma
COPY prisma.config.ts ./
COPY src/lib/env.ts ./src/lib/env.ts

RUN pnpm install --frozen-lockfile

################################################################################
# builder: the full source tree and the Next.js build. Also the image the
# homelab `migrate` service runs, since it has the Prisma CLI and migrations.
################################################################################
FROM base AS builder

ENV SKIP_ENV_VALIDATION=1 \
    NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# .dockerignore excludes src/generated, so regenerate the client here
RUN pnpm exec prisma generate
RUN pnpm build

################################################################################
# runner: minimal production image. Standalone server output, static assets
# and public/. No node_modules, source or build tooling. Migrations are not
# run here; `prisma migrate deploy` is a separate step.
################################################################################
FROM node:24-slim AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME="0.0.0.0"

RUN groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
