import airportDirectoryData from '../public/data/airport-directory-all.json' with { type: 'json' }
declare const process: { env: { LITEAPI_KEY?: string } }
type ApiRequest = { method?: string; query?: Record<string, string | string[] | undefined> }
type ApiResponse = { setHeader(name: string, value: string): void; status(code: number): ApiResponse; json(body: unknown): ApiResponse; end(): void }
type UnknownRecord = Record<string, unknown>
const API = 'https://api.liteapi.travel/v3.0'
const AIRPORT_RECORDS = airportDirectoryData.airports as Array<{ code: string; cityCode: string | null; city: string; countryCode: string; latitude: number | null; longitude: number | null; flightable: boolean; type: string }>
const AIRPORT_BY_IATA = new Map(AIRPORT_RECORDS.filter(item => item.type === 'airport').map(item => [item.code.toUpperCase(), item]))
const AIRPORT_BY_CITY_CODE = new Map<string, typeof AIRPORT_RECORDS[number]>()
for (const item of AIRPORT_RECORDS) if (item.type === 'airport' && item.flightable && item.cityCode && !AIRPORT_BY_CITY_CODE.has(item.cityCode.toUpperCase())) AIRPORT_BY_CITY_CODE.set(item.cityCode.toUpperCase(), item)
function resolveIataDestination(value: string): ResolvedCity | null {
  const code = value.trim().toUpperCase()
  if (!/^[A-Z]{3}$/.test(code)) return null
  const item = AIRPORT_BY_IATA.get(code) ?? AIRPORT_BY_CITY_CODE.get(code)
  if (!item || !item.city || !item.countryCode) return null
  return { city: item.city.trim(), countryCode: item.countryCode.toUpperCase(), lat: coordinate(item.latitude) ?? undefined, lon: coordinate(item.longitude) ?? undefined }
}
const CITY_COUNTRIES: Record<string, { city: string; countryCode: string; lat: number; lon: number }> = {
  dubai: { city: 'Dubai', countryCode: 'AE', lat: 25.2048, lon: 55.2708 },
  lahore: { city: 'Lahore', countryCode: 'PK', lat: 31.5204, lon: 74.3587 },
  karachi: { city: 'Karachi', countryCode: 'PK', lat: 24.8607, lon: 67.0011 },
  islamabad: { city: 'Islamabad', countryCode: 'PK', lat: 33.6844, lon: 73.0479 },
  jeddah: { city: 'Jeddah', countryCode: 'SA', lat: 21.4858, lon: 39.1925 },
  makkah: { city: 'Makkah', countryCode: 'SA', lat: 21.3891, lon: 39.8579 },
  mecca: { city: 'Makkah', countryCode: 'SA', lat: 21.3891, lon: 39.8579 },
  london: { city: 'London', countryCode: 'GB', lat: 51.5072, lon: -0.1276 },
  paris: { city: 'Paris', countryCode: 'FR', lat: 48.8566, lon: 2.3522 },
  singapore: { city: 'Singapore', countryCode: 'SG', lat: 1.3521, lon: 103.8198 },
  bangkok: { city: 'Bangkok', countryCode: 'TH', lat: 13.7563, lon: 100.5018 },
  'abu dhabi': { city: 'Abu Dhabi', countryCode: 'AE', lat: 24.4539, lon: 54.3773 },
  doha: { city: 'Doha', countryCode: 'QA', lat: 25.2854, lon: 51.531 },
  istanbul: { city: 'Istanbul', countryCode: 'TR', lat: 41.0082, lon: 28.9784 },
  tokyo: { city: 'Tokyo', countryCode: 'JP', lat: 35.6762, lon: 139.6503 },
  'new york': { city: 'New York', countryCode: 'US', lat: 40.7128, lon: -74.006 },
  lhe: { city: 'Lahore', countryCode: 'PK', lat: 31.5204, lon: 74.3587 }, dxb: { city: 'Dubai', countryCode: 'AE', lat: 25.2048, lon: 55.2708 },
  jed: { city: 'Jeddah', countryCode: 'SA', lat: 21.4858, lon: 39.1925 }, lhr: { city: 'London', countryCode: 'GB', lat: 51.47, lon: -0.4543 },
  jfk: { city: 'New York', countryCode: 'US', lat: 40.6413, lon: -73.7781 }, isb: { city: 'Islamabad', countryCode: 'PK', lat: 33.549, lon: 72.8257 },
  khi: { city: 'Karachi', countryCode: 'PK', lat: 24.9065, lon: 67.1608 }, auh: { city: 'Abu Dhabi', countryCode: 'AE', lat: 24.433, lon: 54.6511 },
  doh: { city: 'Doha', countryCode: 'QA', lat: 25.2731, lon: 51.6081 }, ist: { city: 'Istanbul', countryCode: 'TR', lat: 41.2753, lon: 28.7519 }, bkk: { city: 'Bangkok', countryCode: 'TH', lat: 13.69, lon: 100.7501 },
}
const ISO_REGION_CODES = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ')
const REGION_NAMES = new Intl.DisplayNames(['en'], { type: 'region' })
const COUNTRY_NAME_TO_CODE = new Map<string, string>(ISO_REGION_CODES.map(code => [normalizeCountryName(REGION_NAMES.of(code) ?? code), code]))
const COUNTRY_ALIASES: Record<string, string> = {
  uk: 'GB', 'great britain': 'GB', britain: 'GB', 'united kingdom of great britain and northern ireland': 'GB',
  usa: 'US', 'u s a': 'US', 'united states of america': 'US',
  uae: 'AE', 'u a e': 'AE', ksa: 'SA', turkey: 'TR', turkiye: 'TR', 'republic of turkey': 'TR',
  'south korea': 'KR', 'north korea': 'KP', 'czech republic': 'CZ', 'ivory coast': 'CI',
}
function normalizeCountryName(value: string): string {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/gi, ' ').trim().toLowerCase()
}
function countryCodeFromName(value: string): string {
  const normalized = normalizeCountryName(value)
  const code = value.trim().toUpperCase()
  if (/^[A-Z]{2}$/.test(code) && ISO_REGION_CODES.includes(code)) return code
  return COUNTRY_ALIASES[normalized] ?? COUNTRY_NAME_TO_CODE.get(normalized) ?? ''
}
function hasType(value: unknown, expected: string[]): boolean {
  return Array.isArray(value) && value.some(item => typeof item === 'string' && expected.includes(item))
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
  const delays = [500, 1000, 2000, 4000]
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(API + path, { ...init, headers: { Accept: 'application/json', 'X-API-Key': key, ...(init?.headers ?? {}) }, signal: AbortSignal.timeout(25000) })
    const body = await response.json().catch(() => ({})) as unknown
    if (response.status === 429 && attempt < delays.length) {
      const retryAfter = Number(response.headers.get('retry-after'))
      await new Promise(resolve => setTimeout(resolve, Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(8000, retryAfter * 1000) : delays[attempt]))
      continue
    }
    if (!response.ok) { const detail = firstText(record(body).message, record(body).error, record(body).description); throw new Error('LiteAPI request failed (' + response.status + ')' + (detail ? ': ' + detail.slice(0, 180) : '')) }
    return record(body)
  }
}

