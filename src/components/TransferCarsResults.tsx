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
  category: 'Economy' | 'Mid-size Sedan' | 'Compact SUV' | 'Full-size SUV' | 'Luxury Sedan' | 'Family Minivan' | 'Passenger Van'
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
  { id: 'kiwi-e-class', name: 'Mercedes-Benz E-Class', category: 'Luxury Sedan', seats: 3, bags: 3, transmission: 'Automatic', minFare: 82, maxFare: 132, shape: 'business', provider: 'Kiwitaxi', highlight: 'Chauffeur meet & greet where offered', extras: ['Meet & Greet'] },
  { id: 'kiwi-prado', name: 'Toyota Land Cruiser Prado', category: 'Full-size SUV', seats: 5, bags: 5, transmission: 'Automatic', minFare: 105, maxFare: 175, shape: 'suv', provider: 'Kiwitaxi', highlight: 'Flight tracking where offered', extras: ['Meet & Greet', 'Flight tracking'] },
]

const providers: Provider[] = ['Klook', 'Trip.com', 'Kiwitaxi', 'GetTransfer']
const categories = ['Economy', 'Mid-size Sedan', 'Compact SUV', 'Full-size SUV', 'Luxury Sedan', 'Family Minivan', 'Passenger Van'] as const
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
        <button type="button" aria-expanded={mobileFiltersOpen} onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#13241d] [html[data-theme=dark]_&]:!text-white">
          {mobileFiltersOpen ? 'Hide filters' : 'Show filters'}
        </button>
      </div>

      {mobileFiltersOpen && <div className="rounded-xl border border-slate-200 bg-white p-4 lg:hidden [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#13241d]">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-base font-extrabold text-slate-900 [html[data-theme=dark]_&]:!text-white">Filters</h2>
          <button type="button" onClick={() => setMobileFiltersOpen(false)} className="rounded-md px-2 py-1 text-xs font-bold text-slate-600 [html[data-theme=dark]_&]:!text-slate-200">Close</button>
        </div>
        {filters}
      </div>}

      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6 items-start">
        <aside className="hidden lg:block w-[260px] shrink-0 rounded-xl border border-slate-200 bg-white p-4 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#13241d]">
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
              <article key={vehicle.id} data-provider={vehicle.provider.toLowerCase().replace(/[^a-z]+/g, '-')} className="min-h-[716px] w-full rounded-xl md:min-h-[328px] border border-slate-200 bg-white shadow-sm overflow-hidden transition hover:border-emerald-600 hover:shadow-md [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#13241d]">
                <div className="grid grid-cols-1 gap-3 items-center p-4 md:grid-cols-[240px_minmax(0,1fr)_200px] md:gap-5">
                  <VehicleStudioVisual title={vehicle.name} />
                  <div className="min-w-0 min-h-[239px] md:min-h-0">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[13px] font-bold text-emerald-800 [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-emerald-200">{vehicle.id === 'klook-yaris' ? 'Popular choice' : vehicle.highlight.toLowerCase().includes('instant confirmation') ? 'Instant confirmation · where offered' : 'Compare provider offer'}</span>
                    </div>
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <h3 data-transfer-vehicle-title className="text-lg font-bold leading-snug text-slate-900 [html[data-theme=dark]_&]:!text-white">{vehicle.name}</h3>
                      <span className="text-[13px] text-slate-500 [html[data-theme=dark]_&]:!text-slate-300">or similar</span>
                      <span className="text-[13px] font-semibold text-slate-600 [html[data-theme=dark]_&]:!text-slate-200">{vehicle.category}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px] leading-relaxed text-slate-700 [html[data-theme=dark]_&]:!text-slate-200">
                      <Spec icon="users">{vehicle.seats} seats</Spec>
                      <Spec icon="settings">{vehicle.transmission}</Spec>
                      <Spec icon="briefcase">{vehicle.bags} checked bags</Spec>
                      <Spec icon="gauge">Unlimited mileage</Spec>
                      <Spec icon="users">Flight tracking · where offered</Spec>
                    </div>
                    <p className="mt-2.5 text-[13px] font-medium leading-relaxed text-emerald-700 [html[data-theme=dark]_&]:!text-emerald-400">
                      {from} → {to} · {pickupLabel}
                    </p>
                  </div>
                  <div className="col-span-full flex flex-col items-stretch gap-3 border-t border-slate-100 pt-3 md:col-span-1 md:flex md:h-full md:flex-col md:items-end md:justify-between md:border-l md:border-t-0 md:pl-4 md:pt-0 [html[data-theme=dark]_&]:!border-[#355747]">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-slate-500 [html[data-theme=dark]_&]:!text-slate-300">Indicative route fare:</p>
                      <p className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 [html[data-theme=dark]_&]:!text-white">{fareRange(vehicle)}</p>
                      <p className="mt-1 text-xs font-semibold text-emerald-600 [html[data-theme=dark]_&]:!text-emerald-400">Free cancellation · where offered</p>
                    </div>
                    {providerUrl ? <a href={providerUrl} target="_blank" rel="noopener noreferrer nofollow sponsored" data-affiliate-status={partner?.trackingNote ?? 'partner-link'} className="inline-flex w-full min-h-10 shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
                      View deal
                    </a> : <span className="text-xs font-semibold text-slate-500">Provider link unavailable</span>}
                  </div>
                </div>
                <div data-transfer-supplier-footer className="flex h-[153px] min-h-[153px] flex-wrap items-center justify-between gap-2 border-t md:h-[100px] md:min-h-[100px] border-slate-100 bg-slate-50/70 px-4 py-3 text-[13px] leading-relaxed [html[data-theme=dark]_&]:!border-[#264136] [html[data-theme=dark]_&]:!bg-[#0f1d17]">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    <ProviderBadge provider={vehicle.provider} />
                    <span className="text-slate-700 [html[data-theme=dark]_&]:!text-slate-200">Supplied by {vehicle.provider} · {vehicle.highlight}.</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-[13px] font-semibold text-slate-700 [html[data-theme=dark]_&]:!text-slate-200">
                    <details className="group">
                      <summary className="cursor-pointer list-none underline decoration-dotted underline-offset-2">Transfer terms</summary>
                      <p className="mt-2 w-64 max-w-[80vw] rounded-lg border border-slate-200 bg-white p-3 text-left font-normal leading-5 text-slate-700 shadow-xl [html[data-theme=dark]_&]:!border-[#456b58] [html[data-theme=dark]_&]:!bg-[#13241d] [html[data-theme=dark]_&]:!text-slate-100">Cancellation windows, waiting time, tolls, child seats and luggage limits vary by provider and route. Confirm the final terms before payment.</p>
                    </details>
                    <details className="group">
                      <summary className="cursor-pointer list-none underline decoration-dotted underline-offset-2">Quick summary</summary>
                      <p className="mt-2 w-64 max-w-[80vw] rounded-lg border border-slate-200 bg-white p-3 text-left font-normal leading-5 text-slate-700 shadow-xl [html[data-theme=dark]_&]:!border-[#456b58] [html[data-theme=dark]_&]:!bg-[#13241d] [html[data-theme=dark]_&]:!text-slate-100">{vehicle.seats} passengers · {vehicle.bags} checked bags · {vehicle.transmission} · {vehicle.category}. Vehicle model is illustrative, not guaranteed.</p>
                    </details>
                  </div>
                </div>
              </article>
            )
          })}

          {!visibleVehicles.length && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#13241d] [html[data-theme=dark]_&]:!text-slate-200">No vehicle classes match these filters. Reset filters to view all options.</div>}
          <p className="rounded-xl border border-slate-200 bg-emerald-50 p-3 text-[13px] leading-relaxed text-slate-700 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#13241d] [html[data-theme=dark]_&]:!text-slate-200">
            These 18 provider-specific vehicle cards are illustrative comparison examples, not live supplier inventory or confirmed quotes. Vehicle models, capacity, fares, availability, mileage, cancellation and partner features must be confirmed with the selected provider before payment. Pickup: {pickupDate || 'date selected'} at {pickupTime}; return/drop-off details: {dropoffDate || pickupDate || 'not specified'} at {dropoffTime}.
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
  return <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] font-extrabold text-slate-800 shadow-sm [html[data-theme=dark]_&]:!border-[#456b58] [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-white"><span className="grid size-5 place-items-center rounded bg-[#13241d] text-[9px] text-white">{initials[provider]}</span>{provider}</span>
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return <fieldset className="border-b border-slate-100 pb-3 last:border-0 [html[data-theme=dark]_&]:!border-[#355747]">
    <legend data-transfer-filter-heading className="mb-2 text-[13px] font-extrabold leading-relaxed text-slate-900 [html[data-theme=dark]_&]:!text-white">{title}</legend>
    <div className="space-y-0.5">{children}</div>
  </fieldset>
}

