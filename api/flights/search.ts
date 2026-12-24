type ApiEnv = { TRAVELPAYOUTS_API_TOKEN?: string; TRAVELPAYOUTS_MARKER_ID?: string; TRAVELPAYOUTS_TRS?: string; TRAVELPAYOUTS_TRS_ID?: string }
type VercelRequest = { method?: string; query?: Record<string, string | string[] | undefined>; env?: ApiEnv }
type VercelResponse = { setHeader(name: string, value: string): void; status(code: number): VercelResponse; json(body: unknown): VercelResponse }
declare const process: { env: ApiEnv }

type ProviderFare = {
  origin?: string; destination?: string; origin_airport?: string; destination_airport?: string;
  price?: number; currency?: string; airline?: string; flight_number?: string;
  departure_at?: string; return_at?: string; transfers?: number; duration?: number; duration_to?: number;
  link?: string; found_at?: string;
}
type FareResponse<T> = { success?: boolean; data?: T; error?: string | null; currency?: string }
const VERIFIED_FLIGHT_PARTNER_URL = 'https://aviasales.tpx.lv/ZOqzJHaf'
const MARKER_ID = '806576'
const ALLOWED_CURRENCIES = new Set(['USD','EUR','GBP','PKR','AED','SAR','CAD','AUD'])
function first(value: string | string[] | undefined): string { return (Array.isArray(value) ? value[0] : value ?? '').trim() }
function validDate(value: string): boolean { return /^\d{4}-\d{2}(-\d{2})?$/.test(value) && !Number.isNaN(Date.parse(value.length === 7 ? value + '-01' : value)) }
function asNumber(value: unknown): number | null { const n = Number(value); return Number.isFinite(n) && n > 0 ? n : null }
function flattenFareData(value: unknown): ProviderFare[] {
  if (Array.isArray(value)) return value.flatMap(item => flattenFareData(item))
  if (!value || typeof value !== 'object') return []
  const row = value as Record<string, unknown>
  if (asNumber(row.price) && typeof row.departure_at === 'string') return [row as ProviderFare]
  return Object.values(row).flatMap(item => flattenFareData(item))
}
function cabinLabel(value: string): string { return value === 'C' ? 'Business' : value === 'F' ? 'First' : value === 'W' ? 'Premium Economy' : 'Economy' }
function withMarker(path: string | undefined): string | null {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return null
  try { const url = new URL(path, 'https://www.aviasales.com'); if (url.origin !== 'https://www.aviasales.com') return null; url.searchParams.set('marker', MARKER_ID); return url.toString() } catch { return null }
}
function aviasalesDate(value: string): string { const [, year, month, day] = value.match(/^(\d{4})-(\d{2})-(\d{2})$/) ?? []; return year && month && day ? day + month : '' }
function aviasalesRoute(origin: string, destination: string, departureAt: string, returnAt: string, oneWay: boolean, adults: number, children: number, infants: number, tripClass: string): string {
  const classCode = tripClass === 'C' ? 'c' : tripClass === 'F' ? 'f' : tripClass === 'W' ? 'w' : ''
  const passengerCode = String(adults) + (children > 0 || infants > 0 ? String(children) : '') + (infants > 0 ? String(infants) : '')
  return origin + aviasalesDate(departureAt) + destination + (oneWay ? '' : aviasalesDate(returnAt)) + classCode + passengerCode
}
async function createAviasalesDeepLink(routeCode: string): Promise<string | null> {
  const token = process.env.TRAVELPAYOUTS_API_TOKEN?.trim()
  const trs = (process.env.TRAVELPAYOUTS_TRS ?? process.env.TRAVELPAYOUTS_TRS_ID ?? '').trim()
  if (!token || !/^\d+$/.test(trs) || Number(trs) === Number(MARKER_ID)) return null
  const destinationUrl = `https://www.aviasales.com/search/${routeCode}`
  try {
    const response = await fetch('https://api.travelpayouts.com/links/v1/create', {
      method: 'POST',
      headers: { 'X-Access-Token': token, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ trs: Number(trs), marker: Number(MARKER_ID), shorten: true, links: [{ url: destinationUrl, sub_id: 'trexifly_flights_search' }] }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return null
    const payload = await response.json() as { result?: { links?: Array<{ url?: string; code?: string; partner_url?: string }> } }
    const link = payload.result?.links?.find(item => item.url === destinationUrl && item.code === 'success')?.partner_url
    if (!link) return null
    const parsed = new URL(link)
    return parsed.protocol === 'https:' && ['aviasales.tpx.lv', 'aviasales.tp.st'].includes(parsed.hostname) ? link : null
  } catch {
    return null
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const query = req.query ?? {}
  const origin = first(query.origin).toUpperCase()
  const destination = first(query.destination).toUpperCase()
  const departureAt = first(query.departure_at)
  const returnAt = first(query.return_at)
  const oneWayInput = first(query.one_way)
  if (oneWayInput !== 'true' && oneWayInput !== 'false') return res.status(400).json({ error: 'one_way must be explicitly true or false.' })
  const oneWay = oneWayInput === 'true'
  const currencyInput = first(query.currency).toUpperCase() || 'USD'
  const currency = (ALLOWED_CURRENCIES.has(currencyInput) ? currencyInput : 'USD').toLowerCase()
  const marketInput = first(query.market).toLowerCase()
  const market = /^[a-z]{2}$/.test(marketInput) ? marketInput : ''
  const adults = Math.min(9, Math.max(1, Number(first(query.adults)) || 2))
  const children = Math.min(9, Math.max(0, Number(first(query.children)) || 0))
  const infants = Math.min(9, Math.max(0, Number(first(query.infants)) || 0))
  const requestedClass = first(query.trip_class).toUpperCase()
  const tripClass = ['Y', 'C', 'F', 'W'].includes(requestedClass) ? requestedClass : 'Y'
  if (!/^[A-Z]{3}$/.test(origin) || !/^[A-Z]{3}$/.test(destination) || origin === destination) return res.status(400).json({ error: 'Enter valid, different three-letter airport or city codes.' })
  if (!validDate(departureAt) || (!oneWay && !validDate(returnAt))) return res.status(400).json({ error: 'Enter a valid departure date and, for return trips, a valid return date.' })
  if (!oneWay && Date.parse(returnAt) <= Date.parse(departureAt)) return res.status(400).json({ error: 'Return date must be after departure date.' })

  if (first(query.fallback_only) === 'true') {
    const routeCode = aviasalesRoute(origin, destination, departureAt, returnAt, oneWay, adults, children, infants, tripClass)
    const fallbackUrl = 'https://www.aviasales.com/search/' + routeCode + '?marker=' + MARKER_ID
    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json({ ok: true, origin, destination, markerId: MARKER_ID, searchUrl: fallbackUrl, fallbackUrl })
  }

  const token = process.env.TRAVELPAYOUTS_API_TOKEN?.trim()
  if (!token) {
    res.setHeader('Cache-Control', 'no-store')
    return res.status(503).json({ error: 'Flight search is not configured yet. Please contact Trexifly support.' })
  }

  const endpoint = new URL('https://api.travelpayouts.com/aviasales/v3/prices_for_dates')
  endpoint.searchParams.set('origin', origin)
  endpoint.searchParams.set('destination', destination)
  endpoint.searchParams.set('departure_at', departureAt)
  endpoint.searchParams.set('one_way', String(oneWay))
  endpoint.searchParams.set('direct', 'false')
  endpoint.searchParams.set('sorting', 'price')
  endpoint.searchParams.set('limit', '50')
  endpoint.searchParams.set('page', '1')
  endpoint.searchParams.set('currency', currency)
  endpoint.searchParams.set('cy', currency)
  if (market) endpoint.searchParams.set('market', market)
  if (!oneWay) endpoint.searchParams.set('return_at', returnAt)

  try {
    const requestHeaders = { 'X-Access-Token': token, Accept: 'application/json', 'Accept-Encoding': 'gzip, deflate' }
    let response = await fetch(endpoint, { headers: requestHeaders, signal: AbortSignal.timeout(12000) })
    // Travelpayouts officially supports either X-Access-Token or the token query parameter.
    // Retry only auth failures so the token is not unnecessarily exposed in URLs/logs.
    if (response.status === 401 || response.status === 403) {
      const tokenFallback = new URL(endpoint)
      tokenFallback.searchParams.set('token', token)
      response = await fetch(tokenFallback, { headers: { Accept: 'application/json', 'Accept-Encoding': 'gzip, deflate' }, signal: AbortSignal.timeout(12000) })
    }
    if (!response.ok) {
      res.setHeader('Cache-Control', 'no-store')
      return res.status(response.status === 429 ? 429 : 502).json({ error: response.status === 401 || response.status === 403 ? 'Travelpayouts Data API authorization failed for both supported authentication methods. Verify the API token and Aviasales program access.' : 'Flight data is temporarily unavailable.', upstreamStatus: response.status })
    }
    const payload = await response.json() as FareResponse<ProviderFare[]>
    let rows = Array.isArray(payload.data) ? payload.data : []
    let flexibleRows: ProviderFare[] = []
    // Broaden cached observations across documented Travelpayouts endpoints.
    // These are historical/cache observations, not a promise of every scheduled carrier.
    const extraRequests = [
      (() => { const u = new URL('https://api.travelpayouts.com/v1/prices/cheap'); u.searchParams.set('origin', origin); u.searchParams.set('destination', destination); u.searchParams.set('depart_date', departureAt); if (!oneWay) u.searchParams.set('return_date', returnAt); u.searchParams.set('currency', currency); return u })(),
      (() => { const u = new URL('https://api.travelpayouts.com/v2/prices/latest'); u.searchParams.set('origin', origin); u.searchParams.set('destination', destination); u.searchParams.set('beginning_of_period', departureAt.slice(0, 7)); u.searchParams.set('period_type', 'year'); u.searchParams.set('one_way', String(oneWay)); u.searchParams.set('currency', currency); u.searchParams.set('page', '1'); u.searchParams.set('limit', '100'); u.searchParams.set('show_to_affiliates', 'true'); u.searchParams.set('sorting', 'price'); u.searchParams.set('trip_class', tripClass === 'C' ? '1' : tripClass === 'F' ? '2' : tripClass === 'W' ? '3' : '0'); return u })(),
    ]
    const extraResults = await Promise.allSettled(extraRequests.map(async url => {
      let r = await fetch(url, { headers: requestHeaders, signal: AbortSignal.timeout(10000) })
      if (r.status === 401 || r.status === 403) { const fallback = new URL(url); fallback.searchParams.set('token', token); r = await fetch(fallback, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000) }) }
      if (!r.ok) return [] as ProviderFare[]
      const body = await r.json() as FareResponse<unknown>
      return flattenFareData(body.data)
    }))
    const extraRows = extraResults.flatMap(result => result.status === 'fulfilled' ? result.value : [])
    rows = [...rows, ...extraRows]
    const uniqueRows = new Map<string, ProviderFare>()
    for (const item of rows) {
      const key = [item.origin ?? origin, item.destination ?? destination, item.airline ?? '', item.flight_number ?? '', item.departure_at ?? '', item.return_at ?? ''].join('|')
      if (!uniqueRows.has(key)) uniqueRows.set(key, item)
    }
    rows = [...uniqueRows.values()]
    const source = 'prices_for_dates' as const
    if (!rows.some(item => item.departure_at?.slice(0, 10) === departureAt.slice(0, 10) && (oneWay || item.return_at?.slice(0, 10) === returnAt.slice(0, 10)))) {
      const monthly = new URL('https://api.travelpayouts.com/aviasales/v3/prices_for_dates')
      monthly.searchParams.set('origin', origin); monthly.searchParams.set('destination', destination)
      monthly.searchParams.set('departure_at', departureAt.slice(0, 7)); monthly.searchParams.set('one_way', String(oneWay))
      monthly.searchParams.set('direct', 'false'); monthly.searchParams.set('sorting', 'price'); monthly.searchParams.set('limit', '50'); monthly.searchParams.set('page', '1')
      monthly.searchParams.set('currency', currency); monthly.searchParams.set('cy', currency)
      if (market) monthly.searchParams.set('market', market)
      if (!oneWay) monthly.searchParams.set('return_at', returnAt.slice(0, 7))
      let monthResponse = await fetch(monthly, { headers: { 'X-Access-Token': token, Accept: 'application/json' }, signal: AbortSignal.timeout(10000) })
      if (monthResponse.status === 401 || monthResponse.status === 403) {
        const monthTokenFallback = new URL(monthly)
        monthTokenFallback.searchParams.set('token', token)
        monthResponse = await fetch(monthTokenFallback, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000) })
      }
      if (monthResponse.ok) {
        const monthPayload = await monthResponse.json() as FareResponse<ProviderFare[]>
        flexibleRows = Array.isArray(monthPayload.data) ? monthPayload.data : []
      }
    }
    const routeCode = aviasalesRoute(origin, destination, departureAt, returnAt, oneWay, adults, children, infants, tripClass)
    const generatedSearchUrl = await createAviasalesDeepLink(routeCode)
    const searchUrl = generatedSearchUrl ?? VERIFIED_FLIGHT_PARTNER_URL
    const offers = rows.filter((item) => asNumber(item.price) !== null && typeof item.departure_at === 'string')
      .filter((item) => item.departure_at!.slice(0, 10) === departureAt.slice(0, 10))
      .filter((item) => oneWay || (typeof item.return_at === 'string' && item.return_at.slice(0, 10) === returnAt.slice(0, 10)))
      .map((item, index) => ({
        id: [origin, destination, item.airline ?? 'XX', item.flight_number ?? index, item.departure_at].join('-'),
        origin, destination, originAirport: item.origin_airport ?? origin, destinationAirport: item.destination_airport ?? destination,
        price: asNumber(item.price), currency: (item.currency ?? payload.currency ?? currency).toUpperCase(),
        airlineCode: (item.airline ?? '').toUpperCase(), flightNumber: String(item.flight_number ?? ''),
        departureAt: item.departure_at,
        arrivalAt: item.duration_to && item.departure_at ? new Date(new Date(item.departure_at).getTime() + item.duration_to * 60000).toISOString() : null,
        returnAt: item.return_at ?? null, stops: Number.isInteger(item.transfers) ? item.transfers : null,
        durationMinutes: asNumber(item.duration_to ?? item.duration), foundAt: item.found_at ?? null,
        cabinClass: cabinLabel(tripClass), baggageAllowance: null, layoverAirport: null,
        originalLink: item.link ?? null, bookingUrl: withMarker(item.link) ?? searchUrl,
        trexiflyBookingUrl: item.link?.startsWith('/') && !item.link.startsWith('//') ? 'https://flights.trexifly.com' + item.link : null,
        deepLinkReady: Boolean(withMarker(item.link) || generatedSearchUrl), markerId: MARKER_ID, source, cached: true,
      }))
    const flexibleOffers = flexibleRows
      .filter(item => asNumber(item.price) !== null && typeof item.departure_at === 'string' && item.departure_at.slice(0, 7) === departureAt.slice(0, 7))
      .filter(item => oneWay || (typeof item.return_at === 'string' && item.return_at.slice(0, 7) === returnAt.slice(0, 7)))
      .sort((a, b) => (asNumber(a.price) ?? Infinity) - (asNumber(b.price) ?? Infinity))
      .map((item, index) => ({
        id: [origin, destination, item.airline ?? 'XX', item.flight_number ?? index, item.departure_at].join('-'),
        origin, destination, originAirport: item.origin_airport ?? origin, destinationAirport: item.destination_airport ?? destination,
        price: asNumber(item.price), currency: (item.currency ?? currency).toUpperCase(),
        airlineCode: (item.airline ?? '').toUpperCase(), flightNumber: String(item.flight_number ?? ''),
        departureAt: item.departure_at!, arrivalAt: item.duration_to ? new Date(new Date(item.departure_at!).getTime() + item.duration_to * 60000).toISOString() : null,
        returnAt: item.return_at ?? null, stops: Number.isInteger(item.transfers) ? item.transfers : null,
        durationMinutes: asNumber(item.duration_to ?? item.duration), foundAt: item.found_at ?? null,
        cabinClass: cabinLabel(tripClass), baggageAllowance: null, layoverAirport: null,
        originalLink: item.link ?? null, bookingUrl: withMarker(item.link) ?? searchUrl,
        trexiflyBookingUrl: item.link?.startsWith('/') && !item.link.startsWith('//') ? 'https://flights.trexifly.com' + item.link : null,
        deepLinkReady: Boolean(withMarker(item.link) || generatedSearchUrl), markerId: MARKER_ID, source: 'prices_for_dates_month', cached: true,
      }))
    res.setHeader('Cache-Control', 'public, max-age=180, stale-while-revalidate=600')
    return res.status(200).json({ ok: true, origin, destination, currency: currency.toUpperCase(), cabinClass: cabinLabel(tripClass), markerId: MARKER_ID, source: 'prices_for_dates+v1_prices_cheap+v2_prices_latest', sources: ['prices_for_dates','v1/prices/cheap','v2/prices/latest'], cached: true, cacheWindow: 'Recent partner search cache; not real-time inventory', searchUrl, deepLinkReady: Boolean(generatedSearchUrl), offers, flexibleOffers })
  } catch {
    res.setHeader('Cache-Control', 'no-store')
    return res.status(502).json({ error: 'Could not retrieve recent flight fare data. Please try again shortly.' })
  }
}
