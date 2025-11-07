import { hashPassword } from '~/lib/bcrypt'
import { db } from './client'
import { schema } from './schema'
import bcrypt from 'bcryptjs'

const seed = async () => {
  const admin = {
    name: 'Administrador',
    email: 'admin@networking.local',
    business: 'Networking',
    password: await hashPassword('admin123'),
    role: 'ADMIN',
  } as const
  const member = {
    name: 'Member',
    email: 'member@networking.local',
    business: 'Networking',
    password: await hashPassword('member123'),
    role: 'MEMBER',
  } as const

  await db.insert(schema.users).values(admin)
  await db.insert(schema.users).values(member)
}

seed()
