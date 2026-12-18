import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { SearchQuery } from '../lib/data'
import { usePrefs } from '../lib/prefs'
const KlookCatalogSection = lazy(() => import('./KlookCatalogSection').then(module => ({ default: module.KlookCatalogSection })))
import { recordPartnerCheckout } from '../lib/trips'
import { Icon } from './Icons'

type Hotel = {
  id: string; name: string; address: string; city: string
  latitude: number; longitude: number; stars: number
  reviewScore: number | null; reviewCount: number
  photo: string; nightlyPrice: number; totalPrice: number
  currency: string; roomName: string; propertyType: string
}
type HotelResponse = {
  hotels?: Hotel[]
  destination?: { city?: string; countryCode?: string; latitude?: number | null; longitude?: number | null }
  currency?: string; nights?: number; error?: string; message?: string
  candidateHotelCount?: number; rateCount?: number; searchArea?: 'city' | 'radius'
}
type StructuredDestination = { type: string; code: string; city: string; country: string; countryCode: string; lat: string; lon: string }
type Props = { query: SearchQuery; destination?: StructuredDestination; onDataReady?: () => void }
type SortMode = 'Recommended' | 'Price Low-to-High' | 'Star Rating'
type PropertyType = 'All' | 'Hotel' | 'Apartment' | 'Resort' | 'Guest House' | 'Hostel'

const CITY_CENTER: Record<string, { lat: number; lon: number }> = {
  dubai: { lat: 25.2048, lon: 55.2708 }, lahore: { lat: 31.5204, lon: 74.3587 },
  karachi: { lat: 24.8607, lon: 67.0011 }, islamabad: { lat: 33.6844, lon: 73.0479 },
  london: { lat: 51.5072, lon: -0.1276 }, paris: { lat: 48.8566, lon: 2.3522 },
  singapore: { lat: 1.3521, lon: 103.8198 }, bangkok: { lat: 13.7563, lon: 100.5018 },
  'abu dhabi': { lat: 24.4539, lon: 54.3773 }, doha: { lat: 25.2854, lon: 51.531 },
  istanbul: { lat: 41.0082, lon: 28.9784 }, tokyo: { lat: 35.6762, lon: 139.6503 },
  'new york': { lat: 40.7128, lon: -74.006 },
}
function cityKey(destination: string) { return destination.toLowerCase().split(',')[0].trim() }
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char) }
function formatPrice(value: number, currency: string) {
  try { return new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value) }
  catch { return currency + ' ' + Math.round(value).toLocaleString('en') }
}
function buildHotelLinks(query: SearchQuery, hotel: Hotel, resolvedCity = '') {
  const city = hotel.city || resolvedCity || query.to
  const exactSearch = hotel.name.toLowerCase().includes(city.toLowerCase()) ? hotel.name : hotel.name + ', ' + city
  const common = { to: exactSearch.slice(0, 180), hotel: hotel.name.slice(0, 180), city: city.slice(0, 100), out: query.out, back: query.back, adults: String(query.adults ?? 1), children: String(query.children ?? 0), rooms: String(query.rooms ?? 1), childAges: (query.childAges ?? []).slice(0, query.children ?? 0).join(',') }
  const trip = new URLSearchParams({ id: 'trip', ...common })
  const klook = new URLSearchParams({ id: 'klook', ...common })
  return [{ id: 'trip', name: 'Trip.com', url: '/api/affiliates/link?' + trip.toString() }, { id: 'klook', name: 'Klook', url: '/api/affiliates/link?' + klook.toString() }]
}

