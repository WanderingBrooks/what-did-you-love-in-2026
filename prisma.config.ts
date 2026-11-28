import { defineConfig } from 'prisma/config';
import { env } from './src/lib/env';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    // Fills a dev database with sample people. Never run against prod.
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env.DATABASE_URL,
  },
});
