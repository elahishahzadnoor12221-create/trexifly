import { useState } from 'react'
import { Link } from 'react-router'
import { imgFallback } from '../lib/imageFallback'

type GalleryImage = { src: string; alt: string }
type Package = { title: string; price: string; includes: string[]; popular?: boolean; cover: GalleryImage; gallery: GalleryImage[] }
const image = (source: string, alt: string): GalleryImage => ({ src: source.startsWith('https://') ? source : `https://images.unsplash.com/${source}?auto=format&fit=crop&w=1400&q=88`, alt })
const whatsapp = (name: string) => `https://wa.me/923244921494?text=${encodeURIComponent(`Hello Trexifly, I would like today's rate and booking details for: ${name}. Please share availability, inclusions and final price.`)}`

const umrahPackages: Package[] = [
  { title: '14-Day Economy Umrah Package', price: 'Starting from PKR 215,000 / person', includes: ['Umrah Visa', 'Return air ticket (LHE / ISB / KHI)', 'Shuttle service', 'Hotels in Makkah & Madinah', '24/7 ground assistance'], cover: image('https://static.tildacdn.net/tild3932-3637-4362-b638-663138646533/masjid3.png', 'Masjid al-Haram and the Kaaba in Makkah'), gallery: [image('https://static.tildacdn.net/tild3932-3637-4362-b638-663138646533/masjid3.png', 'Masjid al-Haram and the Kaaba'), image('https://images.unsplash.com/photo-1745775759814-9b60ed1718ed?auto=format&fit=crop&w=1400&q=85', 'Masjid an-Nabawi in Madinah'), image('https://portalcdn.spa.gov.sa/backend/original/201410/52368c23c500feca1169e7b303456192.jpeg', 'Makkah Clock Tower hotel district')] },
  { title: '21-Day Executive Family Umrah Package', price: 'Starting from PKR 285,000 / person', popular: true, includes: ['Walking-distance hotels (300m–500m from Haram)', 'Direct flights', 'Private GMC / luxury transport', 'Ziyarat tours'], cover: image('https://images.unsplash.com/photo-1745775759814-9b60ed1718ed?auto=format&fit=crop&w=1400&q=85', 'Green dome and courtyard of Masjid an-Nabawi'), gallery: [image('https://images.unsplash.com/photo-1745775759814-9b60ed1718ed?auto=format&fit=crop&w=1400&q=85', 'Masjid an-Nabawi courtyard'), image('https://static.tildacdn.net/tild3932-3637-4362-b638-663138646533/masjid3.png', 'Masjid al-Haram in Makkah'), image('https://portalcdn.spa.gov.sa/backend/original/201410/52368c23c500feca1169e7b303456192.jpeg', 'Makkah Clock Tower hotel district')] },
  { title: '5-Star VIP Haram-View Umrah / Custom Hajj', price: 'Custom quote (PKR / USD)', includes: ['5-star Clock Tower / Haram-view hotels', 'Breakfast buffet', 'VIP private chauffeur', 'Custom group discounts'], cover: image('https://portalcdn.spa.gov.sa/backend/original/201410/52368c23c500feca1169e7b303456192.jpeg', 'Makkah Clock Tower and hotel district'), gallery: [image('https://portalcdn.spa.gov.sa/backend/original/201410/52368c23c500feca1169e7b303456192.jpeg', 'Makkah Clock Tower hotels'), image('https://static.tildacdn.net/tild3932-3637-4362-b638-663138646533/masjid3.png', 'Masjid al-Haram'), image('https://images.unsplash.com/photo-1745775759814-9b60ed1718ed?auto=format&fit=crop&w=1400&q=85', 'Masjid an-Nabawi')] },
]
const pakistanTours: Package[] = [
  { title: '5-Day Hunza & Attabad Lake Adventure', price: 'From PKR 48,000 / person', includes: ['Baltit & Altit Forts', 'Attabad Lake boating', 'Khunjerab Pass', 'Deluxe valley-view hotels & daily breakfast'], cover: image('photo-1612128952123-88ed13410495', 'Hunza Valley mountain scenery'), gallery: [image('photo-1612128952123-88ed13410495', 'Hunza Valley and Karakoram mountains'), image('https://media.traveler.es/photos/61376bfbccdecaa3de67101d/master/w_1600%2Cc_limit/147152.jpg', 'Attabad Lake turquoise water'), image('https://upload.wikimedia.org/wikipedia/commons/d/d0/The_Land_of_Giants%2C_Deosai.jpg', 'Mountain valley landscape in northern Pakistan')] },
  { title: '6-Day Skardu, Shangrila & Deosai Plains', price: 'From PKR 58,000 / person', includes: ['Upper & Lower Kachura Lakes', 'Shigar Fort', 'Deosai National Park', 'By-air (PIA) or luxury road transport option'], cover: image('https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Shangrila_Resorts.jpg/800px-Shangrila_Resorts.jpg', 'Skardu mountain and lake landscape'), gallery: [image('https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Shangrila_Resorts.jpg/800px-Shangrila_Resorts.jpg', 'Skardu valley landscape'), image('https://upload.wikimedia.org/wikipedia/commons/d/d0/The_Land_of_Giants%2C_Deosai.jpg', 'High mountain plateau scenery'), image('https://upload.wikimedia.org/wikipedia/commons/b/bb/River_-_Swat_Valley_-_Pakistan.jpg', 'Alpine lake and mountain scenery')] },
  { title: '3-Day Swat, Malam Jabba & Kalam Valley', price: 'From PKR 24,500 / person', includes: ['Malam Jabba chairlift', 'Mahodand Lake', 'Bahrain & Fizagat', 'Weekend family getaway from Lahore / Islamabad'], cover: image('https://upload.wikimedia.org/wikipedia/commons/b/bb/River_-_Swat_Valley_-_Pakistan.jpg', 'Swat Valley green mountain scenery'), gallery: [image('https://upload.wikimedia.org/wikipedia/commons/b/bb/River_-_Swat_Valley_-_Pakistan.jpg', 'Swat Valley mountain landscape'), image('https://upload.wikimedia.org/wikipedia/commons/b/bb/River_-_Swat_Valley_-_Pakistan.jpg', 'Kalam alpine lake landscape'), image('https://upload.wikimedia.org/wikipedia/commons/d/d0/The_Land_of_Giants%2C_Deosai.jpg', 'Malam Jabba mountain scenery')] },
]

