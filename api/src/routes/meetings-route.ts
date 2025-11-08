import { and, asc, eq } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import type { RequestUser } from '~/plugins/auth'
import { responseErrorSchema } from '~/schemas/response'

export const meetingsRoute: FastifyPluginAsyncZod = async app => {
  /**
   * POST /api/meetings
   * Create new meeting (ADMIN only)
   */
  app.post(
    '/api/meetings',
    {
      onRequest: [app.verifyRole(['ADMIN'])],
      schema: {
        summary: 'Create meeting',
        description: 'Cria reunião (admin)',
        tags: ['meetings'],
        operationId: 'createMeeting',
        body: z.object({
          type: z.enum(['group', 'one_on_one']),
          date: z.string(),
          description: z.string(),
        }),
        response: {
          201: z.object({ meetingId: z.string() }),
          400: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const { type, date, description } = request.body

      console.log({ type, date, description })

      const [meeting] = await db
        .insert(schema.meetings)
        .values({ type, date: new Date(date), description })
        .returning()

      return reply.status(201).send({ meetingId: meeting.id })
    }
  )

  /**
   * GET /api/meetings
   * List all meetings
   */
  app.get(
    '/api/meetings',
    {
      onRequest: [app.authenticate],
      schema: {
        summary: 'List meetings',
        description: 'Lista reuniões',
        tags: ['meetings'],
        operationId: 'listMeetings',
        response: {
          200: z.object({
            meetings: z.array(
              z.object({
                id: z.string(),
                type: z.enum(['group', 'one_on_one']),
                date: z.date(),
                description: z.string(),
              })
            ),
          }),
        },
      },
    },
    async (_, reply) => {
      const meetings = await db
        .select({
          id: schema.meetings.id,
          type: schema.meetings.type,
          date: schema.meetings.date,
          description: schema.meetings.description,
        })
        .from(schema.meetings)
        .orderBy(asc(schema.meetings.date))

      return reply.status(200).send({ meetings })
    }
  )

  // GET /api/meetings/checked-in
  // List all meetings that the authenticated user has checked in
  app.get(
    '/api/meetings/checked-in',
    {
      onRequest: [app.authenticate],
      schema: {
        summary: 'List meetings user checked in',
        description: 'Lista todas as reuniões em que o usuário marcou presença',
        tags: ['meetings'],
        operationId: 'listMeetingsUserCheckedIn',
        response: {
          200: z.object({
            meetings: z.array(
              z.object({
                id: z.string(),
                type: z.enum(['group', 'one_on_one']),
                date: z.date(),
                description: z.string(),
              })
            ),
          }),
        },
      },
    },
    async (request, reply) => {
      const { sub: memberId } = request.user as RequestUser

      const meetings = await db
        .select({
          id: schema.meetings.id,
          type: schema.meetings.type,
          date: schema.meetings.date,
          description: schema.meetings.description,
        })
        .from(schema.meetings)
        .innerJoin(
          schema.meetingAttendance,
          and(
            eq(schema.meetingAttendance.meetingId, schema.meetings.id),
            eq(schema.meetingAttendance.memberId, memberId)
          )
        )
        .orderBy(asc(schema.meetings.date))

      return reply.status(200).send({ meetings })
    }
  )

  /**
   * POST /api/meetings/:id/check-in
   * Register attendance (for authenticated member)
   */
  app.post(
    '/api/meetings/:id/check-in',
    {
      onRequest: [app.authenticate],
      schema: {
        summary: 'Register meeting attendance',
        description: 'Marca presença',
        tags: ['meetings'],
        operationId: 'checkInMeeting',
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
      const { id: meetingId } = request.params
      const { sub: memberId } = request.user as RequestUser

      const [meeting] = await db
        .select()
        .from(schema.meetings)
        .where(eq(schema.meetings.id, meetingId))
        .limit(1)

      if (!meeting) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Reunião não encontrada',
        })
      }

      const [attendance] = await db
        .select()
        .from(schema.meetingAttendance)
        .where(
          and(
            eq(schema.meetingAttendance.meetingId, meetingId),
            eq(schema.meetingAttendance.memberId, memberId)
          )
        )
        .limit(1)

      if (attendance?.present) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Already checked in',
          message: 'Você já registrou presença nesta reunião',
        })
      }

      if (attendance) {
        await db
          .update(schema.meetingAttendance)
          .set({ present: true })
          .where(eq(schema.meetingAttendance.id, attendance.id))
      } else {
        await db.insert(schema.meetingAttendance).values({
          meetingId,
          memberId,
          present: true,
        })
      }

      return reply.status(200).send({ success: true })
    }
  )
}
