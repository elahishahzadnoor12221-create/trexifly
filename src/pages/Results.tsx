import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Icon } from '../components/Icons'
import { SearchWidget } from '../components/SearchWidget'
import { readQuery, dealsFor, resolveFlightLocationCode, setAirportDirectory, type AirportRecord, type Deal, type SearchQuery } from '../lib/data'
import { generateHotelInventory, type HotelListing } from '../lib/hotels'
import { getAffiliatePartners } from '../lib/affiliates'
import { buildHotelProviderLinks } from '../lib/hotelLinks'
import { buildWhiteLabelSearchCode, parseWhiteLabelSearchCode } from '../lib/whiteLabel'
import { TravelpayoutsFlightsWidget } from '../components/TravelpayoutsFlightsWidget'
import { TrexiflySearchLoader } from '../components/TrexiflySearchLoader'
import { recordPartnerCheckout, saveTrip, type TripCategory } from '../lib/trips'
import { usePrefs } from '../lib/prefs'
import { imgFallback } from '../lib/imageFallback'


function HotelCard({ hotel, query }: { hotel: HotelListing; query: SearchQuery }) {
  const { money } = usePrefs()
  const [saved, setSaved] = useState(false)
  const links = buildHotelProviderLinks(query)
  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[var(--primary-green)] hover:shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="relative h-52 w-full shrink-0 overflow-hidden rounded-xl bg-[var(--bg-mint)] md:h-auto md:w-60 dark:bg-slate-800">
          <img src={hotel.photoUrl} alt={hotel.title + ' property photo in ' + query.to} loading="lazy" onError={imgFallback} className="h-full w-full object-cover transition duration-300 hover:scale-105" />
          <button type="button" onClick={() => setSaved(!saved)} aria-label="Save property" className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-white/95 text-slate-700 shadow-sm">
            <svg aria-hidden="true" viewBox="0 0 24 24" className={"size-4 transition-colors " + (saved ? "fill-[var(--primary-green)] stroke-[var(--primary-green)]" : "fill-none stroke-slate-600")} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg>
          </button>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{hotel.title}</h3>
              <span className="text-xs font-bold text-amber-500">{hotel.stars}â˜…</span>
              <span className="rounded bg-[var(--bg-mint)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--primary-green)] dark:bg-[var(--primary-green-dark)] dark:text-white">Trexifly Partner Rates</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[var(--primary-green)]">{query.to} Â· <span className="font-normal text-slate-500">{hotel.neighborhood}</span></p>
            <p className="mt-2.5 text-xs font-bold text-slate-800 dark:text-slate-200">{hotel.address}</p>
            <div className="mt-2 space-y-1 text-xs">
              <p className="font-semibold text-slate-600 dark:text-slate-300">{hotel.subtitle}</p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {hotel.perks.map(perk => <span key={perk} className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{perk}</span>)}
              </div>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-3 dark:border-slate-700 dark:bg-slate-800/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-900 dark:text-white">Hotel booking partners</p>
              <span className="text-[10px] font-semibold text-slate-500">Partner rates</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {links.length ? links.map(link => <a key={link.id} href={link.url} onClick={() => recordPartnerCheckout({ title: hotel.title, category: 'hotels', origin: '', destination: query.to, departureDate: query.out, returnDate: query.back, partner: link.name, partnerUrl: link.url })} target="_blank" rel="noopener noreferrer sponsored" data-provider-id={link.id} data-affiliate-status={link.tracking} className="hotel-provider-link inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-700 bg-[var(--primary-green-dark)] px-2 py-2 text-center text-[11px] font-bold text-white transition hover:border-[var(--primary-green)] hover:bg-[var(--primary-green)] dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:border-[var(--primary-green)]">
                Search {link.name} â†—
              </a>) : <p className="col-span-2 rounded-lg bg-slate-100 px-3 py-3 text-center text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">Hotel partner links are temporarily unavailable while tracking is re-verified.</p>}
            </div>
            <p className="mt-2 text-[10px] leading-4 text-slate-500 dark:text-slate-400">Unverified hotel booking buttons remain hidden until their affiliate redirects pass a clean check.</p>
          </div>
        </div>
        <div className="flex flex-row items-end justify-between border-t border-slate-100 pt-3 md:w-48 md:shrink-0 md:flex-col md:border-l md:border-t-0 md:pl-4 md:pt-0 dark:border-slate-700">

          <div className="text-right">
            <p className="text-[11px] text-slate-500">{hotel.priceUnit}</p>
            <p className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{money(hotel.price)}</p>
            <p className="text-[10px] font-semibold text-[var(--text-dark)] dark:text-white">Partner rate guide</p>
          </div>
        </div>
      </div>
    </article>
  )
}

