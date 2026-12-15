import { useEffect, useMemo, useState } from 'react'
import { buildWhiteLabelUrl, parseWhiteLabelSearchCode } from '../lib/whiteLabel'

type Props = { enabled: boolean; flightSearchCode: string; apiProbeUrl: string }
type FallbackReason = 'provider' | 'timeout' | null
type FlightOffer = { id: string; airlineCode: string; flightNumber: string; departureAt: string; arrivalAt: string | null; price: number; currency: string; stops: number | null; durationMinutes: number | null; bookingUrl: string; trexiflyBookingUrl: string | null; markerId: string; cached?: boolean; cabinClass?: string; baggageAllowance?: string | null; layoverAirport?: string | null }
type FlightSearchPayload = { ok?: boolean; offers?: FlightOffer[]; flexibleOffers?: FlightOffer[]; currency?: string; error?: string }
const AIRLINES: Record<string, string> = { PK: 'Pakistan International Airlines (PIA)', PA: 'Airblue', ER: 'SereneAir', '9P': 'Fly Jinnah', PF: 'AirSial', EK: 'Emirates', EY: 'Etihad Airways', SV: 'Saudia', QR: 'Qatar Airways', XY: 'flynas', F3: 'flyadeal', FZ: 'flydubai', G9: 'Air Arabia', TK: 'Turkish Airlines', PC: 'Pegasus Airlines', BA: 'British Airways', LH: 'Lufthansa', AF: 'Air France', KL: 'KLM', SQ: 'Singapore Airlines', MH: 'Malaysia Airlines', TG: 'Thai Airways', CX: 'Cathay Pacific' }
const TRIP_COM_COMPARE_URL = 'https://www.trip.com/t/SsY6ZaegIX2'

const FLIGHT_PAGE_ORIGIN = 'https://flights.trexifly.com'
const AVIASALES_MARKER_ID = '806576'

