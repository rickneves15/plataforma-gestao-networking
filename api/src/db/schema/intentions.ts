import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { generateUuid } from '~/lib/uuid'

export const intentionsStatus = pgEnum('intentions_status', [
  'pending',
  'approved',
  'rejected',
])

export const intentions = pgTable('intentions', {
  id: uuid('id')
    .primaryKey()
    .$default(() => generateUuid()),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  business: text('business').notNull(),
  message: text('message').notNull(),
  status: intentionsStatus('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})
