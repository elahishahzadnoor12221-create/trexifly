type Request = {
  method?: string
  query?: Record<string, string | string[] | undefined>
}
type Response = {
  setHeader(name: string, value: string): void
  status(code: number): Response
  json(body: unknown): Response
  end(): void
}
declare const process: { env: { TRAVELPAYOUTS_API_TOKEN?: string; TRAVELPAYOUTS_TRS?: string; TRAVELPAYOUTS_TRS_ID?: string } }

const MARKER = 806576
const TRIP_ALLIANCE_ID = '11493329'
const TRIP_SITE_ID = '336979756'
const API_URL = 'https://api.travelpayouts.com/links/v1/create'

const PARTNERS = {
  agoda: { category: 'hotels', hosts: ['agoda.com', 'www.agoda.com'], shortName: 'agoda' },
  booking: { category: 'hotels', hosts: ['booking.com', 'www.booking.com'], shortName: 'booking' },
  expedia: { category: 'hotels', hosts: ['expedia.com', 'www.expedia.com', 'hotels.com', 'www.hotels.com'], shortName: 'expedia' },
  trip: { category: 'hotels', hosts: ['trip.com', 'www.trip.com'], shortName: 'trip', fallback: 'https://www.trip.com/t/SsY6ZaegIX2' },
  trip_transfers: { category: 'transfers', hosts: ['trip.com', 'www.trip.com'], shortName: 'trip', clickDestination: 'https://www.trip.com/airport-transfers/?Allianceid=11493329&SID=336979756', fallback: 'https://www.trip.com/airport-transfers/?Allianceid=11493329&SID=336979756' },
  qeeq: { category: 'cars', hosts: ['qeeq.com', 'www.qeeq.com'], shortName: 'qeeq', clickDestination: 'https://www.qeeq.com/', fallback: 'https://qeeq.tpx.lv/n9oGqafJ' },
  autoeurope: { category: 'cars', hosts: ['autoeurope.com', 'www.autoeurope.com'], shortName: 'autoeurope', clickDestination: 'https://www.autoeurope.com/', fallback: 'https://autoeurope.tpx.lv/1NuZscel' },
  tiqets: { category: 'tours', hosts: ['tiqets.com', 'www.tiqets.com'], shortName: 'tiqets', clickDestination: 'https://www.tiqets.com/en/', fallback: 'https://tiqets.tpx.lv/sSYehXWU' },
  gettransfer: { category: 'transfers', hosts: ['gettransfer.com', 'www.gettransfer.com'], shortName: 'gettransfer', clickDestination: 'https://www.gettransfer.com/', fallback: 'https://gettransfer.tpx.lv/yYXGNhMm' },
  intui: { category: 'transfers', hosts: ['intui.travel', 'www.intui.travel'], shortName: 'intui', clickDestination: 'https://www.intui.travel/', fallback: 'https://intui.tpx.lv/6QOOPhJd' },
  kiwitaxi: { category: 'transfers', hosts: ['kiwitaxi.com', 'www.kiwitaxi.com'], shortName: 'kiwitaxi', clickDestination: 'https://kiwitaxi.com/', fallback: 'https://kiwitaxi.tpx.lv/wN8KUFkg' },
  klook: { category: 'hotels', hosts: ['affiliate.klook.com', 'klook.com', 'www.klook.com'], shortName: 'klook', clickDestination: 'https://affiliate.klook.com/redirect?aid=148954&aff_adid=1682660&_currency=USD&k_site=https%3A%2F%2Fwww.klook.com%2Fen-US%2Fhotels%2F&aff_label1=trexifly_stays', fallback: 'https://affiliate.klook.com/redirect?aid=148954&aff_adid=1682660&_currency=USD&k_site=https%3A%2F%2Fwww.klook.com%2Fen-US%2F&aff_label1=trexifly' },
  klook_transfers: { category: 'transfers', hosts: ['affiliate.klook.com', 'klook.com', 'www.klook.com'], shortName: 'klook', clickDestination: 'https://affiliate.klook.com/redirect?aid=148954&aff_adid=1682660&_currency=USD&k_site=https%3A%2F%2Fwww.klook.com%2Fen-US%2Fairport-transfers%2F&aff_label1=trexifly_transfers', fallback: 'https://affiliate.klook.com/redirect?aid=148954&aff_adid=1682660&_currency=USD&k_site=https%3A%2F%2Fwww.klook.com%2Fen-US%2Fairport-transfers%2F&aff_label1=trexifly_transfers' },
  kkday: { category: 'hotels', hosts: ['kkday.com', 'www.kkday.com'], shortName: 'kkday', clickDestination: 'https://www.kkday.com/en', fallback: 'https://kkday.tpx.lv/x5gqHfDJ' }
} as const

