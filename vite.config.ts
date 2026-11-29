import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  // Production builds use a dedicated Wrangler config in a folder without local dev secrets.
  // Dev keeps the root wrangler.jsonc so existing local Worker bindings remain available.
  plugins: [react(), tailwindcss(), cloudflare({
    configPath: mode === 'production' ? 'config/cloudflare/wrangler.build.jsonc' : undefined,
  })],
  server: { port: 5363, strictPort: false },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 20 },
            { name: 'router-vendor', test: /node_modules[\\/](react-router|@remix-run)[\\/]/, priority: 20 },
            { name: 'motion-vendor', test: /node_modules[\\/](motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
            { name: 'icons-vendor', test: /node_modules[\\/]lucide-react[\\/]/, priority: 20 },
            { name: 'geo-vendor', test: /node_modules[\\/](d3-[^\\/]+|topojson-client|world-atlas)[\\/]/, priority: 20 },
            { name: 'vendor', test: /node_modules[\\/]/, priority: 0, maxSize: 400 * 1024 },
          ],
        },
      },
    },
  },
}))
