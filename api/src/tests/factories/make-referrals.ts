import { faker } from '@faker-js/faker'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import { makeAuthenticatedUser, makeUser } from './make-user'

export async function makeReferral({
  fromId,
  insert = true,
}: {
  fromId: string
  insert?: boolean
}) {
  const {
    user: toUser,
    passwordBeforeHash,
    token,
  } = await makeAuthenticatedUser()

  const referral = {
    fromUserId: fromId,
    toUserId: toUser.id,
    description: faker.lorem.sentence(),
  }

  if (!insert) {
    return { referral, toUser, passwordBeforeHash, token }
  }

  const result = await db.insert(schema.referrals).values(referral).returning()

  return {
    referral: result[0],
    toUser,
    passwordBeforeHash,
    token,
  }
}
