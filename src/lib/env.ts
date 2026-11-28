import 'dotenv/config';

import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.url(),
  NODE_ENV: z.enum(['development', 'production', 'test']),
  // Dev only: there's no Cloudflare in front of the dev stack, so no
  // CF-IPCountry header. Set this (e.g. SE) to tag new answers with a country.
  DEV_COUNTRY: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional(),
});

// Validates and exports environment variables, failing fast at startup when
// one is missing or malformed.
//
// SKIP_ENV_VALIDATION bypasses this for contexts that load app code without
// real values available: Docker image builds and `prisma generate`. Real
// deployments never set it.
let env: z.infer<typeof envSchema>;

// eslint-disable-next-line no-restricted-properties
if (process.env.SKIP_ENV_VALIDATION) {
  // eslint-disable-next-line no-restricted-properties
  env = process.env as unknown as z.infer<typeof envSchema>;
} else {
  // eslint-disable-next-line no-restricted-properties
  const _env = envSchema.safeParse(process.env);

  if (!_env.success) {
    console.error(
      'Invalid environment variables:',
      JSON.stringify(z.treeifyError(_env.error), null, 2),
    );

    throw new Error('Environment validation failed');
  }

  env = _env.data;
}

export { env };