type PartnerId = keyof typeof PARTNERS
type SafeLink = { id: PartnerId; category: string; url: string; subId: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function normalizeAffiliateLinks(input: unknown): SafeLink[] {
  if (!Array.isArray(input) || input.length === 0 || input.length > 10) return []
  const result: SafeLink[] = []
  const seen = new Set<string>()
  for (const entry of input) {
    if (!isRecord(entry) || typeof entry.id !== 'string' || typeof entry.url !== 'string') return []
    if (!Object.prototype.hasOwnProperty.call(PARTNERS, entry.id)) return []
    const id = entry.id as PartnerId
    try {
      const url = new URL(entry.url)
      const allowedHosts: readonly string[] = PARTNERS[id].hosts
      if (url.protocol !== 'https:' || url.username || url.password || url.port || !allowedHosts.includes(url.hostname) || seen.has(url.toString())) return []
      seen.add(url.toString())
      result.push({ id, category: PARTNERS[id].category, url: url.toString(), subId: `trexifly_${PARTNERS[id].category}_${id}` })
    } catch { return [] }
  }
  return result
}

export function isTravelpayoutsShortLink(value: unknown, id: PartnerId): value is string {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    const shortName = PARTNERS[id].shortName
    const isTravelpayoutsHost = url.hostname === `${shortName}.tp.st` || url.hostname === `${shortName}.tpx.lv`
    const klookTarget = url.searchParams.get('k_site')
    let validKlookTarget = false
    try {
      const target = new URL(klookTarget ?? '')
      validKlookTarget = target.protocol === 'https:' && target.hostname === 'www.klook.com' &&
        (id === 'klook_transfers' ? target.pathname.startsWith('/en-US/airport-transfers/') : target.pathname.startsWith('/en-US/'))
    } catch { validKlookTarget = false }
    const validKlookLabel = id === 'klook_transfers'
      ? url.searchParams.get('aff_label1') === 'trexifly_transfers'
      : ['trexifly', 'trexifly_stays'].includes(url.searchParams.get('aff_label1') ?? '')
    const isKlookAffiliateRedirect = (id === 'klook' || id === 'klook_transfers') && url.hostname === 'affiliate.klook.com' &&
      url.searchParams.get('aid') === '148954' && url.searchParams.get('aff_adid') === '1682660' &&
      validKlookLabel && url.searchParams.get('_currency') === 'USD' && validKlookTarget
    return url.protocol === 'https:' && !url.username && !url.password && !url.port && (isTravelpayoutsHost || isKlookAffiliateRedirect)
  } catch { return false }
}

async function createPartnerLink(item: SafeLink): Promise<string | null> {
  const token = process.env.TRAVELPAYOUTS_API_TOKEN?.trim()
  const trs = (process.env.TRAVELPAYOUTS_TRS ?? process.env.TRAVELPAYOUTS_TRS_ID ?? '').trim()
  if (!token || !trs || !/^\d+$/.test(trs) || Number(trs) === MARKER) return null
  try {
    const upstream = await fetch(API_URL, {
      method: 'POST',
      headers: { 'X-Access-Token': token, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ trs: Number(trs), marker: MARKER, shorten: true, links: [{ url: item.url, sub_id: item.subId }] }),
      signal: AbortSignal.timeout(8000),
    })
    if (!upstream.ok) return null
    const payload = await upstream.json() as { result?: { links?: Array<{ url?: string; code?: string; partner_url?: string }> } }
    const match = payload.result?.links?.find(link => link.url === item.url)
    return match?.code === 'success' && isTravelpayoutsShortLink(match.partner_url, item.id) ? match.partner_url : null
  } catch { return null }
}

function queryValue(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value : ''
}

function validIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

type TripIdentity = { cityId: string; hotelId?: string }

