import { useMemo, useState, type ReactNode } from 'react'
import { usePrefs } from '../lib/prefs'

type PartnerLink = { id: string; name: string; url: string; trackingNote?: string }
type Props = {
  from: string
  to: string
  pickupDate: string
  dropoffDate: string
  pickupTime: string
  dropoffTime: string
  passengers: number
  luggage: number
  links: PartnerLink[]
}

type Shape = 'hatchback' | 'sedan' | 'business' | 'suv' | 'minivan' | 'van' | 'coaster'
type Provider = 'Klook' | 'Trip.com' | 'Kiwitaxi' | 'GetTransfer'
type Vehicle = {
  id: string
  name: string
  category: 'Economy' | 'Mid-size Sedan' | 'Compact SUV' | 'Luxury Sedan' | 'Family Minivan' | 'Passenger Van'
  seats: number
  bags: number
  transmission: 'Automatic'
  minFare: number
  maxFare: number
  shape: Shape
  provider: Provider
  highlight: string
  extras: string[]
}

const vehicles: Vehicle[] = [
  { id: 'klook-yaris', name: 'Toyota Yaris', category: 'Economy', seats: 3, bags: 2, transmission: 'Automatic', minFare: 22, maxFare: 38, shape: 'hatchback', provider: 'Klook', highlight: 'Instant confirmation where offered', extras: ['Meet & Greet'] },
  { id: 'klook-corolla', name: 'Toyota Corolla', category: 'Mid-size Sedan', seats: 3, bags: 3, transmission: 'Automatic', minFare: 28, maxFare: 45, shape: 'sedan', provider: 'Klook', highlight: 'Flight tracking where offered', extras: ['Meet & Greet', 'Flight tracking'] },
  { id: 'klook-creta', name: 'Hyundai Creta', category: 'Compact SUV', seats: 4, bags: 3, transmission: 'Automatic', minFare: 38, maxFare: 62, shape: 'suv', provider: 'Klook', highlight: 'Instant confirmation where offered', extras: ['Meet & Greet'] },
  { id: 'klook-carnival', name: 'Kia Carnival', category: 'Family Minivan', seats: 6, bags: 6, transmission: 'Automatic', minFare: 55, maxFare: 88, shape: 'minivan', provider: 'Klook', highlight: 'Child seats on request', extras: ['Meet & Greet', 'Child seats'] },
  { id: 'trip-raize', name: 'Toyota Raize', category: 'Compact SUV', seats: 3, bags: 2, transmission: 'Automatic', minFare: 30, maxFare: 48, shape: 'suv', provider: 'Trip.com', highlight: 'Instant confirmation where offered', extras: ['Meet & Greet'] },
  { id: 'trip-civic', name: 'Honda Civic', category: 'Mid-size Sedan', seats: 3, bags: 3, transmission: 'Automatic', minFare: 34, maxFare: 54, shape: 'business', provider: 'Trip.com', highlight: 'Flight tracking where offered', extras: ['Meet & Greet', 'Flight tracking'] },
  { id: 'trip-tucson', name: 'Hyundai Tucson', category: 'Compact SUV', seats: 4, bags: 4, transmission: 'Automatic', minFare: 48, maxFare: 76, shape: 'suv', provider: 'Trip.com', highlight: 'Instant confirmation where offered', extras: ['Meet & Greet'] },
  { id: 'trip-sienna', name: 'Toyota Sienna', category: 'Family Minivan', seats: 6, bags: 6, transmission: 'Automatic', minFare: 62, maxFare: 96, shape: 'minivan', provider: 'Trip.com', highlight: 'Child seats on request', extras: ['Meet & Greet', 'Child seats'] },
  { id: 'kiwi-corolla', name: 'Toyota Corolla', category: 'Economy', seats: 3, bags: 2, transmission: 'Automatic', minFare: 25, maxFare: 42, shape: 'sedan', provider: 'Kiwitaxi', highlight: 'Flight tracking where offered', extras: ['Meet & Greet', 'Flight tracking'] },
  { id: 'kiwi-camry', name: 'Toyota Camry', category: 'Luxury Sedan', seats: 3, bags: 3, transmission: 'Automatic', minFare: 58, maxFare: 92, shape: 'business', provider: 'Kiwitaxi', highlight: 'Chauffeur meet & greet where offered', extras: ['Meet & Greet'] },
  { id: 'kiwi-hiace', name: 'Toyota HiAce', category: 'Passenger Van', seats: 10, bags: 10, transmission: 'Automatic', minFare: 88, maxFare: 138, shape: 'van', provider: 'Kiwitaxi', highlight: 'Flight tracking where offered', extras: ['Meet & Greet', 'Flight tracking'] },
  { id: 'kiwi-coaster', name: 'Toyota Coaster', category: 'Passenger Van', seats: 20, bags: 18, transmission: 'Automatic', minFare: 145, maxFare: 220, shape: 'coaster', provider: 'Kiwitaxi', highlight: 'Group transfer option', extras: ['Meet & Greet'] },
  { id: 'get-yaris', name: 'Toyota Yaris', category: 'Economy', seats: 3, bags: 2, transmission: 'Automatic', minFare: 24, maxFare: 40, shape: 'hatchback', provider: 'GetTransfer', highlight: 'Driver offers vary by route', extras: ['Meet & Greet'] },
  { id: 'get-camry', name: 'Toyota Camry', category: 'Luxury Sedan', seats: 3, bags: 3, transmission: 'Automatic', minFare: 60, maxFare: 98, shape: 'business', provider: 'GetTransfer', highlight: 'Compare driver offers', extras: ['Meet & Greet'] },
  { id: 'get-carnival', name: 'Kia Carnival', category: 'Family Minivan', seats: 6, bags: 6, transmission: 'Automatic', minFare: 58, maxFare: 94, shape: 'minivan', provider: 'GetTransfer', highlight: 'Compare driver offers', extras: ['Meet & Greet', 'Child seats'] },
  { id: 'get-coaster', name: 'Luxury Coaster', category: 'Passenger Van', seats: 20, bags: 18, transmission: 'Automatic', minFare: 155, maxFare: 245, shape: 'coaster', provider: 'GetTransfer', highlight: 'Group transfer option', extras: ['Meet & Greet'] },
]

