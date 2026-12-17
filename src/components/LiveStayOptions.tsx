import { useEffect, useMemo, useRef, useState } from 'react'
import type { SearchQuery } from '../lib/data'
import { usePrefs } from '../lib/prefs'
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
}
type Props = { query: SearchQuery }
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
function mapPoint(lat: number, lon: number, zoom: number) {
  const scale = 256 * Math.pow(2, zoom)
  const sin = Math.sin(Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI / 180)
  return { x: (lon + 180) / 360 * scale, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale }
}
function formatPrice(value: number, currency: string) {
  try { return new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value) }
  catch { return currency + ' ' + Math.round(value).toLocaleString('en') }
}
function buildHotelLinks(query: SearchQuery, hotel: Hotel) {
  const city = hotel.city || query.to
  const searchName = hotel.name.toLowerCase().includes(city.toLowerCase()) ? hotel.name : hotel.name + ', ' + city
  const params = new URLSearchParams({
    id: 'trip', to: searchName.slice(0, 120),
    out: query.out, back: query.back, adults: String(query.adults ?? 1),
    children: String(query.children ?? 0), rooms: String(query.rooms ?? 1),
    childAges: (query.childAges ?? []).slice(0, query.children ?? 0).join(','),
  })
  const trip = '/api/affiliates/link?' + params.toString()
  const klook = new URL('https://klook.tpx.lv/LvAH7l4w')
  klook.searchParams.set('hotel', hotel.name)
  klook.searchParams.set('city', hotel.city || query.to)
  klook.searchParams.set('checkin', query.out)
  klook.searchParams.set('checkout', query.back)
  klook.searchParams.set('adults', String(query.adults ?? 1))
  klook.searchParams.set('children', String(query.children ?? 0))
  klook.searchParams.set('rooms', String(query.rooms ?? 1))
  return [{ id: 'trip', name: 'Trip.com', url: trip }, { id: 'klook', name: 'Klook', url: klook.toString() }]
}

