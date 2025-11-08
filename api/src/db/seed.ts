import { hashPassword } from '~/lib/bcrypt'
import { db } from './client'
import { schema } from './schema'

const seed = async () => {
  const admin = {
    name: 'Administrador',
    email: 'admin@networking.local',
    business: 'Networking',
    password: await hashPassword('@Aa123456'),
    role: 'ADMIN',
  } as const
  const member1 = {
    name: 'Member 1',
    email: 'member1@networking.local',
    business: 'Networking',
    password: await hashPassword('@Aa123456'),
    role: 'MEMBER',
  } as const
  const member2 = {
    name: 'Member 2',
    email: 'member2@networking.local',
    business: 'Networking',
    password: await hashPassword('@Aa123456'),
    role: 'MEMBER',
  } as const

  await db.insert(schema.users).values(admin)
  await db.insert(schema.users).values(member1)
  await db.insert(schema.users).values(member2)
}

seed()
