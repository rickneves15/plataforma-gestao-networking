import { eq } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import type { RequestUser } from '~/plugins/auth'
import { responseErrorSchema } from '~/schemas/response'

export const thanksRoute: FastifyPluginAsyncZod = async app => {
  /**
   * POST /api/thanks
   * Create thank you
   */
  app.post(
    '/api/thanks',
    {
      onRequest: [app.authenticate],
      schema: {
        summary: 'Create thank you',
        description:
          'Creates a thank you message linked to a completed referral',
        tags: ['thanks'],
        operationId: 'createThanks',
        body: z.object({
          referralId: z.uuid(),
          message: z.string().min(1).max(1000),
        }),
        response: {
          201: z.object({
            thanksId: z.uuid(),
          }),
          400: responseErrorSchema,
          403: responseErrorSchema,
          404: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const { referralId, message } = request.body
      const { sub: userId } = request.user as RequestUser

      const [referral] = await db
        .select({
          id: schema.referrals.id,
          toUserId: schema.referrals.toUserId,
          fromUserId: schema.referrals.fromUserId,
          status: schema.referrals.status,
        })
        .from(schema.referrals)
        .where(eq(schema.referrals.id, referralId))
        .limit(1)

      if (!referral) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Indicação não encontrada.',
        })
      }

      if (referral.toUserId !== userId) {
        return reply.status(403).send({
          statusCode: 403,
          error: 'Forbidden',
          message: 'Apenas o destinatário da indicação pode agradecer.',
        })
      }

      if (referral.status !== 'completed') {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message:
            'Só é possível agradecer indicações marcadas como "completed".',
        })
      }

      const [existingThanks] = await db
        .select({ id: schema.thanks.id })
        .from(schema.thanks)
        .where(eq(schema.thanks.referralId, referralId))
        .limit(1)

      if (existingThanks) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Já existe um agradecimento para esta indicação.',
        })
      }

      const [thanks] = await db
        .insert(schema.thanks)
        .values({
          referralId,
          message,
        })
        .returning()

      return reply.status(201).send({
        thanksId: thanks.id,
      })
    }
  )
}
