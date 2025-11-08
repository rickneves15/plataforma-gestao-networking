import cors from '@fastify/cors'
import fastifySwagger from '@fastify/swagger'
import fastifyScalar from '@scalar/fastify-api-reference'
import Fastify from 'fastify'
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod'
import { env } from './env'
import authPlugin from './plugins/auth'
import { rateLimitPlugin } from './plugins/rate-limit'
import { authRoute } from './routes/auth-route'
import { healthRoute } from './routes/health-route'
import { intentionsRoute } from './routes/intentions.route'
import { invitesRoute } from './routes/invites-route'
import { meetingsRoute } from './routes/meetings-route'
import { paymentsRoute } from './routes/payments-route'
import { referralsRoute } from './routes/referrals-routes'
import { thanksRoute } from './routes/thanks-route'
import { usersRoute } from './routes/users-route'

const server = Fastify().withTypeProvider<ZodTypeProvider>()

// CORS
server.register(cors, {
  origin: env.FRONTEND_URL,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
})

// Rate limiting
server.register(rateLimitPlugin)

// Authentication
server.register(authPlugin)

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
    transform: jsonSchemaTransform,
  })

  server.register(fastifyScalar, {
    routePrefix: '/docs',
  })
}

// Zod type provider
server.setValidatorCompiler(validatorCompiler)
server.setSerializerCompiler(serializerCompiler)

// Health check
server.register(healthRoute)

// Routes
server.register(authRoute)
server.register(intentionsRoute)
server.register(invitesRoute)
server.register(usersRoute)
server.register(referralsRoute)
server.register(thanksRoute)
server.register(meetingsRoute)
server.register(paymentsRoute)

export { server }
