import { useState } from 'react'
import { Link } from 'react-router'
import { imgFallback } from '../lib/imageFallback'

type GalleryImage = { src: string; alt: string }
type Package = { title: string; price: string; includes: string[]; popular?: boolean; cover: GalleryImage; gallery: GalleryImage[] }
const image = (source: string, alt: string): GalleryImage => ({ src: source, alt })
const whatsapp = (name: string) => `https://wa.me/923244921494?text=${encodeURIComponent(`Hello Trexifly, I would like today's rate and booking details for: ${name}. Please share availability, inclusions and final price.`)}`

const umrahPackages: Package[] = [
  { title: '14-Day Economy Umrah Package', price: 'Starting from PKR 215,000 / person', includes: ['Umrah Visa', 'Return air ticket (LHE / ISB / KHI)', 'Shuttle service', 'Hotels in Makkah & Madinah', '24/7 ground assistance'], cover: image('/images/tours/kaaba-makkah.jpg', 'Masjid al-Haram and the Kaaba in Makkah'), gallery: [image('/images/tours/kaaba-makkah.jpg', 'Masjid al-Haram and the Kaaba'), image('/images/tours/masjid-nabawi.jpg', 'Masjid an-Nabawi in Madinah'), image('/images/tours/makkah-clock-tower.jpg', 'Makkah Clock Tower hotel district')] },
  { title: '21-Day Executive Family Umrah Package', price: 'Starting from PKR 285,000 / person', popular: true, includes: ['Walking-distance hotels (300m–500m from Haram)', 'Direct flights', 'Private GMC / luxury transport', 'Ziyarat tours'], cover: image('/images/tours/masjid-nabawi.jpg', 'Green dome and courtyard of Masjid an-Nabawi'), gallery: [image('/images/tours/masjid-nabawi.jpg', 'Masjid an-Nabawi courtyard'), image('/images/tours/kaaba-makkah.jpg', 'Masjid al-Haram in Makkah'), image('/images/tours/makkah-clock-tower.jpg', 'Makkah Clock Tower hotel district')] },
  { title: '5-Star VIP Haram-View Umrah / Custom Hajj', price: 'Custom quote (PKR / USD)', includes: ['5-star Clock Tower / Haram-view hotels', 'Breakfast buffet', 'VIP private chauffeur', 'Custom group discounts'], cover: image('/images/tours/makkah-clock-tower.jpg', 'Makkah Clock Tower and hotel district'), gallery: [image('/images/tours/makkah-clock-tower.jpg', 'Makkah Clock Tower hotels'), image('/images/tours/kaaba-makkah.jpg', 'Masjid al-Haram'), image('/images/tours/masjid-nabawi.jpg', 'Masjid an-Nabawi')] },
]
const pakistanTours: Package[] = [
  { title: '5-Day Hunza & Attabad Lake Adventure', price: 'From PKR 48,000 / person', includes: ['Baltit & Altit Forts', 'Attabad Lake boating', 'Khunjerab Pass', 'Deluxe valley-view hotels & daily breakfast'], cover: image('/images/tours/hunza-valley.jpg', 'Hunza Valley mountain scenery'), gallery: [image('/images/tours/hunza-valley.jpg', 'Hunza Valley and Karakoram mountains'), image('/images/tours/attabad-lake.jpg', 'Attabad Lake turquoise water'), image('/images/tours/hunza-lake.jpg', 'Attabad Lake mountain panorama')] },
  { title: '6-Day Skardu, Shangrila & Deosai Plains', price: 'From PKR 58,000 / person', includes: ['Upper & Lower Kachura Lakes', 'Shigar Fort', 'Deosai National Park', 'By-air (PIA) or luxury road transport option'], cover: image('/images/tours/skardu-shangrila.jpg', 'Skardu Shangrila Lake and mountain landscape'), gallery: [image('/images/tours/skardu-shangrila.jpg', 'Shangrila Lake in Skardu'), image('/images/tours/skardu-lake.jpg', 'Upper Kachura Lake and surrounding mountains'), image('/images/tours/deosai-plateau.jpg', 'Deosai high mountain plateau scenery')] },
  { title: '3-Day Swat, Malam Jabba & Kalam Valley', price: 'From PKR 24,500 / person', includes: ['Malam Jabba chairlift', 'Mahodand Lake', 'Bahrain & Fizagat', 'Weekend family getaway from Lahore / Islamabad'], cover: image('/images/tours/swat-valley.jpg', 'Swat Valley green mountain scenery'), gallery: [image('/images/tours/swat-valley.jpg', 'Swat Valley mountain landscape'), image('/images/tours/kalam-river.jpg', 'Kalam river and mountain landscape'), image('/images/tours/malam-jabba.jpg', 'Malam Jabba ski resort and mountain scenery')] },
]

