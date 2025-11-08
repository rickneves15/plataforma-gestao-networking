import request from 'supertest'
import { server } from '~/app'
import { makeReferral } from '~/tests/factories/make-referrals'
import { makeAuthenticatedUser } from '~/tests/factories/make-user'

describe('Referrals Routes', async () => {
  beforeAll(async () => {
    await server.ready()
  })

  afterAll(async () => {
    await server.close()
  })

  const { user: fromUser, token: fromToken } =
    await makeAuthenticatedUser('MEMBER')
  const {
    referral,
    toUser,
    token: toToken,
  } = await makeReferral({ fromId: fromUser.id, insert: false })

  let referralId: string

  it('should create a referral', async () => {
    const response = await request(server.server)
      .post('/api/referrals')
      .set('Authorization', `Bearer ${fromToken}`)
      .send({
        toUserId: referral.toUserId,
        description: referral.description,
      })

    expect(response.statusCode).toBe(201)
    expect(response.body).toMatchObject({
      referralsId: expect.any(String),
    })

    referralId = response.body.referralsId
  })

  it('should not create a referral without token', async () => {
    const response = await request(server.server).post('/api/referrals').send({
      toUserId: referral.toUserId,
      description: referral.description,
    })
    expect(response.statusCode).toBe(401)
  })

  it('should not create a referral with missing fields', async () => {
    const response = await request(server.server)
      .post('/api/referrals')
      .set('Authorization', `Bearer ${fromToken}`)
      .send({
        toUserId: referral.toUserId,
      })
    expect(response.statusCode).toBe(400)
  })

  it('should not create a referral to yourself', async () => {
    const response = await request(server.server)
      .post('/api/referrals')
      .set('Authorization', `Bearer ${fromToken}`)
      .send({
        toUserId: fromUser.id,
        description: 'Test cannot refer to yourself',
      })

    expect([400, 500]).toContain(response.statusCode)
  })

  it('should list sent and received referrals', async () => {
    const responseSent = await request(server.server)
      .get('/api/referrals')
      .set('Authorization', `Bearer ${fromToken}`)
    expect(responseSent.statusCode).toBe(200)
    expect(Array.isArray(responseSent.body.received)).toBe(true)
    expect(Array.isArray(responseSent.body.sent)).toBe(true)
    expect(
      responseSent.body.sent.find(
        (r: any) => r.id === referralId && r.toUser.id === toUser.id
      )
    ).toBeDefined()

    const responseReceived = await request(server.server)
      .get('/api/referrals')
      .set('Authorization', `Bearer ${toToken}`)
    expect(responseReceived.statusCode).toBe(200)
    expect(Array.isArray(responseReceived.body.received)).toBe(true)
    expect(Array.isArray(responseReceived.body.sent)).toBe(true)
    expect(
      responseReceived.body.received.find(
        (r: any) => r.id === referralId && r.fromUser.id === fromUser.id
      )
    ).toBeDefined()
  })

  it('should not list referrals if not authenticated', async () => {
    const response = await request(server.server).get('/api/referrals')
    expect(response.statusCode).toBe(401)
  })

  it('should update referral status by sender', async () => {
    const response = await request(server.server)
      .patch(`/api/referrals/${referralId}/status`)
      .set('Authorization', `Bearer ${fromToken}`)
      .send({ status: 'completed' })

    expect([201, 200]).toContain(response.statusCode)
    expect(response.body).toMatchObject({
      referralsId: referralId,
    })
  })

  it('should update referral status by receiver', async () => {
    const response = await request(server.server)
      .patch(`/api/referrals/${referralId}/status`)
      .set('Authorization', `Bearer ${toToken}`)
      .send({ status: 'in_progress' })

    expect([201, 200]).toContain(response.statusCode)
    expect(response.body).toMatchObject({
      referralsId: referralId,
    })
  })

  it('should reject updating to invalid status', async () => {
    const response = await request(server.server)
      .patch(`/api/referrals/${referralId}/status`)
      .set('Authorization', `Bearer ${fromToken}`)
      .send({ status: 'invalid' })
    expect(response.statusCode).toBe(400)
  })

  it('should reject updating status if not sender or receiver', async () => {
    const outsider = await makeAuthenticatedUser('MEMBER')
    const outsiderToken = outsider.token
    const response = await request(server.server)
      .patch(`/api/referrals/${referralId}/status`)
      .set('Authorization', `Bearer ${outsiderToken}`)
      .send({ status: 'lost' })
    expect(response.statusCode).toBe(403)
  })

  it('should return 404 for non-existing referral update', async () => {
    const uuid = '7c69440b-b9fa-4612-8fc2-158f02d45e43'
    const response = await request(server.server)
      .patch(`/api/referrals/${uuid}/status`)
      .set('Authorization', `Bearer ${fromToken}`)
      .send({ status: 'completed' })
    expect(response.statusCode).toBe(404)
  })
})
