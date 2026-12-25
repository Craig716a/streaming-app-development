import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Vercel serves /api/* as serverless functions in production. The Vite dev server does not,
// so this middleware forwards /api/<name> requests to the same handler file locally.
const devApiPlugin = () => ({
  name: 'dev-api-routes',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url || !req.url.startsWith('/api/')) return next()
      const name = req.url.split('?')[0].replace(/^\/api\//, '').replace(/\/$/, '')
      if (!/^[a-z0-9-]+$/i.test(name)) return next()
      try {
        const mod = await server.ssrLoadModule(`/api/${name}.js`)
        await mod.default(req, res)
      } catch (error) {
        console.error(`[dev-api] ${name} failed:`, error)
        if (!res.writableEnded) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: 'Request failed' }))
        }
      }
    })
  },
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value
  }

  return {
    plugins: [react(), devApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(process.cwd(), 'src'),
      },
    },
  }
})
