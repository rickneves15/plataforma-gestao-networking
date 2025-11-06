import request from 'supertest'
import { server } from '~/app'

describe('Intentions route', async () => {
  beforeAll(async () => {
    await server.ready()
  })

  afterAll(async () => {
    await server.close()
  })

  it('should create a new intention', async () => {
    const response = await request(server.server).post('/api/intentions').send({
      name: 'John Doe',
      email: 'john@example.com',
      phone: '123456789',
      message: 'Hello World',
    })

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
    const response = await request(server.server).get('/api/intentions')

    expect(response.statusCode).toBe(200)
    expect(response.body).toEqual({
      intentions: expect.any(Array),
    })
  })

  it('should approve an intention', async () => {
    const intentionResponse = await request(server.server)
      .post('/api/intentions')
      .send({
        name: 'Approve Me',
        email: 'approve@example.com',
        phone: '1112223333',
        message: 'Please approve my intention',
      })
    const intentionId = intentionResponse.body.intentionId

    const response = await request(server.server)
      .patch(`/api/intentions/${intentionId}/approve`)
      .send()

    expect(response.statusCode).toBe(201)
    expect(response.body).toEqual({
      inviteId: expect.any(String),
      intentionId: expect.any(String),
    })
  })

  // it("should not approve an already approved intention", async () => {
  // 	const intentionResponse = await request(server.server)
  // 		.post("/api/intentions")
  // 		.send({
  // 			name: "Already Approved",
  // 			email: "alreadyapproved@example.com",
  // 			phone: "9998887777",
  // 			message: "Try to double approve",
  // 		});
  // 	const intentionId = intentionResponse.body.intentionId;
  // 	await request(server.server)
  // 		.patch(`/api/intentions/${intentionId}/approve`)
  // 		.send();

  // 	const response = await request(server.server)
  // 		.patch(`/api/intentions/${intentionId}/approve`)
  // 		.send();
  // 	expect(response.statusCode).toBe(400);
  // 	expect(response.body).toMatchObject({
  // 		statusCode: 400,
  // 		error: expect.any(String),
  // 		message: expect.stringContaining(
  // 			"Only pending intentions can be approved",
  // 		),
  // 	});
  // });

  // it("should reject an intention", async () => {
  // 	const intentionResponse = await request(server.server)
  // 		.post("/api/intentions")
  // 		.send({
  // 			name: "Reject Me",
  // 			email: "reject@example.com",
  // 			phone: "1112223333",
  // 			message: "Please reject my intention",
  // 		});
  // 	const intentionId = intentionResponse.body.intentionId;
  // 	const response = await request(server.server)
  // 		.patch(`/api/intentions/${intentionId}/reject`)
  // 		.send();

  // 	expect(response.statusCode).toBe(201);
  // 	expect(response.body).toEqual({
  // 		inviteId: expect.any(String),
  // 		rejected: expect.any(Boolean),
  // 	});
  // });

  // it("should not reject an already rejected intention", async () => {
  // 	const intentionResponse = await request(server.server)
  // 		.post("/api/intentions")
  // 		.send({
  // 			name: "Already Rejected",
  // 			email: "alreadyrejected@example.com",
  // 			phone: "9998887777",
  // 			message: "Try to double reject",
  // 		});
  // 	const intentionId = intentionResponse.body.intentionId;
  // 	await request(server.server)
  // 		.patch(`/api/intentions/${intentionId}/reject`)
  // 		.send();

  // 	const response = await request(server.server)
  // 		.post(`/api/intentions/${intentionId}/reject`)
  // 		.send();
  // 	expect(response.statusCode).toBe(400);
  // 	expect(response.body).toMatchObject({
  // 		statusCode: 400,
  // 		error: expect.any(String),
  // 		message: expect.stringContaining(
  // 			"Only pending intentions can be rejected",
  // 		),
  // 	});
  // });
})
