import { faker } from '@faker-js/faker'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import { makeAuthenticatedUser } from './make-user'

type Response = {
  referral: {
    id?: string
    status?: 'new' | 'in_progress' | 'completed' | 'lost'
    createdAt?: Date
    updatedAt?: Date
    description: string
    fromUserId: string
    toUserId: string
  }
  toUser: {
    id: string
    name: string
    email: string
    business: string
    createdAt: Date
    updatedAt: Date
    role: 'ADMIN' | 'MEMBER'
    password: string
  }
  passwordBeforeHash: string
  token: string
}

export async function makeReferral({
  fromId,
  insert = true,
}: {
  fromId: string
  insert?: boolean
}): Promise<Response> {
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
