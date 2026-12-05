import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { SearchWidget } from '../components/SearchWidget'
import { isoIn } from '../lib/data'
import { buildWhiteLabelSearchCode } from '../lib/whiteLabel'
import { Icon } from '../components/Icons'
import { getAffiliatePartners } from '../lib/affiliates'

type HomeTab = 'hotels' | 'flights' | 'transfers'
const stays = [
  ['Lahore', 'Pakistan', 'photo-1571896349842-33c89424de2d'],
  ['Islamabad', 'Pakistan', 'photo-1600210492486-724fe5c67fb0'],
  ['Murree', 'Pakistan', 'photo-1510798831971-661eb04b3739'],
  ['Hunza', 'Pakistan', 'photo-1612128952123-88ed13410495'],
  ['Dubai', 'United Arab Emirates', 'photo-1512453979798-5ea266f8880c'],
  ['Makkah', 'Saudi Arabia', 'photo-1591604129939-f1efa4d9f7fa'],
] as const
const flights = [
  ['Dubai', 'DXB', 'United Arab Emirates', 'photo-1512453979798-5ea266f8880c'],
  ['Jeddah', 'JED', 'Saudi Arabia', 'photo-1524231757912-21f4fe3a7200'],
  ['Dammam', 'DMM', 'Saudi Arabia', 'photo-1591604129939-f1efa4d9f7fa'],
  ['Muscat', 'MCT', 'Oman', 'photo-1510414842594-a61c69b5ae57'],
  ['Baku', 'GYD', 'Azerbaijan', 'photo-1596306499398-8d88944a5ec4'],
  ['London', 'LHR', 'United Kingdom', 'photo-1513635269975-59663e0ac1ad'],
] as const
const photo = (id: string) => 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=720&q=78'