const providers: Provider[] = ['Klook', 'Trip.com', 'Kiwitaxi', 'GetTransfer']
const categories = ['Economy', 'Mid-size Sedan', 'Compact SUV', 'Luxury Sedan', 'Family Minivan', 'Passenger Van'] as const
const providerIds: Record<Provider, string[]> = {
  Klook: ['klook_transfers', 'klook'],
  'Trip.com': ['trip_transfers'],
  Kiwitaxi: ['kiwitaxi'],
  GetTransfer: ['gettransfer'],
}

export function TransferCarsResults({ from, to, pickupDate, dropoffDate, pickupTime, dropoffTime, passengers, luggage, links }: Props) {
  const { money, currency } = usePrefs()
  const [providerFilters, setProviderFilters] = useState<Provider[]>([])
  const [seatFilter, setSeatFilter] = useState('')
  const [categoryFilters, setCategoryFilters] = useState<string[]>([])
  const [automatic, setAutomatic] = useState(false)
  const [extras, setExtras] = useState<string[]>([])
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const providerLink = (provider: Provider) => links.find(link =>
    providerIds[provider].includes(link.id) || link.name.toLowerCase() === provider.toLowerCase(),
  )
  const visibleVehicles = useMemo(() => vehicles.filter(vehicle => {
    const providerMatch = !providerFilters.length || providerFilters.includes(vehicle.provider)
    const seatsMatch = !seatFilter || (seatFilter === 'Up to 5 seats' ? vehicle.seats <= 5 : seatFilter === '6–7 seats' ? vehicle.seats >= 6 && vehicle.seats <= 7 : vehicle.seats >= 8)
    const categoryMatch = !categoryFilters.length || categoryFilters.includes(vehicle.category)
    const extrasMatch = extras.every(extra => vehicle.extras.includes(extra))
    return providerMatch && seatsMatch && categoryMatch && extrasMatch && (!automatic || vehicle.transmission === 'Automatic') && vehicle.seats >= passengers && vehicle.bags >= luggage
  }), [providerFilters, seatFilter, categoryFilters, extras, automatic, passengers, luggage])

  const toggle = <T extends string>(value: T, selected: T[], setter: (next: T[]) => void) =>
    setter(selected.includes(value) ? selected.filter(item => item !== value) : [...selected, value])

  const filters = (
    <div className="space-y-4">
      <FilterGroup title="Provider">
        {providers.map(value => <FilterCheck key={value} label={value} checked={providerFilters.includes(value)} onChange={() => toggle(value, providerFilters, setProviderFilters)} />)}
      </FilterGroup>
      <FilterGroup title="Number of seats">
        {['Up to 5 seats', '6–7 seats', '8+ seats'].map(value => <FilterCheck key={value} label={value} checked={seatFilter === value} onChange={() => setSeatFilter(seatFilter === value ? '' : value)} />)}
      </FilterGroup>
      <FilterGroup title="Car category">
        {categories.map(value => <FilterCheck key={value} label={value} checked={categoryFilters.includes(value)} onChange={() => toggle(value, categoryFilters, setCategoryFilters)} />)}
      </FilterGroup>
      <FilterGroup title="Transmission">
        <FilterCheck label="Automatic" checked={automatic} onChange={() => setAutomatic(!automatic)} />
      </FilterGroup>
      <FilterGroup title="Extras & Perks">
        {['Meet & Greet', 'Flight tracking', 'Child seats'].map(value => <FilterCheck key={value} label={value} checked={extras.includes(value)} onChange={() => toggle(value, extras, setExtras)} />)}
      </FilterGroup>
      <button type="button" onClick={() => { setProviderFilters([]); setSeatFilter(''); setCategoryFilters([]); setAutomatic(false); setExtras([]) }} className="pt-1 text-xs font-bold text-emerald-700 [html[data-theme=dark]_&]:!text-emerald-300">Reset filters</button>
    </div>
  )

  const pickupLabel = 'Airport Terminal / Chauffeur Meet & Greet'
  const routeDate = pickupDate ? new Date(pickupDate + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date selected'
  const fare = (value: number) => money(value)
  const fareRange = (vehicle: Vehicle) => currency === 'USD'
    ? 'US$' + vehicle.minFare.toFixed(0) + '–' + vehicle.maxFare.toFixed(0)
    : fare(vehicle.minFare) + ' – ' + fare(vehicle.maxFare)

  return (
    <section className="space-y-4" aria-label="Airport transfer vehicle options" data-transfer-vehicle-count={vehicles.length}>
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <span className="text-sm font-bold text-slate-800 [html[data-theme=dark]_&]:!text-white">Filter vehicles</span>
        <button type="button" aria-expanded={mobileFiltersOpen} onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-white">
          {mobileFiltersOpen ? 'Hide filters' : 'Show filters'}
        </button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[245px_minmax(0,1fr)]">
        <aside className={(mobileFiltersOpen ? 'block ' : 'hidden ') + 'rounded-xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4 lg:block [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#13241d]'}>
          <h2 className="mb-3 text-base font-extrabold text-slate-900 [html[data-theme=dark]_&]:!text-white">Filters</h2>
          {filters}
        </aside>

        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 [html[data-theme=dark]_&]:!text-white">Airport transfer vehicles</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500 [html[data-theme=dark]_&]:!text-slate-300">
                {from} → {to} · {routeDate} · {passengers} passengers · {pickupTime}
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-emerald-200">Indicative fares</span>
          </div>

          {visibleVehicles.map(vehicle => {
            const partner = providerLink(vehicle.provider)
            const providerUrl = partner?.url
            return (
              <article key={vehicle.id} data-provider={vehicle.provider.toLowerCase().replace(/[^a-z]+/g, '-')} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-emerald-600 hover:shadow-md [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F]">
                <div className="grid items-center gap-4 p-4 sm:grid-cols-[180px_minmax(0,1fr)] xl:grid-cols-[180px_minmax(0,1fr)_205px]">
                  <VehicleStudioVisual shape={vehicle.shape} title={vehicle.name} variant={vehicle.id} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold leading-snug text-slate-900 [html[data-theme=dark]_&]:!text-white">{vehicle.name}</h3>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-emerald-200">or similar</span>
                      <span className="text-[10px] font-semibold text-slate-500 [html[data-theme=dark]_&]:!text-slate-300">{vehicle.category}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px] font-semibold text-slate-600 [html[data-theme=dark]_&]:!text-slate-200 sm:max-w-[330px]">
                      <Spec icon="users">{vehicle.seats} seats</Spec>
                      <Spec icon="settings">{vehicle.transmission}</Spec>
                      <Spec icon="briefcase">{vehicle.bags} checked bags</Spec>
                      <Spec icon="gauge">Unlimited mileage</Spec>
                    </div>
                    <p className="mt-3 text-[10px] leading-4 text-slate-500 [html[data-theme=dark]_&]:!text-slate-300">
                      {from} → {to} · {pickupLabel}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:col-span-2 xl:col-span-1 xl:flex-col xl:items-end xl:justify-center xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0 [html[data-theme=dark]_&]:!border-[#355747]">
                    <div className="xl:text-right">
                      <p className="text-[10px] font-semibold text-slate-500 [html[data-theme=dark]_&]:!text-slate-300">Indicative route fare · {currency}</p>
                      <p className="mt-0.5 text-lg font-black tracking-tight text-slate-900 [html[data-theme=dark]_&]:!text-white">{fareRange(vehicle)}</p>
                      <p className="mt-1 text-[10px] font-semibold text-emerald-700 [html[data-theme=dark]_&]:!text-emerald-300">Free cancellation where offered</p>
                    </div>
                    {providerUrl ? <a href={providerUrl} target="_blank" rel="noopener noreferrer nofollow sponsored" data-affiliate-status={partner?.trackingNote ?? 'partner-link'} className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
                      View deal
                    </a> : <span className="text-xs font-semibold text-slate-500">Provider link unavailable</span>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/80 px-4 py-3 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#182D24]">
                  <div className="flex flex-wrap items-center gap-2">
                    <ProviderBadge provider={vehicle.provider} />
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-900 [html[data-theme=dark]_&]:!bg-[#254536] [html[data-theme=dark]_&]:!text-emerald-100">{vehicle.highlight}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-600 [html[data-theme=dark]_&]:!text-slate-300">
                    <details className="group relative">
                      <summary className="cursor-pointer list-none underline decoration-dotted underline-offset-2">Transfer terms</summary>
                      <p className="absolute right-0 z-20 mt-2 w-64 rounded-lg border border-slate-200 bg-white p-3 text-left font-normal leading-5 text-slate-700 shadow-xl [html[data-theme=dark]_&]:!border-[#456b58] [html[data-theme=dark]_&]:!bg-[#13241d] [html[data-theme=dark]_&]:!text-slate-100">Cancellation windows, waiting time, tolls, child seats and luggage limits vary by provider and route. Confirm the final terms before payment.</p>
                    </details>
                    <details className="group relative">
                      <summary className="cursor-pointer list-none underline decoration-dotted underline-offset-2">Quick summary</summary>
                      <p className="absolute right-0 z-20 mt-2 w-64 rounded-lg border border-slate-200 bg-white p-3 text-left font-normal leading-5 text-slate-700 shadow-xl [html[data-theme=dark]_&]:!border-[#456b58] [html[data-theme=dark]_&]:!bg-[#13241d] [html[data-theme=dark]_&]:!text-slate-100">{vehicle.seats} passengers · {vehicle.bags} checked bags · {vehicle.transmission} · {vehicle.category}. Vehicle model is illustrative, not guaranteed.</p>
                    </details>
                  </div>
                </div>
              </article>
            )
          })}

          {!visibleVehicles.length && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-slate-200">No vehicle classes match these filters. Reset filters to view all options.</div>}
          <p className="rounded-xl border border-slate-200 bg-emerald-50 p-3 text-xs leading-5 text-slate-700 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-slate-200">
            These 16 provider-specific vehicle cards are illustrative comparison examples, not live supplier inventory or confirmed quotes. Vehicle models, capacity, fares, availability, mileage, cancellation and partner features must be confirmed with the selected provider before payment. Pickup: {pickupDate || 'date selected'} at {pickupTime}; return/drop-off details: {dropoffDate || pickupDate || 'not specified'} at {dropoffTime}.
          </p>
        </div>
      </div>
    </section>
  )
}

function Spec({ icon, children }: { icon: 'users' | 'settings' | 'briefcase' | 'gauge'; children: ReactNode }) {
  const paths: Record<typeof icon, ReactNode> = {
    users: <><circle cx="9" cy="8" r="3" /><path d="M3 19c0-3.2 2.4-5 6-5s6 1.8 6 5M16 5.5a3 3 0 0 1 0 5.8M17 14c2.5.3 4 1.9 4 4" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
    gauge: <><path d="M4 18a9 9 0 1 1 16 0" /><path d="m12 13 4-4M7 18h10" /></>,
  }
  return <span className="inline-flex items-center gap-1.5"><svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-emerald-700 [html[data-theme=dark]_&]:!text-emerald-300" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[icon]}</svg>{children}</span>
}

function ProviderBadge({ provider }: { provider: Provider }) {
  const initials: Record<Provider, string> = { Klook: 'K', 'Trip.com': 'T', Kiwitaxi: 'KT', GetTransfer: 'GT' }
  return <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-slate-800 shadow-sm [html[data-theme=dark]_&]:!border-[#456b58] [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-white"><span className="grid size-5 place-items-center rounded bg-[#13241d] text-[9px] text-white">{initials[provider]}</span>{provider}</span>
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return <fieldset className="border-b border-slate-100 pb-3 last:border-0 [html[data-theme=dark]_&]:!border-[#355747]">
    <legend className="mb-2 text-xs font-extrabold leading-snug text-slate-900 [html[data-theme=dark]_&]:!text-white">{title}</legend>
    <div className="space-y-0.5">{children}</div>
  </fieldset>
}

function FilterCheck({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return <label className="flex cursor-pointer items-start gap-2 py-1.5 text-xs leading-snug text-slate-700 [html[data-theme=dark]_&]:!text-slate-200">
    <input type="checkbox" checked={checked} onChange={onChange} className="mt-0.5 size-4 shrink-0 accent-emerald-700" />{label}
  </label>
}

function VehicleStudioVisual({ shape, title, variant }: { shape: Shape; title: string; variant: string }) {
  const body: Record<Shape, string> = {
    hatchback: 'M28 83 L35 65 Q40 57 55 55 L72 43 Q79 37 92 37 L137 37 Q149 38 159 52 L178 62 Q188 67 191 82 Z',
    sedan: 'M22 84 L32 67 Q37 59 52 57 L76 40 Q83 34 98 34 L143 34 Q156 35 165 50 L185 63 Q194 68 198 83 Z',
    business: 'M18 84 L29 67 Q34 58 51 56 L77 36 Q85 29 103 29 L150 29 Q165 30 174 48 L192 62 Q200 68 203 83 Z',
    suv: 'M17 84 L27 61 Q32 52 48 50 L64 32 Q71 25 89 25 L150 25 Q165 27 175 45 L193 61 Q201 68 204 83 Z',
    minivan: 'M16 84 L24 62 Q29 53 43 51 L55 36 Q61 29 78 29 L153 29 Q169 30 179 48 L196 63 Q202 70 204 83 Z',
    van: 'M14 84 L20 55 Q24 45 39 43 L49 27 Q55 20 73 20 L161 20 Q177 21 185 41 L199 59 Q205 68 207 83 Z',
    coaster: 'M12 84 L18 51 Q22 39 38 37 L48 22 Q54 15 74 15 L166 15 Q182 16 190 38 L203 58 Q209 68 210 83 Z',
  }
  const palette: Record<Shape, [string, string, string]> = {
    hatchback: ['#d9e8e2', '#a9c7bc', '#4e796c'],
    sedan: ['#e8e8e4', '#c1c9c4', '#657a72'],
    business: ['#d7dce2', '#8e9ba8', '#3c5264'],
    suv: ['#d8e4d5', '#a0b79c', '#4e6d4d'],
    minivan: ['#e6dfd1', '#c5b69d', '#806c4e'],
    van: ['#e2e7ec', '#b4c3d0', '#536d82'],
    coaster: ['#e7e0cc', '#c9b879', '#806b35'],
  }
  const [top, bottom, trim] = palette[shape]
  const uid = variant.replace(/[^a-z0-9-]/gi, '')
  return <div className="flex h-28 w-full max-w-[180px] shrink-0 items-center justify-center rounded-xl bg-white p-2" role="img" aria-label={'Studio vehicle illustration: ' + title}>
    <svg viewBox="0 0 220 112" className="h-full w-full" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id={'body-' + uid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top}/><stop offset="1" stopColor={bottom}/></linearGradient>
        <linearGradient id={'glass-' + uid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#effbff"/><stop offset="1" stopColor="#7894a0"/></linearGradient>
      </defs>
      <ellipse cx="110" cy="94" rx="94" ry="6" fill="#e4e9e6"/>
      <path d={body[shape]} fill={'url(#body-' + uid + ')'} stroke={trim} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d={shape === 'hatchback' ? 'M70 55 83 41 133 41 151 55Z' : shape === 'van' || shape === 'coaster' ? 'M53 48 63 25 163 25 178 49Z' : shape === 'suv' || shape === 'minivan' ? 'M65 52 79 31 148 31 169 52Z' : 'M73 55 91 38 145 38 164 55Z'} fill={'url(#glass-' + uid + ')'} stroke="#718d91" strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M109 39v16M154 56h16" stroke={trim} strokeWidth="1.5"/>
      <rect x="23" y="70" width="10" height="5" rx="2" fill="#f6d68a"/><rect x="190" y="70" width="9" height="5" rx="2" fill="#d88970"/>
      <circle cx="60" cy="85" r="14" fill="#24352e"/><circle cx="60" cy="85" r="7" fill="#cbd5d0"/><circle cx="60" cy="85" r="3" fill="#82938b"/>
      <circle cx="166" cy="85" r="14" fill="#24352e"/><circle cx="166" cy="85" r="7" fill="#cbd5d0"/><circle cx="166" cy="85" r="3" fill="#82938b"/>
    </svg>
  </div>
}
