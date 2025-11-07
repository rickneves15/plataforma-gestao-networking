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
  const member = {
    name: 'Member',
    email: 'member@networking.local',
    business: 'Networking',
    password: await hashPassword('@Aa123456'),
    role: 'MEMBER',
  } as const

  await db.insert(schema.users).values(admin)
  await db.insert(schema.users).values(member)
}

seed()
