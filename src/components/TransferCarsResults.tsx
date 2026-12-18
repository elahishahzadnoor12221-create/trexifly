import React, { useMemo, useState } from 'react'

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

type Vehicle = {
  id: string
  title: string
  category: string
  seats: number
  bags: number
  fare: string
  shape: 'sedan' | 'business' | 'suv' | 'minivan' | 'van' | 'coaster'
  perks: string[]
}

const vehicles: Vehicle[] = [
  { id: 'economy', title: 'Toyota Corolla or similar', category: 'Economy', seats: 3, bags: 2, fare: 'US$25–40', shape: 'sedan', perks: ['Automatic', 'Meet & Greet options', 'Flight tracking options'] },
  { id: 'business', title: 'Mercedes-Benz E-Class or similar', category: 'Sedan', seats: 3, bags: 2, fare: 'US$40–65', shape: 'business', perks: ['Automatic', 'Meet & Greet options', 'Instant confirmation on select services'] },
  { id: 'suv', title: 'Hyundai Creta / Land Cruiser Prado or similar', category: 'SUV', seats: 5, bags: 4, fare: 'US$55–90', shape: 'suv', perks: ['Automatic', 'Meet & Greet options', 'Flight tracking options'] },
  { id: 'minivan', title: 'Toyota Sienna / Carnival or similar', category: 'Minivan', seats: 6, bags: 6, fare: 'US$45–75', shape: 'minivan', perks: ['Automatic', 'Child seats on request', 'Meet & Greet options'] },
  { id: 'hiace', title: 'Toyota HiAce Van or similar', category: 'Minivan', seats: 12, bags: 10, fare: 'US$75–125', shape: 'van', perks: ['Automatic', 'Group transfer option', 'Meet & Greet options'] },
  { id: 'coaster', title: 'Luxury Coaster', category: 'Luxury', seats: 22, bags: 18, fare: 'US$110–190', shape: 'coaster', perks: ['Group transfer option', 'Meet & Greet options', 'Flight tracking options'] },
]

const categories = ['All Cars', 'Economy', 'Mid-size Sedan', 'SUVs', 'Minivans', 'Luxury']
const providers = ['Klook', 'Trip.com', 'Kiwitaxi', 'GetTransfer']
const partnerIds: Record<string, string[]> = {
  Klook: ['klook_transfers', 'klook'],
  'Trip.com': ['trip_transfers'],
  Kiwitaxi: ['kiwitaxi'],
  GetTransfer: ['gettransfer'],
}

