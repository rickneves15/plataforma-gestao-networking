import { relations } from 'drizzle-orm'
import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { generateUuid } from '~/lib/uuid'
import { referrals } from './referrals'

export const thanks = pgTable('thanks', {
  id: uuid('id')
    .primaryKey()
    .$default(() => generateUuid()),
  referralId: uuid('referral_id')
    .notNull()
    .references(() => referrals.id),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const thanksRelations = relations(thanks, ({ one }) => ({
  referral: one(referrals, {
    fields: [thanks.referralId],
    references: [referrals.id],
  }),
}))
