import z from 'zod'

export const ReferralStatus = {
  NEW: 'new',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  LOST: 'lost',
}

export const referralStatusEnum = z.enum(ReferralStatus)

export const userReferralSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.string(),
  business: z.string(),
})

export const referralReceivedSchema = z.object({
  id: z.uuid(),
  fromUser: userReferralSchema,
  thanks: z
    .object({
      id: z.uuid(),
      message: z.string(),
      referralId: z.uuid(),
      createdAt: z.date(),
      updatedAt: z.date(),
    })
    .optional(),
  toUserId: z.uuid(),
  description: z.string().min(1),
  status: referralStatusEnum,
  createdAt: z.date(),
})

export const referralSentSchema = z.object({
  id: z.uuid(),
  fromUserId: z.uuid(),
  toUser: userReferralSchema,
  description: z.string().min(1),
  status: referralStatusEnum,
  createdAt: z.date(),
})

export const referralSchema = z.object({
  received: z.array(referralReceivedSchema),
  sent: z.array(referralSentSchema),
})

export type ReferralReceived = z.infer<typeof referralReceivedSchema>
export type ReferralSent = z.infer<typeof referralSentSchema>
export type Referral = z.infer<typeof referralSchema>
