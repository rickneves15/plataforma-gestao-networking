import request from 'supertest'
import { server } from '~/app'
import { makeAuthenticatedUser } from '~/tests/factories/make-user'

describe('Users Route', async () => {
  beforeAll(async () => {
    await server.ready()
  })

  afterAll(async () => {
    await server.close()
  })

  const { user: admin, token: adminToken } =
    await makeAuthenticatedUser('ADMIN')
  const { user: member, token: memberToken } =
    await makeAuthenticatedUser('MEMBER')

  describe('GET /api/users', () => {
    it('should allow ADMIN to list all users', async () => {
      const response = await request(server.server)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)

      expect(response.statusCode).toBe(200)
      expect(response.body.users).toBeInstanceOf(Array)
      expect(response.body.users).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: admin.id,
            email: admin.email,
            name: admin.name,
            business: admin.business,
            role: 'ADMIN',
          }),
          expect.objectContaining({
            id: member.id,
            email: member.email,
            name: member.name,
            business: member.business,
            role: 'MEMBER',
          }),
        ])
      )
    })

    it('should not allow MEMBER to list all users', async () => {
      const response = await request(server.server)
        .get('/api/users')
        .set('Authorization', `Bearer ${memberToken}`)
      expect(response.statusCode).toBe(403)
      expect(response.body).toMatchObject({
        statusCode: 403,
        error: expect.any(String),
        message: expect.any(String),
      })
    })

    it('should not allow unauthenticated request', async () => {
      const response = await request(server.server).get('/api/users')
      expect(response.statusCode).toBe(401)
      expect(response.body).toMatchObject({
        statusCode: 401,
        error: expect.any(String),
        message: expect.any(String),
      })
    })
  })

  describe('GET /api/users/:id', () => {
    it('should return user info for given id (ADMIN)', async () => {
      const response = await request(server.server)
        .get(`/api/users/${member.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
      expect(response.statusCode).toBe(200)
      expect(response.body).toEqual({
        user: expect.objectContaining({
          id: member.id,
          email: member.email,
          name: member.name,
          business: member.business,
          role: 'MEMBER',
          created_at: expect.any(String),
        }),
      })
    })

    it('should return 404 for non-existent user (ADMIN)', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000'
      const response = await request(server.server)
        .get(`/api/users/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)
      expect(response.statusCode).toBe(404)
      expect(response.body).toMatchObject({
        statusCode: 404,
        error: expect.any(String),
        message: expect.any(String),
      })
    })

    it('should not allow MEMBER to use this endpoint', async () => {
      const response = await request(server.server)
        .get(`/api/users/${admin.id}`)
        .set('Authorization', `Bearer ${memberToken}`)
      expect(response.statusCode).toBe(403)
      expect(response.body).toMatchObject({
        statusCode: 403,
        error: expect.any(String),
        message: expect.any(String),
      })
    })

    it('should not allow unauthenticated request', async () => {
      const response = await request(server.server).get(
        `/api/users/${admin.id}`
      )
      expect(response.statusCode).toBe(401)
      expect(response.body).toMatchObject({
        statusCode: 401,
        error: expect.any(String),
        message: expect.any(String),
      })
    })
  })
})
