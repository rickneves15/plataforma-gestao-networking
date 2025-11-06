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

const server = Fastify({
  logger: {
    level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  },
}).withTypeProvider<ZodTypeProvider>()

// CORS
server.register(cors, {
  origin: env.FRONTEND_URL,
  credentials: true,
})

// Rate limiting
server.register(rateLimitPlugin)

// Zod type provider
server.setValidatorCompiler(validatorCompiler)
server.setSerializerCompiler(serializerCompiler)

if (env.NODE_ENV === 'development') {
  server.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Networking API',
        description:
          'This API provides endpoints to manage, connect, and interact with users in the Networking platform.',
        version: '1.0.0',
      },
    },
  })

  server.register(fastifyScalar, {
    routePrefix: '/docs',
  })
}

// Health check
server.register(healthRoute)

export { server }