export async function resolveTripIdentity(query: Record<string, string | string[] | undefined>): Promise<TripIdentity | null> {
  const cityName = safeText(queryValue(query.city), 100)
  const hotelName = safeText(queryValue(query.hotel), 180)
  if (!cityName) return null
  const normalizedHotelName = (hotelName || cityName).replace(/,/g, ' ').replace(/\s+/g, ' ').trim()
  const hotelOnlyName = normalizedHotelName.toLocaleLowerCase().endsWith(cityName.toLocaleLowerCase())
    ? normalizedHotelName.slice(0, -cityName.length).trim()
    : normalizedHotelName
  const keyword = [hotelOnlyName, cityName].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Origin: 'https://www.trip.com',
    Referer: 'https://www.trip.com/hotels/',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
  }
  const lookup = async (searchType: 'H' | 'D', searchKeyword: string) => {
    const response = await fetch('https://m.ctrip.com/restapi/soa2/21881/json/gaHotelSearchEngine', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        keyword: searchKeyword,
        searchType,
        platform: 'online',
        pageID: '102001',
        head: {
          Locale: 'en-US',
          LocaleController: 'en',
          Currency: 'USD',
          PageId: '102001',
          clientID: 'trexifly',
          group: 'ctrip',
          Frontend: { sessionID: 1, pvid: 1 },
          HotelExtension: { group: 'CTRIP', WebpSupport: false },
        },
      }),
      signal: AbortSignal.timeout(7000),
    })
    if (!response.ok) return []
    const payload = await response.json() as { Result?: boolean; Response?: { searchResults?: Array<Record<string, unknown>> } }
    return payload.Result === true && Array.isArray(payload.Response?.searchResults) ? payload.Response.searchResults : []
  }
  try {
    if (hotelName) {
      const hotels = await lookup('H', keyword)
      const cityMatched = hotels.filter(item => item.type === 'Hotel' && Number(item.cityId) > 0 &&
        String(item.cityEName ?? '').toLocaleLowerCase() === cityName.toLocaleLowerCase())
      const match = cityMatched[0]
      if (match) return { cityId: String(match.cityId), hotelId: String(match.id) }
    }
    const cities = await lookup('D', cityName)
    const city = cities.find(item =>
      (item.type === 'IntlCity' || item.type === 'City') &&
      Number(item.cityId) > 0 &&
      String(item.cityEName ?? item.eName ?? '').toLocaleLowerCase() === cityName.toLocaleLowerCase()
    )
    return city ? { cityId: String(city.cityId) } : null
  } catch {
    return null
  }
}