type ResolvedCity = { city: string; countryCode: string; lat?: number; lon?: number }
function normalizeCityName(value: string): string {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}
function countryFromFormattedAddress(value: string): string {
  const parts = value.split(',').map(part => part.trim()).filter(Boolean)
  for (const part of parts.slice().reverse()) {
    const code = countryCodeFromName(part)
    if (code) return code
  }
  return ''
}
function cityFromCountryCityList(input: string, rows: UnknownRecord[]): string {
  const normalized = normalizeCityName(input.split(/\s+-\s+/)[0])
  const names = rows.map(row => text(row.city, 100)).filter(Boolean).sort((a, b) => b.length - a.length)
  return names.find(name => { const city = normalizeCityName(name); return normalized === city || normalized.startsWith(city + ' ') || normalized.includes(' ' + city + ' ') || normalized.endsWith(' ' + city) })?.replace(/[,;]+$/g, '').trim() ?? ''
}
async function resolveWithPlaces(destination: string, key: string): Promise<ResolvedCity | null> {
  const params = new URLSearchParams({ textQuery: destination, type: 'locality,airport', language: 'en' })
  const placeSearch = await liteFetch('/data/places?' + params.toString(), key)
  const places = list(placeSearch.data)
  if (!places.length) return null
  const selected = places.find(place => hasType(place.types, ['locality', 'postal_town'])) ?? places[0]
  const placeId = text(selected.placeId, 180)
  let details: UnknownRecord = {}
  if (placeId) {
    try { details = record((await liteFetch('/data/places/' + encodeURIComponent(placeId) + '?language=en', key)).data) } catch { /* use autocomplete address as a fallback */ }
  }
  const components = list(details.addressComponents)
  const countryComponent = components.find(component => hasType(component.types, ['country']))
  const countryCode = countryCodeFromName(firstText(countryComponent?.longText, countryComponent?.shortText)) ||
    countryFromFormattedAddress(firstText(details.formattedAddress, selected.formattedAddress))
  const cityComponent = components.find(component => hasType(component.types,
    ['locality', 'postal_town', 'administrative_area_level_2', 'sublocality_level_1']))
  let cityName = firstText(cityComponent?.longText, cityComponent?.shortText)
  if (!cityName && hasType(selected.types, ['locality', 'postal_town'])) cityName = firstText(selected.displayName)
  if (!cityName) {
    const address = firstText(details.formattedAddress, selected.formattedAddress)
    const parts = address.split(',').map(part => part.trim()).filter(Boolean)
    cityName = parts.length > 1 ? parts[parts.length - 2] : firstText(selected.displayName)
  }
  if (!countryCode || !cityName) return null
  try {
    const cityData = await liteFetch('/data/cities?' + new URLSearchParams({ countryCode }).toString(), key)
    cityName = cityFromCountryCityList(destination, list(cityData.data)) || cityName
  } catch { /* the Places locality remains the fallback */ }
  const location = record(details.location)
  return { city: cityName, countryCode, lat: coordinate(location.latitude) ?? undefined, lon: coordinate(location.longitude) ?? undefined }
}
async function resolveDestination(destination: string, requestedCountryCode: string, key: string): Promise<ResolvedCity | null> {
  const iata = resolveIataDestination(destination)
  if (iata) return iata
  const parts = destination.split(',').map(part => part.trim()).filter(Boolean)
  const suffixCountry = parts.length > 1 ? countryCodeFromName(parts[parts.length - 1]) : ''
  const suppliedCode = /^[A-Z]{2}$/.test(requestedCountryCode) ? requestedCountryCode : ''
  const countryCode = suffixCountry || suppliedCode
  const rawCity = (countryCode && parts.length > 1 ? parts.slice(0, -1).join(',') : destination).trim()
  const normalizedCity = normalizeCityName(rawCity.split(/\s+-\s+/)[0])
  const known = CITY_COUNTRIES[normalizedCity]
  if (!countryCode && known) return known
  if (countryCode) {
    if (known && known.countryCode === countryCode) return known
    try {
      const cityData = await liteFetch('/data/cities?' + new URLSearchParams({ countryCode }).toString(), key)
      const cityName = cityFromCountryCityList(rawCity, list(cityData.data))
      if (cityName) return { city: cityName, countryCode, ...(known ? { lat: known.lat, lon: known.lon } : {}) }
    } catch { /* Places resolution below can still identify the city */ }
  }
  const place = await resolveWithPlaces(destination, key)
  if (place && (!countryCode || place.countryCode === countryCode)) return place
  if (countryCode) {
    const cleaned = rawCity.split(/\s+-\s+/)[0].replace(/\s+(?:international\s+)?airport.*$/i, '').trim()
    if (cleaned) return { city: cleaned, countryCode }
  }
  return null
}
function resolveStructuredDestination(params: URLSearchParams): ResolvedCity | null {
  const type = text(params.get('destinationType') ?? '', 16).toLowerCase()
  const code = text(params.get('destinationCode') ?? '', 3).toUpperCase()
  const suppliedCity = text(params.get('destinationCity') ?? '', 100)
  const suppliedCountry = text(params.get('destinationCountryCode') ?? '', 2).toUpperCase()
  if (!['airport', 'city'].includes(type) || !/^[A-Z]{3}$/.test(code) || !suppliedCity || !/^[A-Z]{2}$/.test(suppliedCountry)) return null
  const airport = AIRPORT_BY_IATA.get(code)
  const cityAirport = AIRPORT_RECORDS.find(item => item.type === 'airport' && item.flightable && item.cityCode?.toUpperCase() === code)
  const matched = type === 'airport' ? airport : cityAirport ?? airport
  if (!matched || !matched.city || !matched.countryCode || matched.countryCode.toUpperCase() !== suppliedCountry) return null
  const city = matched.city.trim()
  if (normalizeCityName(city) !== normalizeCityName(suppliedCity)) return null
  const lat = coordinate(params.get('destinationLat')) ?? coordinate(matched.latitude)
  const lon = coordinate(params.get('destinationLon')) ?? coordinate(matched.longitude)
  if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null
  return { city, countryCode: matched.countryCode.toUpperCase(), lat, lon }
}

