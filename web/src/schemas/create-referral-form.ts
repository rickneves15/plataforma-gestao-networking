import z from 'zod'

export const createReferralFormSchema = z.object({
  toUserId: z.uuid(),
  description: z.string().min(1),
})

export type CreateReferral = z.infer<typeof createReferralFormSchema>
