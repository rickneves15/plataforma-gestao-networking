import { numeric, pgEnum, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core'
import { generateUuid } from '~/lib/uuid'
import { users } from './users'

export const paymentsStatus = pgEnum('payments_status', [
  'pending',
  'paid',
  'overdue',
])

export const payments = pgTable('payments', {
  id: uuid('id')
    .primaryKey()
    .$default(() => generateUuid()),
  memberId: uuid('member_id')
    .notNull()
    .references(() => users.id),
  amount: numeric('amount').notNull(),
  dueDate: timestamp('due_date').notNull(),
  status: paymentsStatus('status').notNull().default('pending'),
  paidAt: timestamp('paid_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})
