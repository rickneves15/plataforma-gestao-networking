import { relations } from 'drizzle-orm'
import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { generateUuid } from '~/lib/uuid'
import { thanks } from './thanks'
import { users } from './users'

export const referralsStatus = pgEnum('referrals_status', [
  'new',
  'in_progress',
  'completed',
  'lost',
])

export const referrals = pgTable('referrals', {
  id: uuid('id')
    .primaryKey()
    .$default(() => generateUuid()),
  fromUserId: uuid('from_user_id')
    .notNull()
    .references(() => users.id),
  toUserId: uuid('to_user_id')
    .notNull()
    .references(() => users.id),
  description: text('description').notNull(),
  status: referralsStatus('status').default('new').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const referralsRelations = relations(referrals, ({ one }) => ({
  fromUser: one(users, {
    fields: [referrals.fromUserId],
    references: [users.id],
  }),
  toUser: one(users, {
    fields: [referrals.toUserId],
    references: [users.id],
  }),
  thanks: one(thanks, {
    fields: [referrals.id],
    references: [thanks.referralId],
  }),
}))