function PhotoGallery({ images, label }: { images: GalleryImage[]; label: string }) {
  const [active, setActive] = useState<number | null>(null)
  return <>
    <div className="relative overflow-hidden rounded-2xl bg-slate-200">
      <img src={images[0].src} alt={images[0].alt} onError={imgFallback} className="h-48 w-full object-cover transition duration-500 hover:scale-[1.03]" loading="lazy" />
      <button type="button" onClick={() => setActive(0)} className="absolute bottom-3 right-3 rounded-full border border-white/70 bg-slate-950/75 px-4 py-2 text-xs font-bold text-white shadow-lg">View {images.length} photos</button>
    </div>
    <div className="mt-2 grid grid-cols-3 gap-2">{images.slice(1).map((item, index) => <button type="button" key={item.src} onClick={() => setActive(index + 1)} className="overflow-hidden rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500"><img src={item.src} alt={item.alt} onError={imgFallback} className="h-16 w-full object-cover sm:h-20" loading="lazy" /></button>)}</div>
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
    {packages.map((item, index) => <article key={item.title} className={`relative flex h-full flex-col overflow-hidden rounded-3xl border p-5 shadow-[0_18px_45px_rgba(10,30,60,.12)] ${index === 1 ? 'border-sky-300 bg-gradient-to-br from-[#102B50] via-[#173F68] to-[#23658D] text-white' : index === 2 ? 'border-amber-300 bg-gradient-to-br from-[#10233F] via-[#17385A] to-[#A85A16] text-white' : 'border-slate-200 bg-gradient-to-br from-[#0B1D35] via-[#12385C] to-[#4C9AC8] text-white'}`}>
      {item.popular && <span className="absolute right-8 top-8 z-10 rounded-full bg-[#F5B942] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.12em] text-[#172B4D]">Most Popular</span>}
      <PhotoGallery images={item.gallery} label={item.title} />
      <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[.2em] text-sky-200">{index === 2 ? 'Premium / tailor-made' : 'Trexifly Pakistan collection'}</p>
      <h3 className="mt-3 min-h-[3.5rem] pr-2 text-xl font-extrabold leading-snug">{item.title}</h3>
      <p className="mt-4 text-lg font-black text-[#FFD27A]">{item.price}</p>
      <div className="my-5 h-px bg-white/20" />
      <p className="text-[10px] font-bold uppercase tracking-[.16em] text-sky-100">Package includes</p>
      <ul className="mt-3 flex-1 space-y-2.5 text-sm leading-5 text-white/90">{item.includes.map(line => <li key={line} className="flex gap-2"><span className="mt-0.5 text-[#FFD27A]">✓</span><span>{line}</span></li>)}</ul>
      <a href={whatsapp(item.title)} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#07C369] px-4 py-3 text-center text-sm font-extrabold text-[#062B18] shadow-lg shadow-black/15 transition hover:bg-[#05A85A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{cta}</a>
      <p className="mt-3 text-center text-[10px] leading-4 text-white/65">Rates and availability are confirmed by our travel team before booking.</p>
    </article>)}
  </div>
}

