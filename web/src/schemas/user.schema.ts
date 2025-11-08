import z from 'zod'

export const Role = {
  ADMIN: 'ADMIN',
  MEMBER: 'MEMBER',
}

export const rolesSchema = z.enum(Role)

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  business: z.string(),
  role: rolesSchema,
  created_at: z.date(),
})

export type User = z.infer<typeof userSchema>
