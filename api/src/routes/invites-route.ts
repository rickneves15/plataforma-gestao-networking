import { eq } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import { hashPassword } from '~/lib/bcrypt'
import { responseErrorSchema } from '~/schemas/response'

export const invitesRoute: FastifyPluginAsyncZod = async app => {
  /**
   * GET /api/invites/:token
   * Get invite
   */
  app.get(
    '/api/invites/:token',
    {
      schema: {
        summary: 'Verify invite',
        description: 'Verify invite',
        tags: ['invites'],
        operationId: 'verifyInvite',
        params: z.object({
          token: z.string(),
        }),
        response: {
          200: z.object({
            intention: z.object({
              name: z.string(),
              email: z.string(),
              business: z.string(),
            }),
          }),
          404: z.object({
            statusCode: z.number(),
            error: z.string(),
            message: z.string(),
          }),
          410: z.object({
            statusCode: z.number(),
            error: z.string(),
            message: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { token } = request.params

      const [invite] = await db
        .select()
        .from(schema.invites)
        .where(eq(schema.invites.token, token))
        .limit(1)

      if (!invite) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Invite not found',
        })
      }

      if (invite.expiresAt < new Date()) {
        return reply.status(410).send({
          statusCode: 410,
          error: 'Invite expired',
          message: 'O token de convite expirou. Solicite um novo convite.',
        })
      }

      const [intention] = await db
        .select()
        .from(schema.intentions)
        .where(eq(schema.intentions.id, invite.intentionId))
        .limit(1)

      if (!intention) {
        return reply.status(410).send({
          statusCode: 410,
          error: 'Not Found',
          message: 'Intention not found',
        })
      }

      if (intention.status !== 'approved') {
        return reply.status(410).send({
          statusCode: 410,
          error: 'Intention already processed',
          message:
            'A intenção já foi processada e não está mais disponível para uso deste convite.',
        })
      }

      return {
        intention: {
          name: intention.name,
          email: intention.email,
          business: intention.business,
        },
      }
    }
  )

  /**
   * POST /api/invites/accept
   * Approve invite
   */
  app.post(
    '/api/invites/accept',
    {
      schema: {
        summary: 'Complete Registration',
        description: 'Complete Registration',
        tags: ['invites'],
        operationId: 'completeRegistration',
        body: z.object({
          name: z.string(),
          email: z.string(),
          business: z.string(),
          password: z.string(),
        }),
        response: {
          201: z.object({
            userId: z.string(),
          }),
          400: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const { name, email, business, password } = request.body

      const [userExists] = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.email, email))
        .limit(1)

      if (userExists) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Usuário ja cadastrado.',
        })
      }

      const passwordHash = await hashPassword(password)

      const [user] = await db
        .insert(schema.users)
        .values({ name, email, business, password: passwordHash })
        .returning()

      return reply.status(201).send({
        userId: user.id,
      })
    }
  )
}
