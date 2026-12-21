import { useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { SearchWidget } from '../components/SearchWidget'
import { isoIn } from '../lib/data'
import { buildWhiteLabelSearchCode } from '../lib/whiteLabel'
import { Icon } from '../components/Icons'
import { getAffiliatePartners } from '../lib/affiliates'
import { imgFallback } from '../lib/imageFallback'
import { PromoDeals } from '../components/PromoDeals'

type HomeTab = 'hotels' | 'flights' | 'transfers'
const stays = [
  ['Lahore', 'Pakistan', '/images/destinations/lahore.webp'],
  ['Islamabad', 'Pakistan', '/images/destinations/islamabad.webp'],
  ['Murree', 'Pakistan', 'photo-1510798831971-661eb04b3739'],
  ['Hunza', 'Pakistan', 'photo-1612128952123-88ed13410495'],
  ['Dubai', 'United Arab Emirates', 'photo-1721804222945-e443900b382a'],
  ['Makkah', 'Saudi Arabia', '/images/destinations/makkah.webp'],
] as const
const flights = [
  ['Dubai', 'DXB', 'United Arab Emirates', 'photo-1512453979798-5ea266f8880c'],
  ['Jeddah', 'JED', 'Saudi Arabia', 'photo-1524231757912-21f4fe3a7200'],
  ['Dammam', 'DMM', 'Saudi Arabia', '/images/destinations/dammam.webp'],
  ['Muscat', 'MCT', 'Oman', 'photo-1510414842594-a61c69b5ae57'],
  ['Baku', 'GYD', 'Azerbaijan', 'photo-1596306499398-8d88944a5ec4'],
  ['London', 'LHR', 'United Kingdom', 'photo-1513635269975-59663e0ac1ad'],
] as const
const photo = (id: string, width = 800) => id.startsWith('/') ? id : 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + width + '&h=' + Math.round(width * 9 / 16) + '&q=80'
const photoSrcSet = (id: string) => id.startsWith('/') ? undefined : [480, 800, 1200].map(width => photo(id, width) + ' ' + width + 'w').join(', ')

const homeFaq = [
  { question: 'What can I compare on Trexifly?', answer: 'Trexifly helps you explore and compare flight, accommodation, car rental, activity and airport transfer options in one place. The services and availability shown depend on the selected destination, dates and partner inventory.' },
  { question: 'Does Trexifly sell tickets or confirm bookings?', answer: 'No. Trexifly is a travel discovery and metasearch platform. When you choose an option, you continue to the independent airline, hotel, rental or travel provider to confirm availability, final price, payment and booking conditions.' },
  { question: 'Are the prices shown on Trexifly guaranteed?', answer: 'Prices and availability can change and may be indicative until the provider confirms them. Always review the final price, taxes, fees and conditions on the provider website before payment.' },
  { question: 'How should I compare baggage, cancellation and refund rules?', answer: 'Compare the exact fare or property terms, including checked and cabin baggage, change fees, cancellation deadlines, refund eligibility, taxes and payment charges. These rules are set by the provider and can differ between offers.' },
  { question: 'Does using an affiliate link cost me extra?', answer: 'Trexifly may earn a commission from qualifying partner referrals. This does not add a Trexifly booking fee, and the independent provider controls the final price and booking terms.' },
] as const

export function Home() {
  const [params] = useSearchParams()
  useEffect(() => {
    const id = 'trexifly-home-faq-schema'
    const script = document.createElement('script')
    script.id = id
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: homeFaq.map(item => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })) })
    document.getElementById(id)?.remove()
    document.head.appendChild(script)
    return () => { script.remove() }
  }, [])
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
    query.set('marker', '806576')
    window.location.assign('/results?' + query.toString())
  }
  const chooseStay = (name: string) => {
    window.dispatchEvent(new CustomEvent('trexifly:select-destination', { detail: { destination: name + (name === 'Makkah' ? ', Saudi Arabia' : '') } }))
    document.getElementById('search-widget')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  return <div className="home-page min-h-screen bg-[var(--bg-mint)] [html[data-theme=dark]_#main_&_.trexifly-promo-deals_h2]:!text-[var(--primary-green-dark)] [html[data-theme=dark]_#main_&_.trexifly-guest-toggle]:!text-[var(--text-dark)] [html[data-theme=dark]_body:has(&)_#root>header_a]:!text-white [body:has(&)_#root>header_.trexifly-whatsapp-link]:!text-[var(--primary-green-dark)] [html[data-theme=dark]_body:has(&)_#root>header_.trexifly-whatsapp-link]:!text-[var(--primary-green-dark)]">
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
      <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[.14em] text-[var(--primary-green)] [html[data-theme=dark]_&]:text-white">{active === 'flights' ? 'Popular routes' : active === 'transfers' ? 'Choose a vehicle' : 'Popular destinations'}</p><h2 className="mt-1 text-xl font-extrabold text-[var(--text-dark)] [html[data-theme=dark]_&]:text-white sm:text-2xl">{active === 'flights' ? 'Flights from Lahore' : active === 'transfers' ? 'Airport transfer options' : 'Explore stays'}</h2></div>
      {active === 'hotels' && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{stays.map(([name,country,img]) => <button key={name} type="button" onClick={() => chooseStay(name)} className="trexifly-destination-card group overflow-hidden rounded-2xl border bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><img src={photo(img)} srcSet={photoSrcSet(img)} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt={name + ', ' + country + ' destination'} width={1200} height={675} loading="lazy" decoding="async" onError={name === 'Makkah' ? (event) => { const image = event.currentTarget; if (image.dataset.fallbackStep === 'jpg') { image.dataset.fallbackStep = 'art'; image.src = '/destination-fallback.svg' } else { image.dataset.fallbackStep = 'jpg'; image.src = '/images/tours/kaaba-makkah.jpg' } } : imgFallback} className="trexifly-destination-photo w-full object-cover" /><span className="block p-4"><strong className="block text-base text-[var(--text-dark)]">{name}</strong><span className="mt-1 block text-xs text-[var(--text-muted)]">{country}</span><span className="mt-3 inline-flex rounded-lg bg-[var(--accent-gold)] px-4 py-2.5 text-sm font-bold text-[#0D3829] transition hover:bg-[var(--accent-gold-hover)]">Book Now</span></span></button>)}</div>}
      {active === 'flights' && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{flights.map(([name,code,country,img]) => <button key={code} type="button" onClick={() => chooseFlight(name,code)} className="trexifly-destination-card group overflow-hidden rounded-2xl border bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><img src={photo(img)} srcSet={photoSrcSet(img)} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt={name + ' (' + code + '), ' + country + ' destination'} width={1200} height={675} loading="lazy" decoding="async" onError={imgFallback} className="trexifly-destination-photo w-full object-cover" /><span className="block p-4"><span className="flex items-center justify-between gap-2"><strong className="text-base text-[var(--text-dark)]">{name}</strong><span className="rounded-full bg-[var(--bg-mint)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary-green)]">{code}</span></span><span className="mt-1 block text-xs text-[var(--text-muted)]">From Lahore Â· {country}</span><span className="mt-3 inline-flex rounded-lg bg-[var(--accent-gold)] px-4 py-2.5 text-sm font-bold text-[#0D3829] transition hover:bg-[var(--accent-gold-hover)]">Search live flights â†’</span></span></button>)}</div>}
      {active === 'transfers' && <><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{transferVehicles.map(vehicle => <article key={vehicle.title} className="trexifly-destination-card overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><Link to="/?tab=transfers#search-widget"><div className="grid aspect-video place-items-center overflow-hidden bg-[var(--bg-mint)] p-3"><img src={vehicle.image} alt={vehicle.title + ' airport transfer vehicle'} loading="lazy" decoding="async" onError={imgFallback} className="size-full object-contain" /></div><div className="px-4 pt-4"><strong className="block text-base text-[var(--text-dark)]">{vehicle.title}</strong><span className="mt-1 block text-xs text-[var(--text-muted)]">{vehicle.subtitle}</span><span className="mt-2 block text-sm font-extrabold text-[var(--primary-green)]">{vehicle.fare}</span><span className="mt-1 block text-[10px] text-[var(--text-muted)]">Indicative only - provider confirms final fare</span></div></Link><div className="grid grid-cols-3 gap-1.5 p-3 pt-2">{transferPartners.map(partner => <a key={partner.id} href={partner.url} target="_blank" rel="noopener noreferrer sponsored" data-affiliate-partner={partner.id} className="rounded-lg bg-[var(--accent-gold)] px-1.5 py-2 text-center text-[10px] font-bold text-[#0D3829] transition hover:bg-[var(--accent-gold-hover)]">{partner.name.replace('.com','')}</a>)}</div></article>)}</div><p className="mt-4 rounded-xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-3 text-xs leading-5 text-[var(--text-muted)]">Fare ranges are planning estimates in USD per route, not live quotes. Vehicle model and exact luggage capacity vary by city and supplier; confirm details and final price with the provider.</p></>}
    </section>
    <PromoDeals />
    <section aria-labelledby="why-choose-title" className="trexifly-why-section bg-white py-10 sm:py-12 [html[data-theme=dark]_#main_.home-page_&]:!bg-[var(--primary-green-dark)]">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.14em] text-[var(--primary-green)] [html[data-theme=dark]_#main_.home-page_&]:!text-white">Travel with clarity</p><h2 id="why-choose-title" className="mt-1 text-2xl font-extrabold [html[data-theme=dark]_#main_.home-page_&]:!text-white">Why choose Trexifly</h2></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="trexifly-benefit-card rounded-2xl border border-[var(--border-light)] bg-white p-5"><Icon name="shieldCheck" className="size-7 text-[var(--primary-green)]" /><h3 className="mt-3 font-bold text-[var(--primary-green-dark)]">Trusted travel partners</h3><p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Explore offers from travel providers with verified partner links.</p></article>
          <article className="trexifly-benefit-card rounded-2xl border border-[var(--border-light)] bg-white p-5"><Icon name="search" className="size-7 text-[var(--primary-green)]" /><h3 className="mt-3 font-bold text-[var(--primary-green-dark)]">Compare in one place</h3><p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Review available travel options together before choosing.</p></article>
          <article className="trexifly-benefit-card rounded-2xl border border-[var(--border-light)] bg-white p-5"><Icon name="check" className="size-7 text-[var(--primary-green)]" /><h3 className="mt-3 font-bold text-[var(--primary-green-dark)]">Clear booking handoff</h3><p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Complete bookings directly with the selected provider.</p></article>
          <article className="trexifly-benefit-card rounded-2xl border border-[var(--border-light)] bg-white p-5"><Icon name="whatsapp" className="size-7 text-[var(--primary-green)]" /><h3 className="mt-3 font-bold text-[var(--primary-green-dark)]">Local support on WhatsApp</h3><p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Message our local team when you need help or have a question.</p></article>
        </div>
      </div>
    </section>
    <section aria-labelledby="services-title" className="trexifly-services-section bg-[var(--bg-mint)] py-10 sm:py-12">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.14em] text-[var(--primary-green)] [html[data-theme=dark]_&]:text-white">Explore more</p><h2 id="services-title" className="mt-1 text-2xl font-extrabold text-[var(--primary-green-dark)] [html[data-theme=dark]_&]:text-white">Travel services & resources</h2></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/umrah" className="trexifly-service-card group rounded-2xl border border-[var(--border-light)] bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary-green)]"><Icon name="compass" className="size-7 text-[var(--primary-green)]" /><h3 className="mt-3 font-bold text-[var(--primary-green-dark)]">Umrah & Hajj</h3><p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Explore pilgrimage packages and travel details.</p></Link>
          <Link to="/pakistan-tours" className="trexifly-service-card group rounded-2xl border border-[var(--border-light)] bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary-green)]"><Icon name="mapPin" className="size-7 text-[var(--primary-green)]" /><h3 className="mt-3 font-bold text-[var(--primary-green-dark)]">Northern Pakistan Tours</h3><p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Discover guided trips across northern destinations.</p></Link>
          <Link to="/my-trips" className="trexifly-service-card group rounded-2xl border border-[var(--border-light)] bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary-green)]"><Icon name="calendar" className="size-7 text-[var(--primary-green)]" /><h3 className="mt-3 font-bold text-[var(--primary-green-dark)]">My Trips</h3><p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Open your saved trip and booking information.</p></Link>
          <Link to="/guides" className="trexifly-service-card group rounded-2xl border border-[var(--border-light)] bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary-green)]"><Icon name="globe" className="size-7 text-[var(--primary-green)]" /><h3 className="mt-3 font-bold text-[var(--primary-green-dark)]">Travel Guides</h3><p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Read practical destination and route advice.</p></Link>
        </div>
      </div>
    </section>
    <section aria-labelledby="home-faq-title" className="trexifly-home-faq-section bg-white py-10 sm:py-12 [html[data-theme=dark]_#main_.home-page_&]:!bg-[var(--primary-green-dark)]">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[.14em] text-[var(--primary-green)] [html[data-theme=dark]_#main_.home-page_&]:!text-white">Helpful answers</p><h2 id="home-faq-title" className="mt-1 text-2xl font-extrabold text-[var(--primary-green-dark)] [html[data-theme=dark]_#main_.home-page_&]:!text-white">Frequently asked questions about travel comparison</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text-muted)] [html[data-theme=dark]_#main_.home-page_&]:!text-[#D6E4DD]">Understand how comparison, partner bookings, prices and travel conditions work before you choose.</p></div>
        <div className="mx-auto max-w-4xl divide-y divide-[var(--border-light)] rounded-2xl border border-[var(--border-light)] bg-white px-4 sm:px-6 [html[data-theme=dark]_#main_.home-page_&]:!bg-[#14251F]">
          {homeFaq.map((item, index) => <details key={item.question} className="group py-4" open={index === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-bold text-[var(--primary-green-dark)] marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary-green)] [html[data-theme=dark]_#main_.home-page_&]:!text-white"><span>{item.question}</span><span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--bg-mint)] text-lg leading-none text-[var(--primary-green-dark)] transition group-open:rotate-45">+</span></summary>
            <p className="mt-3 max-w-3xl pr-8 text-sm leading-7 text-[var(--text-muted)] [html[data-theme=dark]_#main_.home-page_&]:!text-[#D6E4DD]">{item.answer}</p>
          </details>)}
        </div>
      </div>
    </section>
    <section aria-labelledby="b2b-desk-title" className="trexifly-b2b-section bg-[var(--bg-mint)] py-10 sm:py-12">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-5 rounded-2xl border border-[var(--border-light)] bg-[var(--bg-mint)] px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.14em] text-[var(--primary-green)]">For travel professionals</p><h2 id="b2b-desk-title" className="mt-1 text-2xl font-extrabold text-[var(--primary-green-dark)]">Trexifly B2B Travel Desk</h2><p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">A direct contact point for travel agents and companies seeking flight, stay and transfer options.</p><p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">Contact our team to discuss partner enquiries and booking handoffs; no online B2B booking form is provided here.</p></div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:min-w-[220px]"><a href="https://wa.me/923244921494" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--accent-gold)] px-5 py-3 text-sm font-bold text-[var(--primary-green-dark)] transition hover:bg-[var(--accent-gold-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--primary-green)]">WhatsApp Us</a><a href="mailto:info@trexifly.com" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--primary-green)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--primary-green-dark)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-gold)]">Email info@trexifly.com</a></div>
      </div>
    </section>
  </div>
}
