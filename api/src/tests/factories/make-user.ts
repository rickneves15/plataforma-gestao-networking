import { faker } from '@faker-js/faker'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import { randomUUID } from 'node:crypto'
import { hashPassword } from '~/lib/bcrypt'
import jwt from 'jsonwebtoken'
import { env } from '~/env'

export async function makeUser(role: 'ADMIN' | 'MEMBER' = 'MEMBER') {
  const passwordBeforeHash = randomUUID()
  const email = faker.internet.email().toLowerCase()

  const result = await db
    .insert(schema.users)
    .values({
      name: faker.person.fullName(),
      email,
      business: faker.company.name(),
      password: await hashPassword(passwordBeforeHash),
      role,
    })
    .returning()

  return {
    user: result[0],
    passwordBeforeHash,
  }
}

export async function makeAuthenticatedUser(
  role: 'ADMIN' | 'MEMBER' = 'MEMBER'
) {
  const { user } = await makeUser(role)

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required.')
  }

  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role, name: user.name },
    env.JWT_SECRET
  )

  return { user, token }
}