export function LiveStayOptions({ query, destination, onDataReady }: Props) {
  const { currency } = usePrefs()
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [center, setCenter] = useState<{ lat: number; lon: number } | null>(null)
  const [resolvedCity, setResolvedCity] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [hoveredId, setHoveredId] = useState('')
  const suppressHover = useRef(false)
  const [loading, setLoading] = useState(true)
  const [loadedInventoryKey, setLoadedInventoryKey] = useState('')
  const [error, setError] = useState('')
  const [propertyType, setPropertyType] = useState<PropertyType>('All')
  const [minimumStars, setMinimumStars] = useState('All')
  const [maximumPrice, setMaximumPrice] = useState(0)
  const [sort, setSort] = useState<SortMode>('Recommended')
  const [zoom, setZoom] = useState(12)
  const mapElementRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerLayerRef = useRef<L.LayerGroup | null>(null)
  const markerInstancesRef = useRef<Map<string, L.Marker>>(new Map())
  const [view, setView] = useState<'list' | 'map'>('list')
  const cardRefs = useRef<Record<string, HTMLElement | null>>({})
  const key = cityKey(query.to)
  const inventoryKey = [query.to, query.out, query.back, query.adults ?? 1, query.children ?? 0, query.rooms ?? 1, (query.childAges ?? []).join(','), currency, destination?.type, destination?.code, destination?.city, destination?.country, destination?.countryCode, destination?.lat, destination?.lon].join('|')

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    async function load() {
      setLoading(true); setLoadedInventoryKey(''); setError(''); setHotels([]); setSelectedId('')
      setCenter(CITY_CENTER[key] ?? null)
      const params = new URLSearchParams({
        to: query.to, checkin: query.out, checkout: query.back,
        adults: String(query.adults ?? 1), children: String(query.children ?? 0),
        rooms: String(query.rooms ?? 1), currency, nationality: 'PK', childAges: (query.childAges ?? []).join(','),
      })
      if (destination?.type && destination.code && destination.city && destination.countryCode) {
        params.set('destinationType', destination.type)
        params.set('destinationCode', destination.code)
        params.set('destinationCity', destination.city)
        params.set('destinationCountry', destination.country)
        params.set('destinationCountryCode', destination.countryCode)
        if (destination.lat) params.set('destinationLat', destination.lat)
        if (destination.lon) params.set('destinationLon', destination.lon)
      }
      try {
        const response = await fetch('/api/hotels?' + params.toString(), { signal: controller.signal, headers: { Accept: 'application/json' } })
        const payload = await response.json() as HotelResponse
        if (!response.ok) throw new Error(payload.error || 'Hotel inventory is temporarily unavailable.')
        if (!active) return
        const rows = Array.isArray(payload.hotels) ? payload.hotels.filter(h => h.id && h.name && h.photo && Number.isFinite(h.latitude) && Number.isFinite(h.longitude) && h.totalPrice > 0) : []
        setHotels(rows)
        setResolvedCity(payload.destination?.city || query.to)
        const lat = payload.destination?.latitude, lon = payload.destination?.longitude
        if (typeof lat === 'number' && typeof lon === 'number') setCenter({ lat, lon })
        if (!rows.length) {
          const candidates = Number(payload.candidateHotelCount ?? 0)
          const rates = Number(payload.rateCount ?? 0)
          if (candidates > 0 && rates === 0) setError('Hotels are listed in ' + (payload.destination?.city || query.to) + ', but the supplier returned no live room rates for these dates. Try different check-in/check-out dates or a nearby city.')
          else if (candidates === 0) setError('No hotel listings were returned for ' + (payload.destination?.city || query.to) + ' or its nearby search area. Try different dates or search a nearby city.')
          else setError('No bookable hotel prices could be displayed for these dates. Try different dates or a nearby city.')
        }
      } catch (err) {
        if (active && !(err instanceof DOMException && err.name === 'AbortError')) setError(err instanceof Error ? err.message : 'Could not load live hotel rates.')
      } finally { if (active) { setLoading(false); setLoadedInventoryKey(inventoryKey) } }
    }
    void load()
    return () => { active = false; controller.abort() }
  }, [query.to, query.out, query.back, query.adults, query.children, query.rooms, query.childAges?.join(','), currency, key, inventoryKey, destination?.type, destination?.code, destination?.city, destination?.country, destination?.countryCode, destination?.lat, destination?.lon])

  useEffect(() => {
    if (loading || loadedInventoryKey !== inventoryKey) return
    const frame = window.requestAnimationFrame(() => onDataReady?.())
    return () => window.cancelAnimationFrame(frame)
  }, [loading, loadedInventoryKey, inventoryKey, hotels.length, error, onDataReady])

  const filtered = useMemo(() => {
    const rows = hotels.filter(hotel => {
      const typeOk = propertyType === 'All' || hotel.propertyType === propertyType
      const starsOk = minimumStars === 'All' || hotel.stars >= Number(minimumStars)
      const priceOk = !maximumPrice || hotel.nightlyPrice <= maximumPrice
      return typeOk && starsOk && priceOk
    })
    if (sort === 'Price Low-to-High') rows.sort((a, b) => a.nightlyPrice - b.nightlyPrice)
    else if (sort === 'Star Rating') rows.sort((a, b) => b.stars - a.stars || (b.reviewScore ?? 0) - (a.reviewScore ?? 0))
    else rows.sort((a, b) => (b.reviewScore ?? 0) - (a.reviewScore ?? 0) || a.nightlyPrice - b.nightlyPrice)
    return rows
  }, [hotels, propertyType, minimumStars, maximumPrice, sort])

  const selected = filtered.find(h => h.id === selectedId) ?? null
  const hovered = filtered.find(h => h.id === hoveredId) ?? null
  const activeHotel = hovered ?? selected
  const mapCenter = center ?? (filtered.length ? { lat: filtered[0].latitude, lon: filtered[0].longitude } : null)

  useEffect(() => {
    if (!mapElementRef.current || !mapCenter || error) return
    const map = L.map(mapElementRef.current, { zoomControl: false, scrollWheelZoom: true }).setView([mapCenter.lat, mapCenter.lon], zoom)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles © Esri — Sources: Esri, HERE, Garmin, FAO, NOAA, USGS', maxZoom: 19, crossOrigin: true }).addTo(map)
    const markerLayer = L.layerGroup().addTo(map)
    mapRef.current = map
    markerLayerRef.current = markerLayer
    map.on('zoomend', () => setZoom(map.getZoom()))
    requestAnimationFrame(() => map.invalidateSize({ pan: false }))
    return () => { map.remove(); mapRef.current = null; markerLayerRef.current = null }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapCenter?.lat, mapCenter?.lon, error])

  useEffect(() => {
    const map = mapRef.current
    const layer = markerLayerRef.current
    if (!map || !layer) return
    layer.clearLayers()
    markerInstancesRef.current.clear()
    for (const hotel of filtered) {
      const label = formatPrice(hotel.nightlyPrice, currency)
      const width = Math.max(92, Math.min(160, Math.round(label.length * 7.2 + 32)))
      const isSelected = activeHotel?.id === hotel.id
      const icon = L.divIcon({ className: 'stay-leaflet-marker', html: '<span class="stay-leaflet-price' + (isSelected ? ' is-selected' : '') + '">' + escapeHtml(label) + '</span>', iconSize: [width, 39], iconAnchor: [width / 2, 39] })
      const marker = L.marker([hotel.latitude, hotel.longitude], { icon, keyboard: true, title: hotel.name, riseOnHover: true }).addTo(layer)
      const popup = document.createElement('div')
      popup.className = 'stay-leaflet-popup'
      const title = document.createElement('strong'); title.textContent = hotel.name
      const price = document.createElement('p'); price.textContent = label + ' / night · ' + (hotel.city || resolvedCity)
      popup.appendChild(title); popup.appendChild(price)
      for (const link of buildHotelLinks(query, hotel, resolvedCity)) {
        const anchor = document.createElement('a')
        anchor.href = link.url; anchor.target = '_blank'; anchor.rel = 'noopener noreferrer sponsored'; anchor.textContent = 'View Deal · ' + link.name
        anchor.addEventListener('click', () => partnerClick(hotel, link.name, link.url))
        popup.appendChild(anchor)
      }
      marker.bindPopup(popup, { closeButton: true, autoPan: true, maxWidth: 260 })
      markerInstancesRef.current.set(hotel.id, marker)
      marker.on('click', () => {
        chooseHotel(hotel)
        map.flyTo([hotel.latitude, hotel.longitude], 16, { animate: true, duration: 0.9 })
        window.setTimeout(() => {
          const card = cardRefs.current[hotel.id]
          if (card) {
            if (window.matchMedia('(max-width: 1023px)').matches) { setView('list'); window.setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120) }
            else card.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
        }, 900)
      })
    }
    if (filtered.length > 1) map.fitBounds(L.latLngBounds(filtered.map(hotel => [hotel.latitude, hotel.longitude] as [number, number])), { padding: [30, 30], maxZoom: 14 })
    else if (filtered.length === 1) map.setView([filtered[0].latitude, filtered[0].longitude], 14)

    // Suppress only visually overlapping price badges at city-wide zoom.
    // All individual hotel markers reappear at zoom 14 and above.
    const updateMarkerVisibility = () => {
      const currentZoom = map.getZoom()
      const placed: DOMRect[] = []
      const candidates = filtered.slice().sort((a, b) => a.nightlyPrice - b.nightlyPrice)
      for (const hotel of candidates) {
        const marker = markerInstancesRef.current.get(hotel.id)
        if (!marker) continue
        const element = marker.getElement()
        const bounds = element?.getBoundingClientRect()
        if (!element || !bounds) continue
        const overlaps = currentZoom < 14 && placed.some(other =>
          bounds.left < other.right + 8 && bounds.right > other.left - 8 &&
          bounds.top < other.bottom + 8 && bounds.bottom > other.top - 8
        )
        marker.setOpacity(overlaps ? 0 : 1)
        element.style.pointerEvents = overlaps ? 'none' : 'auto'
        if (!overlaps) placed.push(bounds)
      }
    }
    map.on('zoomend moveend', updateMarkerVisibility)
    requestAnimationFrame(updateMarkerVisibility)
    return () => { map.off('zoomend moveend', updateMarkerVisibility) }
  }, [filtered, currency, query.to, query.out, query.back, query.adults, query.children, query.rooms, query.childAges?.join(','), resolvedCity])

  useEffect(() => {
    for (const [id, marker] of markerInstancesRef.current) marker.getElement()?.querySelector('.stay-leaflet-price')?.classList.toggle('is-selected', id === activeHotel?.id)
  }, [activeHotel?.id])
  useEffect(() => { if (mapRef.current && selected) mapRef.current.flyTo([selected.latitude, selected.longitude], 16, { animate: true, duration: 0.75 }) }, [selectedId])
  useEffect(() => {
    if (view !== 'map') return
    requestAnimationFrame(() => {
      const map = mapRef.current
      if (!map) return
      map.invalidateSize({ pan: false })
      if (filtered.length > 1) map.fitBounds(L.latLngBounds(filtered.map(hotel => [hotel.latitude, hotel.longitude] as [number, number])), { padding: [30, 30], maxZoom: 14 })
    })
  }, [view, filtered])
  const chooseHotel = (hotel: Hotel, scroll = false) => {
    setSelectedId(hotel.id)
    setHoveredId('')
    setZoom(15)
    if (scroll) {
      suppressHover.current = true
      setView('list')
      window.setTimeout(() => {
        cardRefs.current[hotel.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        window.setTimeout(() => { suppressHover.current = false }, 900)
      }, 80)
    }
  }
  const partnerClick = (hotel: Hotel, name: string, url: string) => recordPartnerCheckout({
    title: hotel.name, category: 'hotels', origin: '', destination: hotel.city || resolvedCity || query.to,
    departureDate: query.out, returnDate: query.back, partner: name, partnerUrl: url,
  })
  const nights = Math.max(1, Math.round((Date.parse(query.back + 'T00:00:00Z') - Date.parse(query.out + 'T00:00:00Z')) / 86400000))
  const maxRate = Math.max(0, ...hotels.map(h => h.nightlyPrice))

  return <section aria-label="Live hotel inventory and map" className="stays-native-results space-y-4">
    <style>{`
      .stays-native-results .stay-card{background:#fff;color:#0f172a;border:1px solid #e2e8f0}
      .stays-native-results .stay-empty-state{background:#fff7e6!important;color:#1f2937!important;border-color:#f59e0b!important}
      .stays-native-results .stay-empty-state h3,.stays-native-results .stay-empty-state p,.stays-native-results .stay-empty-state li{color:#1f2937!important}
      .stays-native-results .stay-disclaimer{background:#f0fdf4!important;color:#334155!important}
      .stays-native-results .stay-empty-map{background:#f1f5f9!important;color:#334155!important}
      html[data-theme="dark"] .stays-native-results .stay-empty-map{background:#1B3028!important;color:#e2e8f0!important}
      html[data-theme="dark"] .stays-native-results .stay-disclaimer{background:#14251F!important;color:#cbd5e1!important}
      html[data-theme="dark"] .stays-native-results .stay-empty-state{background:#2b281b!important;color:#f8fafc!important;border-color:#b45309!important}
      html[data-theme="dark"] .stays-native-results .stay-empty-state h3,html[data-theme="dark"] .stays-native-results .stay-empty-state p,html[data-theme="dark"] .stays-native-results .stay-empty-state li{color:#f8fafc!important}
      html[data-theme="dark"] .stays-native-results .stay-card{background:#14251F;color:#f8fafc;border-color:#355747}
      html[data-theme="dark"] .stays-native-results .stay-muted{color:#cbd5e1}
      html[data-theme="dark"] .stays-native-results .stay-filter{background:#14251F;color:#f8fafc;border-color:#355747}
      .stays-native-results .stay-card.is-selected{border-color:#0b805b;box-shadow:0 0 0 2px rgba(11,128,91,.18)}
      html[data-theme="dark"] .stays-native-results .stay-card.is-selected{border-color:#D4AF37;box-shadow:0 0 0 2px rgba(212,175,55,.22)}
      .stays-native-results .stay-leaflet-marker{background:transparent;border:0}
      .stays-native-results .stay-leaflet-price{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:92px;height:32px;padding:0 10px;border:2px solid #fff;border-radius:999px;background:#0c684b;color:#fff;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 2px 9px #0f172a55;cursor:pointer;transition:background .15s,transform .15s}
      .stays-native-results .stay-leaflet-price::after{content:"";position:absolute;left:50%;top:100%;transform:translateX(-50%);width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid #0c684b}
      .stays-native-results .stay-leaflet-price.is-selected{background:#d4af37;color:#14251f;transform:scale(1.1)}
      .stays-native-results .stay-leaflet-price.is-selected::after{border-top-color:#d4af37}
      .stays-native-results .stay-leaflet-popup{min-width:190px;display:grid;gap:7px;font:12px/1.4 system-ui,sans-serif}
      .stays-native-results .stay-leaflet-popup strong{font-weight:800;color:#14251f}
      .stays-native-results .stay-leaflet-popup p{margin:0;color:#475569}
      .stays-native-results .stay-leaflet-popup a{display:inline-block;color:#08734f;font-weight:800;text-decoration:underline}
      .stays-native-results .leaflet-container{font:inherit;z-index:1}
      .stays-native-results .leaflet-control-attribution{font-size:9px}
    `}</style>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Stays in {query.to}</h2><p className="stay-muted mt-1 text-xs text-slate-600 dark:text-slate-300">Live availability and room rates · {query.out} to {query.back} · {nights} nights</p></div>
      <span className="rounded-full bg-[var(--bg-mint)] px-3 py-1.5 text-[11px] font-bold text-[var(--primary-green)] dark:bg-[var(--primary-green-dark)] dark:text-white">Powered by LiteAPI · Book with our partners</span>
    </div>
    <div className="stay-filter flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border-light)] bg-white p-3 dark:border-[#355747] dark:bg-[#14251F]">
      <label className="flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-200">Property Type
        <select aria-label="Property Type" value={propertyType} onChange={e => setPropertyType(e.target.value as PropertyType)} className="stay-filter min-h-9 rounded-lg border px-2 text-xs"><option>All</option><option>Hotel</option><option>Apartment</option><option>Resort</option><option>Guest House</option><option>Hostel</option></select>
      </label>
      <label className="flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-200">Star Rating
        <select aria-label="Star Rating" value={minimumStars} onChange={e => setMinimumStars(e.target.value)} className="stay-filter min-h-9 rounded-lg border px-2 text-xs"><option value="All">All</option><option value="3">3★+</option><option value="4">4★+</option><option value="5">5★</option></select>
      </label>
      <label className="flex min-w-44 flex-1 items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-200">Max nightly price
        <input aria-label="Maximum nightly price" type="range" min="0" max={Math.max(1, Math.ceil(maxRate))} step={Math.max(1, Math.ceil(maxRate / 100))} value={maximumPrice || Math.ceil(maxRate)} onChange={e => setMaximumPrice(Number(e.target.value) >= Math.ceil(maxRate) ? 0 : Number(e.target.value))} className="min-w-16 flex-1 accent-[var(--primary-green)]"/>
        <span className="whitespace-nowrap">{maximumPrice ? formatPrice(maximumPrice, currency) : 'Any'}</span>
      </label>
      <label className="ml-auto flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-200">Sort
        <select aria-label="Sort hotels" value={sort} onChange={e => setSort(e.target.value as SortMode)} className="stay-filter min-h-9 rounded-lg border px-2 text-xs"><option>Recommended</option><option>Price Low-to-High</option><option>Star Rating</option></select>
      </label>
    </div>
    <div className="flex gap-2 lg:hidden">
      <button type="button" onClick={() => setView('list')} aria-pressed={view === 'list'} className={'flex-1 rounded-lg px-4 py-2.5 text-xs font-bold ' + (view === 'list' ? 'bg-[var(--primary-green)] text-white' : 'stay-filter border')}>List</button>
      <button type="button" onClick={() => setView('map')} aria-pressed={view === 'map'} className={'flex-1 rounded-lg px-4 py-2.5 text-xs font-bold ' + (view === 'map' ? 'bg-[var(--primary-green)] text-white' : 'stay-filter border')}>Map</button>
    </div>
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(360px,2fr)]">
      <div className={(view === 'map' ? 'hidden lg:block' : '') + ' min-w-0 space-y-3'}>
        <div className="flex items-center justify-between"><p className="text-xs font-bold text-slate-700 dark:text-slate-200">{loading ? 'Loading live hotel rates…' : filtered.length + ' hotels with available rates'}</p><span className="text-[10px] text-slate-500 dark:text-slate-400">Select a card to locate it on the map</span></div>
        {loading && <div className="stay-card animate-pulse rounded-xl p-6 text-sm">Searching live hotel inventory and room prices…</div>}
        {!loading && error && <div role="status" aria-live="polite" className="stay-empty-state rounded-2xl border border-amber-300 bg-amber-50 p-5 text-slate-800 shadow-sm dark:border-amber-700 dark:bg-[#2b281b] dark:text-slate-100"><div className="flex items-start gap-3"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-amber-100 text-xl dark:bg-amber-900/50">⌕</span><div className="min-w-0"><h3 className="text-base font-extrabold">No available stays for these dates</h3><p className="mt-1 text-sm leading-6">{error}</p><p className="mt-3 text-xs font-semibold text-slate-600 dark:text-slate-300">What to try</p><ul className="mt-1 list-disc space-y-1 pl-5 text-xs leading-5 text-slate-600 dark:text-slate-300"><li>Choose different check-in and check-out dates.</li><li>Try a nearby city or a larger destination.</li></ul></div></div></div>}
        {!loading && !error && !filtered.length && <div role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">No available hotels match the current filters. Adjust the price, rating or property type.</div>}
        {filtered.map(hotel => {
          const selectedCard = hotel.id === selectedId
          const links = buildHotelLinks(query, hotel, resolvedCity)
          return <article id={'hotel-' + hotel.id} key={hotel.id} ref={node => { cardRefs.current[hotel.id] = node }} onMouseEnter={() => { if (!suppressHover.current) setHoveredId(hotel.id) }} onMouseLeave={() => setHoveredId('')} onFocus={() => { if (!suppressHover.current) setHoveredId(hotel.id) }} onClick={() => chooseHotel(hotel)} className={'stay-card ' + (selectedCard ? 'is-selected ' : '') + 'cursor-pointer overflow-hidden rounded-xl p-3 transition sm:p-4'}>
            <div className="grid gap-3 sm:grid-cols-[176px_minmax(0,1fr)]">
              <div className="relative h-36 overflow-hidden rounded-lg bg-slate-100 sm:h-full sm:min-h-[164px]"><img src={hotel.photo} alt={hotel.name + ' hotel photo'} loading="lazy" className="h-full w-full object-cover"/><span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-[10px] font-bold text-white">Official property photo</span></div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h3 className="text-base font-extrabold">{hotel.name}</h3><p className="stay-muted mt-1 text-xs text-slate-600">{hotel.address || hotel.city}</p></div><span className="shrink-0 text-sm font-extrabold text-amber-500">{hotel.stars ? hotel.stars + ' ★' : 'Unrated'}</span></div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">{hotel.reviewScore !== null && <span className="rounded-md bg-[var(--bg-mint)] px-2 py-1 font-extrabold text-[var(--primary-green)] dark:bg-[#1d4938] dark:text-emerald-200">{hotel.reviewScore.toFixed(1)}/10 guest score</span>}<span className="stay-muted text-slate-500">{hotel.reviewCount.toLocaleString('en')} reviews</span></div>
                <p className="stay-muted mt-2 text-[11px] text-slate-600">{hotel.roomName || 'Available room'} · {hotel.city}</p>
                <div className="mt-3 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xl font-black">{formatPrice(hotel.nightlyPrice, currency)} <span className="stay-muted text-[10px] font-semibold">/ night</span></p><p className="stay-muted text-[11px] text-slate-500">{formatPrice(hotel.totalPrice, currency)} total · {nights} nights</p></div><button type="button" onClick={e => { e.stopPropagation(); chooseHotel(hotel, true) }} className="inline-flex min-h-9 items-center rounded-lg border border-[var(--primary-green)] px-3 py-2 text-[11px] font-bold text-[var(--primary-green)] hover:bg-[var(--bg-mint)] dark:text-[#D4AF37]">Show on map</button></div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2" onClick={e => e.stopPropagation()}>{links.map(link => <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner={link.id} data-affiliate-status='dynamic' onClick={() => partnerClick(hotel, link.name, link.url)} className="inline-flex min-h-10 items-center rounded-lg bg-[var(--primary-green)] px-4 py-2 text-[11px] font-bold text-white hover:bg-[var(--primary-green-dark)]">View Deal · {link.name}<Icon name="arrowUpRight" className="ml-1 size-3.5"/></a>)}</div>
          </article>
        })}
      </div>
      <div className={(view === 'list' ? 'hidden lg:block' : '') + ' min-w-0 lg:sticky lg:top-5'}>
        <div className="overflow-hidden rounded-2xl border border-[var(--border-light)] bg-white shadow-sm dark:border-[#355747] dark:bg-[#14251F]">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-[#355747]"><div><h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Hotel prices on map</h3><p className="text-[10px] text-slate-500 dark:text-slate-300">{activeHotel?.name ?? (resolvedCity || query.to)} · English labels</p></div>{!error && <div className="flex gap-1"><button type="button" aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut()} className="size-8 rounded border text-sm dark:border-[#355747] dark:text-white">−</button><button type="button" aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn()} className="size-8 rounded border text-sm dark:border-[#355747] dark:text-white">+</button></div>}</div>
          {mapCenter && !error ? <div ref={mapElementRef} className="relative h-[520px] w-full overflow-hidden bg-[#e8edf0]" aria-label="Interactive English Leaflet hotel map" role="application" /> : <div className={'stay-empty-map grid place-items-center bg-slate-100 p-5 text-center text-sm text-slate-600 dark:bg-[#1B3028] dark:text-slate-200 ' + (error ? 'h-[180px]' : 'h-[420px]')}>{error ? 'No hotel price pins are available for these dates. Try different dates or a nearby city.' : 'Destination coordinates will appear here when the hotel search loads.'}</div>}
          <div className="border-t border-slate-200 px-4 py-3 text-[10px] text-slate-500 dark:border-[#355747] dark:text-slate-400">{error ? 'No hotel price pins are available until a search returns bookable rates.' : filtered.length + ' visible price pins · Drag to pan, scroll or use controls to zoom. Select a price to fly to its hotel.'}</div>
        </div>
      </div>
    </div>
    <p className="stay-disclaimer rounded-xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-3 text-[11px] leading-5 text-slate-700 dark:border-[#355747] dark:bg-[#14251F] dark:text-slate-300">Live room rates and property data are supplied by LiteAPI for the selected dates and occupancy. Prices can change before checkout; final taxes, cancellation terms and availability are confirmed by the booking partner. Trexifly does not process hotel bookings through LiteAPI. Trip.com and Klook affiliate handoffs are retained.</p>
    <Suspense fallback={<div className="min-h-24" aria-busy="true" />}><KlookCatalogSection category="stays"/></Suspense>
  </section>
}
