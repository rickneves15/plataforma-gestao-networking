import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { generateUuid } from '~/lib/uuid'
import { intentions } from './intentions'

export const invites = pgTable('invites', {
  id: uuid('id')
    .primaryKey()
    .$default(() => generateUuid()),
  intentionId: uuid('intention_id')
    .notNull()
    .references(() => intentions.id),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})
