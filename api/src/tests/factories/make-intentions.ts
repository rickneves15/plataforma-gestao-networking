import { randomUUID } from 'crypto'
import { faker } from '@faker-js/faker'
import { db } from '~/db/client'
import { schema } from '~/db/schema'

interface Response {
  intention: {
    id?: string
    name: string
    email: string
    business: string
    message: string
    status: 'pending' | 'approved' | 'rejected'
  }
}

export async function makeIntention({
  status = 'pending',
  insert = true,
}: {
  status?: 'pending' | 'approved' | 'rejected'
  insert?: boolean
}): Promise<Response> {
  const intention = {
    name: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    business: faker.company.name(),
    message: faker.lorem.sentence(),
    status,
  }

  if (!insert) {
    return { intention }
  }

  const result = await db
    .insert(schema.intentions)
    .values(intention)
    .returning()

  return {
    intention: result[0],
  }
}
