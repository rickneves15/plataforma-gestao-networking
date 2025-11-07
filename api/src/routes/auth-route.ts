import { eq } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import bcrypt from 'bcryptjs'
import z, { email } from 'zod'
import { responseErrorSchema } from '~/schemas/response'
import { env } from '~/env'
import type { RequestUser } from '~/plugins/auth'

export const authRoute: FastifyPluginAsyncZod = async app => {
  /**
   * POST /api/auth/sign-up
   * Sign in
   */
  app.post(
    '/api/auth/sign-in',
    {
      schema: {
        summary: 'Sign in',
        description: 'Sign in',
        tags: ['auth'],
        operationId: 'signIn',
        body: z.object({
          email: z.email(),
          password: z.string(),
        }),
        response: {
          200: z.object({
            token: z.string(),
          }),
          400: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const body = request.body

      const email = body.email.toLowerCase()
      const password = body.password

      const [user] = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.email, email))
      if (!user) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Usuário ou senha incorretos.',
        })
      }

      const isPasswordValid = await bcrypt.compare(password, user.password)
      if (!isPasswordValid) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Usuário ou senha incorretos.',
        })
      }

      const token = app.jwt.sign(
        { sub: user.id, email: user.email, role: user.role, name: user.name },
        { expiresIn: env.JWT_EXPIRES_IN, sub: user.id }
      )

      return reply.status(200).send({
        token,
      })
    }
  )

  /**
   * GET /api/auth/verify
   * Verify token
   */
  app.get(
    '/api/auth/verify',
    {
      onRequest: [app.authenticate],
      schema: {
        summary: 'Verify token',
        description: 'Verify token',
        tags: ['auth'],
        operationId: 'verifyToken',
        response: {
          200: z.object({
            email: z.string(),
            role: z.string(),
            name: z.string(),
          }),
          401: responseErrorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const { email, role, name } = request.user as RequestUser
        return reply.status(200).send({
          email,
          role,
          name,
        })
      } catch (err) {
        return reply.status(401).send({
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Token inválido ou expirado.',
        })
      }
    }
  )
}
