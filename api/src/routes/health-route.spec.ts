import request from 'supertest'
import { server } from '~/app'

test('Health route', async () => {
  await server.ready()

  const response = await request(server.server).get('/health')

  expect(response.statusCode).toBe(200)
  expect(response.body).toEqual({
    status: 'ok',
    timestamp: expect.any(String),
  })
})
