import { relations } from 'drizzle-orm'
import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { generateUuid } from '~/lib/uuid'
import { referrals } from './referrals'

export const usersRole = pgEnum('users_role', ['ADMIN', 'MEMBER'])

export const users = pgTable('users', {
  id: uuid('id')
    .primaryKey()
    .$default(() => generateUuid()),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  business: text('business').notNull(),
  role: usersRole('role').notNull().default('MEMBER'),
  password: text('password').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const userRelations = relations(users, ({ many }) => ({
  referrals: many(referrals),
}))
