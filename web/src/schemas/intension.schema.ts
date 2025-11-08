import { z } from 'zod'

export const IntentionStatus = {
  APPROVED: 'approved',
  PENDING: 'pending',
  REJECTED: 'rejected',
}

export const statusSchema = z.enum(IntentionStatus)

export type IntentionStatusType = z.infer<typeof statusSchema>

export const intentionSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  business: z.string(),
  message: z.string(),
  status: z.enum(['approved', 'pending', 'rejected']),
  created_at: z.string(),
})

export type Intention = z.infer<typeof intentionSchema>
