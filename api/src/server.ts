import { server } from '~/app'
import { env } from './env'

server.listen({ port: env.PORT, host: env.HOST }).then(() => {
  console.log('HTTP server running!')
})