async function fetchLiteApiHotelsUncached(params: URLSearchParams, apiKey: string): Promise<{ status: number; body: unknown }> {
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
  const requestedCode = (params.get('countryCode') ?? '').toUpperCase()
  const normalizedRequestedCode = COUNTRY_ALIASES[normalizeCountryName(requestedCode)] ?? requestedCode
  let city: ResolvedCity | null = null
  const hasStructuredDestination = params.has('destinationType') || params.has('destinationCode') || params.has('destinationCity') || params.has('destinationCountryCode')
  try {
    city = hasStructuredDestination ? resolveStructuredDestination(params) : await resolveDestination(destination, normalizedRequestedCode, apiKey)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not resolve this destination.'
    return { status: 502, body: { error: message, source: 'LiteAPI' } }
  }
  if (!city || !/^[A-Z]{2}$/.test(city.countryCode)) {
    return { status: 400, body: { error: hasStructuredDestination ? 'The selected airport/city details do not match the worldwide airport directory.' : 'Could not identify the destination city and country. Please select a city or add its country.' } }
  }
  const cityName = city.city
  const countryCode = city.countryCode
  try {
    const hotelParams = new URLSearchParams({ countryCode, cityName, limit: '80', offset: '0', language: 'en' })
    let hotelData = await liteFetch('/data/hotels?' + hotelParams.toString(), apiKey)
    let hotels = list(hotelData.data)
    let searchArea: 'city' | 'radius' = 'city'
    const requestedRadiusKm = Number(params.get('radiusKm') ?? 30)
    const radiusKm = Number.isFinite(requestedRadiusKm) ? Math.min(60, Math.max(30, requestedRadiusKm)) : 30
    if (!hotels.length && city.lat !== undefined && city.lon !== undefined) {
      const nearbyParams = new URLSearchParams({ countryCode, latitude: String(city.lat), longitude: String(city.lon), radius: String(Math.round(radiusKm * 1000)), limit: '80', offset: '0', language: 'en' })
      hotelData = await liteFetch('/data/hotels?' + nearbyParams.toString(), apiKey)
      hotels = list(hotelData.data)
      searchArea = 'radius'
    }
    if (!hotels.length) return { status: 200, body: { hotels: [], destination: { city: cityName, countryCode, latitude: city?.lat ?? null, longitude: city?.lon ?? null }, currency, nights: Math.round((Date.parse(checkout + 'T00:00:00Z') - Date.parse(checkin + 'T00:00:00Z')) / 86400000), source: 'LiteAPI', searchArea, radiusKm: searchArea === 'radius' ? radiusKm : null, candidateHotelCount: 0, rateCount: 0, inventoryCount: 0, message: 'No hotel records were returned for this city or the ' + radiusKm + ' km nearby area.' } }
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
      if (city?.lat !== undefined && city.lon !== undefined && distanceKm(lat, lon, city.lat, city.lon) > (searchArea === 'radius' ? radiusKm + 5 : 65)) return null
      return {
        id, name: text(hotel.name, 180), address: text(hotel.address, 220), city: text(hotel.city, 100),
        latitude: lat, longitude: lon, stars: firstNumber(hotel.stars, hotel.starRating) ?? 0,
        reviewScore: firstNumber(hotel.rating, hotel.reviewScore), reviewCount: firstNumber(hotel.reviewCount, hotel.reviewsCount) ?? 0,
        photo, nightlyPrice: pricing.nightly, totalPrice: pricing.total, currency: pricing.currency || currency,
        roomName: pricing.roomName, propertyType: propertyType(hotel), source: 'LiteAPI',
      }
    }).filter((hotel): hotel is NonNullable<typeof hotel> => Boolean(hotel?.name))
    const normalizedQuery = normalizeCityName(destination)
    const excluded = new Set([...normalizeCityName(cityName).split(' '), ...normalizeCityName(REGION_NAMES.of(countryCode) ?? '').split(' ')])
    const hotelTokens = normalizedQuery.split(' ').filter(token => token.length > 2 && !excluded.has(token) && !/^(airport|international|near)$/.test(token))
    if (hotelTokens.length) normalized.sort((a, b) => {
      const score = (name: string) => hotelTokens.reduce((sum, token) => sum + (normalizeCityName(name).includes(token) ? 1 : 0), 0)
      return score(b.name) - score(a.name)
    })
    const firstHotelLat = coordinate(hotels[0]?.latitude)
    const firstHotelLon = coordinate(hotels[0]?.longitude)
    return { status: 200, body: { hotels: normalized, destination: { city: cityName, countryCode, latitude: city?.lat ?? firstHotelLat, longitude: city?.lon ?? firstHotelLon }, currency, nights, source: 'LiteAPI', searchArea, radiusKm: searchArea === 'radius' ? radiusKm : null, liveRates: rateRows.length > 0, candidateHotelCount: hotels.length, rateCount: rateRows.length, inventoryCount: normalized.length } }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Hotel inventory provider is unavailable.'
    const status = /401|403/.test(message) ? 502 : 502
    return { status, body: { error: message, source: 'LiteAPI' } }
  }
}
const HOTEL_RESPONSE_CACHE_TTL_MS = 15 * 60 * 1000
const hotelResponseCache = new Map<string, { expiresAt: number; result: { status: number; body: unknown } }>()
export async function handleLiteApiHotels(params: URLSearchParams, apiKey: string): Promise<{ status: number; body: unknown }> {
  const canonical = [...params.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) => encodeURIComponent(key) + '=' + encodeURIComponent(value)).join('&')
  const now = Date.now()
  const cached = hotelResponseCache.get(canonical)
  if (cached && cached.expiresAt > now) return cached.result
  if (cached) hotelResponseCache.delete(canonical)
  const result = await fetchLiteApiHotelsUncached(params, apiKey)
  if (result.status === 200) {
    hotelResponseCache.set(canonical, { expiresAt: now + HOTEL_RESPONSE_CACHE_TTL_MS, result })
    if (hotelResponseCache.size > 250) for (const [key, entry] of hotelResponseCache) if (entry.expiresAt <= now || hotelResponseCache.size > 250) hotelResponseCache.delete(key)
  }
  return result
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