function FilterCheck({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return <label className="flex cursor-pointer items-start gap-2 py-1.5 text-[13px] leading-relaxed text-slate-700 [html[data-theme=dark]_&]:!text-slate-200">
    <input type="checkbox" checked={checked} onChange={onChange} className="mt-0.5 size-4 shrink-0 accent-emerald-700" />{label}
  </label>
}

function VehicleStudioVisual({ title }: { title: string }) {
  const [imageFailed, setImageFailed] = useState(false)
  const imageByModel: Record<string, string> = {
    'Toyota Yaris': '/vehicles/economy-hatchback.jpg',
    'Toyota Corolla': '/vehicles/midsize-sedan.jpg',
    'Toyota Camry': '/vehicles/luxury-executive.jpg',
    'Honda Civic': '/vehicles/midsize-sedan.jpg',
    'Mercedes-Benz E-Class': '/vehicles/luxury-executive.jpg',
    'Toyota Raize': '/vehicles/compact-suv.jpg',
    'Hyundai Creta': '/vehicles/compact-suv.jpg',
    'Hyundai Tucson': '/vehicles/compact-suv.jpg',
    'Toyota Land Cruiser Prado': '/vehicles/fullsize-suv.jpg',
    'Toyota Sienna': '/vehicles/family-mpv-van.jpg',
    'Kia Carnival': '/vehicles/family-mpv-van.jpg',
    'Toyota HiAce': '/vehicles/airport-shuttle-minibus.jpg',
    'Toyota Coaster': '/vehicles/airport-shuttle-minibus.jpg',
    'Luxury Coaster': '/vehicles/airport-shuttle-minibus.jpg',
  }
  const imageSrc = imageByModel[title]
  return <div data-transfer-image-box className="mx-auto flex aspect-[16/9] w-[240px] max-w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white !bg-white p-2 md:mx-0" style={{ backgroundColor: '#FFFFFF' }} role="img" aria-label={title + ' or similar'}>
    {imageSrc && !imageFailed ? <img data-transfer-vehicle-image data-image-model={title} src={imageSrc} alt={title + ' or similar'} loading="lazy" decoding="async" onError={() => setImageFailed(true)} className="h-full w-full bg-white !bg-white object-contain" style={{ backgroundColor: '#FFFFFF' }} /> : <svg viewBox="0 0 64 40" className="h-12 w-16 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 27h50l-3-11a5 5 0 0 0-5-4H18a5 5 0 0 0-5 4L7 27Z"/><path d="M13 27v4m38-4v4M18 12l4 15m24-15-4 15"/><circle cx="17" cy="30" r="4" fill="#FFFFFF"/><circle cx="47" cy="30" r="4" fill="#FFFFFF"/></svg>}
  </div>
}
