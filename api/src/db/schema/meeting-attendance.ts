import { relations } from 'drizzle-orm'
import { boolean, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core'
import { generateUuid } from '~/lib/uuid'
import { meetings } from './meetings'
import { users } from './users'

export const meetingAttendance = pgTable('meeting_attendance', {
  id: uuid('id')
    .primaryKey()
    .$default(() => generateUuid()),
  meetingId: uuid('meeting_id')
    .notNull()
    .references(() => meetings.id, { onDelete: 'cascade' }),
  memberId: uuid('member_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  present: boolean('present').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const meetingAttendanceRelations = relations(
  meetingAttendance,
  ({ one }) => ({
    meeting: one(meetings, {
      fields: [meetingAttendance.meetingId],
      references: [meetings.id],
    }),
    member: one(users, {
      fields: [meetingAttendance.memberId],
      references: [users.id],
    }),
  })
)
