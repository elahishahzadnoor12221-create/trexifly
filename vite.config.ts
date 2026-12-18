import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          const moduleId = id
          if (moduleId.includes('/node_modules/react/') || moduleId.includes('/node_modules/react-dom/') || moduleId.includes('/node_modules/scheduler/') || moduleId.includes('/node_modules/react-router/')) return 'react-vendor'
          if (moduleId.includes('/node_modules/leaflet/')) return 'leaflet'
          if (moduleId.endsWith('/src/data/klookCatalog.ts')) return 'klook-catalog'
        },
      },
    },
  },
  server: { port: 5363, strictPort: false },
})
