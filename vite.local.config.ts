import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { handleLiteApiHotels } from './api/hotels.ts'
import affiliateHandler from './api/affiliates/link.ts'

function localApiRoutes() {
  const attach = (middlewares: { use: (path: string, handler: (req: any, res: any, next: () => void) => void) => void }, apiKey: string) => {
    middlewares.use('/api/hotels', (req, res, next) => {
      if (req.method !== 'GET') { next(); return }
      const requestUrl = new URL(req.originalUrl || req.url || '/', 'http://localhost')
      handleLiteApiHotels(requestUrl.searchParams, apiKey).then(result => {
        res.statusCode = result.status
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'private, no-store')
        res.end(JSON.stringify(result.body))
      }).catch(error => {
        res.statusCode = 500
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Hotel API failed.' }))
      })
    })
    middlewares.use('/flights/lahore-to-dubai', (req, res, next) => {
      const requestUrl = new URL(req.originalUrl || req.url || '/', 'http://localhost')
      if (requestUrl.pathname === '/flights/lahore-to-dubai') {
        res.statusCode = 308
        res.setHeader('Location', requestUrl.pathname + '/' + requestUrl.search)
        res.end()
        return
      }
      next()
    })
    middlewares.use('/results', (req, res, next) => {
      const requestUrl = new URL(req.originalUrl || req.url || '/', 'http://localhost')
      if (requestUrl.pathname === '/results') {
        res.statusCode = 308
        res.setHeader('Location', requestUrl.pathname + '/' + requestUrl.search)
        res.end()
        return
      }
      next()
    })
    middlewares.use('/api/affiliates/link', (req, res, next) => {
      if (req.method !== 'GET') { next(); return }
      const requestUrl = new URL(req.originalUrl || req.url || '/', 'http://localhost')
      const query = Object.fromEntries(requestUrl.searchParams.entries())
      const response = {
        setHeader: (name: string, value: string) => res.setHeader(name, value),
        status(code: number) { res.statusCode = code; return this },
        json(body: unknown) { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); return this },
        end() { res.end() },
      }
      Promise.resolve(affiliateHandler({ method: req.method, query } as any, response as any)).catch(error => {
        res.statusCode = 500
        res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Affiliate redirect failed.' }))
      })
    })
  }
  return {
    name: 'trexifly-local-api-routes',
    configResolved(config: { mode: string; root: string }) {
      const env = loadEnv(config.mode, config.root, '')
      if (env.LITEAPI_KEY) process.env.LITEAPI_KEY = env.LITEAPI_KEY
    },
    configureServer(server: { middlewares: Parameters<typeof attach>[0] }) { attach(server.middlewares, process.env.LITEAPI_KEY ?? '') },
    configurePreviewServer(server: { middlewares: Parameters<typeof attach>[0] }) { attach(server.middlewares, process.env.LITEAPI_KEY ?? '') },
  }
}
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (env.LITEAPI_KEY) process.env.LITEAPI_KEY = env.LITEAPI_KEY
  return { plugins: [react(), tailwindcss(), localApiRoutes()], server: { host: '127.0.0.1', port: 5363, strictPort: true }, preview: { host: '127.0.0.1', port: 4174, strictPort: true }, build: { outDir: 'dist/client' } }
})
