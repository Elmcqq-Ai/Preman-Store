import { z } from 'zod';

/**
 * Environment variable schema.
 * Validates and coerces all process.env values at boot time so misconfiguration
 * fails fast with a clear message instead of crashing deep in the runtime.
 */
const envSchema = z.object({
  DISCORD_TOKEN: z.string().min(1, 'DISCORD_TOKEN is required'),
  CLIENT_ID: z.string().min(1, 'CLIENT_ID is required'),
  GUILD_ID: z.string().optional().default(''),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  STAFF_ROLE_IDS: z
    .string()
    .default('')
    .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)),
  ADMIN_USER_IDS: z
    .string()
    .default('')
    .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)),

  TICKET_CATEGORY_ID: z.string().default(''),
  LOG_CHANNEL_ID: z.string().default(''),
  ANNOUNCEMENT_CHANNEL_ID: z.string().default(''),

  PAYMENT_DANA_NUMBER: z.string().default(''),
  PAYMENT_QRIS_NOTE: z.string().default(''),
  PAYMENT_BANK_NAME: z.string().default(''),
  PAYMENT_BANK_ACCOUNT: z.string().default(''),
  PAYMENT_BANK_HOLDER: z.string().default(''),

  STORE_NAME: z.string().default('Preman Store'),
  STORE_FOOTER: z.string().default('Preman Store'),
  STORE_LOGO_URL: z.string().url().or(z.literal('')).default(''),
  STORE_COLOR_PRIMARY: z.string().default('#E67E22'),
  STORE_COLOR_SUCCESS: z.string().default('#2ECC71'),
  STORE_COLOR_ERROR: z.string().default('#E74C3C'),
  STORE_COLOR_INFO: z.string().default('#3498DB'),

  RATE_LIMIT_MAX: z.coerce.number().int().nonnegative().default(5),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(10000),
});

/** @typedef {z.infer<typeof envSchema>} EnvConfig */

/**
 * Parsed and validated configuration object, available app-wide.
 * @type {EnvConfig}
 */
let config;
try {
  config = envSchema.parse(process.env);
} catch (err) {
  if (err instanceof z.ZodError) {
    const issues = err.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    // eslint-disable-next-line no-console
    console.error(`\n❌ Invalid environment configuration:\n${issues}\n`);
  }
  throw new Error('Environment validation failed. See .env.example for required variables.');
}

export default config;
export { envSchema };
