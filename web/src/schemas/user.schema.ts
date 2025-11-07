import z from 'zod'

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  business: z.string(),
  role: z.enum(['ADMIN', 'MEMBER']),
})

export type User = z.infer<typeof userSchema>
