import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'

export const healthRoute: FastifyPluginAsyncZod = async app => {
  app.get(
    '/health',
    {
      schema: {
        summary: 'Health check',
        description: 'Check if the server is healthy',
        tags: ['health'],
        operationId: 'health',
        response: {
          200: z.object({
            status: z.string(),
            timestamp: z.string(),
          }),
        },
      },
    },
    async () => {
      return { status: 'ok', timestamp: new Date().toISOString() }
    }
  )
}