function PhotoGallery({ images, label }: { images: GalleryImage[]; label: string }) {
  const [active, setActive] = useState<number | null>(null)
  return <>
    <div className="relative overflow-hidden rounded-2xl bg-slate-200">
      <img src={images[0].src} alt={images[0].alt} onError={imgFallback} className="h-48 w-full object-cover transition duration-500 hover:scale-[1.03]" loading="lazy" decoding="async" />
      <button type="button" onClick={() => setActive(0)} className="absolute bottom-3 right-3 rounded-full border border-white/70 bg-[var(--primary-green)] px-4 py-2 text-xs font-bold text-white shadow-lg">View {images.length} photos</button>
    </div>
    <div className="mt-2 grid grid-cols-3 gap-2">{images.slice(1).map((item, index) => <button type="button" key={item.src} onClick={() => setActive(index + 1)} className="overflow-hidden rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary-green)]"><img src={item.src} alt={item.alt} onError={imgFallback} className="h-16 w-full object-cover sm:h-20" loading="lazy" decoding="async" /></button>)}</div>
    {active !== null && <div role="dialog" aria-modal="true" aria-label={`${label} photo gallery`} className="fixed inset-0 z-[250] flex items-center justify-center bg-black/90 p-4" onClick={() => setActive(null)}>
      <button type="button" aria-label="Close gallery" onClick={() => setActive(null)} className="absolute right-5 top-5 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-900">Close ✕</button>
      <button type="button" aria-label="Previous photo" onClick={event => { event.stopPropagation(); setActive((active + images.length - 1) % images.length) }} className="absolute left-3 rounded-full bg-white/90 px-4 py-3 font-black text-slate-900 sm:left-8">‹</button>
      <figure className="w-full max-w-5xl" onClick={event => event.stopPropagation()}><img src={images[active].src.replace('w=1400', 'w=2000')} alt={images[active].alt} onError={imgFallback} className="mx-auto max-h-[78vh] w-full rounded-xl object-contain"/><figcaption className="mt-3 text-center text-sm font-semibold text-white">{images[active].alt} · {active + 1} / {images.length}</figcaption></figure>
      <button type="button" aria-label="Next photo" onClick={event => { event.stopPropagation(); setActive((active + 1) % images.length) }} className="absolute right-3 rounded-full bg-white/90 px-4 py-3 font-black text-slate-900 sm:right-8">›</button>
    </div>}
  </>
}

function PackageCards({ packages, cta }: { packages: Package[]; cta: string }) {
  return <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
    {packages.map((item, index) => <article key={item.title} className={`relative flex h-full flex-col overflow-hidden rounded-3xl border p-5 shadow-[0_18px_45px_rgba(10,30,60,.12)] ${index === 1 ? 'border-[var(--primary-green)] bg-[var(--primary-green-dark)] text-white' : index === 2 ? 'border-[var(--primary-green)] bg-[var(--primary-green-dark)] text-white' : 'border-[var(--primary-green)] bg-[var(--primary-green-dark)] text-white'}`}>
      {item.popular && <span className="absolute right-8 top-8 z-10 rounded-full bg-[var(--primary-green)] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.12em] text-white">Most Popular</span>}
      <PhotoGallery images={item.gallery} label={item.title} />
      <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[.2em] text-[var(--accent-gold)]">{index === 2 ? 'Premium / tailor-made' : 'Trexifly Pakistan collection'}</p>
      <h3 className="mt-3 min-h-[3.5rem] pr-2 text-xl font-extrabold leading-snug">{item.title}</h3>
      <p className="mt-4 text-lg font-black text-[#FFD27A]">{item.price}</p>
      <div className="my-5 h-px bg-white/20" />
      <p className="text-[10px] font-bold uppercase tracking-[.16em] text-white">Package includes</p>
      <ul className="mt-3 flex-1 space-y-2.5 text-sm leading-5 text-white/90">{item.includes.map(line => <li key={line} className="flex gap-2"><span className="mt-0.5 text-[#FFD27A]">✓</span><span>{line}</span></li>)}</ul>
      <a href={whatsapp(item.title)} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--primary-green)] px-4 py-3 text-center text-sm font-extrabold text-white shadow-lg shadow-black/15 transition hover:bg-[var(--primary-green-dark)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{cta}</a>
      <p className="mt-3 text-center text-[10px] leading-4 text-white/65">Rates and availability are confirmed by our travel team before booking.</p>
    </article>)}
  </div>
}

function DestinationStrip({ packages, forestCard = false }: { packages: Package[]; forestCard?: boolean }) {
  return <section aria-label="Destination photo gallery" className={(forestCard ? 'destination-photo-highlights ' : '') + 'mb-8 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6'}><div className="mb-4"><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[var(--primary-green)] [html[data-theme=dark]_&]:!text-white">Photo highlights</p><h2 className="mt-1 text-xl font-black text-[var(--text-dark)] [html[data-theme=dark]_&]:!text-white">Explore the destinations</h2></div><div className="grid gap-3 sm:grid-cols-3">{packages.map(item => <div key={item.title} className="group relative overflow-hidden rounded-xl"><img src={item.cover.src} alt={item.cover.alt} onError={imgFallback} loading="lazy" className="h-36 w-full object-cover transition duration-500 group-hover:scale-105"/><span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-8 text-xs font-bold text-white">{item.title.split(' ').slice(1, 4).join(' ')}</span></div>)}</div></section>
}

