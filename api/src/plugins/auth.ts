import fastifyCookie from '@fastify/cookie'
import fastifyJwt from '@fastify/jwt'
import { eq } from 'drizzle-orm'
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import fp from 'fastify-plugin'
import { db } from '~/db/client'
import { schema } from '~/db/schema'
import { env } from '~/env'

export interface RequestUser {
  sub: string
  email: string
  role: string
  name: string
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: any, reply: any) => Promise<void>
    getUser: (request: any) => Promise<any>
    verifyRole: (
      allowedRoles: string[]
    ) => (request: any, reply: any) => Promise<void>
  }
  interface FastifyRequest {
    // @ts-expect-error
    user?: RequestUser
  }
}

// export const authPlugin: FastifyPluginAsync = async app => {
export default fp(async (app: FastifyInstance) => {
  await app.register(fastifyJwt, {
    secret: env.JWT_SECRET,
  })

  await app.register(fastifyCookie, {
    secret: env.JWT_SECRET,
  })

  app.decorate(
    'authenticate',
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const authHeader = request.headers.authorization

        if (!authHeader) {
          reply.setCookie('token', '', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 0,
          })

          return reply.status(401).send({
            statusCode: 401,
            error: 'Unauthorized',
            message: 'Não autorizado.',
          })
        }

        const parts = authHeader.split(' ')
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
          reply.setCookie('token', '', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 0,
          })

          return reply.status(401).send({
            statusCode: 401,
            code: 'AUTH_BAD_FORMAT',
            error: 'Unauthorized',
            message: 'Não autorizado.',
          })
        }

        const token = parts[1]
        const payload = await (app as any).jwt.verify(token)
        // payload should contain user id, email, role
        request.user = {
          sub: payload.sub,
          email: payload.email,
          role: payload.role,
          name: payload.name,
        }
      } catch (err) {
        return reply.status(401).send({
          statusCode: 401,
          code: 'AUTH_INVALID_TOKEN',
          error: 'Unauthorized',
          message: 'Não autorizado.',
        })
      }
    }
  )

  // Helper to get user from token
  app.decorate('getUser', async (request: any) => {
    const decoded = request.user

    if (!decoded || !decoded.sub) {
      return null
    }

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, decoded.sub))
      .limit(1)

    return user || null
  })

  // Role verification decorator
  app.decorate(
    'verifyRole',
    (allowedRoles: string[]) => async (request: any, reply: any) => {
      await app.authenticate(request, reply)

      const user = await app.getUser(request)

      if (!user) {
        return reply.status(401).send({
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Usuário não autenticado',
        })
      }

      if (!allowedRoles.includes(user.role)) {
        return reply.status(403).send({
          statusCode: 403,
          error: 'Forbidden',
          message: 'Você não tem permissão para realizar esta ação',
        })
      }

      request.userData = user
    }
  )
})
