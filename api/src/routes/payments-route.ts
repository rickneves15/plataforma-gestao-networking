import { and, asc, eq } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import type { RequestUser } from '~/plugins/auth'
import { responseErrorSchema } from '~/schemas/response'

export const paymentsRoute: FastifyPluginAsyncZod = async app => {
  /**
   * GET /api/payments
   * List payments for authenticated member
   */
  app.get(
    '/api/payments',
    {
      onRequest: [app.authenticate],
      schema: {
        summary: 'List payments for member',
        description: 'List payments for authenticated member',
        tags: ['payments'],
        operationId: 'listPayments',
        response: {
          200: z.object({
            payments: z.array(
              z.object({
                id: z.string(),
                amount: z.string(),
                due_date: z.date(),
                status: z.enum(['pending', 'paid', 'overdue']),
                paid_at: z.date().nullable(),
              })
            ),
          }),
        },
      },
    },
    async (request, reply) => {
      const { sub: memberId } = request.user as RequestUser

      const payments = await db
        .select({
          id: schema.payments.id,
          amount: schema.payments.amount,
          due_date: schema.payments.dueDate,
          status: schema.payments.status,
          paid_at: schema.payments.paidAt,
        })
        .from(schema.payments)
        .where(eq(schema.payments.memberId, memberId))
        .orderBy(asc(schema.payments.dueDate))

      return reply.status(200).send({ payments })
    }
  )

  /**
   * POST /api/payments
   * Create payment charge (admin only)
   */
  app.post(
    '/api/payments',
    {
      onRequest: [app.verifyRole(['ADMIN'])],
      schema: {
        summary: 'Create payment charge (admin only)',
        description: 'Create payment charge (admin only)',
        tags: ['payments'],
        operationId: 'createPayment',
        body: z.object({
          memberId: z.string(),
          amount: z.number(),
          dueDate: z.string(),
        }),
        response: {
          201: z.object({ paymentId: z.string() }),
          400: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const { memberId, amount, dueDate } = request.body

      const [payment] = await db
        .insert(schema.payments)
        .values({
          memberId: memberId,
          amount: amount.toString(),
          dueDate: new Date(dueDate),
        })
        .returning()

      return reply.status(201).send({ paymentId: payment.id })
    }
  )

  /**
   * PATCH /api/payments/:id/pay
   * Mark payment as paid by admin or member
   */
  app.patch(
    '/api/payments/:id/pay',
    {
      onRequest: [app.authenticate],
      schema: {
        summary: 'Mark payment as paid',
        description: 'Mark payment as paid',
        tags: ['payments'],
        operationId: 'payPayment',
        params: z.object({
          id: z.string(),
        }),
        response: {
          200: z.object({ success: z.literal(true) }),
          404: responseErrorSchema,
          400: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params
      const { sub: memberId, role } = request.user as RequestUser

      const [payment] = await db
        .select({
          id: schema.payments.id,
          memberId: schema.payments.memberId,
          status: schema.payments.status,
        })
        .from(schema.payments)
        .where(eq(schema.payments.id, id))
        .limit(1)

      if (!payment) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Cobrança não encontrada',
        })
      }

      if (role !== 'ADMIN' && payment.memberId !== memberId) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Unauthorized',
          message: 'Você não tem permissão para pagar esta cobrança',
        })
      }

      if (payment.status === 'paid') {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Already Paid',
          message: 'Esta cobrança já está marcada como paga',
        })
      }

      await db
        .update(schema.payments)
        .set({
          status: 'paid',
          paidAt: new Date(),
        })
        .where(eq(schema.payments.id, id))

      return reply.status(200).send({ success: true })
    }
  )
}
