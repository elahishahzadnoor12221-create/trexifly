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

const vehicles = [
  { id: 'economy', title: 'Toyota Corolla or similar — Economy Sedan', category: 'Economy', seats: 3, bags: 2, fare: 'US$25–40', image: '/vehicles/transfer-01.jpg', perks: ['Automatic', 'Unlimited mileage', 'Meet & Greet'] },
  { id: 'business', title: 'Mercedes-Benz E-Class or similar — Comfort Business Sedan', category: 'Sedan', seats: 3, bags: 2, fare: 'US$40–65', image: '/vehicles/transfer-02.jpg', perks: ['Automatic', 'Unlimited mileage', 'Meet & Greet'] },
  { id: 'minivan', title: 'Toyota Sienna / Carnival or similar — Family Minivan', category: 'Minivan', seats: 6, bags: 6, fare: 'US$45–75', image: '/vehicles/transfer-03.jpg', perks: ['Automatic', 'Child seat available', 'Free cancellation'] },
  { id: 'suv', title: 'Hyundai Creta / Land Cruiser Prado or similar — Executive SUV', category: 'SUV', seats: 5, bags: 4, fare: 'US$55–90', image: '/vehicles/transfer-04.jpg', perks: ['Automatic', 'Unlimited mileage', 'Meet & Greet'] },
  { id: 'hiace', title: 'Toyota HiAce Van or similar', category: 'Minivan', seats: 12, bags: 10, fare: 'US$75–125', image: '/vehicles/transfer-05.jpg', perks: ['Automatic', 'Child seat available', 'Meet & Greet'] },
  { id: 'coaster', title: 'Luxury Coaster', category: 'Luxury', seats: 22, bags: 18, fare: 'US$110–190', image: '/vehicles/transfer-06.jpg', perks: ['Automatic', 'Unlimited mileage', 'Meet & Greet'] },
]
const categories = ['All Cars', 'Economy', 'Mid-size Sedan', 'SUVs', 'Minivans', 'Luxury']
const providers = ['Klook', 'Trip.com', 'Kiwitaxi', 'GetTransfer']

