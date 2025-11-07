import request from 'supertest'
import { server } from '~/app'
import { makeAuthenticatedUser } from '~/tests/factories/make-user'

describe('Auth Route', async () => {
  beforeAll(async () => {
    await server.ready()
  })

  afterAll(async () => {
    await server.close()
  })

  const { user, passwordBeforeHash, token } =
    await makeAuthenticatedUser('ADMIN')

  it('should sign in with correct credentials', async () => {
    const response = await request(server.server)
      .post('/api/auth/sign-in')
      .send({ email: user.email, password: passwordBeforeHash })

    expect(response.statusCode).toBe(200)
    expect(response.body).toEqual({
      user: {
        id: expect.any(String),
        email: expect.any(String),
        name: expect.any(String),
        business: expect.any(String),
        role: expect.any(String),
      },
      token: expect.any(String),
    })
  })

  it('should fail to sign in with nonexistent user', async () => {
    const response = await request(server.server)
      .post('/api/auth/sign-in')
      .send({ email: 'notfound@example.com', password: 'wrongpass' })

    expect(response.statusCode).toBe(400)
    expect(response.body).toMatchObject({
      statusCode: 400,
      error: expect.any(String),
      message: expect.any(String),
    })
  })

  it('should fail to sign in with wrong password', async () => {
    // First, assume user exists
    const response = await request(server.server)
      .post('/api/auth/sign-in')
      .send({ email: user.email, password: 'wrongpassword' })

    expect(response.statusCode).toBe(400)
    expect(response.body).toMatchObject({
      statusCode: 400,
      error: expect.any(String),
      message: expect.any(String),
    })
  })

  it('should verify token with /api/auth/verify', async () => {
    const response = await request(server.server)
      .get('/api/auth/verify')
      .set('Authorization', `Bearer ${token}`)

    expect(response.statusCode).toBe(200)
    expect(response.body).toEqual({
      email: expect.any(String),
      role: expect.any(String),
      name: expect.any(String),
    })
    expect(response.body.email).toBe(user.email)
  })

  it('should fail to verify with missing/invalid token', async () => {
    const response = await request(server.server)
      .get('/api/auth/verify')
      .set('Authorization', 'Bearer I_AM_FAKE_TOKEN')

    expect(response.statusCode).toBe(401)
    expect(response.body).toMatchObject({
      statusCode: 401,
      error: expect.any(String),
      message: expect.any(String),
    })
  })
})
