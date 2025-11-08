import z from 'zod'
import { meetingTypeSchema } from './meeting'

export const newMeetingSchema = z.object({
  type: meetingTypeSchema,
  date: z.string().min(1),
  description: z.string().min(1),
})

export type NewMeetingType = z.infer<typeof newMeetingSchema>
