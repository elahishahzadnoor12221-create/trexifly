import { useEffect, useMemo, useState } from 'react'

type Props = { enabled: boolean; flightSearchCode: string; apiProbeUrl: string }
type FallbackReason = 'provider' | 'timeout' | null

const FLIGHT_PAGE_ORIGIN = 'https://flights.trexifly.com'
const AVIASALES_MARKER_ID = '806576'
const TRIP_COM_COMPARE_URL = 'https://www.trip.com/t/SsY6ZaegIX2'

export function TravelpayoutsFlightsWidget({ enabled, flightSearchCode, apiProbeUrl }: Props) {
  const [frameHeight, setFrameHeight] = useState(1400)
  const [frameLoaded, setFrameLoaded] = useState(false)
  const [fallbackReason, setFallbackReason] = useState<FallbackReason>(null)
  const [probeComplete, setProbeComplete] = useState(false)
  const partnerSearchUrl = useMemo(() => {
    const url = new URL('https://www.aviasales.com/search/' + encodeURIComponent(flightSearchCode))
    url.searchParams.set('marker', AVIASALES_MARKER_ID)
    return url.toString()
  }, [flightSearchCode])
  const frameUrl = useMemo(
    () => FLIGHT_PAGE_ORIGIN + '/?flightSearch=' + encodeURIComponent(flightSearchCode),
    [flightSearchCode],
  )

  useEffect(() => {
    if (!enabled) return
    const fitViewport = () => setFrameHeight(window.innerWidth < 640 ? 1650 : window.innerWidth < 1024 ? 1500 : 1400)
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== FLIGHT_PAGE_ORIGIN) return
      const payload = event.data as { type?: string; height?: number; iframeHeight?: number } | null
      if (!payload || (payload.type !== 'trexifly:resize' && payload.type !== 'tpwl:resize')) return
      const nextHeight = Number(payload.height ?? payload.iframeHeight)
      if (Number.isFinite(nextHeight) && nextHeight >= 500 && nextHeight <= 12000) setFrameHeight(Math.ceil(nextHeight))
    }
    fitViewport()
    window.addEventListener('resize', fitViewport, { passive: true })
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('resize', fitViewport)
      window.removeEventListener('message', onMessage)
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled || !apiProbeUrl) return
    let active = true
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 14000)
    fetch(apiProbeUrl, { headers: { Accept: 'application/json' }, signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        const payload = await response.json().catch(() => null) as { ok?: boolean } | null
        if (!active) return
        if (!response.ok || payload?.ok !== true) setFallbackReason('provider')
        setProbeComplete(true)
      })
      .catch(() => {
        if (!active) return
        setFallbackReason('timeout')
        setProbeComplete(true)
      })
    return () => {
      active = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [enabled, apiProbeUrl])

  useEffect(() => {
    if (!enabled || fallbackReason || frameLoaded) return
    const timeout = window.setTimeout(() => setFallbackReason('timeout'), 22000)
    return () => window.clearTimeout(timeout)
  }, [enabled, fallbackReason, frameLoaded])

  if (!enabled || !flightSearchCode) {
    return <div role="status" className="w-full bg-white px-4 py-12 text-center text-sm text-slate-600">Preparing your live flight search...</div>
  }

  if (fallbackReason) {
    return <section aria-label="Live flight search fallback" className="mx-auto w-full max-w-3xl rounded-2xl border border-[#1F4FD1]/40 bg-[#0C162D] p-5 text-white shadow-sm sm:p-7">
      <div className="mx-auto grid size-12 place-items-center rounded-full bg-blue-50 text-[#1F4FD1] dark:bg-blue-950/50">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M13 5l7 7-7 7"/></svg>
      </div>
      <p className="mt-4 text-center text-[10px] font-extrabold uppercase tracking-[.18em] !text-[#F97316]">Trexifly flight search</p>
      <h2 className="mt-2 text-center text-xl font-extrabold !text-white">Live fares are temporarily unavailable here</h2>
      <p className="mx-auto mt-2 max-w-xl text-center text-sm leading-6 !text-slate-200">Your flight details are ready. Continue securely on our Aviasales partner portal to view available fares and complete your search.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <a href={partnerSearchUrl} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-marker={AVIASALES_MARKER_ID} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1F4FD1] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
          Continue Search on Partner Portal <span aria-hidden="true">↗</span>
        </a>
        <a href={TRIP_COM_COMPARE_URL} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner="trip.com" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/35 bg-white px-5 py-3 text-sm font-extrabold text-[#0C162D] shadow-sm transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#0C162D]">
          Compare on Trip.com <span aria-hidden="true">↗</span>
        </a>
      </div>
      <p className="mt-3 text-center text-[10px] leading-5 !text-slate-400">Aviasales opens with your route, dates and passenger details prefilled. Trip.com opens its partner comparison page in a new tab.</p>
    </section>
  }

  return <section aria-label="Live Trexifly flight results" className="w-full min-w-0 overflow-hidden bg-white">
    <iframe
      key={frameUrl}
      title="Trexifly live flight search and airline tickets"
      src={frameUrl}
      loading="eager"
      referrerPolicy="strict-origin-when-cross-origin"
      allow="clipboard-write; fullscreen"
      onLoad={() => setFrameLoaded(true)}
      className="block w-full border-0 bg-white"
      style={{ height: `clamp(1480px, ${frameHeight + 420}px, 12420px)`, minHeight: '1480px', border: 0, transform: 'translateY(-420px)', marginBottom: '-420px' }}
    />
    <div className="flex justify-end bg-white px-2 py-2 sm:px-4">
      <a
        href={frameUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs font-medium text-slate-500 underline decoration-slate-300 underline-offset-4 transition hover:text-[#1F4FD1]"
      >
        Open full-screen flight search &#x2197;
      </a>
    </div>
    {!frameLoaded && !probeComplete && <span className="sr-only" role="status">Loading live flight search</span>}
  </section>
}