function buildHotelSearch(id: 'trip' | 'klook', query: Record<string, string | string[] | undefined>): SafeLink | null {
  const destination = queryValue(query.to).trim()
  const hotelName = safeText(queryValue(query.hotel), 180)
  const cityName = safeText(queryValue(query.city), 100)
  const checkin = queryValue(query.out)
  const checkout = queryValue(query.back)
  const adults = Number(queryValue(query.adults))
  const children = Number(queryValue(query.children) || 0)
  const rooms = Number(queryValue(query.rooms) || 1)
  const agesRaw = queryValue(query.childAges)
  const ages = agesRaw ? agesRaw.split(',').map(value => Number(value)) : []
  if (!destination || destination.length > 180 || [...destination].some(char => char.charCodeAt(0) < 32)) return null
  if (!validIsoDate(checkin) || !validIsoDate(checkout) || checkout <= checkin) return null
  if (!Number.isInteger(adults) || adults < 1 || adults > 9 || !Number.isInteger(children) || children < 0 || children > 6 || !Number.isInteger(rooms) || rooms < 1 || rooms > 6 || (ages.length !== 0 && ages.length !== children) || ages.some(age => !Number.isInteger(age) || age < 0 || age > 17)) return null
  const tripHotelId = queryValue(query.tripHotelId)
  const tripCityId = queryValue(query.tripCityId)
  if (id === 'trip' && (!Number.isSafeInteger(Number(tripCityId)) || Number(tripCityId) < 1 || (tripHotelId && (!Number.isSafeInteger(Number(tripHotelId)) || Number(tripHotelId) < 1)))) return null
  const url = id === 'trip'
    ? new URL(tripHotelId ? 'https://www.trip.com/hotels/detail/' : 'https://www.trip.com/hotels/list')
    : new URL('https://affiliate.klook.com/redirect')
  if (id === 'trip') {
    const normalizedHotelName = (hotelName || destination).replace(/,/g, ' ').replace(/\s+/g, ' ').trim()
    const hotelOnlyName = cityName && normalizedHotelName.toLocaleLowerCase().endsWith(cityName.toLocaleLowerCase())
      ? normalizedHotelName.slice(0, -cityName.length).trim()
      : normalizedHotelName
    const keyword = [hotelOnlyName, cityName].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
    url.searchParams.set('city', tripCityId)
    url.searchParams.set('cityId', tripCityId)
    url.searchParams.set('cityName', cityName)
    url.searchParams.set('searchWord', cityName || destination)
    url.searchParams.set('keyword', keyword)
    if (tripHotelId) url.searchParams.set('hotelId', tripHotelId)
    url.searchParams.set('checkin', checkin); url.searchParams.set('checkout', checkout)
    url.searchParams.set('adult', String(adults)); url.searchParams.set('children', String(children)); url.searchParams.set('crn', String(rooms)); url.searchParams.set('rooms', String(rooms)); url.searchParams.set('curr', 'USD')
    url.searchParams.set('Allianceid', TRIP_ALLIANCE_ID)
    url.searchParams.set('SID', TRIP_SITE_ID)
    if (ages.length) url.searchParams.set('childAges', ages.join(','))
  } else {
    const target = new URL('https://www.klook.com/en-US/hotels/searchresult/')
    target.searchParams.set('title', destination)
    target.searchParams.set('override', hotelName || destination)
    target.searchParams.set('hotel', hotelName || destination)
    if (cityName) target.searchParams.set('city', cityName)
    target.searchParams.set('check_in', checkin)
    target.searchParams.set('check_out', checkout)
    target.searchParams.set('adult_num', String(adults))
    target.searchParams.set('child_num', String(children))
    target.searchParams.set('room_num', String(rooms))
    if (ages.length) target.searchParams.set('age', ages.join(','))
    url.searchParams.set('aid', '148954')
    url.searchParams.set('aff_adid', '1682660')
    url.searchParams.set('_currency', 'USD')
    url.searchParams.set('k_site', target.toString())
    url.searchParams.set('aff_label1', 'trexifly_stays')
  }
  return normalizeAffiliateLinks([{ id, url: url.toString() }])[0] ?? null
}
function safeText(value: string, max = 120): string {
  const clean = value.trim()
  return clean.length > 0 && clean.length <= max && !/[\u0000-\u001f]/.test(clean) ? clean : ''
}

