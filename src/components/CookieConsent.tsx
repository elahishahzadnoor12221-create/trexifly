import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'

type Consent = { necessary: true; analytics: boolean; updatedAt: string }
const STORAGE_KEY = 'trexifly.cookie-consent.v1'
const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() ?? ''

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export function CookieConsent() {
  const location = useLocation()
  const [consent, setConsent] = useState<Consent | null | undefined>(undefined)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<Consent>
        if (parsed.necessary === true && typeof parsed.analytics === 'boolean') {
          setConsent({ necessary: true, analytics: parsed.analytics, updatedAt: parsed.updatedAt ?? '' })
          return
        }
      }
    } catch {
      // If storage is unavailable or malformed, ask again without blocking the site.
    }
    setConsent(null)
  }, [])

  useEffect(() => {
    const openSettings = () => setConsent(null)
    window.addEventListener('trexifly:cookie-settings', openSettings)
    return () => window.removeEventListener('trexifly:cookie-settings', openSettings)
  }, [])

  useEffect(() => {
    if (!consent?.analytics || !measurementId) return
    window.dataLayer = window.dataLayer ?? []
    window.gtag = window.gtag ?? function gtag(...args: unknown[]) { window.dataLayer?.push(args) }
    window.gtag('js', new Date())
    window.gtag('config', measurementId, { send_page_view: false })
    if (!document.getElementById('trexifly-ga4')) {
      const script = document.createElement('script')
      script.id = 'trexifly-ga4'
      script.async = true
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId)
      document.head.appendChild(script)
    }
  }, [consent?.analytics])

  useEffect(() => {
    if (!consent?.analytics || !measurementId || !window.gtag) return
    window.gtag('event', 'page_view', {
      page_title: document.title,
      page_location: window.location.href,
      page_path: location.pathname + location.search,
    })
  }, [consent?.analytics, location.pathname, location.search])

  function save(analytics: boolean) {
    const next: Consent = { necessary: true, analytics, updatedAt: new Date().toISOString() }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch { /* Site remains usable without persistence. */ }
    setConsent(next)
  }

  if (consent === undefined || consent !== null) return null

  return (
    <aside aria-label="Cookie preferences" className="trexifly-cookie-consent fixed inset-x-3 bottom-20 z-[70] mx-3 max-w-3xl rounded-2xl border border-[var(--primary-green)] bg-white p-4 text-slate-900 shadow-[0_18px_60px_rgba(20,20,20,.22)] sm:inset-x-5 sm:bottom-5 sm:mx-auto sm:flex sm:items-center sm:gap-5 sm:p-5">

      <style>{`html[data-theme="dark"] .trexifly-cookie-consent { background-color: #13241d; border-color: #355747; color: rgb(226 232 240); } html[data-theme="dark"] .trexifly-cookie-consent .cookie-consent-heading { color: #fff; } html[data-theme="dark"] .trexifly-cookie-consent .cookie-consent-copy { color: rgb(226 232 240); } html[data-theme="dark"] .trexifly-cookie-consent a { color: #d4af37; } html[data-theme="dark"] .trexifly-cookie-consent button:first-child { border-color: #557565; color: rgb(226 232 240); }`}</style>
      <div className="min-w-0 flex-1">
        <p className="cookie-consent-heading text-sm font-extrabold">Your privacy choices</p>
        <p className="cookie-consent-copy mt-1 text-xs leading-5 text-slate-600">Trexifly uses essential storage for site preferences. Optional analytics are off unless you allow them. Partner websites may use their own cookies when you follow a booking link. <a href="/privacy-policy" className="font-semibold text-[#134E3A] underline">Privacy policy</a>.</p>
      </div>
      <div className="mt-3 flex shrink-0 flex-wrap gap-2 sm:mt-0">
        <button type="button" onClick={() => save(false)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">Reject optional</button>
        <button type="button" onClick={() => save(Boolean(measurementId))} className="rounded-lg bg-[#134E3A] px-3 py-2 text-xs font-bold text-white hover:bg-[#0D3829] disabled:cursor-not-allowed disabled:opacity-60">{measurementId ? 'Allow analytics' : 'Save preferences'}</button>
      </div>
    </aside>
  )
}
