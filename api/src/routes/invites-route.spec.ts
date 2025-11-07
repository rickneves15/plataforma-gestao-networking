import { eq } from 'drizzle-orm'
import request from 'supertest'
import { server } from '~/app'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import { comparePassword } from '~/lib/bcrypt'
import { makeInvite } from '~/tests/factories/make-invite'

describe('Invites Route', async () => {
  beforeAll(async () => {
    await server.ready()
  })

  afterAll(async () => {
    await server.close()
  })

  const { intention, invite } = await makeInvite({
    status: 'approved',
  })

  it('should get valid invite by token', async () => {
    const response = await request(server.server).get(
      `/api/invites/${invite.token}`
    )

    expect(response.statusCode).toBe(200)
    expect(response.body.intention).toEqual({
      name: intention.name,
      email: intention.email,
      business: intention.business,
    })
  })

  it('should return 404 for nonexistent token', async () => {
    const response = await request(server.server).get(
      '/api/invites/not_a_real_token_1234'
    )

    expect(response.statusCode).toBe(404)
    expect(response.body).toMatchObject({
      statusCode: 404,
      error: expect.any(String),
      message: expect.any(String),
    })
  })

  it('should accept invite and create user', async () => {
    const password = 'Aa123456'
    const response = await request(server.server)
      .post('/api/invites/accept')
      .send({
        name: intention.name,
        email: intention.email,
        business: intention.business,
        password,
      })

    expect(response.statusCode).toBe(201)
    expect(response.body).toHaveProperty('userId')

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, intention.email))
      .limit(1)

    const valid = await comparePassword(password, user.password)

    expect(user).toBeTruthy()
    expect(user.name).toBe(intention.name)
    expect(user.business).toBe(intention.business)
    expect(valid).toBeTruthy()
  })

  it('should fail to accept invite for already registered user', async () => {
    const res = await request(server.server).post('/api/invites/accept').send({
      name: intention.name,
      email: intention.email,
      business: intention.business,
      password: 'Aa123456',
    })

    expect(res.statusCode).toBe(400)
    expect(res.body).toMatchObject({
      statusCode: 400,
      error: expect.any(String),
      message: expect.any(String),
    })
  })

  it('should fail to get invite if it is expired', async () => {
    const { invite: inviteToken } = await makeInvite({
      status: 'pending',
      expiresAt: new Date(Date.now() - 24 * 3600 * 1000),
    })

    const response = await request(server.server).get(
      `/api/invites/${inviteToken.token}`
    )

    expect(response.statusCode).toBe(410)
    expect(response.body).toMatchObject({
      statusCode: 410,
      error: expect.any(String),
      message: expect.any(String),
    })
  })
})