export function TransferCarsResults({ from, to, pickupDate, dropoffDate, pickupTime, dropoffTime, passengers, luggage, links }: Props) {
  const [category, setCategory] = useState('All Cars')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [seatFilter, setSeatFilter] = useState('')
  const [categoryFilters, setCategoryFilters] = useState<string[]>([])
  const [automatic, setAutomatic] = useState(false)
  const [extras, setExtras] = useState<string[]>([])
  const [providerFilters, setProviderFilters] = useState<string[]>([])
  const providerLink = (name: string) => links.find(link => link.name.toLowerCase().startsWith(name.toLowerCase()))
  const visibleVehicles = useMemo(() => vehicles.filter(vehicle => {
    const categoryMatch = category === 'All Cars' || (category === 'Mid-size Sedan' ? vehicle.id === 'business' : category === 'SUVs' ? vehicle.category === 'SUV' : category === 'Minivans' ? vehicle.category === 'Minivan' : vehicle.category === category)
    const seatMatch = !seatFilter || (seatFilter === 'Up to 5 seats' ? vehicle.seats <= 5 : seatFilter === '6–7 seats' ? vehicle.seats >= 6 && vehicle.seats <= 7 : vehicle.seats >= 8)
    const carCategoryMatch = !categoryFilters.length || categoryFilters.includes(vehicle.category) || (categoryFilters.includes('Economy') && vehicle.id === 'economy')
    const extrasMatch = extras.every(extra => vehicle.perks.some(perk => perk.toLowerCase().includes(extra.toLowerCase())))
    const providersMatch = !providerFilters.length || providerFilters.some(name => !!providerLink(name))
    return categoryMatch && seatMatch && carCategoryMatch && (!automatic || vehicle.perks.includes('Automatic')) && extrasMatch && providersMatch && vehicle.seats >= passengers && vehicle.bags >= luggage
  }), [category, seatFilter, categoryFilters, automatic, extras, providerFilters, links, passengers, luggage])
  const toggle = (value: string, selected: string[], setter: (next: string[]) => void) => setter(selected.includes(value) ? selected.filter(item => item !== value) : [...selected, value])
  const filters = <div className="space-y-5">
    <FilterGroup title="Number of seats">{['Up to 5 seats', '6–7 seats', '8+ seats'].map(value => <FilterCheck key={value} label={value} checked={seatFilter === value} onChange={() => setSeatFilter(seatFilter === value ? '' : value)} />)}</FilterGroup>
    <FilterGroup title="Car category">{['Economy', 'Sedan', 'SUV', 'Minivan', 'Luxury'].map(value => <FilterCheck key={value} label={value} checked={categoryFilters.includes(value)} onChange={() => toggle(value, categoryFilters, setCategoryFilters)} />)}</FilterGroup>
    <FilterGroup title="Transmission"><FilterCheck label="Automatic" checked={automatic} onChange={() => setAutomatic(!automatic)} /></FilterGroup>
    <FilterGroup title="Extras & Perks">{['Meet & Greet', 'Child seat available', 'Free cancellation', 'Unlimited mileage'].map(value => <FilterCheck key={value} label={value} checked={extras.includes(value)} onChange={() => toggle(value, extras, setExtras)} />)}</FilterGroup>
    <FilterGroup title="Provider">{providers.map(value => <FilterCheck key={value} label={value} checked={providerFilters.includes(value)} onChange={() => toggle(value, providerFilters, setProviderFilters)} />)}</FilterGroup>
    <button type="button" onClick={() => { setSeatFilter(''); setCategoryFilters([]); setAutomatic(false); setExtras([]); setProviderFilters([]) }} className="text-xs font-bold text-emerald-700 [html[data-theme=dark]_&]:!text-emerald-300">Reset filters</button>
  </div>
  return <section className="space-y-4" aria-label="Airport transfer vehicle options">
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Car categories">{categories.map((value, index) => <button key={value} type="button" role="tab" aria-selected={category === value} onClick={() => setCategory(value)} className={'inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition ' + (category === value ? 'border-emerald-700 bg-[#13241d] text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-600 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-slate-200')}><span aria-hidden="true">{['▦', '🚘', '🚗', '🚙', '🚐', '✦'][index]}</span>{value}</button>)}</div>
    <div className="flex items-center justify-between lg:hidden"><span className="text-sm font-bold text-slate-800 [html[data-theme=dark]_&]:!text-white">Filter vehicles</span><button type="button" aria-expanded={mobileFiltersOpen} onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-white">{mobileFiltersOpen ? 'Hide filters' : 'Show filters'}</button></div>
    <div className="grid items-start gap-4 lg:grid-cols-[245px_minmax(0,1fr)]">
      <aside className={(mobileFiltersOpen ? 'block ' : 'hidden ') + 'rounded-xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4 lg:block [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#13241d]'}><h2 className="mb-4 text-base font-extrabold text-slate-900 [html[data-theme=dark]_&]:!text-white">Filters</h2>{filters}</aside>
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-extrabold text-slate-900 [html[data-theme=dark]_&]:!text-white">Airport transfer vehicles</h2><p className="text-xs text-slate-500 [html[data-theme=dark]_&]:!text-slate-300">{from} → {to} · {pickupDate}{dropoffDate ? ' – ' + dropoffDate : ''} · {passengers} passenger(s) · {pickupTime}{dropoffDate ? ' / ' + dropoffTime : ''}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-emerald-200">Indicative fares</span></div>
        {visibleVehicles.map(vehicle => <article key={vehicle.id} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-emerald-600 sm:grid-cols-[150px_minmax(0,1fr)] xl:grid-cols-[170px_minmax(0,1fr)_150px] [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F]">
          <div className="relative flex min-h-[120px] items-center justify-center overflow-hidden rounded-lg bg-white p-2 [html[data-theme=dark]_&]:!bg-[#203b30]"><img src={vehicle.image} alt={vehicle.title} loading="lazy" className="max-h-28 w-full object-contain"/><span className="absolute left-2 top-2 rounded-full bg-[#13241d] px-2 py-1 text-[10px] font-bold text-white">or similar</span></div>
          <div className="flex min-w-0 flex-col justify-between gap-3"><div><h3 className="text-sm font-extrabold leading-snug text-slate-900 [html[data-theme=dark]_&]:!text-white">{vehicle.title}</h3><div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600 [html[data-theme=dark]_&]:!text-slate-200"><span>{vehicle.seats} seats</span><span>{vehicle.bags} bags</span>{vehicle.perks.slice(0, 2).map(perk => <span key={perk}>{perk}</span>)}</div><div className="mt-3 flex flex-wrap gap-1.5">{providers.map(name => { const link = providerLink(name); return <span key={name} className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-700 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-slate-200">{name}{link?.trackingNote ? ' · link unverified' : ''}</span> })}<span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-slate-300">Rating unavailable</span></div></div></div>
          <div className="flex flex-row items-center justify-between gap-3 border-t border-slate-100 pt-3 xl:flex-col xl:items-end xl:justify-center xl:border-l xl:border-t-0 xl:pl-3 xl:pt-0 [html[data-theme=dark]_&]:!border-[#355747]"><div className="xl:text-right"><p className="text-lg font-black text-slate-900 [html[data-theme=dark]_&]:!text-white">{vehicle.fare}</p><p className="text-[10px] text-slate-500 [html[data-theme=dark]_&]:!text-slate-300">/ route</p><span className="mt-1 inline-flex rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800 [html[data-theme=dark]_&]:!bg-[#203b30] [html[data-theme=dark]_&]:!text-emerald-200">Free cancellation where offered</span></div><div className="flex flex-wrap gap-1">{providers.filter(name => !providerFilters.length || providerFilters.includes(name)).map(name => { const link = providerLink(name); return link ? <a key={name} href={link.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="rounded-lg bg-emerald-700 px-2.5 py-2 text-[10px] font-extrabold text-white hover:bg-emerald-800">View deal → <span className="sr-only">{name}</span></a> : null })}</div></div>
        </article>)}
        {!visibleVehicles.length && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-slate-200">No vehicle classes match these filters. Reset filters to view all options.</div>}
        <p className="rounded-xl border border-slate-200 bg-emerald-50 p-3 text-xs leading-5 text-slate-700 [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-slate-200">Vehicle capacities and fares are indicative planning examples, not live supplier inventory or confirmed quotes. Availability, cancellation terms, child seats, meet-and-greet, mileage and final prices vary by provider. Confirm all details on the partner checkout before payment.</p>
      </div>
    </div>
  </section>
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="border-b border-slate-100 pb-3 last:border-0 [html[data-theme=dark]_&]:!border-[#355747]"><legend className="mb-2 text-xs font-extrabold text-slate-900 [html[data-theme=dark]_&]:!text-white">{title}</legend><div className="space-y-1">{children}</div></fieldset>
}
function FilterCheck({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return <label className="flex cursor-pointer items-center gap-2 py-1 text-xs text-slate-700 [html[data-theme=dark]_&]:!text-slate-200"><input type="checkbox" checked={checked} onChange={onChange} className="size-4 accent-emerald-700"/>{label}</label>
}
