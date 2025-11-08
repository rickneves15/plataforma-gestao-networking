import { asc, eq } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { db } from '~/db/client'
import { schema } from '~/db/schema'

export const usersRoute: FastifyPluginAsyncZod = async app => {
  /**
   * GET /api/users
   * Get all users
   */
  app.get(
    '/api/users',
    {
      onRequest: [app.verifyRole(['ADMIN'])],
      schema: {
        summary: 'Get all users',
        description: 'Get all users',
        tags: ['users'],
        operationId: 'getUsers',
        response: {
          200: z.object({
            users: z.array(
              z.object({
                id: z.uuid(),
                name: z.string(),
                email: z.email(),
                business: z.string(),
                role: z.enum(['ADMIN', 'MEMBER']),
                created_at: z.date(),
              })
            ),
          }),
        },
      },
    },
    async (_, reply) => {
      const users = await db
        .select({
          id: schema.users.id,
          name: schema.users.name,
          email: schema.users.email,
          business: schema.users.business,
          role: schema.users.role,
          created_at: schema.users.createdAt,
        })
        .from(schema.users)
        .orderBy(asc(schema.users.name))

      return reply.status(200).send({
        users,
      })
    }
  )

  /**
   * GET /api/users/:id
   * Get user by id
   */

  app.get(
    '/api/users/:id',
    {
      onRequest: [app.verifyRole(['ADMIN'])],
      schema: {
        summary: 'Get user by id',
        description: 'Get user by id',
        tags: ['users'],
        operationId: 'getUserById',
        params: z.object({
          id: z.string(),
        }),
        response: {
          200: z.object({
            user: z.object({
              id: z.uuid(),
              name: z.string(),
              email: z.email(),
              business: z.string(),
              role: z.enum(['ADMIN', 'MEMBER']),
              created_at: z.date(),
            }),
          }),
          404: z.object({
            statusCode: z.number(),
            error: z.string(),
            message: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params

      const [user] = await db
        .select({
          id: schema.users.id,
          name: schema.users.name,
          email: schema.users.email,
          business: schema.users.business,
          role: schema.users.role,
          created_at: schema.users.createdAt,
        })
        .from(schema.users)
        .where(eq(schema.users.id, id))
        .limit(1)

      if (!user) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Usuário não encontrado',
        })
      }

      return { user }
    }
  )
}