export function LiveStayOptions({ query }: Props) {
  const { currency } = usePrefs()
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [center, setCenter] = useState<{ lat: number; lon: number } | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [hoveredId, setHoveredId] = useState('')
  const suppressHover = useRef(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [propertyType, setPropertyType] = useState<PropertyType>('All')
  const [minimumStars, setMinimumStars] = useState('All')
  const [maximumPrice, setMaximumPrice] = useState(0)
  const [sort, setSort] = useState<SortMode>('Recommended')
  const [zoom, setZoom] = useState(12)
  const [view, setView] = useState<'list' | 'map'>('list')
  const cardRefs = useRef<Record<string, HTMLElement | null>>({})
  const key = cityKey(query.to)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    async function load() {
      setLoading(true); setError(''); setHotels([]); setSelectedId('')
      setCenter(CITY_CENTER[key] ?? null)
      const params = new URLSearchParams({
        to: query.to, checkin: query.out, checkout: query.back,
        adults: String(query.adults ?? 1), children: String(query.children ?? 0),
        rooms: String(query.rooms ?? 1), currency, nationality: 'PK', childAges: (query.childAges ?? []).join(','),
      })
      try {
        const response = await fetch('/api/hotels?' + params.toString(), { signal: controller.signal, headers: { Accept: 'application/json' } })
        const payload = await response.json() as HotelResponse
        if (!response.ok) throw new Error(payload.error || 'Hotel inventory is temporarily unavailable.')
        if (!active) return
        const rows = Array.isArray(payload.hotels) ? payload.hotels.filter(h => h.id && h.name && h.photo && Number.isFinite(h.latitude) && Number.isFinite(h.longitude) && h.totalPrice > 0) : []
        setHotels(rows)
        const lat = payload.destination?.latitude, lon = payload.destination?.longitude
        if (typeof lat === 'number' && typeof lon === 'number') setCenter({ lat, lon })
        if (!rows.length) setError(payload.message || 'No hotels with available rates were returned for these dates. Try changing your dates or destination.')
      } catch (err) {
        if (active && !(err instanceof DOMException && err.name === 'AbortError')) setError(err instanceof Error ? err.message : 'Could not load live hotel rates.')
      } finally { if (active) setLoading(false) }
    }
    void load()
    return () => { active = false; controller.abort() }
  }, [query.to, query.out, query.back, query.adults, query.children, query.rooms, query.childAges?.join(','), currency, key])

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

  const fitZoom = useMemo(() => {
    if (filtered.length < 2) return filtered.length === 1 ? 16 : 12
    const points = filtered.map(hotel => mapPoint(hotel.latitude, hotel.longitude, 0))
    const width = Math.max(...points.map(point => point.x)) - Math.min(...points.map(point => point.x))
    const height = Math.max(...points.map(point => point.y)) - Math.min(...points.map(point => point.y))
    const scale = Math.min(390 / Math.max(width, 0.01), 420 / Math.max(height, 0.01))
    return Math.max(9, Math.min(16, Math.floor(Math.log2(scale))))
  }, [filtered])
  useEffect(() => { if (filtered.length) setZoom(fitZoom) }, [fitZoom, filtered.length])
  const selected = filtered.find(h => h.id === selectedId) ?? null
  const hovered = filtered.find(h => h.id === hoveredId) ?? null
  const activeHotel = hovered ?? selected
  const inventoryCenter = useMemo(() => {
    if (!filtered.length) return null
    const latitudes = filtered.map(hotel => hotel.latitude)
    const longitudes = filtered.map(hotel => hotel.longitude)
    return {
      lat: (Math.min(...latitudes) + Math.max(...latitudes)) / 2,
      lon: (Math.min(...longitudes) + Math.max(...longitudes)) / 2,
    }
  }, [filtered])
  const mapCenter = activeHotel ? { lat: activeHotel.latitude, lon: activeHotel.longitude } : inventoryCenter ?? center
  const centerPixel = mapCenter ? mapPoint(mapCenter.lat, mapCenter.lon, zoom) : null
  const tileX = centerPixel ? Math.floor(centerPixel.x / 256) : 0
  const tileY = centerPixel ? Math.floor(centerPixel.y / 256) : 0
  const tiles = centerPixel ? Array.from({ length: 25 }, (_, i) => {
    const x = tileX + (i % 5) - 2, y = tileY + Math.floor(i / 5) - 2
    return { key: zoom + ':' + x + ':' + y, x, y, left: x * 256, top: y * 256 }
  }) : []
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
    title: hotel.name, category: 'hotels', origin: '', destination: hotel.city || query.to,
    departureDate: query.out, returnDate: query.back, partner: name, partnerUrl: url,
  })
  const nights = Math.max(1, Math.round((Date.parse(query.back + 'T00:00:00Z') - Date.parse(query.out + 'T00:00:00Z')) / 86400000))
  const maxRate = Math.max(0, ...hotels.map(h => h.nightlyPrice))

  return <section aria-label="Live hotel inventory and map" className="stays-native-results space-y-4">
    <style>{`
      .stays-native-results .stay-card{background:#fff;color:#0f172a;border:1px solid #e2e8f0}
      html[data-theme="dark"] .stays-native-results .stay-card{background:#14251F;color:#f8fafc;border-color:#355747}
      html[data-theme="dark"] .stays-native-results .stay-muted{color:#cbd5e1}
      html[data-theme="dark"] .stays-native-results .stay-filter{background:#14251F;color:#f8fafc;border-color:#355747}
      .stays-native-results .stay-card.is-selected{border-color:#0b805b;box-shadow:0 0 0 2px rgba(11,128,91,.18)}
      html[data-theme="dark"] .stays-native-results .stay-card.is-selected{border-color:#D4AF37;box-shadow:0 0 0 2px rgba(212,175,55,.22)}
      .stays-native-results .stay-pin{transform:translate(-50%,calc(-100% - 7px));transform-origin:50% 100%;transition:left 650ms cubic-bezier(0.22,1,0.36,1),top 650ms cubic-bezier(0.22,1,0.36,1);white-space:nowrap;border:2px solid white;border-radius:999px;padding:5px 9px;background:#0c684b;color:white;font-size:11px;font-weight:800;box-shadow:0 2px 9px #0f172a55;cursor:pointer}
      .stays-native-results .stay-pin::after{content:"";position:absolute;left:50%;top:100%;transform:translateX(-50%);width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid #0c684b}
      .stays-native-results .stay-pin.is-selected{background:#d4af37;color:#14251f;z-index:30;transform:translate(-50%,calc(-100% - 7px)) scale(1.12)}
      .stays-native-results .stay-pin.is-selected::after{border-top-color:#d4af37}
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
        {loading && <div className="stay-card animate-pulse rounded-xl p-6 text-sm">Searching live Dubai hotel inventory and room prices…</div>}
        {!loading && error && <div role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">{error}</div>}
        {!loading && !error && !filtered.length && <div role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">No available hotels match the current filters. Adjust the price, rating or property type.</div>}
        {filtered.map(hotel => {
          const selectedCard = hotel.id === selectedId
          const links = buildHotelLinks(query, hotel)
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
            <div className="mt-3 flex flex-wrap gap-2" onClick={e => e.stopPropagation()}>{links.map(link => <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner={link.id} data-affiliate-status={link.id === 'trip' ? 'dynamic' : 'verified'} onClick={() => partnerClick(hotel, link.name, link.url)} className="inline-flex min-h-10 items-center rounded-lg bg-[var(--primary-green)] px-4 py-2 text-[11px] font-bold text-white hover:bg-[var(--primary-green-dark)]">View Deal · {link.name}<Icon name="arrowUpRight" className="ml-1 size-3.5"/></a>)}</div>
          </article>
        })}
      </div>
      <div className={(view === 'list' ? 'hidden lg:block' : '') + ' min-w-0 lg:sticky lg:top-5'}>
        <div className="overflow-hidden rounded-2xl border border-[var(--border-light)] bg-white shadow-sm dark:border-[#355747] dark:bg-[#14251F]">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-[#355747]"><div><h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Hotel prices on map</h3><p className="text-[10px] text-slate-500 dark:text-slate-300">{activeHotel?.name ?? query.to} · English labels</p></div><div className="flex gap-1"><button type="button" aria-label="Zoom out" onClick={() => setZoom(v => Math.max(9, v - 1))} className="size-8 rounded border text-sm dark:border-[#355747] dark:text-white">−</button><button type="button" aria-label="Zoom in" onClick={() => setZoom(v => Math.min(17, v + 1))} className="size-8 rounded border text-sm dark:border-[#355747] dark:text-white">+</button></div></div>
          {centerPixel ? <div className="relative h-[520px] overflow-hidden bg-[#e8edf0]" aria-label="Interactive English hotel map">
            <div className="absolute inset-0" style={{ transform: 'translate3d(calc(50% - ' + centerPixel.x + 'px),calc(50% - ' + centerPixel.y + 'px),0)', transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
              {tiles.map(tile => <img key={tile.key} alt="" draggable={false} loading="lazy" src={'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/' + zoom + '/' + tile.y + '/' + tile.x} className="absolute size-64 max-w-none" style={{ left: tile.left, top: tile.top }}/>)}
            </div>
            <div className="pointer-events-none absolute inset-0">
              {filtered.map(hotel => {
                const point = mapPoint(hotel.latitude, hotel.longitude, zoom)
                const isSelected = activeHotel?.id === hotel.id
                return <button key={hotel.id} type="button" title={hotel.name + ' · ' + formatPrice(hotel.nightlyPrice, currency) + ' per night'} aria-label={'Open ' + hotel.name + ' at ' + formatPrice(hotel.nightlyPrice, currency)} onClick={() => chooseHotel(hotel)} className={'stay-pin pointer-events-auto absolute ' + (isSelected ? 'is-selected' : '')} style={{ left: 'calc(50% + ' + (point.x - centerPixel.x) + 'px)', top: 'calc(50% + ' + (point.y - centerPixel.y) + 'px)' }}>{formatPrice(hotel.nightlyPrice, currency)}</button>
              })}
              <div className="absolute left-1/2 top-1/2 z-10 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-red-600 shadow" aria-hidden="true"/>
            </div>
            {selected && <div className="absolute bottom-3 left-3 right-3 z-40 rounded-xl border border-slate-200 bg-white p-3 shadow-xl"><div className="flex gap-3"><img src={selected.photo} alt="" className="h-16 w-20 rounded-lg object-cover"/><div className="min-w-0 flex-1"><p className="truncate text-xs font-extrabold text-slate-900">{selected.name}</p><p className="mt-1 text-xs font-bold text-emerald-800">{formatPrice(selected.nightlyPrice, currency)} / night</p><p className="text-[10px] text-slate-500">{selected.stars} stars · {selected.reviewScore ?? 'No'} guest score</p></div><button type="button" onClick={() => chooseHotel(selected, true)} className="self-start text-xs font-bold text-emerald-800">View</button></div></div>}
            <div className="absolute bottom-2 right-2 z-20 rounded bg-white/90 px-2 py-1 text-[9px] text-slate-600">Map tiles © Esri · Sources: Esri, HERE, Garmin, FAO, NOAA, USGS</div>
          </div> : <div className="grid h-[420px] place-items-center bg-slate-100 p-5 text-center text-sm text-slate-600">Destination coordinates will appear here when the hotel search loads.</div>}
          <div className="border-t border-slate-200 px-4 py-3 text-[10px] text-slate-500 dark:border-[#355747] dark:text-slate-400">{filtered.length} visible price pins · Select a price to open its hotel card.</div>
        </div>
      </div>
    </div>
    <p className="rounded-xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-3 text-[11px] leading-5 text-slate-700 dark:border-[#355747] dark:bg-[#14251F] dark:text-slate-300">Live room rates and property data are supplied by LiteAPI for the selected dates and occupancy. Prices can change before checkout; final taxes, cancellation terms and availability are confirmed by the booking partner. Trexifly does not process hotel bookings through LiteAPI. Trip.com and Klook affiliate handoffs are retained.</p>
  </section>
}
