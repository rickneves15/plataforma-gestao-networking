import { relations } from 'drizzle-orm'
import {
  date,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { generateUuid } from '~/lib/uuid'
import { meetingAttendance } from './meeting-attendance'

export const meetingsType = pgEnum('meetings_type', ['group', 'one_on_one'])

export const meetings = pgTable('meetings', {
  id: uuid('id')
    .primaryKey()
    .$default(() => generateUuid()),
  type: meetingsType('type').notNull(),
  date: timestamp('date').notNull(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const meetingRelations = relations(meetings, ({ many }) => ({
  attendance: many(meetingAttendance),
}))
