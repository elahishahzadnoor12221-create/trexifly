import { createElement } from 'react'
import { renderToPipeableStream } from 'react-dom/server'
import { createServer } from 'vite'
import { PassThrough } from 'node:stream'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const dist = join(root, 'dist', 'client')
const routes = [
  '/', '/about', '/contact', '/privacy-policy', '/terms', '/affiliate-disclosure',
  '/umrah', '/pakistan-tours', '/guides',
  '/flights/lahore-to-dubai', '/flights/islamabad-to-london',
  '/hotels/hunza-valley', '/hotels/skardu',
  '/guides/stays-dubai-makkah', '/guides/stays-london-europe',
  '/guides/stays-new-york-toronto', '/guides/stays-sydney-auckland',
  '/guides/stays-northern-pakistan', '/guides/international-airport-transfers',
  '/guides/hunza-skardu-best-time', '/guides/smart-flight-comparison-tips',
  '/guides/northern-pakistan-road-safety-packing',
]

const vite = await createServer({
  configFile: join(root, 'vite.local.config.ts'),
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
})

try {
  const { StaticApp } = await vite.ssrLoadModule('/src/App.tsx')

  const renderRoute = (path) => new Promise((resolve, reject) => {
    const output = new PassThrough()
    const chunks = []
    const renderErrors = []
    output.on('data', chunk => chunks.push(chunk))
    output.on('end', () => {
      const markup = Buffer.concat(chunks).toString('utf8')
      if (renderErrors.length) reject(new Error(path + ': ' + renderErrors.map(error => error?.message ?? String(error)).join('; ')))
      else resolve(markup)
    })
    output.on('error', reject)

    let settled = false
    const fail = error => {
      if (settled) return
      settled = true
      reject(error)
    }
    const stream = renderToPipeableStream(createElement(StaticApp, { path }), {
      onAllReady() {
        if (settled) return
        settled = true
        stream.pipe(output)
      },
      onShellError: fail,
      onError: error => renderErrors.push(error),
    })
    setTimeout(() => {
      if (!settled) {
        stream.abort()
        fail(new Error('SSR timed out for ' + path))
      }
    }, 20000).unref?.()
  })

  for (const route of routes) {
    const file = route === '/' ? join(dist, 'index.html') : join(dist, route.slice(1), 'index.html')
    if (!existsSync(file)) throw new Error('Missing route HTML: ' + route)
    let html = readFileSync(file, 'utf8')
    const appHtml = await renderRoute(route)
    if (!appHtml.includes('<main id="main"') || !/<h1[\s>]/i.test(appHtml)) {
      throw new Error(route + ': SSR output is incomplete (' + appHtml.length + ' chars)')
    }
    html = html.replace('<div id="app-root"></div>', '<div id="app-root">' + appHtml + '</div>')
    html = html.replace(/<main id="seo-prerender"[\s\S]*?<\/main>/i, '')
    html = html.replace(/<style>#app-root\{min-height:1600px\}@media\(min-width:640px\)\{#app-root\{min-height:1100px\}\}<\/style>/i, '')
    writeFileSync(file, html)
    console.log('SSR prerendered ' + route + ' (' + appHtml.length + ' chars)')
  }
  console.log('Server-rendered HTML complete: ' + routes.length + ' routes.')
} finally {
  await vite.close()
}