function OfferingTrustBadges() {
  return <div className="offering-trust-badges mb-7 grid gap-3 sm:grid-cols-3">{[['Trusted local support', 'A travel team to confirm your itinerary and dates'], ['Clear package details', 'Review inclusions before you confirm'], ['WhatsApp booking help', 'Ask for availability and a final quotation']].map(([title, detail]) => <div key={title} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center shadow-sm"><strong className="block text-sm text-[var(--text-dark)]">{title}</strong><span className="mt-1 block text-xs text-slate-500">{detail}</span></div>)}</div>
}

function OfferingSection({ kind }: { kind: 'umrah' | 'tours' }) {
  const isUmrah = kind === 'umrah'
  const packages = isUmrah ? umrahPackages : pakistanTours
  return <section className="bg-[var(--bg-mint)] py-12 sm:py-16">
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
      <div className="mx-auto mb-8 max-w-3xl text-center"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[var(--primary-green)]">{isUmrah ? 'Faith-led journeys' : 'Discover Pakistan'}</p><h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--text-dark)] sm:text-4xl">{isUmrah ? 'Umrah & Hajj Packages' : 'Pakistan Northern Areas Tours'}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{isUmrah ? 'Choose an economy, family or VIP journey. Contact our team for current dates, airline options and confirmed package rates.' : 'Explore Hunza, Skardu and Swat with family-friendly itineraries. Ask our team to customize transport, hotels and travel dates.'}</p></div>
      <DestinationStrip packages={packages} />
      <PackageCards packages={packages} cta={isUmrah ? "Get Today's Rate on WhatsApp" : 'Customize & Book on WhatsApp'} />
      <div className="mt-6 text-center"><Link to={isUmrah ? '/umrah' : '/pakistan-tours'} className="inline-flex items-center rounded-full border border-[var(--primary-green)] px-5 py-2.5 text-sm font-bold text-[var(--primary-green)] transition hover:bg-[var(--primary-green)] hover:text-white">View all {isUmrah ? 'Umrah & Hajj packages' : 'Northern Areas tours'} →</Link></div>
    </div>
  </section>
}
export function PakistanOfferingsHome() { return <><OfferingSection kind="umrah"/><OfferingSection kind="tours"/></> }
export function UmrahPage() {
 return <main className="min-h-[70vh] bg-[var(--bg-mint)] pb-16 pt-12"><div className="mx-auto max-w-[1280px] px-4 sm:px-6"><div className="mb-8 overflow-hidden rounded-3xl bg-[var(--primary-green-dark)] px-6 py-10 text-white shadow-xl sm:px-10"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#FFD27A]">Trexifly pilgrimage travel</p><h1 className="mt-3 max-w-3xl text-3xl font-black sm:text-5xl">Umrah & Hajj Packages</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-white">Economy, executive family and VIP Haram-view options for travellers departing from Pakistan. Contact us for today's rate and a tailored itinerary.</p></div><OfferingTrustBadges/><DestinationStrip packages={umrahPackages} forestCard/><PackageCards packages={umrahPackages} cta="Get Today's Rate on WhatsApp"/><p className="mt-6 rounded-2xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-4 text-xs leading-5 text-[var(--text-dark)]">Prices are starting indications, not confirmed quotations. Visa eligibility, airline schedules, hotel distance, transport, taxes and availability must be reconfirmed for your travel dates. Hajj arrangements are subject to official quotas, approvals and applicable regulations.</p></div></main>
}
export function PakistanToursPage() {
 return <main className="min-h-[70vh] bg-[var(--bg-mint)] pb-16 pt-12"><div className="mx-auto max-w-[1280px] px-4 sm:px-6"><div className="mb-8 overflow-hidden rounded-3xl bg-[var(--primary-green-dark)] px-6 py-10 text-white shadow-xl sm:px-10"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#FFD27A]">Explore the mountains of Pakistan</p><h1 className="mt-3 max-w-3xl text-3xl font-black sm:text-5xl">Pakistan Northern Areas Tours</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-white">Discover Hunza, Attabad Lake, Skardu, Deosai and Swat. Choose a sample itinerary and customize your trip with our team on WhatsApp.</p></div><OfferingTrustBadges/><DestinationStrip packages={pakistanTours} forestCard/><PackageCards packages={pakistanTours} cta="Customize & Book on WhatsApp"/><p className="mt-6 rounded-2xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-4 text-xs leading-5 text-[var(--text-dark)]">Tour rates are indicative starting prices, not live quotes. Road access, weather, park entry, boating, chairlift operations, flight schedules, hotel availability and final inclusions are confirmed for the selected dates.</p></div></main>
}
