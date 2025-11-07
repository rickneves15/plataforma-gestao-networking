import z from 'zod'

const envSchema = z.object({
  // Server
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().default(3333),
  HOST: z.string().default('0.0.0.0'),

  // Database
  DATABASE_URL: z.url().startsWith('postgresql://'),

  // JWT
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string(),

  // Frontend
  FRONTEND_URL: z.string().default('http://localhost:3000'),
})

export const env = envSchema.parse(process.env)
