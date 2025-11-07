import { randomUUID } from 'node:crypto'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import { makeIntention } from './make-intentions'

export async function makeInvite({
  status = 'pending',
  expiresAt = undefined,
  insert = true,
}: {
  status?: 'pending' | 'approved' | 'rejected'
  expiresAt?: Date
  insert?: boolean
} = {}) {
  const { intention } = await makeIntention({ status })

  const invite = {
    // biome-ignore lint/style/noNonNullAssertion: <explanation>
    intentionId: intention.id!,
    token: randomUUID(),
    expiresAt: expiresAt || new Date(Date.now() + 24 * 3600 * 1000), // Defaults to 1 day in future
  }

  if (!insert) {
    return { intention, invite }
  }

  const result = await db.insert(schema.invites).values(invite).returning()

  return {
    invite: result[0],
    intention,
  }
}