function StayOptions({ query }: { query: SearchQuery }) {
  const tripLink = buildHotelProviderLinks(query)[0]
  const travelpayouts = getAffiliatePartners('hotels').filter(item => item.id === 'klook-hotels')
  const categories = [
    { id:'budget', title:'Budget stays', tier:'Budget / guesthouses', image:'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=85', description:'Value-focused rooms, hostels and guesthouses' },
    { id:'three-star', title:'3-Star hotels', tier:'Mid-range', image:'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=85', description:'Practical amenities and central locations' },
    { id:'boutique', title:'Boutique stays', tier:'Independent properties', image:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85', description:'Design-led hotels and smaller properties' },
    { id:'business', title:'4-Star business hotels', tier:'Business / upscale', image:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=85', description:'Work-friendly amenities and full-service hotels' },
    { id:'luxury', title:'5-Star luxury', tier:'Luxury', image:'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=85', description:'Premium hotels, resort facilities and concierge service' },
    { id:'apartments', title:'Serviced apartments', tier:'Apartment stays', image:'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85', description:'Kitchen and longer-stay accommodation options' },
    { id:'family', title:'Family suites', tier:'Family accommodation', image:'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85', description:'Larger rooms and multi-guest layouts' },
  ]
  return <section role="region" aria-label="Native stay options">
    <div className="mb-4"><h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Explore stays in {query.to}</h2><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Browse the full range of accommodation types. These are search categories, not named properties or confirmed inventory; live properties, ratings, room availability and prices are supplied by the booking partners.</p></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{categories.map(item => <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <img src={item.image} alt={item.title + ' accommodation category'} loading="lazy" onError={imgFallback} className="h-44 w-full object-cover"/>
      <div className="p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold text-slate-900 dark:text-white">{item.title}</h3><span className="rounded-full bg-[var(--bg-mint)] px-2 py-1 text-[10px] font-bold text-[var(--primary-green)]">{item.tier}</span></div>
        <p className="mt-2 min-h-10 text-xs leading-5 text-slate-600 dark:text-slate-300">{item.description} in {query.to}.</p>
        <div className="mt-3 grid gap-2">{tripLink && <a href={tripLink.url} onClick={() => recordPartnerCheckout({ title:item.title + ' in ' + query.to, category:'hotels', origin:'', destination:query.to, departureDate:query.out, returnDate:query.back, partner:'Trip.com', partnerUrl:tripLink.url })} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner="trip.com" data-affiliate-status="dynamic" className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-[var(--primary-green)] px-3 py-2.5 text-xs font-extrabold text-white">Search stays on Trip.com <Icon name="arrowUpRight" className="ml-1 size-4"/></a>}
        {travelpayouts.map(partner => <a key={partner.id} href={partner.url} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner={partner.id} className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:border-[var(--primary-green)] dark:border-slate-600 dark:bg-slate-800 dark:text-white">Search on {partner.name} <Icon name="arrowUpRight" className="ml-1 size-4"/></a>)}</div>
      </div></article>)}</div>
    <p className="mt-4 rounded-xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-3 text-xs leading-5 text-slate-700">Trexifly does not display live hotel listings or prices because no live hotel-property API is connected to this project at present. Partner links open destination-level searches; enter your dates and guest details there and verify the exact property, star class, guest score, nightly rate, taxes and cancellation policy before booking. Photos above illustrate accommodation categories and are not photos of a specific listed hotel.</p>
  </section>
}

type SortMode = 'Best' | 'Cheapest' | 'Fastest' | 'Earliest Departure'
const AIRLINE_CODES: Record<string, string> = {
  'Pakistan International Airlines':'PK','PIA':'PK','Airblue':'PA','SereneAir':'ER','Fly Jinnah':'9P','AirSial':'PF',
  'Emirates':'EK','Qatar Airways':'QR','Etihad Airways':'EY','Saudia':'SV','Flynas':'XY','Flyadeal':'F3','flydubai':'FZ','Air Arabia':'G9',
  'Turkish Airlines':'TK','Pegasus Airlines':'PC','British Airways':'BA','Virgin Atlantic':'VS','Lufthansa':'LH','SWISS':'LX','Air France':'AF','KLM':'KL','Iberia':'IB',
  'Air Canada':'AC','United Airlines':'UA','Delta Air Lines':'DL','American Airlines':'AA','Singapore Airlines':'SQ','Malaysia Airlines':'MH','Thai Airways':'TG','Cathay Pacific':'CX','ANA':'NH','Japan Airlines':'JL',
  'Gulf Air':'GF','Oman Air':'WY','Kuwait Airways':'KU','Azerbaijan Airlines':'J2','EgyptAir':'MS','Ethiopian Airlines':'ET','Qantas':'QF'
}
function airlineName(deal: Deal) { return deal.airline ?? deal.title.split(' | ')[0] }
function AirlineLogo({ name, size='size-10' }: { name: string; size?: string }) {
  const [failed,setFailed] = useState(false)
  const code = AIRLINE_CODES[name]
  return <span className={'grid '+size+' shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-100 bg-white p-1 shadow-sm'}>
    {code && !failed ? <img src={`https://pics.avs.io/64/64/${code}.png`} alt={name + ' airline logo'} loading="lazy" className="max-h-full max-w-full object-contain" onError={()=>setFailed(true)}/> : <span aria-label={name} className="text-xs font-extrabold text-[var(--primary-green)]">{name.split(/\s+/).map(v=>v[0]).join('').slice(0,3).toUpperCase()}</span>}
  </span>
}
function queryTitleForTrips(query: SearchQuery, category: TripCategory): string {
  if (category === 'flights') return query.from + ' to ' + query.to
  if (category === 'hotels') return 'Stay in ' + query.to
  if (category === 'cars') return 'Car rental: ' + query.from + ' to ' + query.to
  if (category === 'transfers') return 'Airport transfer: ' + query.from + ' to ' + query.to
  return 'Activities in ' + query.to
}

function TripSearchSummary({ query, params, transfer = false }: { query: SearchQuery; params: URLSearchParams; transfer?: boolean }) {
  const type = transfer ? 'Airport transfer' : query.type === 'hotels' ? 'Stay' : query.type === 'cars' ? 'Car rental' : query.type === 'tours' ? 'Activity' : 'Flight'
  const date = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || 'Not supplied'
    const parsed = new Date(value + 'T00:00:00')
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  }
  const adults = Number(params.get('adults') ?? query.adults ?? 2)
  const children = Number(params.get('children') ?? query.children ?? 0)
  const infants = Number(params.get('infants') ?? 0)
  const passengers = params.get('passengers') ?? query.pax ?? 'Not supplied'
  const rows: Array<{ label: string; value: string }> = query.type === 'hotels'
    ? [{ label: 'Destination', value: query.to }, { label: 'Check-in', value: date(query.out) }, { label: 'Check-out', value: date(query.back) }, { label: 'Guests & rooms', value: adults + ' adults / ' + children + ' children / ' + (query.rooms ?? 1) + ' rooms' }, ...(query.childAges?.length ? [{ label: 'Child ages', value: query.childAges.join(', ') + ' years' }] : [])]
    : query.type === 'cars'
      ? [{ label: 'Pick-up', value: query.from }, { label: 'Drop-off', value: query.to || query.from }, { label: 'Pick-up date & time', value: date(query.out) + ' / ' + (params.get('pickupTime') ?? 'Time not supplied') }, { label: 'Drop-off date & time', value: date(query.back) + ' / ' + (params.get('dropTime') ?? 'Time not supplied') }, ...(params.get('driverAge') ? [{ label: 'Driver age', value: params.get('driverAge')! }] : [])]
      : query.type === 'tours'
        ? [{ label: 'Destination', value: query.to }, { label: 'Activity date', value: date(query.out) }, { label: 'Duration', value: query.duration }, { label: 'Package', value: query.pkg }]
        : transfer
          ? [{ label: 'Pick-up', value: query.from }, { label: 'Destination', value: query.to }, { label: 'Date & time', value: date(query.out) + ' / ' + (params.get('pickupTime') ?? 'Time not supplied') }, { label: 'Passengers', value: passengers }, { label: 'Luggage', value: params.get('luggage') ?? 'Not supplied' }]
          : [{ label: 'From', value: query.from }, { label: 'To', value: query.to }, { label: 'Departure', value: date(query.out) }, { label: 'Return', value: query.back === query.out ? 'One-way' : date(query.back) }, { label: 'Travellers', value: adults + ' adults / ' + children + ' children / ' + infants + ' infants' }, { label: 'Cabin', value: params.get('cabin') ?? query.pax }]
  return <section aria-label="Your Trip Search Summary" className={'mb-5 rounded-2xl border border-[var(--border-light)] p-4 shadow-sm sm:p-5 ' + (query.type === 'hotels' ? 'stays-results-summary' : transfer ? 'airport-transfers-results-summary !bg-[var(--primary-green-dark)] dark:!bg-[var(--primary-green-dark)] dark:border-[var(--primary-green)]' : 'bg-white dark:border-slate-700 dark:bg-slate-900')}>
    <div className="flex flex-wrap items-center justify-between gap-2"><div><p className={'text-[10px] font-extrabold uppercase tracking-[.16em] ' + (transfer ? 'text-emerald-100' : 'text-[var(--primary-green)]')}>Search details received</p><h2 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">Your Trip Search Summary</h2></div><span className="rounded-full bg-[var(--bg-mint)] px-3 py-1 text-[10px] font-bold text-[var(--primary-green)] dark:bg-[var(--primary-green-dark)] dark:text-white">{type}</span></div>
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rows.map(row => <div key={row.label} className={'min-w-0 rounded-xl px-3 py-2.5 ' + (transfer ? 'bg-[#1B3028]' : 'bg-slate-50 dark:bg-slate-800')}><p className={'text-[10px] font-semibold uppercase tracking-wide ' + (transfer ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400')}>{row.label}</p><p className={'mt-1 break-words text-sm font-bold ' + (transfer ? 'text-white' : 'text-slate-900 dark:text-white')}>{row.value}</p></div>)}</div>
  </section>
}
function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return <section className="border-t border-slate-200 py-4 dark:border-slate-700"><h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">{title}</h3>{children}</section>
}
function OfferCard({ deal }: { deal: Deal }) {
  const { money } = usePrefs()
  return <article className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[var(--primary-green)] hover:shadow-md sm:p-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <AirlineLogo name={airlineName(deal)} size="size-12"/>
        <div className="min-w-0"><p className="font-bold text-slate-900">{airlineName(deal)}</p><p className="mt-1 text-xs text-slate-600">{deal.subtitle}</p><div className="mt-2 flex flex-wrap gap-2">{deal.perks.map(perk=><span key={perk} className="rounded-full bg-[var(--bg-mint)] px-2.5 py-1 text-[10px] font-medium text-slate-600">{perk}</span>)}</div></div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:min-w-[190px] sm:justify-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
        <div className="sm:text-right"><p className="text-[11px] text-slate-500">{deal.priceUnit}</p><p className="text-2xl font-bold tracking-tight text-slate-900">{money(deal.price)}</p><p className="text-[10px] text-slate-500">Indicative estimate</p>{deal.title.includes(" Â· ") && <p className="mt-1 text-[10px] text-slate-500">Flight number shown on partner site</p>}</div>
        {deal.affiliateUrl ? <a href={deal.affiliateUrl} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-status="verified" className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[var(--primary-green)] px-4 py-3 text-xs font-bold text-white transition hover:bg-[var(--primary-green-dark)]">View Deal <Icon name="arrowUpRight" className="size-4"/></a> : <span className="text-xs font-semibold text-slate-500">No verified booking partner is currently available.</span>}
      </div>
    </div>
  </article>
}

function flightAirportCode(value: string): string { return resolveFlightLocationCode(value) }

function LiveFlightsResults({ query, params, flightSearchCode, flightSearchReady, flightApiProbeUrl }: { query: SearchQuery; params: URLSearchParams; flightSearchCode: string; flightSearchReady: boolean; flightApiProbeUrl: string }) {
  const [savedNotice, setSavedNotice] = useState('')
  const [showSearchLoader, setShowSearchLoader] = useState(true)
  const [disclaimerReadyForCode, setDisclaimerReadyForCode] = useState('')
  const loaderStartedAtRef = useRef(Date.now())
  const multiCity = params.get('tripType') === 'multi-city'
  useEffect(() => {
    setShowSearchLoader(true)
    setDisclaimerReadyForCode('')
    loaderStartedAtRef.current = Date.now()
    const minimumLoadingMs = multiCity ? 900 : 2500
    const finish = () => {
      if (!multiCity && Date.now() - loaderStartedAtRef.current < minimumLoadingMs) return
      setShowSearchLoader(false)
    }
    if (multiCity) {
      const multiCityWait = window.setTimeout(finish, minimumLoadingMs)
      return () => window.clearTimeout(multiCityWait)
    }
    const resultsRoot = document.querySelector('.results-page')
    const hasTicketCards = () => {
      const tickets = document.getElementById('tpwl-tickets')
      if (!tickets) return false
      const text = tickets.textContent?.trim() ?? ''
      const card = tickets.querySelector('[class*="ticket-card"], [class*="flight-card"], [data-testid*="ticket"], article')
      return Boolean(card || (tickets.children.length > 0 && text.length > 50 && /[0-9]{2,}|[$â‚¬Â£]|select ticket|book/i.test(text)))
    }
    const maxWait = window.setTimeout(() => {
      finish()
      if (hasTicketCards()) setDisclaimerReadyForCode(flightSearchCode)
    }, minimumLoadingMs)
    if (hasTicketCards() && Date.now() - loaderStartedAtRef.current >= minimumLoadingMs) {
      window.clearTimeout(maxWait)
      finish()
      setDisclaimerReadyForCode(flightSearchCode)
      return
    }
    const observer = new MutationObserver(() => {
      if (hasTicketCards() && Date.now() - loaderStartedAtRef.current >= minimumLoadingMs) {
        observer.disconnect()
        window.clearTimeout(maxWait)
        finish()
        setDisclaimerReadyForCode(flightSearchCode)
      }
    })
    if (resultsRoot) observer.observe(resultsRoot, { childList: true, subtree: true, characterData: true })
    return () => { observer.disconnect(); window.clearTimeout(maxWait) }
  }, [flightSearchCode, multiCity])
  let multiSegments: Array<{origin:string;destination:string;date:string}> = []
  if (multiCity) { try { multiSegments = JSON.parse(params.get('flightSegments') ?? '[]') as Array<{origin:string;destination:string;date:string}> } catch { multiSegments = [] } }
  const multiLegSearches = multiSegments.map((leg) => {
    try {
      const origin = flightAirportCode(leg.origin)
      const destination = flightAirportCode(leg.destination)
      if (!origin || !destination || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(leg.date)) return null
      const cabinValue = (params.get('cabin') ?? params.get('pax') ?? 'Economy').toLowerCase()
      const cabin = /business/.test(cabinValue) ? 'business' : /first/.test(cabinValue) ? 'first' : /comfort|premium/.test(cabinValue) ? 'comfort' : 'economy'
      const code = buildWhiteLabelSearchCode({ origin, destination, departDate: leg.date, adults: Math.min(9, Math.max(1, Number(params.get('adults') ?? 1) || 1)), children: Math.min(9, Math.max(0, Number(params.get('children') ?? 0) || 0)), infants: Math.min(9, Math.max(0, Number(params.get('infants') ?? 0) || 0)), cabin })
      return { code, url: 'https://www.aviasales.com/search/' + encodeURIComponent(code) + '?marker=806576' }
    } catch { return null }
  })
  const saveFlightItinerary = () => {
    saveTrip({ title: multiCity ? 'Multi-city flight itinerary' : query.from + ' to ' + query.to, category: 'flights', origin: query.from, destination: query.to, departureDate: query.out, returnDate: query.back })
    setSavedNotice('Itinerary saved to My Trips on this device.')
  }
  return <div data-tpwl-loading={showSearchLoader ? 'true' : 'false'} className="results-page min-h-screen bg-[var(--bg-mint)] pb-16 pt-2 dark:bg-slate-950 ">
    <div className="mx-auto max-w-7xl px-3 sm:px-5">
      <div className="mb-2 flex min-h-11 items-center justify-between gap-3 border-b border-slate-200 py-2 dark:border-slate-700">
        <Link to="/?tab=flights#search-widget" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--primary-green)] !bg-[var(--bg-white)] px-3 py-2 text-xs font-semibold !text-[var(--primary-green)] hover:bg-[var(--bg-mint)]"><Icon name="arrowLeft" className="size-3.5" />Back to Search</Link>
        <button type="button" onClick={saveFlightItinerary} className="rounded-lg border border-[var(--primary-green)] !bg-[var(--bg-white)] px-3 py-2 text-xs font-bold !text-[var(--primary-green)] hover:bg-[var(--bg-mint)]">Save Itinerary</button>
      </div>
      {savedNotice && <p role="status" className="mb-2 text-xs font-semibold text-emerald-700">{savedNotice}</p>}
      {multiCity && <section className="mb-3 rounded-xl border border-[var(--border-light)] !bg-[var(--bg-white)] p-3 !text-slate-700"><p className="text-sm font-bold !text-[var(--text-dark)]">Your multi-city itinerary</p><ol className="mt-2 grid gap-2 sm:grid-cols-2">{multiSegments.map((leg,index)=><li key={index} className="flex flex-wrap items-center justify-between gap-2 rounded-lg !bg-slate-50 px-3 py-2 text-xs !text-slate-700"><span>Leg {index+1}: <strong>{leg.origin} â†’ {leg.destination}</strong> Â· {leg.date}</span>{multiLegSearches[index] ? <a href={multiLegSearches[index]!.url} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center rounded-md bg-[var(--primary-green)] px-3 py-2 font-bold text-white hover:bg-[var(--primary-green-dark)]">Search this leg â†—</a> : <span className="text-[11px] font-semibold text-rose-600">Check airport code and date</span>}</li>)}</ol><p className="mt-2 text-xs leading-5 !text-slate-600">Each button opens a prefilled live search for that leg, including its date and passenger count. Travelpayouts does not document multi-city prefill in the White Label link format, so these are separate searchesâ€”not one combined fare, ticket, or protected connection. A combined multi-city result requires Travelpayouts Search API access.</p></section>}
      {!multiCity && (!flightSearchCode ? <div role="alert" className="rounded-xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-4 text-sm text-slate-700">Please select valid airport codes and travel dates to load live flight results.</div> : <TravelpayoutsFlightsWidget enabled={flightSearchReady} flightSearchCode={flightSearchCode} apiProbeUrl={flightApiProbeUrl}/>)}
      {!multiCity && (() => {
        const disclosureReady = Boolean(flightSearchCode && flightSearchReady && !showSearchLoader && disclaimerReadyForCode === flightSearchCode)
        return <aside
          id="flight-booking-disclosure"
          aria-label="Flight booking disclosure"
          aria-hidden={!disclosureReady}
          data-disclosure-ready={disclosureReady ? 'true' : 'false'}
          style={{ display: disclosureReady ? 'block' : 'none' }}
          className={'mx-auto mt-10 w-full max-w-7xl border-t border-slate-200/70 pt-3 pb-2 text-[10px] leading-4 text-slate-500/80 dark:border-slate-700/60 dark:text-slate-400/70 ' + (disclosureReady ? 'block' : 'hidden')}
        >
          <p>Compare current airline options, filters and booking choices here on Trexifly. Final availability, baggage rules, fare conditions and payment terms are confirmed by the selected booking partner.</p>
          <p className="mt-1">Flight prices and availability are provided by Travelpayouts and the selected booking provider. Final fare rules, baggage and payment terms are confirmed at checkout.</p>
        </aside>
      })()}
    </div>
    <TrexiflySearchLoader active={showSearchLoader} resultsBrandAssets label={multiCity ? 'Preparing your flight itinerary' : 'Searching live flight options'} />
  </div>
}
type SampleKind = 'cars' | 'tours' | 'transfers'
type SamplePartnerLink = { id: string; name: string; url: string }
type SampleListing = {id:string;kind:SampleKind;title:string;category:string;subtitle:string;price:number;displayPrice?:string;score:number;duration:string;perks:string[];affiliateUrl:string;affiliateLinks:SamplePartnerLink[];transmission?:string;fuel?:string;capacity?:string;provider:string;imageUrl:string;seats?:string;bags?:string;actionLabel?:string}
function SampleCard({item,query}:{item:SampleListing;query:SearchQuery}){
 const {money}=usePrefs()
 return <article className={'overflow-hidden rounded-xl border shadow-sm transition hover:border-[var(--primary-green)] hover:shadow-md ' + (item.kind === 'transfers' ? 'airport-transfer-vehicle-card border-slate-200 bg-white dark:border-[#355747] dark:bg-[#14251F]' : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900')}>
   <div className="grid sm:grid-cols-[220px_minmax(0,1fr)]">
     <div className={'relative flex h-44 items-center justify-center p-3 sm:h-full sm:min-h-[190px] ' + (item.kind === 'transfers' ? 'bg-gradient-to-br from-white to-slate-100 dark:bg-[#1B3028] dark:bg-none' : 'bg-gradient-to-br from-white to-slate-100')}><img src={item.imageUrl} alt={item.title} loading="lazy" onError={imgFallback} className={'h-full w-full ' + (item.kind === 'tours' || item.kind === 'transfers' ? 'object-cover' : 'object-contain')}/><span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-[var(--text-dark)] shadow">{item.provider}</span></div>
     <div className="flex min-w-0 flex-col justify-between gap-3 p-4 sm:p-5">
       <div><div className="flex flex-wrap items-center gap-2"><h3 className="font-extrabold text-slate-900 dark:text-white">{item.title}</h3><span className="rounded-full bg-[var(--bg-mint)] px-2.5 py-1 text-[10px] font-bold text-[var(--primary-green)]">{item.category}</span>{item.score > 0 && <span className="rounded-full bg-[var(--bg-mint)] px-2.5 py-1 text-[10px] font-extrabold text-[var(--primary-green)]">{item.score}/10 illustrative</span>}</div>
         <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>
         <div className="mt-3 flex flex-wrap gap-1.5">{item.perks.map(v=><span key={v} className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">{v}</span>)}{item.seats&&<span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] text-slate-600">{item.seats} seats</span>}{item.bags&&<span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] text-slate-600">{item.bags} bags</span>}{item.transmission&&<span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] text-slate-600">{item.transmission}</span>}{item.fuel&&<span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] text-slate-600">{item.fuel}</span>}{item.kind==='cars'&&<span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] text-slate-600">AC</span>}{item.capacity&&<span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-700">{item.capacity}</span>}</div>
         {item.kind !== 'transfers' && <p className="mt-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">{item.kind==='cars'?'Vehicle specifications are category guides; confirm the exact model and inclusions with the rental provider. Search details are passed in the partner handoff URL where supported.':'Experience category only. Destination and visit date are included in the Tiqets handoff; confirm availability and date on Tiqets before checkout.'}</p>}
       </div>
       <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 dark:border-slate-700 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[10px] text-slate-500 dark:text-slate-400">{item.kind==='cars'?'Estimated starting rate':item.kind==='tours'?'Ticket availability':'Transfer quote'}</p><p className="text-xl font-black text-slate-900 dark:text-white">{item.displayPrice ?? (money(item.price) + (item.kind==='cars' ? ' / day' : ''))}</p><p className="text-[10px] text-slate-500 dark:text-slate-400">{item.duration}</p></div><div className="flex flex-wrap justify-start gap-2 sm:justify-end">{item.affiliateLinks.length ? item.affiliateLinks.map(link=><a key={link.name} href={link.url} onClick={()=>recordPartnerCheckout({title:item.title,category:item.kind==='tours'?'activities':item.kind,origin:query.from,destination:query.to,departureDate:query.out,returnDate:query.back,partner:link.name,partnerUrl:link.url})} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-status="verified" data-affiliate-partner={link.id} className="inline-flex min-h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[var(--primary-green)] px-3 py-2.5 text-xs font-bold text-white">{item.actionLabel ?? 'Check live price'} <span aria-hidden="true" className="mx-1">·</span>{link.name}<Icon name="arrowUpRight" className="ml-1 size-4 shrink-0"/></a>) : <span className="text-xs font-semibold text-slate-500">No verified booking partner link is currently available.</span>}</div></div>
     </div>
   </div>
 </article>
}

const BACKEND_REDIRECT_PARTNERS = new Set(['autoeurope', 'qeeq', 'tiqets', 'gettransfer', 'kiwitaxi', 'intui'])

function buildPartnerRedirectUrl(partner: ReturnType<typeof getAffiliatePartners>[number], query: SearchQuery): string {
  if (!BACKEND_REDIRECT_PARTNERS.has(partner.id)) return partner.url
  const params = new URLSearchParams({ id: partner.id, from: query.from, to: query.to, out: query.out, back: query.back })
  const passengerCount = Number(query.pax.trim().split(' ')[0]) || query.adults || 2
  params.set('passengers', String(Math.min(9, Math.max(1, passengerCount))))
  params.set('pickupTime', '10:00')
  params.set('dropTime', '10:00')
  params.set('driverAge', '30')
  return '/api/affiliates/link?' + params.toString()
}
export function Results() {
  const [params, setParams] = useSearchParams()
  const [, setAirportDirectoryReady] = useState(false)
  useEffect(() => {
    let active = true
    fetch('/data/airport-directory-all.json').then((response) => { if (!response.ok) throw new Error('Airport directory unavailable'); return response.json() as Promise<{ airports: AirportRecord[] }> }).then((data) => { if (active && Array.isArray(data.airports)) { setAirportDirectory(data.airports); setAirportDirectoryReady(true) } }).catch(() => { /* Curated routes remain supported if the directory is unavailable. */ })
    return () => { active = false }
  }, [])
  const baseQuery = readQuery(params)
  const isStayOrTransferSearch = baseQuery.type === 'hotels' || params.get('type') === 'transfers' || params.get('service') === 'airport-transfer'
  const [showCategoryLoader, setShowCategoryLoader] = useState(false)
  const categoryLoaderKey = [params.get('type'), params.get('service'), params.get('from'), params.get('to'), params.get('out'), params.get('back')].join('|')
  useEffect(() => {
    if (!isStayOrTransferSearch) { setShowCategoryLoader(false); return }
    setShowCategoryLoader(true)
    const timer = window.setTimeout(() => setShowCategoryLoader(false), 900)
    return () => window.clearTimeout(timer)
  }, [isStayOrTransferSearch, categoryLoaderKey])
  const parsedFlightSearch = useMemo(() => params.get('flightSearch') ? parseWhiteLabelSearchCode(params.get('flightSearch')!) : null, [params])
  const flightQuerySnapshot = useRef<SearchQuery | null>(null)
  if (baseQuery.type === 'flights' && params.has('from') && params.has('to')) flightQuerySnapshot.current = baseQuery
  if (!flightQuerySnapshot.current && parsedFlightSearch) {
    flightQuerySnapshot.current = { ...baseQuery, type: 'flights', from: parsedFlightSearch.origin, to: parsedFlightSearch.destination, out: parsedFlightSearch.departDate, back: parsedFlightSearch.returnDate ?? parsedFlightSearch.departDate, adults: parsedFlightSearch.adults, children: parsedFlightSearch.children, pax: parsedFlightSearch.cabin === 'business' ? 'Business' : parsedFlightSearch.cabin === 'first' ? 'First Class' : parsedFlightSearch.cabin === 'comfort' ? 'Comfort' : 'Economy' }
  }
  const query: SearchQuery = flightQuerySnapshot.current && !params.has('from')
    ? { ...baseQuery, from: params.get('from') ?? flightQuerySnapshot.current.from, to: params.get('to') ?? flightQuerySnapshot.current.to, out: params.get('out') ?? flightQuerySnapshot.current.out, back: params.get('back') ?? flightQuerySnapshot.current.back, adults: Number(params.get('adults') ?? flightQuerySnapshot.current.adults ?? 2), children: Number(params.get('children') ?? flightQuerySnapshot.current.children ?? 0), pax: params.get('pax') ?? flightQuerySnapshot.current.pax }
    : baseQuery
  const flightSearchCode = useMemo(() => {
    const existing = params.get('flightSearch')
    if (existing) return existing
    try {
      const origin = flightAirportCode(query.from)
      const destination = flightAirportCode(query.to)
      if (params.get('tripType') === 'multi-city' || !origin || !destination || !query.out) return ''
      const oneWay = query.back === query.out
      const cabin = /business/i.test(query.pax) ? 'business' : /first/i.test(query.pax) ? 'first' : /premium economy|comfort/i.test(query.pax) ? 'comfort' : 'economy'
      return buildWhiteLabelSearchCode({ origin, destination, departDate: query.out, returnDate: oneWay ? undefined : query.back, adults: query.adults ?? 2, children: query.children ?? 0, infants: Math.min(9, Math.max(0, Number(params.get('infants') ?? String(parsedFlightSearch?.infants ?? 0)))), cabin })
    } catch { return '' }
  }, [query.from, query.to, query.out, query.back, query.adults, query.children, query.pax, params, parsedFlightSearch])
  const flightApiProbeUrl = useMemo(() => {
    if (!flightSearchCode || params.get('tripType') === 'multi-city') return ''
    const origin = flightAirportCode(query.from)
    const destination = flightAirportCode(query.to)
    if (!origin || !destination || !query.out) return ''
    const oneWay = query.back === query.out
    const tripClass = /business/i.test(query.pax) ? 'C' : /first/i.test(query.pax) ? 'F' : /premium economy|comfort/i.test(query.pax) ? 'W' : 'Y'
    const probe = new URLSearchParams({
      origin,
      destination,
      departure_at: query.out,
      one_way: String(oneWay),
      adults: String(query.adults ?? 2),
      children: String(query.children ?? 0),
      infants: String(Math.min(9, Math.max(0, Number(params.get('infants') ?? String(parsedFlightSearch?.infants ?? 0))))),
      trip_class: tripClass,
      currency: 'USD',
    })
    if (!oneWay) probe.set('return_at', query.back)
    return '/api/flights/search?' + probe.toString()
  }, [flightSearchCode, query.from, query.to, query.out, query.back, query.adults, query.children, query.pax, params, parsedFlightSearch])
  useEffect(() => {
    if (query.type !== 'flights' || !flightSearchCode || params.has('flightSearch')) return
    const next = new URLSearchParams(params)
    next.set('flightSearch', flightSearchCode)
    setParams(next, { replace: true })
  }, [query.type, flightSearchCode, params, setParams])
  const [savedNotice, setSavedNotice] = useState('')
  const tripCategory: TripCategory = params.get('type') === 'transfers' || params.get('service') === 'airport-transfer' ? 'transfers' : query.type === 'flights' ? 'flights' : query.type === 'tours' ? 'activities' : query.type === 'cars' ? 'cars' : 'hotels'
  const saveCurrentItinerary = () => { saveTrip({ title: queryTitleForTrips(query, tripCategory), category: tripCategory, origin: query.from, destination: query.to, departureDate: query.out, returnDate: query.back }); setSavedNotice('Itinerary saved to My Trips on this device.') }
  useEffect(() => {
    const onTab = (e: Event) => {
      const next = (e as CustomEvent<{ tab?: string }>).detail?.tab
      if (!next) return
      const nextParams = new URLSearchParams(params)
      const snapshot = flightQuerySnapshot.current
      if (snapshot) { nextParams.set('from', snapshot.from); nextParams.set('to', snapshot.to); nextParams.set('out', snapshot.out); nextParams.set('back', snapshot.back); nextParams.set('adults', String(snapshot.adults ?? 2)); nextParams.set('children', String(snapshot.children ?? 0)); nextParams.set('pax', snapshot.pax) }
      if (next === 'transfers') {
        nextParams.set('type', 'transfers')
        nextParams.set('service', 'airport-transfer')
      } else {
        nextParams.delete('service')
        nextParams.set('type', next)
      }
      setParams(nextParams, { replace: true })
    }
    window.addEventListener('trexifly:results-tab', onTab)
    return () => window.removeEventListener('trexifly:results-tab', onTab)
  }, [params, setParams])
  const transfer = params.get('type') === 'transfers' || params.get('service') === 'airport-transfer'
  const deals = transfer || query.type === 'cars' || query.type === 'tours' || query.type === 'flights' ? [] : dealsFor(query)
  const hotelInventory = query.type === 'hotels' && !transfer ? generateHotelInventory(query) : []
  const partnerLinks = transfer ? getAffiliatePartners('transfers') : query.type === 'flights' || query.type === 'hotels' ? [] : getAffiliatePartners(query.type)
  const { money } = usePrefs()
  const sampleKind:SampleKind|null = transfer ? 'transfers' : query.type === 'cars' || query.type === 'tours' ? query.type : null
  const partnerUrl = (id: string) => {
    const partner = partnerLinks.find(item => item.id === id)
    return partner ? buildPartnerRedirectUrl(partner, query) : ''
  }
  const partnerLinksFor = (ids: string[]) => ids.flatMap(id => {
    const partner = partnerLinks.find(item => item.id === id)
    const url = partnerUrl(id)
    return partner && url ? [{ id: partner.id, name: partner.name, url }] : []
  })
  const passengerCountForTransfer = Math.min(6, Math.max(1, Number(params.get('passengers') ?? query.pax.match(/\d+/)?.[0] ?? 2) || 2))
  const routeLabel = query.from + ' · ' + query.to
  const sampleRows: SampleListing[] = sampleKind === 'cars' ? [
    { id:'car-economy', kind:'cars', title:'Economy Compact', category:'Economy', subtitle:query.from + ' Â· ' + query.out + ' to ' + query.back, price:0, displayPrice:'US$25â€“35 / day', score:0, duration:'Indicative planning range Â· varies by city and dates; final live rate on partner checkout', perks:['Automatic option','Air conditioning','Fuel-efficient'], seats:'4', bags:'2', provider:'QEEQ Â· AutoEurope', imageUrl:'/vehicles/economy-hatchback.jpg', actionLabel:'Select Car / Check Live Price', affiliateUrl:'', affiliateLinks:partnerLinksFor(['qeeq','autoeurope']) },
    { id:'car-midsize', kind:'cars', title:'Midsize Sedan', category:'Comfort', subtitle:query.from + ' Â· ' + query.out + ' to ' + query.back, price:0, displayPrice:'US$35â€“50 / day', score:0, duration:'Indicative planning range Â· varies by city and dates; final live rate on partner checkout', perks:['Automatic option','Air conditioning','Extra boot space'], seats:'5', bags:'3', provider:'QEEQ Â· AutoEurope', imageUrl:'/vehicles/midsize-sedan.jpg', actionLabel:'Select Car / Check Live Price', affiliateUrl:'', affiliateLinks:partnerLinksFor(['qeeq','autoeurope']) },
    { id:'car-suv', kind:'cars', title:'Standard SUV', category:'SUV', subtitle:query.from + ' Â· ' + query.out + ' to ' + query.back, price:0, displayPrice:'US$50â€“75 / day', score:0, duration:'Indicative planning range Â· varies by city and dates; final live rate on partner checkout', perks:['Automatic option','Air conditioning','Higher ride height'], seats:'5', bags:'4', provider:'QEEQ Â· AutoEurope', imageUrl:'/vehicles/compact-suv.jpg', actionLabel:'Select Car / Check Live Price', affiliateUrl:'', affiliateLinks:partnerLinksFor(['qeeq','autoeurope']) },
    { id:'car-family', kind:'cars', title:'7-Seater Family Van', category:'Family', subtitle:query.from + ' Â· ' + query.out + ' to ' + query.back, price:0, displayPrice:'US$75â€“110 / day', score:0, duration:'Indicative planning range Â· varies by city and dates; final live rate on partner checkout', perks:['Automatic option','Air conditioning','Family luggage space'], seats:'7', bags:'5', provider:'QEEQ Â· AutoEurope', imageUrl:'/vehicles/family-mpv-van.jpg', actionLabel:'Select Car / Check Live Price', affiliateUrl:'', affiliateLinks:partnerLinksFor(['qeeq','autoeurope']) },
    { id:'car-luxury', kind:'cars', title:'Luxury Executive Sedan', category:'Luxury', subtitle:query.from + ' to ' + query.to + ' / ' + query.out, price:0, displayPrice:'Partner quote required / day', score:0, duration:'Exact model, rate and availability confirmed by rental partner', perks:['Premium interior','Automatic transmission','Executive travel'], seats:'4', bags:'3', provider:'QEEQ / AutoEurope', imageUrl:'/vehicles/transfer-07.jpg', actionLabel:'Compare Luxury Cars', affiliateUrl:'', affiliateLinks:partnerLinksFor(['qeeq','autoeurope']) },
    { id:'car-premium-van', kind:'cars', title:'Premium People Carrier', category:'People Carrier', subtitle:query.from + ' to ' + query.to + ' / ' + query.out, price:0, displayPrice:'Partner quote required / day', score:0, duration:'Passenger and luggage capacity depend on exact rental model', perks:['Group travel','Flexible luggage space','Air conditioning'], seats:'7-9', bags:'5-7', provider:'QEEQ / AutoEurope', imageUrl:'/vehicles/transfer-08.jpg', actionLabel:'Compare People Carriers', affiliateUrl:'', affiliateLinks:partnerLinksFor(['qeeq','autoeurope']) },
  ] : sampleKind === 'transfers' ? [
    { id:'transfer-economy', kind:'transfers', title:'Economy Sedan', category:'Economy Sedan', subtitle:routeLabel + ' / ' + passengerCountForTransfer + ' passenger(s) / ' + query.out, price:0, displayPrice:'Indicative US$25-40 / route', score:0, duration:'Planning range only - provider confirms live fare', perks:['Air conditioning','Private pickup'], seats:'3', bags:'2', capacity:'1-3 passengers / 2 standard bags', provider:'Kiwitaxi / GetTransfer / Intui', imageUrl:'/vehicles/transfer-01.jpg', actionLabel:'Check transfer options', affiliateUrl:'', affiliateLinks:partnerLinksFor(['kiwitaxi','gettransfer','intui']) },
    { id:'transfer-business', kind:'transfers', title:'Comfort Business Sedan', category:'Business Sedan', subtitle:routeLabel + ' / ' + passengerCountForTransfer + ' passenger(s) / ' + query.out, price:0, displayPrice:'Indicative US$40-65 / route', score:0, duration:'Planning range only - provider confirms live fare', perks:['Executive comfort','Meet-and-greet where offered'], seats:'3', bags:'2', capacity:'1-3 passengers / 2 standard bags', provider:'Kiwitaxi / GetTransfer / Intui', imageUrl:'/vehicles/transfer-02.jpg', actionLabel:'Check transfer options', affiliateUrl:'', affiliateLinks:partnerLinksFor(['kiwitaxi','gettransfer','intui']) },
    { id:'transfer-family', kind:'transfers', title:'Family Minivan', category:'Family Minivan', subtitle:routeLabel + ' / ' + passengerCountForTransfer + ' passenger(s) / ' + query.out, price:0, displayPrice:'Indicative US$45-75 / route', score:0, duration:'Planning range only - provider confirms live fare', perks:['Family luggage space','Child seats on request'], seats:'6', bags:'6', capacity:'1-6 passengers / up to 6 standard bags', provider:'Kiwitaxi / GetTransfer / Intui', imageUrl:'/vehicles/transfer-03.jpg', actionLabel:'Check transfer options', affiliateUrl:'', affiliateLinks:partnerLinksFor(['kiwitaxi','gettransfer','intui']) },
    { id:'transfer-suv', kind:'transfers', title:'Executive SUV', category:'Executive SUV', subtitle:routeLabel + ' / ' + passengerCountForTransfer + ' passenger(s) / ' + query.out, price:0, displayPrice:'Indicative US$55-90 / route', score:0, duration:'Planning range only - provider confirms live fare', perks:['Premium cabin','Extra luggage flexibility'], seats:'5', bags:'4', capacity:'1-5 passengers / 4 standard bags', provider:'Kiwitaxi / GetTransfer / Intui', imageUrl:'/vehicles/transfer-04.jpg', actionLabel:'Check transfer options', affiliateUrl:'', affiliateLinks:partnerLinksFor(['kiwitaxi','gettransfer','intui']) },
    { id:'transfer-hiace', kind:'transfers', title:'Hiace Van', category:'Group Van', subtitle:routeLabel + ' / ' + passengerCountForTransfer + ' passenger(s) / ' + query.out, price:0, displayPrice:'Indicative US$75-125 / route', score:0, duration:'Planning range only - provider confirms live fare', perks:['Group airport pickup','Luggage-friendly cabin'], seats:'12', bags:'10', capacity:'7-12 passengers / up to 10 standard bags', provider:'Kiwitaxi / GetTransfer / Intui', imageUrl:'/vehicles/transfer-05.jpg', actionLabel:'Check transfer options', affiliateUrl:'', affiliateLinks:partnerLinksFor(['kiwitaxi','gettransfer','intui']) },
    { id:'transfer-coaster', kind:'transfers', title:'Luxury Coaster', category:'Luxury Minicoach', subtitle:routeLabel + ' / ' + passengerCountForTransfer + ' passenger(s) / ' + query.out, price:0, displayPrice:'Indicative US$110-190 / route', score:0, duration:'Planning range only - provider confirms live fare', perks:['Large group comfort','Dedicated luggage hold'], seats:'22', bags:'18', capacity:'13-22 passengers / up to 18 standard bags', provider:'Kiwitaxi / GetTransfer / Intui', imageUrl:'/vehicles/transfer-06.jpg', actionLabel:'Check transfer options', affiliateUrl:'', affiliateLinks:partnerLinksFor(['kiwitaxi','gettransfer','intui']) },
  ] : sampleKind === 'tours' ? [
    { id:'activity-hopon', kind:'tours', title:'City Sightseeing & Hop-On Hop-Off', category:'Sightseeing', subtitle:'Explore ' + query.to + ' at your own pace', price:0, displayPrice:'Live ticket prices on Tiqets', score:0, duration:'Date: ' + query.out, perks:['City highlights','Flexible sightseeing stops','Check operating dates'], provider:'Tiqets', imageUrl:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1000&q=85', actionLabel:'Check Availability', affiliateUrl:'', affiliateLinks:partnerLinksFor(['tiqets']) },
    { id:'activity-landmark', kind:'tours', title:'Top Landmark & Observation Deck', category:'Landmarks', subtitle:'Discover signature views and attractions in ' + query.to, price:0, displayPrice:'Live ticket prices on Tiqets', score:0, duration:'Date: ' + query.out, perks:['Timed-entry options may apply','Check age and access rules'], provider:'Tiqets', imageUrl:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1000&q=85', actionLabel:'Check Availability', affiliateUrl:'', affiliateLinks:partnerLinksFor(['tiqets']) },
    { id:'activity-culture', kind:'tours', title:'Guided Cultural / Day Tour', category:'Guided tours', subtitle:'Explore local culture and highlights around ' + query.to, price:0, displayPrice:'Live tour prices on Tiqets', score:0, duration:'Date: ' + query.out, perks:['Guided experience','Duration and language vary by tour'], provider:'Tiqets', imageUrl:'https://images.unsplash.com/photo-1512632578888-169bbbc64f33?w=1000&q=85', actionLabel:'Check Availability', affiliateUrl:'', affiliateLinks:partnerLinksFor(['tiqets']) },
  ] : []
  const max = deals.length ? Math.max(...deals.map(d=>d.price)) : 0
  const [cap,setCap] = useState(max)
  const [stops,setStops] = useState<string[]>([])
  const [airlines,setAirlines] = useState<string[]>([])
  const [flightCabins,setFlightCabins] = useState<string[]>([])
  const [baggage,setBaggage] = useState(false)
  const [sort,setSort] = useState<SortMode>('Best')
  const [hotelStars,setHotelStars] = useState<number[]>([])
  const [hotelSort,setHotelSort] = useState<'Lowest Price'|'Highest Price'|'Top Rated'|'Star Rating'>('Lowest Price')
  const [sampleCategory,setSampleCategory] = useState<string[]>([])
  const [sampleTransmission,setSampleTransmission] = useState<string[]>([])
  const [sampleDuration,setSampleDuration] = useState<string[]>([])
  const [sampleSort,setSampleSort] = useState<'Price'|'Rating'>('Price')
  const toggle=(list:string[],value:string,setter:(v:string[])=>void)=>setter(list.includes(value)?list.filter(v=>v!==value):[...list,value])
  const eligibleDeals=useMemo(()=>deals.filter(d=>d.price<=cap).filter(d=>!stops.length||stops.includes(d.stopsCount===0?'Non-stop / Direct':d.stopsCount===1?'1 Stop':'2+ Stops')).filter(d=>!airlines.length||airlines.includes(d.airline ?? airlineName(d))).filter(d=>!flightCabins.length||flightCabins.includes(d.cabinClass ?? 'Economy')).filter(d=>!baggage||d.perks.some(p=>/bag/i.test(p))),[deals,cap,stops,airlines,flightCabins,baggage])
  const filtered=useMemo(()=>[...eligibleDeals].sort((a,b)=>sort==='Cheapest'?a.price-b.price:sort==='Fastest'?a.durationMinutes-b.durationMinutes:sort==='Earliest Departure'?(a.departureMinutes??0)-(b.departureMinutes??0):b.score-a.score),[eligibleDeals,sort])
  const filteredSamples=useMemo(()=>[...sampleRows].filter(v=>!sampleCategory.length||sampleCategory.includes(v.category)).filter(v=>!sampleTransmission.length||sampleTransmission.includes(v.transmission??'')).filter(v=>!sampleDuration.length||sampleDuration.includes(v.duration)).sort((a,b)=>sampleSort==='Price'?a.price-b.price:b.score-a.score),[sampleRows,sampleCategory,sampleTransmission,sampleDuration,sampleSort])
  const filteredHotels=useMemo(()=>{const rows=hotelInventory.filter(h=>!hotelStars.length||hotelStars.includes(h.stars));return [...rows].sort((a,b)=>hotelSort==='Lowest Price'?a.price-b.price:hotelSort==='Highest Price'?b.price-a.price:hotelSort==='Top Rated'?b.score-a.score:b.stars-a.stars)},[hotelInventory,hotelStars,hotelSort])
  const check=(text:string,checked:boolean,onChange:()=>void)=><label key={text} className="flex cursor-pointer items-center gap-2 py-1.5 text-xs text-slate-700"><input type="checkbox" checked={checked} onChange={onChange} className="size-4 accent-[var(--primary-green)]"/>{text}</label>
  const heading=transfer?'Airport transfers':String(query.type)==='hotels'?'Stays in '+query.to:query.type==='cars'?'Car rentals in '+query.from:query.type==='tours'?'Activities in '+query.to:query.from+' to '+query.to
  const flightAdults = Number(params.get('adults') ?? query.adults ?? 2)
  const flightChildren = Number(params.get('children') ?? query.children ?? 0)
  const flightInfants = Number(params.get('infants') ?? 0)
  const flightCabin = params.get('cabin') ?? query.pax.match(/premium economy|business|first class|first|economy/i)?.[0] ?? 'Economy'
  const flightOneWay = params.get('tripType') === 'one-way' || (!params.has('tripType') && query.back === query.out)
  if (query.type === 'flights' && !transfer) return <LiveFlightsResults query={query} params={params} flightSearchCode={flightSearchCode} flightSearchReady={params.get('flightSearch') === flightSearchCode} flightApiProbeUrl={flightApiProbeUrl} />
  return <div className="results-page min-h-screen bg-[var(--bg-mint)] pb-16 pt-8 dark:bg-slate-950">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <Link to="/" className="inline-flex items-center rounded-lg border border-[var(--primary-green)] !bg-[var(--bg-white)] px-3 py-2 text-xs font-semibold !text-[var(--primary-green)] hover:bg-[var(--bg-mint)]">Back to search</Link>
      <div className="mb-5 mt-3 flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{heading}</h1><p className="mt-1 text-xs text-slate-600">{query.type === 'hotels' ? 'Trexifly does not display live hotel listings or prices. Use the official partner link below to check current properties, availability and final rates.' : sampleKind ? 'Continue to partner websites to review their own current options, availability, final prices and booking terms. Some search details may need to be entered again.' : 'Illustrative estimates only. Final prices and availability must be confirmed with the booking provider.'}</p>{savedNotice && <p role="status" className="mt-2 text-xs font-semibold text-emerald-700">{savedNotice}</p>}</div><div className="flex flex-wrap gap-2"><button type="button" onClick={saveCurrentItinerary} className="rounded-lg border border-[var(--primary-green)] !bg-[var(--bg-white)] px-4 py-2.5 text-xs font-bold !text-[var(--primary-green)] hover:bg-[var(--bg-mint)]">Save itinerary to My Trips</button></div></div>
      <TripSearchSummary query={query} params={params} transfer={transfer}/>
      {transfer && <style>{`
        @layer trexifly-override {
        .airport-transfers-results-summary > div.mt-4 > div {
          background-color: #1B3028 !important;
        }
        .airport-transfers-results-summary > div.mt-4 > div p:first-child { color: #D1FAE5 !important; }
        .airport-transfers-results-summary > div.mt-4 > div p:last-child { color: #FFFFFF !important; }
        .airport-transfers-results-summary > div:first-child h2 { color: #FFFFFF !important; }
        .airport-transfer-vehicle-card { background-color: #FFFFFF !important; color: #0F172A !important; border-color: #E2E8F0 !important; }
        .airport-transfer-vehicle-card h3 { color: #0F172A !important; }
        .airport-transfer-vehicle-card p { color: #475569; }
        .airport-transfer-vehicle-card .bg-slate-100 { background-color: #F1F5F9; color: #334155; }
        .airport-transfers-results-search-card {
          background-color: var(--primary-green-dark) !important;
          border: 1px solid var(--primary-green) !important;
        }
        .airport-transfers-results-search-card form {
          background-color: var(--bg-white) !important;
          color: var(--text-dark) !important;
        }
        .airport-transfers-results-search-card [data-search-field="Pick-up location"],
        .airport-transfers-results-search-card [data-search-field="Destination"],
        .airport-transfers-results-search-card [data-search-field="Pick-up date"],
        .airport-transfers-results-search-card [data-search-field="Pick-up time"],
        .airport-transfers-results-search-card [data-search-field="Passengers"],
        .airport-transfers-results-search-card [data-search-field="Luggage"] {
          background-color: var(--bg-white) !important;
          color: var(--text-dark) !important;
          border-radius: 10px;
        }
        .airport-transfers-results-search-card [data-search-field="Pick-up location"] input,
        .airport-transfers-results-search-card [data-search-field="Destination"] input,
        .airport-transfers-results-search-card [data-search-field="Pick-up date"] input,
        .airport-transfers-results-search-card [data-search-field="Pick-up time"] input,
        .airport-transfers-results-search-card [data-search-field="Passengers"] select,
        .airport-transfers-results-search-card [data-search-field="Luggage"] select {
          background-color: var(--bg-white) !important;
          color: var(--text-dark) !important;
          -webkit-text-fill-color: var(--text-dark) !important;
          color-scheme: light !important;
        }
        .airport-transfers-results-search-card [data-search-field="Pick-up location"] svg,
        .airport-transfers-results-search-card [data-search-field="Destination"] svg,
        .airport-transfers-results-search-card [data-search-field="Pick-up date"] svg,
        .airport-transfers-results-search-card [data-search-field="Pick-up time"] svg,
        .airport-transfers-results-search-card [data-search-field="Passengers"] svg,
        .airport-transfers-results-search-card [data-search-field="Luggage"] svg {
          color: var(--text-dark) !important;
          stroke: var(--text-dark) !important;
        }
        .airport-transfers-results-search-card input[type="date"]::-webkit-calendar-picker-indicator,
        .airport-transfers-results-search-card input[type="time"]::-webkit-calendar-picker-indicator {
          filter: brightness(0) saturate(100%) !important;
          opacity: .9 !important;
        }
        }
        @layer properties {
        html[data-theme="dark"] .airport-transfers-results-summary,
        html[data-theme="dark"] .airport-transfers-results-search-card {
          background-color: #14251F !important;
        }
        html[data-theme="dark"] .airport-transfers-results-summary > div.mt-4 > div {
          background-color: #1B3028 !important;
        }
        html[data-theme="dark"] .airport-transfers-results-summary > div.mt-4 > div p:first-child { color: #D1FAE5 !important; }
        html[data-theme="dark"] .airport-transfers-results-summary > div.mt-4 > div p:last-child { color: #FFFFFF !important; }
        html[data-theme="dark"] .airport-transfer-vehicle-card { background-color: #14251F !important; color: #F8FAFC !important; border-color: #355747 !important; }
        html[data-theme="dark"] .airport-transfer-vehicle-card h3 { color: #F8FAFC !important; }
        html[data-theme="dark"] .airport-transfer-vehicle-card p { color: #CBD5E1 !important; }
        html[data-theme="dark"] .airport-transfer-vehicle-card .bg-slate-100 { background-color: #24382F !important; color: #E8F0EC !important; }
        html[data-theme="dark"] .airport-transfer-vehicle-card .border-t { border-color: #355747 !important; }
        html[data-theme="dark"] .airport-transfers-results-search-card form,
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Pick-up location"],
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Destination"],
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Pick-up date"],
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Pick-up time"],
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Passengers"],
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Luggage"] {
          background-color: #FFFFFF !important;
          color: #0C131D !important;
        }
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Pick-up location"] input,
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Destination"] input,
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Pick-up date"] input,
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Pick-up time"] input,
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Passengers"] select,
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field="Luggage"] select {
          background-color: #FFFFFF !important;
          color: #0C131D !important;
          -webkit-text-fill-color: #0C131D !important;
          color-scheme: light !important;
        }
        html[data-theme="dark"] .airport-transfers-results-search-card [data-search-field] svg {
          color: #0C131D !important;
          stroke: #0C131D !important;
        }
        }      `}</style>}
      {<div className={'mb-6 rounded-xl p-3 shadow-sm ' + (query.type === 'hotels' ? 'stays-results-search-card' : transfer ? 'airport-transfers-results-search-card' : 'bg-white dark:bg-slate-900')}><SearchWidget initial={query} compact hideCategoryTabs/></div>}
      {!sampleKind && query.type !== 'flights' && partnerLinks.length > 0 && <section aria-label="Official booking partners" className="mb-6 rounded-xl border border-[var(--border-light)] bg-white p-4 shadow-sm"><div className="mb-3"><h2 className="font-bold text-slate-900">Official booking partners</h2><p className="mt-1 text-xs text-slate-600">Compare options and continue securely with the selected booking partner.</p></div><div className="flex flex-wrap gap-2">{partnerLinks.map(partner=><a key={partner.id} href={partner.url} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner={partner.id} className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary-green)] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--primary-green-dark)]">Continue to {partner.name}<Icon name="arrowUpRight" className="size-4"/></a>)}</div></section>}
      {query.type === 'flights' && !transfer ? <section aria-label="Live flight comparison" className="mb-6 rounded-2xl border border-[var(--border-light)] bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-7">
        <div className="mb-5"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[var(--primary-green)]">Live Flight Comparison</p><h2 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">Your selected journey</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Live availability and final fares are checked on our flight partners.</p></div>
        <div className="grid gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800 sm:grid-cols-2 lg:grid-cols-3">
          <div><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Route</p><p className="mt-1 font-bold text-slate-900 dark:text-white">{query.from} <span className="text-[var(--primary-green)]">â†’</span> {query.to}</p></div>
          <div><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Dates</p><p className="mt-1 font-bold text-slate-900 dark:text-white">{new Date(query.out + 'T00:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}{flightOneWay ? ' | One-way' : ' - ' + new Date(query.back + 'T00:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</p></div>
          <div><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Cabin</p><p className="mt-1 font-bold text-slate-900 dark:text-white">{flightCabin}</p></div>
          <div className="sm:col-span-2 lg:col-span-3"><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Passengers</p><p className="mt-1 font-bold text-slate-900 dark:text-white">{flightAdults} {flightAdults === 1 ? 'Adult' : 'Adults'}, {flightChildren} {flightChildren === 1 ? 'Child' : 'Children'}, {flightInfants} {flightInfants === 1 ? 'Infant' : 'Infants'}</p></div>
        </div>

      </section> : <div className={'grid items-start gap-5 ' + (query.type === 'hotels' || sampleKind ? '' : 'lg:grid-cols-[250px_minmax(0,1fr)]')}>
        {query.type !== 'hotels' && !sampleKind && <aside className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          {transfer ? <><h2 className="font-bold text-slate-900">Airport transfer filters</h2><p className="mt-2 text-xs leading-5 text-slate-600">Compare private, VIP, family, SUV, minibus and shared vehicle examples.</p></> : <>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-bold text-slate-900">Filter by</h2><button onClick={()=>{setCap(max);setStops([]);setAirlines([]);setBaggage(false);setHotelStars([]);setFlightCabins([]);setSampleCategory([]);setSampleTransmission([]);setSampleDuration([]);setSampleSort('Price')}} className="text-xs font-semibold text-[var(--primary-green)]">Reset</button></div>
            {sampleKind==='cars' && <FilterGroup title="Vehicle category"><div className="flex flex-wrap gap-2">{[...new Set(sampleRows.map(v=>v.category))].map(v=><button key={v} type="button" onClick={()=>toggle(sampleCategory,v,setSampleCategory)} className={'rounded-full px-3 py-2 text-[11px] font-semibold '+(sampleCategory.includes(v)?'bg-[var(--primary-green)] text-white':'bg-[var(--bg-mint)] text-slate-700')}>{v}</button>)}</div></FilterGroup>}
            {sampleKind==='cars' && <FilterGroup title="Transmission">{['Automatic','Manual'].map(v=>check(v,sampleTransmission.includes(v),()=>toggle(sampleTransmission,v,setSampleTransmission)))}</FilterGroup>}
            {sampleKind==='tours' && <FilterGroup title="Activity category"><div className="flex flex-wrap gap-2">{[...new Set(sampleRows.map(v=>v.category))].map(v=><button key={v} type="button" onClick={()=>toggle(sampleCategory,v,setSampleCategory)} className={'rounded-full px-3 py-2 text-[11px] font-semibold '+(sampleCategory.includes(v)?'bg-[var(--primary-green)] text-white':'bg-[var(--bg-mint)] text-slate-700')}>{v}</button>)}</div></FilterGroup>}
            {sampleKind==='tours' && <FilterGroup title="Duration">{['Half-Day','Full-Day','Multi-Day'].map(v=>check(v,sampleDuration.includes(v),()=>toggle(sampleDuration,v,setSampleDuration)))}</FilterGroup>}
            {sampleKind==='transfers' && <FilterGroup title="Vehicle type"><div className="flex flex-wrap gap-2">{[...new Set(sampleRows.map(v=>v.category))].map(v=><button key={v} type="button" onClick={()=>toggle(sampleCategory,v,setSampleCategory)} className={'rounded-full px-3 py-2 text-[11px] font-semibold '+(sampleCategory.includes(v)?'bg-[var(--primary-green)] text-white':'bg-[var(--bg-mint)] text-slate-700')}>{v}</button>)}</div></FilterGroup>}
{String(query.type)==='hotels' && <FilterGroup title="Star rating"><div className="space-y-1"><button type="button" onClick={()=>setHotelStars([])} aria-pressed={!hotelStars.length} className={'w-full rounded-lg px-2.5 py-2 text-left text-xs font-semibold '+(!hotelStars.length?'bg-[var(--bg-mint)] text-[var(--primary-green)] dark:bg-[var(--primary-green-dark)] dark:text-white':'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800')}>All Stars ({hotelInventory.length})</button>{([1,2,3,4,5,7] as const).map(star=>{const count=hotelInventory.filter(h=>h.stars===star).length;const selected=hotelStars.includes(star);const label=star===1?'1 Star Â· Budget':star===2?'2 Stars':star===3?'3 Stars Â· Mid-Range':star===4?'4 Stars Â· Upscale':star===5?'5 Stars Â· Luxury':'7 Stars Â· Ultra-Luxury';return count>0?<button key={star} type="button" onClick={()=>setHotelStars(selected?hotelStars.filter(v=>v!==star):[...hotelStars,star])} aria-pressed={selected} className={'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs '+(selected?'bg-[var(--bg-mint)] font-bold text-[var(--primary-green)] dark:bg-[var(--primary-green-dark)] dark:text-white':'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800')}><span>{label}</span><span>{count}</span></button>:null})}</div></FilterGroup>}
            {!sampleKind && <FilterGroup title="Maximum price"><div className="flex justify-between text-xs text-slate-600"><span>Up to</span><strong>{money(cap)}</strong></div><input aria-label="Maximum price" type="range" min={Math.min(...deals.map(d=>d.price))} max={max} step="5" value={cap} onChange={e=>setCap(Number(e.target.value))} className="mt-3 w-full accent-[var(--primary-green)]"/></FilterGroup>}
            <p className="mt-2 text-[11px] leading-5 text-slate-500">Filters apply to the indicative comparison examples shown here.</p>
          </>}
        </aside>}
        <section className="min-w-0">
          {query.type === 'hotels' ? <StayOptions query={query}/> : sampleKind ? <div><div className="mb-4"><h2 className="font-extrabold text-slate-900 dark:text-white">{sampleKind==='cars'?'Vehicle categories':sampleKind==='transfers'?'Transfer vehicle options':'Experiences in '+query.to}</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{sampleKind==='cars'?'Indicative planning ranges only Â· final live prices confirmed by QEEQ or AutoEurope':sampleKind==='transfers'?routeLabel+' · '+passengerCountForTransfer+' passenger(s)':'Activity date: '+query.out+' Â· live availability and ticket prices confirmed by Tiqets'}</p></div><div className="grid gap-4">{filteredSamples.map(item=><SampleCard key={item.id} item={item} query={query}/>)}</div><p className="mt-4 rounded-xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-3 text-xs leading-5 text-slate-700">{sampleKind==='cars'?'Daily ranges are planning estimates, not cached partner quotes. Current QEEQ and AutoEurope tracked links do not carry pickup/drop-off dates, so re-enter those details on partner checkout. Confirm vehicle class, taxes, insurance and deposit there.':sampleKind==='transfers'?'Vehicle capacities vary by supplier. The current tracked GetTransfer link does not prefill route/date; the Kiwitaxi redirect can build a route URL when dynamic tracking succeeds, but production currently falls back to its static link. Confirm route, date, passengers, luggage and fare on partner checkout.':'These are experience categories, not confirmed ticket inventory. The current Tiqets tracked link does not prefill city/date, so reselect them on Tiqets. Confirm available products, date slots and final ticket prices there.'}</p></div> : <>
            <div className="mb-4"><h2 className="font-bold text-slate-900 dark:text-white">{sampleKind ? filteredSamples.length : String(query.type)==='hotels'?filteredHotels.length:filtered.length} options to compare</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Select a provider to continue</p></div>
            {sampleKind ? <div className="mb-4 flex flex-wrap items-center gap-2">{(['Price','Rating'] as const).map(mode=><button key={mode} type="button" onClick={()=>setSampleSort(mode)} aria-pressed={sampleSort===mode} className={'rounded-lg px-3 py-2 text-xs font-bold '+(sampleSort===mode?'bg-[var(--primary-green)] text-white':'bg-white text-slate-600')}>{mode==='Price'?'Lowest Price':'Top Rated'}</button>)}</div> : String(query.type)==='hotels' ? <div className="mb-4 flex flex-wrap items-center gap-2">{(['Lowest Price','Highest Price','Top Rated','Star Rating'] as const).map(mode=><button key={mode} type="button" onClick={()=>setHotelSort(mode)} aria-pressed={hotelSort===mode} className={'rounded-lg px-3 py-2 text-xs font-bold '+(hotelSort===mode?'bg-[var(--primary-green)] text-white':'bg-white text-slate-600 hover:bg-[var(--bg-mint)] dark:bg-slate-800 dark:text-slate-200')}>{mode}</button>)}</div> : <div className="mb-4 flex gap-2">{(['Best','Cheapest','Fastest'] as SortMode[]).map(v=><button key={v} onClick={()=>setSort(v)} className={'rounded-lg px-3 py-2 text-xs font-bold '+(sort===v?'bg-[var(--primary-green)] text-white':'bg-white text-slate-600 hover:bg-[var(--bg-mint)]')}>{v}</button>)}</div>}
            <div className="space-y-3">{sampleKind ? (filteredSamples.length ? filteredSamples.map(item=><SampleCard key={item.id} item={item} query={query}/>) : <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">No listings match these filters. Reset filters to see all examples.</div>) : String(query.type)==='hotels' ? (filteredHotels.length ? filteredHotels.map(hotel=><HotelCard key={hotel.id} hotel={hotel} query={query}/>) : <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">No hotels match this star filter. Choose All Stars to see every sample.</div>) : (filtered.length?filtered.map(deal=><OfferCard key={deal.id} deal={deal}/>):<div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">No offers match these filters. Reset your filters to see all options.</div>)}</div>

            <div className="mt-5 rounded-xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-4 text-xs leading-5 text-slate-700 dark:border-[var(--primary-green)] dark:bg-[var(--primary-green-dark)] dark:text-white">{sampleKind ? 'Illustrative partner rates - click to verify live availability. Car, tour and transfer listings, ratings, durations, capacities and prices are generated examples, not live inventory or confirmed bookings. Verify final terms and availability with the linked partner.' : String(query.type)==='hotels'?'Compare live room rates with Trexifly partner sites. Choose a provider to check current property availability, room details, taxes and final prices before booking.':'Trexifly currently displays illustrative comparison estimates, not live inventory. These are not guaranteed fares, room rates or vehicle availability. Confirm the final price, taxes, terms and availability with the booking provider before paying.'}</div>
          </>}
        </section>
      </div>}
    </div>
    {isStayOrTransferSearch && <TrexiflySearchLoader active={showCategoryLoader} resultsBrandAssets label={baseQuery.type === 'hotels' ? 'Finding your stay options' : 'Finding airport transfer options'} />}
  </div>
}
