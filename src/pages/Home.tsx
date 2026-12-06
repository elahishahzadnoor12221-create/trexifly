import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { SearchWidget } from '../components/SearchWidget'
import { isoIn } from '../lib/data'
import { buildWhiteLabelSearchCode } from '../lib/whiteLabel'
import { Icon } from '../components/Icons'
import { getAffiliatePartners } from '../lib/affiliates'
import { imgFallback } from '../lib/imageFallback'
import { DestinationArt } from '../components/DestinationArt'

type HomeTab = 'hotels' | 'flights' | 'transfers'
const stays = [
  ['Lahore', 'Pakistan', '/destination-fallback.svg'],
  ['Islamabad', 'Pakistan', '/destination-fallback.svg'],
  ['Murree', 'Pakistan', 'photo-1510798831971-661eb04b3739'],
  ['Hunza', 'Pakistan', 'photo-1612128952123-88ed13410495'],
  ['Dubai', 'United Arab Emirates', 'photo-1721804222945-e443900b382a'],
  ['Makkah', 'Saudi Arabia', '/images/tours/kaaba-makkah.jpg'],
] as const
const flights = [
  ['Dubai', 'DXB', 'United Arab Emirates', 'photo-1512453979798-5ea266f8880c'],
  ['Jeddah', 'JED', 'Saudi Arabia', 'photo-1524231757912-21f4fe3a7200'],
  ['Dammam', 'DMM', 'Saudi Arabia', '/destination-fallback.svg'],
  ['Muscat', 'MCT', 'Oman', 'photo-1510414842594-a61c69b5ae57'],
  ['Baku', 'GYD', 'Azerbaijan', 'photo-1596306499398-8d88944a5ec4'],
  ['London', 'LHR', 'United Kingdom', 'photo-1513635269975-59663e0ac1ad'],
] as const
const photo = (id: string) => id.startsWith('/') ? id : 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=720&q=78'
const destinationArtVariant = (name: string): 'istanbul' | 'hunza' | 'dubai' => name === 'Dammam' ? 'dubai' : name === 'Islamabad' ? 'hunza' : 'istanbul'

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
  return <div className="home-page min-h-screen bg-[var(--bg-mint)]">
    <section className="trexifly-home-hero bg-[var(--primary-green-dark)] pb-7 pt-7 sm:pb-9 sm:pt-9">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="mb-5 max-w-3xl text-white">
          <p className="mb-2 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.16em] text-white"><span className="size-2 rounded-full bg-[var(--accent-gold)]" /> Travel search, simplified</p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/90">Compare trusted travel options, choose what works for you, and book directly with our partners.</p>
        </div>
        <SearchWidget compact hideCategoryTabs />
      </div>
    </section>
    <section aria-label="Trexifly trust benefits" className="trexifly-trust-section border-b border-slate-200 bg-white">
      <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-3 sm:px-6">
        <div className="trexifly-trust-card flex items-center gap-3 rounded-2xl border p-4"><span className="trexifly-trust-icon grid size-10 shrink-0 place-items-center rounded-full"><Icon name="shieldCheck" className="size-5" /></span><span><strong className="block text-sm">24+ Years Expertise</strong><span className="text-xs">Travel industry experience</span></span></div>
        <div className="trexifly-trust-card flex items-center gap-3 rounded-2xl border p-4"><span className="trexifly-trust-icon grid size-10 shrink-0 place-items-center rounded-full"><Icon name="search" className="size-5" /></span><span><strong className="block text-sm">15+ Global Partners</strong><span className="text-xs">Airlines and hospitality</span></span></div>
        <div className="trexifly-trust-card flex items-center gap-3 rounded-2xl border p-4"><span className="trexifly-trust-icon grid size-10 shrink-0 place-items-center rounded-full"><Icon name="check" className="size-5" /></span><span><strong className="block text-sm">24/7 Support</strong><span className="text-xs">Dedicated travel desk</span></span></div>
      </div>
    </section>
    <section className="trexifly-home-destinations mx-auto max-w-[1180px] rounded-2xl bg-[var(--bg-mint)] px-4 py-7 sm:px-6 sm:py-9">
      <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[.14em] text-[var(--primary-green)]">{active === 'flights' ? 'Popular routes' : active === 'transfers' ? 'Choose a vehicle' : 'Popular destinations'}</p><h2 className="mt-1 text-xl font-extrabold text-[var(--text-dark)] dark:text-white sm:text-2xl">{active === 'flights' ? 'Flights from Lahore' : active === 'transfers' ? 'Airport transfer options' : 'Explore stays'}</h2></div>
      {active === 'hotels' && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{stays.map(([name,country,img]) => <button key={name} type="button" onClick={() => chooseStay(name)} className="trexifly-destination-card group overflow-hidden rounded-2xl border bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg">{img === '/destination-fallback.svg' ? <div role="img" aria-label={'Branded destination illustration for ' + name + ', ' + country + '; destination photo needed'} className="aspect-video w-full overflow-hidden"><DestinationArt variant={destinationArtVariant(name)} className="size-full" /></div> : <img src={photo(img)} alt={name + ', ' + country + ' destination'} loading="lazy" decoding="async" onError={imgFallback} className="aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.02]" />}<span className="block p-4"><strong className="block text-base text-[var(--text-dark)]">{name}</strong><span className="mt-1 block text-xs text-[var(--text-muted)]">{country}</span><span className="mt-3 inline-flex rounded-lg bg-[var(--accent-gold)] px-4 py-2.5 text-sm font-bold text-[#0D3829] transition hover:bg-[var(--accent-gold-hover)]">Book Now</span></span></button>)}</div>}
      {active === 'flights' && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{flights.map(([name,code,country,img]) => <button key={code} type="button" onClick={() => chooseFlight(name,code)} className="trexifly-destination-card group overflow-hidden rounded-2xl border bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg">{img === '/destination-fallback.svg' ? <div role="img" aria-label={'Branded destination illustration for ' + name + ', ' + country + '; destination photo needed'} className="aspect-video w-full overflow-hidden"><DestinationArt variant={destinationArtVariant(name)} className="size-full" /></div> : <img src={photo(img)} alt={name + ' (' + code + '), ' + country + ' destination'} loading="lazy" decoding="async" onError={imgFallback} className="aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.02]" />}<span className="block p-4"><span className="flex items-center justify-between gap-2"><strong className="text-base text-[var(--text-dark)]">{name}</strong><span className="rounded-full bg-[var(--bg-mint)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary-green)]">{code}</span></span><span className="mt-1 block text-xs text-[var(--text-muted)]">From Lahore · {country}</span><span className="mt-3 inline-flex rounded-lg bg-[var(--accent-gold)] px-4 py-2.5 text-sm font-bold text-[#0D3829] transition hover:bg-[var(--accent-gold-hover)]">Search live flights →</span></span></button>)}</div>}
      {active === 'transfers' && <><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{transferVehicles.map(vehicle => <article key={vehicle.title} className="trexifly-destination-card overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><Link to="/?tab=transfers#search-widget"><div className="grid aspect-video place-items-center overflow-hidden bg-[var(--bg-mint)] p-3"><img src={vehicle.image} alt={vehicle.title + ' airport transfer vehicle'} loading="lazy" decoding="async" onError={imgFallback} className="size-full object-contain" /></div><div className="px-4 pt-4"><strong className="block text-base text-[var(--text-dark)]">{vehicle.title}</strong><span className="mt-1 block text-xs text-[var(--text-muted)]">{vehicle.subtitle}</span><span className="mt-2 block text-sm font-extrabold text-[var(--primary-green)]">{vehicle.fare}</span><span className="mt-1 block text-[10px] text-[var(--text-muted)]">Indicative only - provider confirms final fare</span></div></Link><div className="grid grid-cols-3 gap-1.5 p-3 pt-2">{transferPartners.map(partner => <a key={partner.id} href={partner.url} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner={partner.id} className="rounded-lg bg-[var(--accent-gold)] px-1.5 py-2 text-center text-[10px] font-bold text-[#0D3829] transition hover:bg-[var(--accent-gold-hover)]">{partner.name.replace('.com','')}</a>)}</div></article>)}</div><p className="mt-4 rounded-xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-3 text-xs leading-5 text-[var(--text-muted)]">Fare ranges are planning estimates in USD per route, not live quotes. Vehicle model and exact luggage capacity vary by city and supplier; confirm details and final price with the provider.</p></>}
    </section>
    <section className="border-t border-[var(--border-light)] bg-white py-5"><div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 text-xs text-[var(--text-muted)] dark:text-slate-300 sm:px-6"><Link to="/umrah" className="font-semibold text-[var(--primary-green)] hover:underline">Umrah & Hajj packages</Link><Link to="/pakistan-tours" className="font-semibold text-[var(--primary-green)] hover:underline">Northern Pakistan tours</Link><Link to="/my-trips" className="font-semibold text-[var(--primary-green)] hover:underline">My Trips</Link></div></section>
  </div>
}
