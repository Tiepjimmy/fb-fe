import { z } from 'zod'

const envSchema = z.object({

  // VITE_API_BASE_URL: z.string().optional().default('/api'),
  VITE_API_BASE_URL: z.string().default("http://localhost:3002/"),

  VITE_CLERK_PUBLISHABLE_KEY: z.string().optional(),

  VITE_SENTRY_DSN: z.string().optional(),

  MODE: z.enum(['development', 'production', 'test']).default('development'),

  DEV: z.boolean().default(true),

  PROD: z.boolean().default(false),
})

const _parsed = envSchema.safeParse(import.meta.env)

if (!_parsed.success) {
  const formatted = _parsed.error.issues
    .map((i) => `  • ${i.path.join('.')}: ${i.message}`)
    .join('\n')

  console.error(
    `\n❌ Invalid environment variables:\n${formatted}\n\nPlease check your .env file.\n`
  )

  throw new Error('Invalid environment variables')
}

export const env = _parsed.data
