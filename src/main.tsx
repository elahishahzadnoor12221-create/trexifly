import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

import { App } from './App'
import './styles.css'

const appRoot = document.getElementById('app-root')!
const app = <StrictMode><App /></StrictMode>
const pathname = window.location.pathname.replace(/\/+$/, '') || '/'

function mountApp() {
  // Query-driven search states and noindex utility routes are intentionally
  // client-rendered; stable SEO routes hydrate their server-rendered HTML.
  if (window.location.search || !appRoot.hasChildNodes()) {
    createRoot(appRoot).render(app)
  } else {
    hydrateRoot(appRoot, app)
  }
}

const pagePreloads: Promise<unknown>[] = []
if (!window.location.search && appRoot.hasChildNodes()) {
  if (pathname === '/umrah' || pathname === '/pakistan-tours') {
    pagePreloads.push(import('./pages/PakistanOfferings'))
  }
  if (pathname === '/guides') {
    pagePreloads.push(import('./pages/TravelGuidePages'), import('./pages/StaysGuides'))
  } else if (pathname.startsWith('/guides/stays-')) {
    pagePreloads.push(import('./pages/StaysGuides'))
  } else if (pathname.startsWith('/guides/')) {
    pagePreloads.push(import('./pages/TravelGuidePages'))
  }
}

if (pagePreloads.length) {
  void Promise.all(pagePreloads).then(mountApp, mountApp)
} else {
  mountApp()
}
