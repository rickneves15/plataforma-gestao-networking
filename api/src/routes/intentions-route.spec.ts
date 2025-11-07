import request from 'supertest'
import { server } from '~/app'
import { makeIntention } from '~/tests/factories/make-intentions'
import { makeAuthenticatedUser } from '~/tests/factories/make-user'

describe('Intentions route', async () => {
  beforeAll(async () => {
    await server.ready()
  })

  afterAll(async () => {
    await server.close()
  })

  const { token } = await makeAuthenticatedUser('ADMIN')

  it('should create a new intention', async () => {
    const { intention } = await makeIntention({ insert: false })

    const response = await request(server.server)
      .post('/api/intentions')
      .send(intention)

    expect(response.statusCode).toBe(201)
    expect(response.body).toEqual({
      intentionId: expect.any(String),
    })
  })

  it('should not create a new intention', async () => {
    const response = await request(server.server)
      .post('/api/intentions')
      .send({})

    expect(response.statusCode).toBe(400)
    expect(response.body).toEqual({
      statusCode: expect.any(Number),
      code: expect.any(String),
      error: expect.any(String),
      message: expect.any(String),
    })
  })

  it('should get all intentions', async () => {
    const response = await request(server.server)
      .get('/api/intentions')
      .set('Authorization', `Bearer ${token}`)

    expect(response.statusCode).toBe(200)
    expect(response.body).toEqual({
      intentions: expect.any(Array),
    })
  })

  it('should approve an intention', async () => {
    const { intention } = await makeIntention({
      status: 'pending',
    })

    const response = await request(server.server)
      .patch(`/api/intentions/${intention?.id}/approve`)
      .set('Authorization', `Bearer ${token}`)
      .send()

    expect(response.statusCode).toBe(201)
    expect(response.body).toEqual({
      inviteId: expect.any(String),
      intentionId: expect.any(String),
    })
  })

  it('should not approve an already approved intention', async () => {
    const { intention } = await makeIntention({
      status: 'approved',
    })

    const response = await request(server.server)
      .patch(`/api/intentions/${intention?.id}/approve`)
      .set('Authorization', `Bearer ${token}`)
      .send()

    expect(response.statusCode).toBe(400)
    expect(response.body).toMatchObject({
      statusCode: 400,
      error: expect.any(String),
      message: expect.stringContaining(
        'Only pending intentions can be approved'
      ),
    })
  })

  it('should reject an intention', async () => {
    const { intention } = await makeIntention({
      status: 'pending',
    })

    const response = await request(server.server)
      .patch(`/api/intentions/${intention?.id}/reject`)
      .set('Authorization', `Bearer ${token}`)
      .send()

    expect(response.statusCode).toBe(201)
    expect(response.body).toEqual({
      intentionId: expect.any(String),
      rejected: expect.any(Boolean),
    })
  })

  it('should not reject an already rejected intention', async () => {
    const { intention } = await makeIntention({
      status: 'rejected',
    })
    const response = await request(server.server)
      .patch(`/api/intentions/${intention?.id}/reject`)
      .set('Authorization', `Bearer ${token}`)
      .send()

    expect(response.statusCode).toBe(400)
    expect(response.body).toMatchObject({
      statusCode: 400,
      error: expect.any(String),
      message: expect.stringContaining(
        'Only pending intentions can be rejected'
      ),
    })
  })
})