export function TransferCarsResults({ from, to, pickupDate, dropoffDate, pickupTime, dropoffTime, passengers, luggage, links }: Props) {
  const [category, setCategory] = useState('All Cars')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [seatFilter, setSeatFilter] = useState('')
  const [categoryFilters, setCategoryFilters] = useState<string[]>([])
  const [automatic, setAutomatic] = useState(false)
  const [extras, setExtras] = useState<string[]>([])
  const [providerFilters, setProviderFilters] = useState<string[]>([])

  const providerLink = (name: string) => links.find(link =>
    partnerIds[name]?.includes(link.id) || link.name.toLowerCase() === name.toLowerCase(),
  )
  const primaryPartner = (providerFilters.length ? providerLink(providerFilters[0]) : null) ?? providerLink('Klook') ?? providerLink('Trip.com') ?? providerLink('Kiwitaxi') ?? providerLink('GetTransfer')

  const visibleVehicles = useMemo(() => vehicles.filter(vehicle => {
    const categoryMatch = category === 'All Cars' ||
      (category === 'Mid-size Sedan' ? vehicle.id === 'business' :
        category === 'SUVs' ? vehicle.category === 'SUV' :
          category === 'Minivans' ? vehicle.category === 'Minivan' :
            vehicle.category === category)
    const seatMatch = !seatFilter ||
      (seatFilter === 'Up to 5 seats' ? vehicle.seats <= 5 :
        seatFilter === '6–7 seats' ? vehicle.seats >= 6 && vehicle.seats <= 7 : vehicle.seats >= 8)
    const carCategoryMatch = !categoryFilters.length ||
      categoryFilters.includes(vehicle.category) ||
      (categoryFilters.includes('Economy') && vehicle.id === 'economy')
    const extrasMatch = extras.every(extra => vehicle.perks.some(perk => perk.toLowerCase().includes(extra.toLowerCase())))
    return categoryMatch && seatMatch && carCategoryMatch &&
      (!automatic || vehicle.perks.includes('Automatic')) && extrasMatch &&
      vehicle.seats >= passengers && vehicle.bags >= luggage
  }), [category, seatFilter, categoryFilters, automatic, extras, passengers, luggage])

  const toggle = (value: string, selected: string[], setter: (next: string[]) => void) =>
    setter(selected.includes(value) ? selected.filter(item => item !== value) : [...selected, value])

  const filters = <div className="space-y-5">
    <FilterGroup title="Number of seats">
      {['Up to 5 seats', '6–7 seats', '8+ seats'].map(value =>
        <FilterCheck key={value} label={value} checked={seatFilter === value} onChange={() => setSeatFilter(seatFilter === value ? '' : value)} />)}
    </FilterGroup>
    <FilterGroup title="Car category">
      {['Economy', 'Sedan', 'SUV', 'Minivan', 'Luxury'].map(value =>
        <FilterCheck key={value} label={value} checked={categoryFilters.includes(value)} onChange={() => toggle(value, categoryFilters, setCategoryFilters)} />)}
    </FilterGroup>
    <FilterGroup title="Transmission"><FilterCheck label="Automatic" checked={automatic} onChange={() => setAutomatic(!automatic)} /></FilterGroup>
    <FilterGroup title="Extras & Perks">
      {['Meet & Greet', 'Child seats', 'Instant confirmation', 'Flight tracking'].map(value =>
        <FilterCheck key={value} label={value} checked={extras.includes(value)} onChange={() => toggle(value, extras, setExtras)} />)}
    </FilterGroup>
    <FilterGroup title="Provider">
      {providers.map(value =>
        <FilterCheck key={value} label={value} checked={providerFilters.includes(value)} onChange={() => toggle(value, providerFilters, setProviderFilters)} />)}
    </FilterGroup>
    <button type="button" onClick={() => { setSeatFilter(''); setCategoryFilters([]); setAutomatic(false); setExtras([]); setProviderFilters([]) }}
      className="text-xs font-bold text-emerald-700 [html[data-theme=dark]_&]:!text-emerald-300">Reset filters</button>
  </div>

  return <section className="space-y-4" aria-label="Airport transfer vehicle options">
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Car categories">
      {categories.map((value, index) =>
        <button key={value} type="button" role="tab" aria-selected={category === value} onClick={() => setCategory(value)}
          className={'inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition ' +
            (category === value ? 'border-emerald-700 bg-[#13241d] text-white' :
              'border-slate-200 bg-white text-slate-700 hover:border-emerald-600 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-slate-200')}>
          <span aria-hidden="true">{['▦', '◉', '◇', '⬟', '▰', '✦'][index]}</span>{value}
        </button>)}
    </div>

    <div className="flex items-center justify-between lg:hidden">
      <span className="text-sm font-bold text-slate-800 [html[data-theme=dark]_&]:!text-white">Filter vehicles</span>
      <button type="button" aria-expanded={mobileFiltersOpen} onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-white">
        {mobileFiltersOpen ? 'Hide filters' : 'Show filters'}
      </button>
    </div>

    <div className="grid items-start gap-4 lg:grid-cols-[245px_minmax(0,1fr)]">
      <aside className={(mobileFiltersOpen ? 'block ' : 'hidden ') +
        'rounded-xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4 lg:block [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#13241d]'}>
        <h2 className="mb-4 text-base font-extrabold text-slate-900 [html[data-theme=dark]_&]:!text-white">Filters</h2>{filters}
      </aside>

      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 [html[data-theme=dark]_&]:!text-white">Airport transfer vehicles</h2>
            <p className="text-xs text-slate-500 [html[data-theme=dark]_&]:!text-slate-300">
              {from} → {to} · {pickupDate}{dropoffDate ? ' – ' + dropoffDate : ''} · {passengers} passenger(s) · {pickupTime}{dropoffDate ? ' / ' + dropoffTime : ''}
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-emerald-200">Indicative fares</span>
        </div>

        {visibleVehicles.map(vehicle => {
          const partner = primaryPartner
          const partnerLabel = partner?.name || 'Compare Transfer'
          const visiblePartnerNames = providers.filter(name => !providerFilters.length || providerFilters.includes(name))
          return <article key={vehicle.id}
            className="grid items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-600 sm:grid-cols-[180px_minmax(0,1fr)] xl:grid-cols-[180px_minmax(0,1fr)_210px] [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F]">
            <VehicleStudioVisual shape={vehicle.shape} title={vehicle.title} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-extrabold leading-snug text-slate-900 [html[data-theme=dark]_&]:!text-white">{vehicle.title}</h3>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-emerald-200">or similar</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-600 [html[data-theme=dark]_&]:!text-slate-200">
                <span>{vehicle.seats} seats</span><span>Up to {vehicle.bags} bags*</span><span>{vehicle.category}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <FeaturePill>Meet &amp; Greet options</FeaturePill>
                <FeaturePill>Flight tracking on select services</FeaturePill>
                <FeaturePill>Instant confirmation on select services</FeaturePill>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Transfer partners">
                {visiblePartnerNames.map(name => {
                  const link = providerLink(name)
                  return link ? <a key={name} href={link.url} target="_blank" rel="noopener noreferrer nofollow sponsored"
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-800 [html[data-theme=dark]_&]:!border-[#456b58] [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-slate-100 [html[data-theme=dark]_&]:hover:!border-emerald-400">
                    {name}<span className="sr-only"> — opens {name} transfer booking</span>
                  </a> : null
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:col-span-2 xl:col-span-1 xl:flex-col xl:items-end xl:justify-center xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0 [html[data-theme=dark]_&]:!border-[#355747]">
              <div className="xl:text-right">
                <p className="text-lg font-black text-slate-900 [html[data-theme=dark]_&]:!text-white">{vehicle.fare}</p>
                <p className="text-[10px] text-slate-500 [html[data-theme=dark]_&]:!text-slate-300">/ route · indicative</p>
              </div>
              {partner ? <a href={partner.url} target="_blank" rel="noopener noreferrer nofollow sponsored"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
                {partnerLabel === 'Klook' ? 'Book on Klook →' : 'Compare Transfer →'}
              </a> : <span className="text-xs font-semibold text-slate-500">Partner links loading</span>}
            </div>
          </article>
        })}

        {!visibleVehicles.length && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-slate-200">No vehicle classes match these filters. Reset filters to view all options.</div>}
        <p className="rounded-xl border border-slate-200 bg-emerald-50 p-3 text-xs leading-5 text-slate-700 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-slate-200">
          *Vehicle capacities and fares are indicative planning examples, not live supplier inventory or confirmed quotes. Partner features, availability, cancellation terms and final prices vary by service. Confirm vehicle capacity and all booking details on the partner checkout before payment.
        </p>
      </div>
    </div>
  </section>
}

function VehicleStudioVisual({ shape, title }: { shape: Vehicle['shape']; title: string }) {
  const bodies: Record<Vehicle['shape'], string> = {
    sedan: 'M24 87 L34 67 Q38 60 51 57 L73 39 Q80 33 95 33 L139 33 Q151 34 159 47 L177 60 Q189 64 194 75 L197 87 Z',
    business: 'M20 87 L32 67 Q38 58 53 56 L78 37 Q85 31 101 31 L146 31 Q158 32 166 47 L183 60 Q195 64 199 76 L201 87 Z',
    suv: 'M19 87 L30 64 Q36 56 49 54 L65 35 Q71 29 87 29 L147 29 Q161 31 170 47 L188 60 Q198 65 201 77 L202 87 Z',
    minivan: 'M17 87 L27 64 Q32 57 45 55 L57 39 Q63 32 77 32 L151 32 Q165 33 174 49 L191 62 Q198 67 201 78 L202 87 Z',
    van: 'M16 87 L24 57 Q28 48 42 47 L53 31 Q58 25 72 25 L160 25 Q174 26 181 42 L195 58 Q201 65 203 78 L203 87 Z',
    coaster: 'M14 87 L21 54 Q24 43 39 41 L50 27 Q56 20 71 20 L165 20 Q180 21 187 39 L199 57 Q205 65 206 78 L206 87 Z',
  }
  return <div className="flex h-28 w-44 shrink-0 items-center justify-center rounded-xl bg-white p-2 shadow-inner ring-1 ring-slate-100" role="img" aria-label={'Studio illustration: ' + title}>
    <svg viewBox="0 0 220 112" className="h-full w-full" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id={'paint-' + shape} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8fbf9"/><stop offset="1" stopColor="#b8c9c1"/></linearGradient>
        <linearGradient id={'glass-' + shape} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dff4ef"/><stop offset="1" stopColor="#648a80"/></linearGradient>
      </defs>
      <ellipse cx="110" cy="94" rx="91" ry="7" fill="#dce5e0"/>
      <path d={bodies[shape]} fill={'url(#paint-' + shape + ')'} stroke="#526c61" strokeWidth="2.2" strokeLinejoin="round"/>
      <path d={shape === 'van' || shape === 'coaster' ? 'M55 47 L65 30 L158 30 L174 48 Z' : shape === 'suv' || shape === 'minivan' ? 'M68 53 L81 35 L145 35 L164 53 Z' : 'M77 54 L91 37 L141 37 L158 54 Z'} fill={'url(#glass-' + shape + ')'} stroke="#78958a" strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M109 37 L108 54 M153 55 L169 55" stroke="#7b968b" strokeWidth="1.5"/>
      <path d="M28 76 L190 76" stroke="#ffffff" strokeOpacity=".9" strokeWidth="2"/>
      <rect x="22" y="72" width="10" height="5" rx="2.5" fill="#f5d58a"/>
      <rect x="190" y="72" width="8" height="5" rx="2" fill="#dc8d6e"/>
      <circle cx="61" cy="86" r="14" fill="#25372f"/><circle cx="61" cy="86" r="7" fill="#cbd7d1"/><circle cx="61" cy="86" r="3" fill="#81948a"/>
      <circle cx="165" cy="86" r="14" fill="#25372f"/><circle cx="165" cy="86" r="7" fill="#cbd7d1"/><circle cx="165" cy="86" r="3" fill="#81948a"/>
    </svg>
  </div>
}

function FeaturePill({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-800 [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-emerald-200">{children}</span>
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="border-b border-slate-100 pb-3 last:border-0 [html[data-theme=dark]_&]:!border-[#355747]">
    <legend className="mb-2 text-xs font-extrabold text-slate-900 [html[data-theme=dark]_&]:!text-white">{title}</legend>
    <div className="space-y-1">{children}</div>
  </fieldset>
}

function FilterCheck({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return <label className="flex cursor-pointer items-center gap-2 py-1 text-xs text-slate-700 [html[data-theme=dark]_&]:!text-slate-200">
    <input type="checkbox" checked={checked} onChange={onChange} className="size-4 accent-emerald-700"/>{label}
  </label>
}