export function Home() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const active: HomeTab = params.get('tab') === 'flights' ? 'flights' : params.get('tab') === 'transfers' || params.get('type') === 'transfers' || params.get('service') === 'airport-transfer' ? 'transfers' : 'hotels'
  const title = active === 'flights' ? 'Compare flights from Lahore' : active === 'transfers' ? 'Airport transfers, made simple' : 'Find your next stay'
  const transferVehicles = useMemo(() => [
    { title: 'Economy Sedan', subtitle: '1-3 passengers / 2 bags', fare: 'US$25-40 / route', image: '/vehicles/transfer-01.jpg' },
    { title: 'Comfort Business Sedan', subtitle: '1-3 passengers / 2 bags', fare: 'US$40-65 / route', image: '/vehicles/transfer-02.jpg' },
    { title: 'Family Minivan', subtitle: '1-6 passengers / 6 bags', fare: 'US$45-75 / route', image: '/vehicles/transfer-03.jpg' },
    { title: 'Executive SUV', subtitle: '1-5 passengers / 4 bags', fare: 'US$55-90 / route', image: '/vehicles/transfer-04.jpg' },
    { title: 'Hiace Van', subtitle: '7-12 passengers / 10 bags', fare: 'US$75-125 / route', image: '/vehicles/transfer-05.jpg' },
    { title: 'Luxury Coaster', subtitle: '13-22 passengers / 18 bags', fare: 'US$110-190 / route', image: '/vehicles/transfer-06.jpg' },
  ], [])
  const transferPartners = getAffiliatePartners('transfers')
  const chooseFlight = (name: string, code: string) => {
    const departure = isoIn(21)
    const returning = isoIn(28)
    const query = new URLSearchParams({ type: 'flights', from: 'Lahore (LHE)', to: name + ' (' + code + ')', out: departure, back: returning, adults: '1', children: '0', infants: '0', pax: 'Economy', tripType: 'round-trip' })
    query.set('flightSearch', buildWhiteLabelSearchCode({ origin: 'LHE', destination: code, departDate: departure, returnDate: returning, adults: 1, cabin: 'economy' }))
    navigate('/results?' + query.toString())
  }
  const chooseStay = (name: string) => {
    window.dispatchEvent(new CustomEvent('trexifly:select-destination', { detail: { destination: name + (name === 'Makkah' ? ', Saudi Arabia' : '') } }))
    document.getElementById('search-widget')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  return <div className="home-page min-h-screen bg-[#F5F8FF]">
    <section className="trexifly-home-hero bg-[#0C162D] pb-7 pt-7 sm:pb-9 sm:pt-9">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="mb-5 max-w-3xl text-white">
          <p className="mb-2 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.16em] text-sky-300"><span className="size-2 rounded-full bg-emerald-400" /> Travel search, simplified</p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">Compare trusted travel options, choose what works for you, and book directly with our partners.</p>
        </div>
        <SearchWidget compact hideCategoryTabs />
      </div>
    </section>
    <section aria-label="Trexifly trust benefits" className="border-b border-slate-200 bg-white">
      <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-3 sm:px-6">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-50 text-[#1F4FD1]"><Icon name="shieldCheck" className="size-5" /></span><span><strong className="block text-sm text-[#0C162D] dark:text-white">Trusted travel partners</strong><span className="text-xs text-slate-500 dark:text-slate-300">Continue with established booking providers</span></span></div>
        <div className="flex items-center gap-3 rounded-xl px-2 py-2"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-50 text-[#1F4FD1]"><Icon name="search" className="size-5" /></span><span><strong className="block text-sm text-[#0C162D] dark:text-white">Compare in one place</strong><span className="text-xs text-slate-500 dark:text-slate-300">Review routes, stays and transfer choices</span></span></div>
        <div className="flex items-center gap-3 rounded-xl px-2 py-2"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Icon name="check" className="size-5" /></span><span><strong className="block text-sm text-[#0C162D] dark:text-white">Clear booking handoff</strong><span className="text-xs text-slate-500 dark:text-slate-300">Final prices and terms confirmed by providers</span></span></div>
      </div>
    </section>
    <section className="mx-auto max-w-[1180px] px-4 py-7 sm:px-6 sm:py-9">
      <div className="mb-5 flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.14em] text-[#1F4FD1]">{active === 'flights' ? 'Popular routes' : active === 'transfers' ? 'Choose a vehicle' : 'Popular destinations'}</p><h2 className="mt-1 text-xl font-extrabold text-[#0C162D] dark:text-white sm:text-2xl">{active === 'flights' ? 'Flights from Lahore' : active === 'transfers' ? 'Airport transfer options' : 'Explore stays'}</h2></div><span className="hidden text-xs text-slate-500 dark:text-slate-300 sm:block">Choose a card to continue</span></div>
      {active === 'hotels' && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{stays.map(([name,country,img]) => <button key={name} type="button" onClick={() => chooseStay(name)} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm dark:border-slate-700 dark:bg-slate-900 transition hover:-translate-y-1 hover:shadow-lg"><img src={photo(img)} alt={name + ', ' + country} loading="lazy" className="h-40 w-full object-cover transition duration-300 group-hover:scale-[1.02]" /><span className="block p-4"><strong className="block text-base text-[#0C162D] dark:text-white">{name}</strong><span className="mt-1 block text-xs text-slate-500 dark:text-slate-300">{country}</span><span className="mt-3 block text-sm font-bold text-[#1F4FD1]">Explore stays →</span></span></button>)}</div>}
      {active === 'flights' && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{flights.map(([name,code,country,img]) => <button key={code} type="button" onClick={() => chooseFlight(name,code)} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm dark:border-slate-700 dark:bg-slate-900 transition hover:-translate-y-1 hover:shadow-lg"><img src={photo(img)} alt={name + ', ' + country} loading="lazy" className="h-40 w-full object-cover transition duration-300 group-hover:scale-[1.02]" /><span className="block p-4"><span className="flex items-center justify-between gap-2"><strong className="text-base text-[#0C162D] dark:text-white">{name}</strong><span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#1F4FD1]">{code}</span></span><span className="mt-1 block text-xs text-slate-500 dark:text-slate-300">From Lahore · {country}</span><span className="mt-3 block text-sm font-bold text-[#1F4FD1]">Search live flights →</span></span></button>)}</div>}
      {active === 'transfers' && <><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{transferVehicles.map(vehicle => <article key={vehicle.title} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition dark:border-slate-700 dark:bg-slate-900 hover:-translate-y-1 hover:shadow-lg"><Link to="/?tab=transfers#search-widget"><div className="grid h-40 place-items-center overflow-hidden bg-slate-50 p-3 dark:bg-slate-800"><img src={vehicle.image} alt={vehicle.title + ' airport transfer vehicle'} loading="lazy" className="h-full w-full object-contain" /></div><div className="px-4 pt-4"><strong className="block text-base text-[#0C162D] dark:text-white">{vehicle.title}</strong><span className="mt-1 block text-xs text-slate-500 dark:text-slate-300">{vehicle.subtitle}</span><span className="mt-2 block text-sm font-extrabold text-[#D94700]">{vehicle.fare}</span><span className="mt-1 block text-[10px] text-slate-500">Indicative only - provider confirms final fare</span></div></Link><div className="grid grid-cols-3 gap-1.5 p-3 pt-2">{transferPartners.map(partner => <a key={partner.id} href={partner.url} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner={partner.id} className="rounded-lg border border-slate-200 px-1.5 py-2 text-center text-[10px] font-bold text-slate-700 hover:border-[#FF5500] hover:text-[#D94700] dark:border-slate-700 dark:text-slate-200">{partner.name.replace('.com','')}</a>)}</div></article>)}</div><p className="mt-4 rounded-xl border border-orange-100 bg-orange-50 p-3 text-xs leading-5 text-slate-700">Fare ranges are planning estimates in USD per route, not live quotes. Vehicle model and exact luggage capacity vary by city and supplier; confirm details and final price with the provider.</p></>}
    </section>
    <section className="border-t border-slate-200 bg-white py-5"><div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 text-xs text-slate-500 dark:text-slate-300 sm:px-6"><Link to="/umrah" className="font-semibold text-[#1F4FD1] hover:underline">Umrah & Hajj packages</Link><Link to="/pakistan-tours" className="font-semibold text-[#1F4FD1] hover:underline">Northern Pakistan tours</Link><Link to="/my-trips" className="font-semibold text-[#1F4FD1] hover:underline">My Trips</Link></div></section>
  </div>
}