export function TravelpayoutsFlightsWidget({ enabled, flightSearchCode, apiProbeUrl }: Props) {
  const [frameHeight, setFrameHeight] = useState(1400)
  const [frameLoaded, setFrameLoaded] = useState(false)
  const [fallbackReason, setFallbackReason] = useState<FallbackReason>(null)
  const [probeComplete, setProbeComplete] = useState(false)
  const [offers, setOffers] = useState<FlightOffer[]>([])
  const [nearbyDateFare, setNearbyDateFare] = useState(false)
  const partnerSearchUrl = useMemo(() => {
    const url = new URL('https://www.aviasales.com/search/' + encodeURIComponent(flightSearchCode))
    url.searchParams.set('marker', AVIASALES_MARKER_ID)
    return url.toString()
  }, [flightSearchCode])
  const frameUrl = useMemo(() => {
    try {
      const search = parseWhiteLabelSearchCode(flightSearchCode)
      return search ? buildWhiteLabelUrl(search) : ''
    } catch {
      return ''
    }
  }, [flightSearchCode])
  const liveResultsLink = frameUrl ? (
    <div className="mt-5 space-y-2">
      <a
        href={frameUrl}
        target="_blank"
        rel="noopener"
        aria-label="See all live results from more airlines"
        data-testid="white-label-live-results"
        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-gold)] px-5 py-3 text-center text-sm font-extrabold text-[var(--primary-green-dark)] shadow-sm transition hover:bg-[var(--accent-gold-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-green)] focus:ring-offset-2 dark:focus:ring-offset-slate-950"
      >
        See all live results from more airlines <span aria-hidden="true">↗</span>
      </a>
      <p className="text-center text-[11px] leading-5 text-slate-600 dark:text-slate-300">Opens Trexifly's live flight search in a new tab. Booking is completed on the airline or travel agency website.</p>
    </div>
  ) : null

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
    const timeout = window.setTimeout(() => controller.abort(), 16000)
    fetch(apiProbeUrl, { headers: { Accept: 'application/json' }, signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        const payload = await response.json().catch(() => null) as FlightSearchPayload | null
        if (!active) return
        const isValidOffer = (offer: FlightOffer) => offer && Number(offer.price) > 0 && typeof offer.departureAt === 'string' && typeof offer.bookingUrl === 'string'
        const found = Array.isArray(payload?.offers) ? payload.offers.filter(isValidOffer) : []
        const nearby = Array.isArray(payload?.flexibleOffers) ? payload.flexibleOffers.filter(isValidOffer) : []
        const selectedOffers = found.length > 0 ? found : nearby
        setOffers(selectedOffers)
        setNearbyDateFare(found.length === 0 && nearby.length > 0)
        if (!response.ok || payload?.ok !== true || selectedOffers.length === 0) setFallbackReason('provider')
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

  if (offers.length > 0) {
    const formatTime = (value: string | null) => value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'
    const formatDuration = (minutes: number | null) => minutes ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : 'Duration not supplied'
    return <section aria-label="Flight result cards" className="mx-auto w-full max-w-5xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2"><div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[var(--primary-green)]">Aviasales flight data</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Available flight fares</h2><p className="mt-1 text-xs text-slate-500">{nearbyDateFare ? 'Nearby-date cached fare observations for your selected route. Final availability and price are confirmed by the airline or booking partner.' : 'Cached fare observations for your selected route. Final availability and price are confirmed by the airline or booking partner.'}</p></div><span className="rounded-full bg-[var(--bg-mint)] px-3 py-1.5 text-[10px] font-bold text-[var(--primary-green)]">{offers.length} fares found</span></div>
      {liveResultsLink}
      <div className="space-y-3">{offers.map(offer => <article key={offer.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[var(--primary-green)] hover:shadow-md sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="flex items-center gap-2"><span aria-hidden="true" className="grid size-9 place-items-center rounded-lg border border-[var(--primary-green)]/20 bg-[var(--bg-mint)] text-[10px] font-black text-[var(--primary-green)]">{offer.airlineCode || '?'}</span><div><p className="text-sm font-extrabold text-slate-900">{AIRLINES[offer.airlineCode] ?? (offer.airlineCode ? `${offer.airlineCode} airline` : 'Airline')}</p><p className="text-[10px] font-semibold text-slate-500">IATA {offer.airlineCode || 'not supplied'}</p></div></div>{nearbyDateFare && <span className="mt-1 inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600">Nearby date fare · {offer.departureAt.slice(0, 10)}</span>}<p className="mt-1 text-xs text-slate-500">Flight {offer.flightNumber || 'number not supplied'} · {offer.airlineCode}</p></div><div className="text-right"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Fare found in partner cache</p><p className="text-2xl font-black tracking-tight text-slate-900">{offer.currency} {Number(offer.price).toLocaleString()}</p></div></div>
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl bg-slate-50 p-3"><div><p className="text-xl font-extrabold text-slate-900">{formatTime(offer.departureAt)}</p><p className="text-xs font-bold text-slate-700">{offer.departureAt.slice(0, 10)}</p></div><div className="text-center"><p className="text-[10px] font-semibold text-slate-500">{formatDuration(offer.durationMinutes)}</p><div className="my-1 h-px w-14 bg-slate-300"/><p className="text-[10px] font-semibold text-slate-500">{offer.stops === null ? 'Stops unknown' : offer.stops === 0 ? 'Non-stop' : `${offer.stops} stop${offer.stops === 1 ? '' : 's'}`}</p></div><div className="text-right"><p className="text-xl font-extrabold text-slate-900">{formatTime(offer.arrivalAt)}</p><p className="text-xs font-bold text-slate-700">{offer.arrivalAt?.slice(0, 10) ?? 'Arrival estimate'}</p></div></div>
        <div className="mt-3 grid gap-2 rounded-xl border border-slate-100 p-3 text-xs sm:grid-cols-3"><p><strong>Cabin:</strong> {offer.cabinClass || 'Not supplied'}</p><p><strong>Baggage:</strong> {offer.baggageAllowance || 'Confirm on fare rules'}</p><p><strong>Layover airport:</strong> {offer.stops === 0 ? 'Not applicable' : offer.layoverAirport || 'Not supplied by cached fare API'}</p></div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3"><a href={offer.bookingUrl} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-marker={AVIASALES_MARKER_ID} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--primary-green)] px-3 py-2.5 text-xs font-extrabold text-white hover:bg-[var(--primary-green-dark)]">Book on Aviasales ↗</a><a href={offer.trexiflyBookingUrl ?? frameUrl} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-marker={AVIASALES_MARKER_ID} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--primary-green)] bg-white px-3 py-2.5 text-xs font-extrabold text-[var(--primary-green)] hover:bg-[var(--bg-mint)] [html[data-theme=dark]_&]:!bg-[var(--primary-green-dark)] [html[data-theme=dark]_&]:!text-white">Open on Trexifly ↗</a><a href={TRIP_COM_COMPARE_URL} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner="trip.com" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-extrabold text-slate-800 hover:bg-slate-50 [html[data-theme=dark]_&]:!bg-[var(--primary-green-dark)] [html[data-theme=dark]_&]:!text-white">Compare on Trip.com ↗</a></div>
      </article>)}</div>
      <p className="text-[10px] leading-5 text-slate-500">Merged cached fare observations from supported Travelpayouts endpoints. These are not a complete live schedule. Cabin is the requested search class; baggage and connection-airport details are shown only when the provider supplies them. Confirm fare rules, stopovers and final price at checkout.</p>
    </section>
  }

  if (fallbackReason) {
    return <section aria-label="Live flight search fallback" className="mx-auto w-full max-w-3xl rounded-2xl border border-[var(--primary-green)]/40 bg-[var(--primary-green-dark)] p-5 text-white shadow-sm sm:p-7">
      <div className="mx-auto grid size-12 place-items-center rounded-full bg-[var(--bg-mint)] text-[var(--primary-green)] dark:bg-[var(--primary-green-dark)]/30 dark:text-white">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M13 5l7 7-7 7"/></svg>
      </div>
      <p className="mt-4 text-center text-[10px] font-extrabold uppercase tracking-[.18em] !text-[var(--accent-gold)]">Trexifly flight search</p>
      <h2 className="mt-2 text-center text-xl font-extrabold !text-white">No cached fares found for these exact dates</h2>
      <p className="mx-auto mt-2 max-w-xl text-center text-sm leading-6 !text-slate-200">The Aviasales Data API did not return a cached fare for this route and date. You can still check current availability directly with our booking partners.</p>
      {liveResultsLink}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <a href={partnerSearchUrl} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-marker={AVIASALES_MARKER_ID} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary-green)] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[var(--primary-green-dark)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-green)] focus:ring-offset-2">
          Continue Search on Partner Portal <span aria-hidden="true">↗</span>
        </a>
        <a href={TRIP_COM_COMPARE_URL} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner="trip.com" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/35 bg-[var(--primary-green)] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[var(--primary-green-dark)] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[var(--primary-green-dark)]">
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
        className="text-xs font-medium text-slate-500 underline decoration-slate-300 underline-offset-4 transition hover:text-[var(--primary-green)]"
      >
        Open full-screen flight search &#x2197;
      </a>
    </div>
    {!frameLoaded && !probeComplete && <span className="sr-only" role="status">Loading live flight search</span>}
  </section>
}