export function buildSearchDestination(id: PartnerId, query: Record<string, string | string[] | undefined>): SafeLink | null {
  if (id === 'klook_transfers') return normalizeAffiliateLinks([{ id, url: PARTNERS.klook_transfers.clickDestination }])[0] ?? null
  if (id === 'trip_transfers') return normalizeAffiliateLinks([{ id, url: PARTNERS.trip_transfers.clickDestination }])[0] ?? null
  if (id === 'trip' || id === 'klook') return buildHotelSearch(id, query)
  const from = safeText(queryValue(query.from))
  const to = safeText(queryValue(query.to))
  const out = queryValue(query.out)
  const back = queryValue(query.back)
  const time = safeText(queryValue(query.pickupTime) || '10:00', 5)
  const dropTime = safeText(queryValue(query.dropTime) || '10:00', 5)
  const pax = Number(queryValue(query.passengers) || queryValue(query.adults) || 2)
  if (!validIsoDate(out) || !validIsoDate(back) || back < out) return null
  const validTime = (value: string) => { const parts = value.split(':').map(Number); return parts.length === 2 && Number.isInteger(parts[0]) && parts[0] >= 0 && parts[0] <= 23 && Number.isInteger(parts[1]) && parts[1] >= 0 && parts[1] <= 59 }
  if (!Number.isInteger(pax) || pax < 1 || pax > 9 || !validTime(time) || !validTime(dropTime)) return null
  let url: URL
  switch (id) {
    case 'qeeq':
      if (!from || !to) return null
      url = new URL('https://www.qeeq.com/car-rental')
      url.searchParams.set('pick_up_location', from)
      url.searchParams.set('drop_off_location', to)
      url.searchParams.set('pick_up_date', out)
      url.searchParams.set('drop_off_date', back)
      url.searchParams.set('pick_up_time', time)
      url.searchParams.set('drop_off_time', dropTime)
      url.searchParams.set('driver_age', safeText(queryValue(query.driverAge), 2) || '30')
      break
    case 'autoeurope':
      if (!from || !to) return null
      url = new URL('https://www.autoeurope.com/car-rental/')
      url.searchParams.set('pickup_location', from)
      url.searchParams.set('dropoff_location', to)
      url.searchParams.set('pickup_date', out)
      url.searchParams.set('dropoff_date', back)
      url.searchParams.set('pickup_time', time)
      url.searchParams.set('dropoff_time', dropTime)
      url.searchParams.set('driver_age', safeText(queryValue(query.driverAge), 2) || '30')
      break
    case 'gettransfer':
      if (!from || !to) return null
      url = new URL('https://www.gettransfer.com/')
      url.searchParams.set('from', from)
      url.searchParams.set('to', to)
      url.searchParams.set('date', out + 'T' + time)
      url.searchParams.set('pax', String(pax))
      break
    case 'tiqets':
      if (!to) return null
      url = new URL('https://www.tiqets.com/en/')
      url.searchParams.set('query', to)
      url.searchParams.set('date', out)
      url.searchParams.set('adults', String(pax))
      break
    case 'kiwitaxi':
      if (!from || !to) return null
      url = new URL('https://kiwitaxi.com/en/search')
      url.searchParams.set('from', from)
      url.searchParams.set('to', to)
      break
    default:
      return null
  }
  return normalizeAffiliateLinks([{ id, url: url.toString() }])[0] ?? null
}

export default async function handler(req: Request, res: Response) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  if (req.method === 'GET') {
    const query = req.query ?? {}
    const id = queryValue(query.id)
    if (!Object.prototype.hasOwnProperty.call(PARTNERS, id)) return res.status(400).json({ error: 'Unsupported affiliate provider.' })
    const partner = PARTNERS[id as PartnerId]

    const dynamicKeys = ['to', 'hotel', 'city', 'from', 'out', 'back', 'adults', 'children', 'rooms', 'childAges', 'passengers', 'pickupTime', 'dropTime', 'driverAge']
    if (dynamicKeys.some(key => key in query)) {
      const allowedKeys = new Set(['id', ...dynamicKeys])
      if (Object.keys(query).some(key => !allowedKeys.has(key))) return res.status(400).json({ error: 'Unsupported partner search parameter.' })
      let resolvedQuery = query
      if (id === 'trip') {
        const identity = await resolveTripIdentity(query)
        if (!identity) return res.status(502).json({ error: 'Trip.com could not resolve this hotel and city. Please try the city search again.' })
        resolvedQuery = { ...query, tripCityId: identity.cityId, tripHotelId: identity.hotelId ?? '' }
      }
      const safe = buildSearchDestination(id as PartnerId, resolvedQuery)
      if (!safe) return res.status(400).json({ error: 'Invalid or incomplete partner search details.' })
      const generated = id === 'trip' || id === 'klook' || id === 'klook_transfers' || id === 'trip_transfers' ? null : await createPartnerLink(safe)
      // Keep the selected property and stay dates; never downgrade a hotel-specific URL to a generic homepage.
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Location', generated ?? safe.url)
      res.status(302)
      return res.end()
    }

    if (Object.keys(query).length !== 1) return res.status(400).json({ error: 'Provide only a supported provider ID.' })
    if (!('clickDestination' in partner) || !('fallback' in partner)) return res.status(400).json({ error: 'No customer redirect is configured for this provider.' })
    const safe = normalizeAffiliateLinks([{ id, url: partner.clickDestination }])
    if (!safe.length || (id !== 'trip_transfers' && !isTravelpayoutsShortLink(partner.fallback, id as PartnerId))) return res.status(500).json({ error: 'Provider redirect configuration failed validation.' })
    const generated = id === 'trip_transfers' || id === 'klook' || id === 'klook_transfers' ? null : await createPartnerLink(safe[0])
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
    res.setHeader('Location', generated ?? partner.fallback)
    res.status(302)
    return res.end()
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
