import { eq } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import { thanks } from '~/db/schema/thanks'
import type { RequestUser } from '~/plugins/auth'
import { responseErrorSchema } from '~/schemas/response'

const referralStatusAcceptedValues = [
  'new',
  'in_progress',
  'completed',
  'lost',
] as const

const referralStatusEnum = z.enum(referralStatusAcceptedValues)
type ReferralStatus = z.infer<typeof referralStatusEnum>

export const referralsRoute: FastifyPluginAsyncZod = async app => {
  /**
   * POST /api/referrals
   * Cria indicação
   */
  app.post(
    '/api/referrals',
    {
      onRequest: [app.authenticate],
      schema: {
        summary: 'Create a new referral',
        description: 'Create a new referral',
        tags: ['referrals'],
        operationId: 'createReferral',
        body: z.object({
          toUserId: z.uuid(),
          description: z.string(),
        }),
        response: {
          201: z.object({
            referralsId: z.string(),
          }),
          400: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const { sub: fromUserId } = request.user as RequestUser
      const { toUserId, description } = request.body

      if (fromUserId === toUserId) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Você não pode enviar uma indicação para si mesmo',
        })
      }

      const [referrals] = await db
        .insert(schema.referrals)
        .values({
          fromUserId,
          toUserId,
          description,
        })
        .returning()

      return reply.status(201).send({
        referralsId: referrals.id,
      })
    }
  )

  /**
   * GET /api/referrals
   * Lista indicações enviadas e recebidas pelo membro autenticado
   */
  app.get(
    '/api/referrals',
    {
      onRequest: [app.authenticate],
      schema: {
        summary: 'List referrals',
        description: 'List referrals',
        tags: ['referrals'],
        operationId: 'listReferrals',
        response: {
          200: z.object({
            received: z.array(
              z.object({
                id: z.uuid(),
                fromUser: z.object({
                  id: z.uuid(),
                  email: z.email(),
                  name: z.string(),
                  business: z.string(),
                }),
                thanks: z
                  .object({
                    id: z.uuid(),
                    message: z.string(),
                    referralId: z.uuid(),
                    createdAt: z.date(),
                    updatedAt: z.date(),
                  })
                  .optional(),
                toUserId: z.uuid(),
                description: z.string().min(1),
                status: referralStatusEnum,
                createdAt: z.date(),
              })
            ),
            sent: z.array(
              z.object({
                id: z.uuid(),
                fromUserId: z.uuid(),
                toUser: z.object({
                  id: z.uuid(),
                  email: z.email(),
                  name: z.string(),
                  business: z.string(),
                }),
                description: z.string().min(1),
                status: referralStatusEnum,
                createdAt: z.date(),
              })
            ),
          }),
          401: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const { sub: userId } = request.user as RequestUser

      const received = await db.query.referrals.findMany({
        columns: {
          id: true,
          toUserId: true,
          description: true,
          status: true,
          createdAt: true,
        },
        with: {
          fromUser: {
            columns: {
              id: true,
              email: true,
              name: true,
              business: true,
            },
          },
          thanks: true,
        },
        where: eq(schema.referrals.toUserId, userId),
        orderBy: (referrals, { desc }) => [desc(referrals.createdAt)],
      })

      const sent = await db.query.referrals.findMany({
        columns: {
          id: true,
          fromUserId: true,
          description: true,
          status: true,
          createdAt: true,
        },
        with: {
          toUser: {
            columns: {
              id: true,
              email: true,
              name: true,
              business: true,
            },
          },
        },
        where: eq(schema.referrals.fromUserId, userId),
        orderBy: (referrals, { desc }) => [desc(referrals.createdAt)],
      })

      return reply.status(200).send({
        received,
        sent,
      })
    }
  )

  /**
   * PATCH /api/referrals/:id/status
   * Atualiza o status da indicação
   */
  app.patch(
    '/api/referrals/:id/status',
    {
      onRequest: [app.authenticate],
      schema: {
        summary: 'Update a referral status',
        description: 'Update a referral status',
        tags: ['referrals'],
        operationId: 'updateReferralStatus',
        params: z.object({
          id: z.string(),
        }),
        body: z.object({
          status: referralStatusEnum,
        }),
        response: {
          201: z.object({
            referralsId: z.string(),
          }),
          400: responseErrorSchema,
          403: responseErrorSchema,
          404: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const { sub: userId } = request.user as RequestUser
      const { id } = request.params
      const status = request.body.status as ReferralStatus

      if (!referralStatusAcceptedValues.includes(status)) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Status inválido.',
        })
      }

      const [referrals] = await db
        .select({
          id: schema.referrals.id,
          fromUserId: schema.referrals.fromUserId,
          toUserId: schema.referrals.toUserId,
          status: schema.referrals.status,
        })
        .from(schema.referrals)
        .where(eq(schema.referrals.id, id))
        .limit(1)

      if (!referrals) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Indicação não encontrada.',
        })
      }

      if (referrals.fromUserId !== userId && referrals.toUserId !== userId) {
        return reply.status(403).send({
          statusCode: 403,
          error: 'Forbidden',
          message: 'Você não tem permissão para atualizar esta indicação.',
        })
      }

      await db
        .update(schema.referrals)
        .set({ status })
        .where(eq(schema.referrals.id, id))
        .returning()

      return reply.status(201).send({
        referralsId: referrals.id,
      })
    }
  )
}