function DestinationStrip({ packages }: { packages: Package[] }) {
  return <section aria-label="Destination photo gallery" className="mb-8 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"><div className="mb-4"><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#D97706]">Photo highlights</p><h2 className="mt-1 text-xl font-black text-[#102B50]">Explore the destinations</h2></div><div className="grid gap-3 sm:grid-cols-3">{packages.map(item => <div key={item.title} className="group relative overflow-hidden rounded-xl"><img src={item.cover.src} alt={item.cover.alt} onError={imgFallback} loading="lazy" className="h-36 w-full object-cover transition duration-500 group-hover:scale-105"/><span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-8 text-xs font-bold text-white">{item.title.split(' ').slice(1, 4).join(' ')}</span></div>)}</div></section>
}

function OfferingTrustBadges() {
  return <div className="offering-trust-badges mb-7 grid gap-3 sm:grid-cols-3">{[['Trusted local support', 'A travel team to confirm your itinerary and dates'], ['Clear package details', 'Review inclusions before you confirm'], ['WhatsApp booking help', 'Ask for availability and a final quotation']].map(([title, detail]) => <div key={title} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center shadow-sm"><strong className="block text-sm text-[#102B50]">{title}</strong><span className="mt-1 block text-xs text-slate-500">{detail}</span></div>)}</div>
}

function OfferingSection({ kind }: { kind: 'umrah' | 'tours' }) {
  const isUmrah = kind === 'umrah'
  const packages = isUmrah ? umrahPackages : pakistanTours
  return <section className="bg-[#F4F8FC] py-12 sm:py-16">
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
      <div className="mx-auto mb-8 max-w-3xl text-center"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#D97706]">{isUmrah ? 'Faith-led journeys' : 'Discover Pakistan'}</p><h2 className="mt-3 text-3xl font-black tracking-tight text-[#102B50] sm:text-4xl">{isUmrah ? 'Umrah & Hajj Packages' : 'Pakistan Northern Areas Tours'}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{isUmrah ? 'Choose an economy, family or VIP journey. Contact our team for current dates, airline options and confirmed package rates.' : 'Explore Hunza, Skardu and Swat with family-friendly itineraries. Ask our team to customize transport, hotels and travel dates.'}</p></div>
      <DestinationStrip packages={packages} />
      <PackageCards packages={packages} cta={isUmrah ? "Get Today's Rate on WhatsApp" : 'Customize & Book on WhatsApp'} />
      <div className="mt-6 text-center"><Link to={isUmrah ? '/umrah' : '/pakistan-tours'} className="inline-flex items-center rounded-full border border-[#173F68] px-5 py-2.5 text-sm font-bold text-[#173F68] transition hover:bg-[#173F68] hover:text-white">View all {isUmrah ? 'Umrah & Hajj packages' : 'Northern Areas tours'} →</Link></div>
    </div>
  </section>
}
export function PakistanOfferingsHome() { return <><OfferingSection kind="umrah"/><OfferingSection kind="tours"/></> }
export function UmrahPage() {
 return <main className="min-h-[70vh] bg-[#F4F8FC] pb-16 pt-12"><div className="mx-auto max-w-[1280px] px-4 sm:px-6"><div className="mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B1D35] via-[#173F68] to-[#2879A8] px-6 py-10 text-white shadow-xl sm:px-10"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#FFD27A]">Trexifly pilgrimage travel</p><h1 className="mt-3 max-w-3xl text-3xl font-black sm:text-5xl">Umrah & Hajj Packages</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-sky-100">Economy, executive family and VIP Haram-view options for travellers departing from Pakistan. Contact us for today's rate and a tailored itinerary.</p></div><OfferingTrustBadges/><DestinationStrip packages={umrahPackages}/><PackageCards packages={umrahPackages} cta="Get Today's Rate on WhatsApp"/><p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950">Prices are starting indications, not confirmed quotations. Visa eligibility, airline schedules, hotel distance, transport, taxes and availability must be reconfirmed for your travel dates. Hajj arrangements are subject to official quotas, approvals and applicable regulations.</p></div></main>
}
export function PakistanToursPage() {
 return <main className="min-h-[70vh] bg-[#F4F8FC] pb-16 pt-12"><div className="mx-auto max-w-[1280px] px-4 sm:px-6"><div className="mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B1D35] via-[#173F68] to-[#2879A8] px-6 py-10 text-white shadow-xl sm:px-10"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#FFD27A]">Explore the mountains of Pakistan</p><h1 className="mt-3 max-w-3xl text-3xl font-black sm:text-5xl">Pakistan Northern Areas Tours</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-sky-100">Discover Hunza, Attabad Lake, Skardu, Deosai and Swat. Choose a sample itinerary and customize your trip with our team on WhatsApp.</p></div><OfferingTrustBadges/><DestinationStrip packages={pakistanTours}/><PackageCards packages={pakistanTours} cta="Customize & Book on WhatsApp"/><p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950">Tour rates are indicative starting prices, not live quotes. Road access, weather, park entry, boating, chairlift operations, flight schedules, hotel availability and final inclusions are confirmed for the selected dates.</p></div></main>
}
