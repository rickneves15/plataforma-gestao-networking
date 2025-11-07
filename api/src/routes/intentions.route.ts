import { desc, eq } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import { env } from '~/env'
import { responseErrorSchema } from '~/schemas/response'

export const intentionsRoute: FastifyPluginAsyncZod = async app => {
  /**
   * POST /api/intentions
   * Cria intenção
   */
  app.post(
    '/api/intentions',
    {
      schema: {
        summary: 'Create a new intension',
        description: 'Create a new intension',
        tags: ['intentions'],
        operationId: 'createIntention',
        body: z.object({
          name: z.string().min(1),
          email: z.email(),
          business: z.string().min(1),
          message: z.string().min(1),
        }),
        response: {
          201: z.object({
            intentionId: z.string(),
          }),
          400: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const { name, email, business, message } = request.body

      const existingIntention = await db
        .select()
        .from(schema.intentions)
        .where(eq(schema.intentions.email, email))

      if (existingIntention.length > 0) {
        const status = existingIntention[0].status
        let errorMessage: string
        switch (status) {
          case 'pending':
            errorMessage = 'Sua intenção está pendente de revisão.'
            break
          case 'approved':
            errorMessage = 'Sua intenção já foi aprovada.'
            break
          case 'rejected':
            errorMessage = 'Sua intenção foi rejeitada.'
            break
          default:
            errorMessage = `Status da sua intenção: ${status}`
        }

        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: errorMessage,
        })
      }

      const result = await db
        .insert(schema.intentions)
        .values({ name, email, business, message })
        .returning()

      return reply.status(201).send({ intentionId: result[0].id })
    }
  )

  /**
   * GET /api/intentions
   * Lista intenções (Admin)
   */
  app.get(
    '/api/intentions',
    {
      onRequest: [app.verifyRole(['ADMIN'])],
      schema: {
        summary: 'List intentions',
        description: 'List intentions',
        tags: ['intentions'],
        operationId: 'listIntentions',
        response: {
          200: z.object({
            intentions: z.array(
              z.object({
                id: z.uuid(),
                name: z.string(),
                email: z.email(),
                business: z.string(),
                message: z.string(),
                status: z.enum(['pending', 'approved', 'rejected']),
                created_at: z.date(),
              })
            ),
          }),
          401: responseErrorSchema,
        },
      },
    },
    async (_, reply) => {
      const token = app.jwt.sign(
        { email: 'rick@email.com', role: 'ADMIN', name: 'Rick' },
        {
          expiresIn: env.JWT_EXPIRES_IN,
          sub: '019a5bd4-3f1f-743a-afbd-048570b10f0b',
        }
      )

      const intentions = await db
        .select({
          id: schema.intentions.id,
          name: schema.intentions.name,
          email: schema.intentions.email,
          business: schema.intentions.business,
          message: schema.intentions.message,
          status: schema.intentions.status,
          created_at: schema.intentions.createdAt,
        })
        .from(schema.intentions)
        .orderBy(desc(schema.intentions.createdAt))

      return reply.status(200).send({
        intentions,
      })
    }
  )

  /**
   * PATCH /api/intentions/:id/approve
   * Aprova intenção e gera convite
   */
  app.patch(
    '/api/intentions/:id/approve',
    {
      schema: {
        summary: 'Approve an intention',
        description: 'Approve an intention',
        tags: ['intentions'],
        operationId: 'approveIntention',
        params: z.object({
          id: z.uuid(),
        }),
        response: {
          201: z.object({
            inviteId: z.string(),
            intentionId: z.string(),
          }),
          400: responseErrorSchema,
          404: responseErrorSchema,
        },
      },
      // Admin authentication/authorization can be added here
    },
    async (request, reply) => {
      const { id } = request.params
      const [intention] = await db
        .select()
        .from(schema.intentions)
        .where(eq(schema.intentions.id, id))

      if (!intention) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Intention not found.',
        })
      }
      if (intention.status !== 'pending') {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Only pending intentions can be approved.',
        })
      }

      // Approve intention
      await db
        .update(schema.intentions)
        .set({ status: 'approved', updatedAt: new Date() })
        .where(eq(schema.intentions.id, id))

      // Generate invite
      const inviteToken = crypto.randomUUID()
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

      const [invite] = await db
        .insert(schema.invites)
        .values({
          intentionId: id,
          token: inviteToken,
          expiresAt: expiresAt,
        })
        .returning()

      // Simulate a token generation and "send it by email"
      // (In production, integrate with a mail provider)
      // Simulate "sending" the email
      console.log(
        `[email simulation] Sent intention confirmation token to ${intention.email}: ${inviteToken}`
      )

      return reply.status(201).send({
        inviteId: invite.id,
        intentionId: id,
      })
    }
  )

  /**
   * PATCH /api/intentions/:id/reject
   * Rejeita intenção, não gera convite
   */
  app.patch(
    '/api/intentions/:id/reject',
    {
      schema: {
        summary: 'Reject an intention',
        description: 'Reject an intention',
        tags: ['intentions'],
        operationId: 'rejectIntention',
        params: z.object({
          id: z.uuid(),
        }),
        response: {
          201: z.object({
            intentionId: z.string(),
            rejected: z.boolean(),
          }),
          400: responseErrorSchema,
          404: responseErrorSchema,
        },
      },
      // Admin authentication/authorization can be added here
    },
    async (request, reply) => {
      const { id } = request.params

      const [intention] = await db
        .select()
        .from(schema.intentions)
        .where(eq(schema.intentions.id, id))

      if (!intention) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Intention not found.',
        })
      }
      if (intention.status !== 'pending') {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Only pending intentions can be rejected.',
        })
      }

      await db
        .update(schema.intentions)
        .set({ status: 'rejected', updatedAt: new Date() })
        .where(eq(schema.intentions.id, id))

      return reply.status(201).send({
        intentionId: id,
        rejected: true,
      })
    }
  )
}
