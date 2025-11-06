import cors from '@fastify/cors'
import fastifySwagger from '@fastify/swagger'
import fastifyScalar from '@scalar/fastify-api-reference'
import Fastify from 'fastify'
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod'
import { env } from './env'
import { rateLimitPlugin } from './plugins/rate-limit'
import { healthRoute } from './routes/health-route'

const app = Fastify({
  logger: {
    level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  },
}).withTypeProvider<ZodTypeProvider>()

export async function start() {
  try {
    const port = env.PORT
    const host = env.HOST

    // CORS
    await app.register(cors, {
      origin: env.FRONTEND_URL,
      credentials: true,
    })

    // Rate limiting
    await app.register(rateLimitPlugin)

    // Zod type provider
    app.setValidatorCompiler(validatorCompiler)
    app.setSerializerCompiler(serializerCompiler)

    await app.register(fastifySwagger, {
      openapi: {
        info: {
          title: 'Networking API',
          description:
            'This API provides endpoints to manage, connect, and interact with users in the Networking platform.',
          version: '1.0.0',
        },
        components: {
          securitySchemes: {
            bearerAuth: {
              type: 'http',
              scheme: 'bearer',
              bearerFormat: 'JWT',
            },
          },
        },
      },
    })

    await app.register(fastifyScalar, {
      routePrefix: '/api/docs',
    })

    // Health check
    app.register(healthRoute)

    await app.listen({ port, host })
    console.log(`🚀 Server listening on http://${host}:${port}`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}
