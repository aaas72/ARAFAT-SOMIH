import { z } from 'zod';

/**
 * Runtime configuration. Checked once when the server starts (see instrumentation.ts)
 * so that a missing secret stops the container with a clear message instead of
 * failing later on the first request that needs it.
 */
const schema = z.object({
  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//, 'must be a mongodb:// connection string'),
  AUTH_SECRET: z.string().min(32, 'must be a random string of at least 32 characters'),
  SITE_URL:
    process.env.NODE_ENV === 'production'
      ? z.url({ protocol: /^https?$/, error: 'must be the public address, e.g. https://example.com' })
      : z.url().optional(),
  MONGODB_DB: z.string().min(1).optional(),
  UPLOAD_DIR: z.string().min(1).optional(),
  REVALIDATE_SECRET: z.string().min(16, 'must be at least 16 characters').optional(),
  COOKIE_SECURE: z.enum(['true', 'false']).optional(),
});

export function checkEnv() {
  // Empty values (KEY= in an env file) count as missing.
  const env = Object.fromEntries(Object.entries(process.env).filter(([, value]) => value !== ''));
  const result = schema.safeParse(env);
  if (result.success) return;
  const lines = result.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`);
  console.error(`[env] Invalid or missing environment variables:\n${lines.join('\n')}\nSee .env.example and DEPLOY.md.`);
  process.exit(1);
}
