import z from 'zod'

export const responseErrorSchema = z.object({
  statusCode: z.number(),
  code: z.string().optional(),
  error: z.string(),
  message: z.string(),
})
