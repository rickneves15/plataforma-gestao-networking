import { desc, eq } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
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
          phone: z.string().min(1),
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
      const { name, email, phone, message } = request.body

      const existingIntention = await db
        .select()
        .from(schema.intentions)
        .where(eq(schema.intentions.email, email))

      if (existingIntention.length > 0) {
        const status = existingIntention[0].status
        let errorMessage: string
        switch (status) {
          case 'pending':
            errorMessage = 'Your intention is pending review.'
            break
          case 'approved':
            errorMessage = 'Your intention has already been approved.'
            break
          case 'rejected':
            errorMessage = 'Your intention was rejected.'
            break
          default:
            errorMessage = `Your intention status: ${status}`
        }

        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: errorMessage,
        })
      }

      const result = await db
        .insert(schema.intentions)
        .values({ name, email, phone, message })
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
                phone: z.string(),
                message: z.string(),
                status: z.enum(['pending', 'approved', 'rejected']),
                created_at: z.date(),
              })
            ),
          }),
          401: responseErrorSchema,
        },
      },
      // Admin authentication/authorization can be added here
    },
    async (_, reply) => {
      // For now, no authentication guard. Add one in production!
      const intentions = await db
        .select({
          id: schema.intentions.id,
          name: schema.intentions.name,
          email: schema.intentions.email,
          phone: schema.intentions.phone,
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
