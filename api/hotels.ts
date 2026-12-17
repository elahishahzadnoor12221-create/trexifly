declare const process: { env: { LITEAPI_KEY?: string } }
type ApiRequest = { method?: string; query?: Record<string, string | string[] | undefined> }
type ApiResponse = { setHeader(name: string, value: string): void; status(code: number): ApiResponse; json(body: unknown): ApiResponse; end(): void }
type UnknownRecord = Record<string, unknown>
const API = 'https://api.liteapi.travel/v3.0'
const CITY_COUNTRIES: Record<string, { city: string; countryCode: string; lat: number; lon: number }> = {
  dubai: { city: 'Dubai', countryCode: 'AE', lat: 25.2048, lon: 55.2708 },
  'dubai, united arab emirates': { city: 'Dubai', countryCode: 'AE', lat: 25.2048, lon: 55.2708 },
  lahore: { city: 'Lahore', countryCode: 'PK', lat: 31.5204, lon: 74.3587 },
  karachi: { city: 'Karachi', countryCode: 'PK', lat: 24.8607, lon: 67.0011 },
  islamabad: { city: 'Islamabad', countryCode: 'PK', lat: 33.6844, lon: 73.0479 },
  london: { city: 'London', countryCode: 'GB', lat: 51.5072, lon: -0.1276 },
  paris: { city: 'Paris', countryCode: 'FR', lat: 48.8566, lon: 2.3522 },
  singapore: { city: 'Singapore', countryCode: 'SG', lat: 1.3521, lon: 103.8198 },
  bangkok: { city: 'Bangkok', countryCode: 'TH', lat: 13.7563, lon: 100.5018 },
  'abu dhabi': { city: 'Abu Dhabi', countryCode: 'AE', lat: 24.4539, lon: 54.3773 },
  doha: { city: 'Doha', countryCode: 'QA', lat: 25.2854, lon: 51.531 },
  istanbul: { city: 'Istanbul', countryCode: 'TR', lat: 41.0082, lon: 28.9784 },
  tokyo: { city: 'Tokyo', countryCode: 'JP', lat: 35.6762, lon: 139.6503 },
  'new york': { city: 'New York', countryCode: 'US', lat: 40.7128, lon: -74.006 },
}
function text(value: unknown, max = 120): string {
  return typeof value === 'string' && value.trim().length <= max && !/[\u0000-\u001f]/.test(value) ? value.trim() : ''
}
function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}
function record(value: unknown): UnknownRecord { return value && typeof value === 'object' && !Array.isArray(value) ? value as UnknownRecord : {} }
function list(value: unknown): UnknownRecord[] { return Array.isArray(value) ? value.map(record) : [] }
function firstNumber(...values: unknown[]): number | null {
  for (const value of values) { const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN; if (Number.isFinite(n) && n > 0) return n }
  return null
}
function firstText(...values: unknown[]): string {
  for (const value of values) if (typeof value === 'string' && value.trim()) return value.trim()
  return ''
}
function lowestRate(hotelRate: UnknownRecord, nights: number): { nightly: number; total: number; currency: string; roomName: string } | null {
  const roomTypes = list(hotelRate.roomTypes)
  const candidates: UnknownRecord[] = roomTypes.flatMap(room => list(room.rates).map(rate => ({ ...rate, roomName: firstText(rate.roomName, room.name, room.roomName), suggestedSellingPrice: rate.suggestedSellingPrice ?? room.suggestedSellingPrice })))
  if (!candidates.length) candidates.push(...list(hotelRate.rates))
  const topSuggested = record(hotelRate.suggestedSellingPrice)
  const topRetail = record(hotelRate.offerRetailRate)
  if (!candidates.length && (topSuggested.amount || topRetail.amount)) candidates.push(hotelRate)
  let best: { nightly: number; total: number; currency: string; roomName: string } | null = null
  for (const item of candidates) {
    const retail = record(item.retailRate)
    const suggested = record(item.suggestedSellingPrice)
    const suggestedTotal = list(suggested.total)[0] ?? suggested
    const retailTotal = list(retail.total)[0] ?? retail
    const total = firstNumber(suggestedTotal.amount, item.totalAmount, retailTotal.amount, item.totalPrice, item.total)
    if (!total) continue
    const currency = firstText(suggestedTotal.currency, retailTotal.currency, item.currency, hotelRate.currency) || 'USD'
    if (!best || total < best.total) best = { total, nightly: total / nights, currency, roomName: firstText(item.roomName, item.name, item.rateName) }
  }
  if (!best) {
    const total = firstNumber(topSuggested.amount, topRetail.amount)
    if (total) best = { total, nightly: total / nights, currency: firstText(topSuggested.currency, topRetail.currency) || 'USD', roomName: '' }
  }
  return best
}
function coordinate(value: unknown): number | null { const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN; return Number.isFinite(n) ? n : null }
function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const radians = (value: number) => value * Math.PI / 180
  const dLat = radians(lat2 - lat1), dLon = radians(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
function propertyType(hotel: UnknownRecord): string {
  const words = [hotel.name, hotel.hotelDescription, hotel.hotelTypeName, hotel.hotelType, hotel.propertyType, hotel.type, hotel.category, hotel.hotelTypeId].map(value => String(value ?? '')).join(' ').toLowerCase()
  if (/hostel/.test(words)) return 'Hostel'
  if (/guest.?house|guesthouse/.test(words)) return 'Guest House'
  if (/resort/.test(words)) return 'Resort'
  if (/apartment|residence|serviced suite/.test(words)) return 'Apartment'
  return 'Hotel'
}
async function liteFetch(path: string, key: string, init?: RequestInit): Promise<UnknownRecord> {
  const response = await fetch(API + path, { ...init, headers: { Accept: 'application/json', 'X-API-Key': key, ...(init?.headers ?? {}) }, signal: AbortSignal.timeout(25000) })
  const body = await response.json().catch(() => ({})) as unknown
  if (!response.ok) {
    const detail = firstText(record(body).message, record(body).error, record(body).description)
    throw new Error('LiteAPI request failed (' + response.status + ')' + (detail ? ': ' + detail.slice(0, 180) : ''))
  }
  return record(body)
}
export async function handleLiteApiHotels(params: URLSearchParams, apiKey: string): Promise<{ status: number; body: unknown }> {
  if (!apiKey) return { status: 503, body: { error: 'Hotel search is not configured. Set LITEAPI_KEY on the server.' } }
  const destination = text(params.get('to') ?? '', 120)
  const checkin = text(params.get('checkin') ?? '', 10)
  const checkout = text(params.get('checkout') ?? '', 10)
  const adults = Number(params.get('adults') ?? 1)
  const children = Number(params.get('children') ?? 0)
  const rooms = Number(params.get('rooms') ?? 1)
  const currency = (params.get('currency') ?? 'USD').toUpperCase()
  const guestNationality = (params.get('nationality') ?? 'PK').toUpperCase()
  if (!destination || !validDate(checkin) || !validDate(checkout) || checkout <= checkin ||
      !Number.isInteger(adults) || adults < 1 || adults > 9 || !Number.isInteger(children) || children < 0 || children > 6 ||
      !Number.isInteger(rooms) || rooms < 1 || rooms > 6 || !/^[A-Z]{3}$/.test(currency) || !/^[A-Z]{2}$/.test(guestNationality)) {
    return { status: 400, body: { error: 'Invalid destination, dates, occupancy or currency.' } }
  }
  const city = CITY_COUNTRIES[destination.toLowerCase()] ?? null
  const cityName = city?.city ?? destination.split(',')[0].trim()
  const countryCode = (params.get('countryCode') ?? city?.countryCode ?? '').toUpperCase()
  if (!/^[A-Z]{2}$/.test(countryCode)) return { status: 400, body: { error: 'Please provide a supported destination country code.' } }
  try {
    const hotelParams = new URLSearchParams({ countryCode, cityName, limit: '80', offset: '0', language: 'en' })
    const hotelData = await liteFetch('/data/hotels?' + hotelParams.toString(), apiKey)
    const hotels = list(hotelData.data)
    if (!hotels.length) return { status: 200, body: { hotels: [], destination: { city: cityName, countryCode, latitude: city?.lat ?? null, longitude: city?.lon ?? null }, currency, nights: Math.round((Date.parse(checkout + 'T00:00:00Z') - Date.parse(checkin + 'T00:00:00Z')) / 86400000), source: 'LiteAPI', message: 'No hotel records were returned for this city.' } }
    const hotelIds = hotels.map(h => text(h.id, 80)).filter(Boolean).slice(0, 60)
    const childAges = (params.get('childAges') ?? '').split(',').filter(Boolean).map(value => Number(value))
    if (children > 0 && (childAges.length !== children || childAges.some(age => !Number.isInteger(age) || age < 0 || age > 17))) {
      return { status: 400, body: { error: 'Please provide a valid age for each child so LiteAPI can return accurate room availability.' } }
    }
    const occupancies = Array.from({ length: rooms }, (_, index) => ({
      adults: Math.max(1, Math.floor(adults / rooms) + (index < adults % rooms ? 1 : 0)),
      children: index === 0 ? childAges : [],
    }))
    const rateBody = { hotelIds, occupancies, currency, guestNationality, checkin, checkout, roomMapping: true }
    const rateData = await liteFetch('/hotels/rates', apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rateBody) })
    const rateRows = list(rateData.data)
    const rateById = new Map(rateRows.map(row => [text(row.hotelId ?? row.id, 80), row]))
    const nights = Math.max(1, Math.round((Date.parse(checkout + 'T00:00:00Z') - Date.parse(checkin + 'T00:00:00Z')) / 86400000))
    const normalized = hotels.map(hotel => {
      const id = text(hotel.id, 80)
      const rate = rateById.get(id)
      if (!rate) return null
      const pricing = lowestRate(rate, nights)
      if (!pricing) return null
      const photo = firstText(hotel.main_photo, hotel.thumbnail, ...list(hotel.hotelImages).map(img => img.url), ...list(hotel.images).map(img => img.url))
      const lat = coordinate(hotel.latitude), lon = coordinate(hotel.longitude)
      if (!photo || lat === null || lon === null) return null
      if (city && distanceKm(lat, lon, city.lat, city.lon) > 65) return null
      return {
        id, name: text(hotel.name, 180), address: text(hotel.address, 220), city: text(hotel.city, 100),
        latitude: lat, longitude: lon, stars: firstNumber(hotel.stars, hotel.starRating) ?? 0,
        reviewScore: firstNumber(hotel.rating, hotel.reviewScore), reviewCount: firstNumber(hotel.reviewCount, hotel.reviewsCount) ?? 0,
        photo, nightlyPrice: pricing.nightly, totalPrice: pricing.total, currency: pricing.currency || currency,
        roomName: pricing.roomName, propertyType: propertyType(hotel), source: 'LiteAPI',
      }
    }).filter((hotel): hotel is NonNullable<typeof hotel> => Boolean(hotel?.name))
    const firstHotelLat = coordinate(hotels[0]?.latitude)
    const firstHotelLon = coordinate(hotels[0]?.longitude)
    return { status: 200, body: { hotels: normalized, destination: { city: cityName, countryCode, latitude: city?.lat ?? firstHotelLat, longitude: city?.lon ?? firstHotelLon }, currency, nights, source: 'LiteAPI', liveRates: true, inventoryCount: normalized.length } }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Hotel inventory provider is unavailable.'
    const status = /401|403/.test(message) ? 502 : 502
    return { status, body: { error: message, source: 'LiteAPI' } }
  }
}
export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'private, no-store')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(req.query ?? {})) if (typeof value === 'string') params.set(key, value)
  const result = await handleLiteApiHotels(params, process.env.LITEAPI_KEY?.trim() ?? '')
  return res.status(result.status).json(result.body)
}
