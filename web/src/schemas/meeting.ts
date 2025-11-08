import z from 'zod'

export const MeetingType = {
  GROUP: 'group',
  ONE_ON_ONE: 'one_on_one',
} as const

export const meetingTypeSchema = z.enum(MeetingType)

export const meetingSchema = z.object({
  id: z.string(),
  type: meetingTypeSchema,
  date: z.date(),
  description: z.string(),
})

export type Meeting = z.infer<typeof meetingSchema>
