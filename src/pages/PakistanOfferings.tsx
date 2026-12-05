import { Link } from 'react-router'

type Package = { title: string; price: string; includes: string[]; popular?: boolean }

const whatsapp = (name: string) => `https://wa.me/923244921494?text=${encodeURIComponent(`Hello Trexifly, I would like today's rate and booking details for: ${name}. Please share availability, inclusions and final price.`)}`

const umrahPackages: Package[] = [
  { title: '14-Day Economy Umrah Package', price: 'Starting from PKR 215,000 / person', includes: ['Umrah Visa', 'Return air ticket (LHE / ISB / KHI)', 'Shuttle service', 'Hotels in Makkah & Madinah', '24/7 ground assistance'] },
  { title: '21-Day Executive Family Umrah Package', price: 'Starting from PKR 285,000 / person', popular: true, includes: ['Walking-distance hotels (300m–500m from Haram)', 'Direct flights', 'Private GMC / luxury transport', 'Ziyarat tours'] },
  { title: '5-Star VIP Haram-View Umrah / Custom Hajj', price: 'Custom quote (PKR / USD)', includes: ['5-star Clock Tower / Haram-view hotels', 'Breakfast buffet', 'VIP private chauffeur', 'Custom group discounts'] },
]

const pakistanTours: Package[] = [
  { title: '5-Day Hunza & Attabad Lake Adventure', price: 'From PKR 48,000 / person', includes: ['Baltit & Altit Forts', 'Attabad Lake boating', 'Khunjerab Pass', 'Deluxe valley-view hotels & daily breakfast'] },
  { title: '6-Day Skardu, Shangrila & Deosai Plains', price: 'From PKR 58,000 / person', includes: ['Upper & Lower Kachura Lakes', 'Shigar Fort', 'Deosai National Park', 'By-air (PIA) or luxury road transport option'] },
  { title: '3-Day Swat, Malam Jabba & Kalam Valley', price: 'From PKR 24,500 / person', includes: ['Malam Jabba chairlift', 'Mahodand Lake', 'Bahrain & Fizagat', 'Weekend family getaway from Lahore / Islamabad'] },
]

function PackageCards({ packages, cta }: { packages: Package[]; cta: string }) {
  return <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
    {packages.map((item, index) => <article key={item.title} className={`relative flex h-full flex-col overflow-hidden rounded-3xl border p-6 shadow-[0_18px_45px_rgba(10,30,60,.12)] ${index === 1 ? 'border-sky-300 bg-gradient-to-br from-[#102B50] via-[#173F68] to-[#23658D] text-white' : index === 2 ? 'border-amber-300 bg-gradient-to-br from-[#10233F] via-[#17385A] to-[#A85A16] text-white' : 'border-slate-200 bg-gradient-to-br from-[#0B1D35] via-[#12385C] to-[#4C9AC8] text-white'}`}>
      {item.popular && <span className="absolute right-4 top-4 rounded-full bg-[#F5B942] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.12em] text-[#172B4D]">Most Popular</span>}
      <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-sky-200">{index === 2 ? 'Premium / tailor-made' : 'Trexifly Pakistan collection'}</p>
      <h3 className="mt-4 min-h-[3.5rem] pr-2 text-xl font-extrabold leading-snug">{item.title}</h3>
      <p className="mt-4 text-lg font-black text-[#FFD27A]">{item.price}</p>
      <div className="my-5 h-px bg-white/20" />
      <p className="text-[10px] font-bold uppercase tracking-[.16em] text-sky-100">Package includes</p>
      <ul className="mt-3 flex-1 space-y-2.5 text-sm leading-5 text-white/90">{item.includes.map(line => <li key={line} className="flex gap-2"><span className="mt-0.5 text-[#FFD27A]">✓</span><span>{line}</span></li>)}</ul>
      <a href={whatsapp(item.title)} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#07C369] px-4 py-3 text-center text-sm font-extrabold text-[#062B18] shadow-lg shadow-black/15 transition hover:bg-[#05A85A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{cta}</a>
      <p className="mt-3 text-center text-[10px] leading-4 text-white/65">Rates and availability are confirmed by our travel team before booking.</p>
    </article>)}
  </div>
}

function OfferingTrustBadges() {
  return <div className="offering-trust-badges mb-7 grid gap-3 sm:grid-cols-3">{[['Trusted local support', 'A travel team to confirm your itinerary and dates'], ['Clear package details', 'Review inclusions before you confirm'], ['WhatsApp booking help', 'Ask for availability and a final quotation']].map(([title, detail]) => <div key={title} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center shadow-sm"><strong className="block text-sm text-[#102B50]">{title}</strong><span className="mt-1 block text-xs text-slate-500">{detail}</span></div>)}</div>
}

function OfferingSection({ kind }: { kind: 'umrah' | 'tours' }) {
  const isUmrah = kind === 'umrah'
  return <section className="bg-[#F4F8FC] py-12 sm:py-16">
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
      <div className="mx-auto mb-8 max-w-3xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#D97706]">{isUmrah ? 'Faith-led journeys' : 'Discover Pakistan'}</p>
        <h2 className="mt-3 text-3xl font-black tracking-tight text-[#102B50] sm:text-4xl">{isUmrah ? 'Umrah & Hajj Packages' : 'Pakistan Northern Areas Tours'}</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">{isUmrah ? 'Choose an economy, family or VIP journey. Contact our team for current dates, airline options and confirmed package rates.' : 'Explore Hunza, Skardu and Swat with family-friendly itineraries. Ask our team to customize transport, hotels and travel dates.'}</p>
      </div>
      <PackageCards packages={isUmrah ? umrahPackages : pakistanTours} cta={isUmrah ? "Get Today's Rate on WhatsApp" : 'Customize & Book on WhatsApp'} />
      <div className="mt-6 text-center"><Link to={isUmrah ? '/umrah' : '/pakistan-tours'} className="inline-flex items-center rounded-full border border-[#173F68] px-5 py-2.5 text-sm font-bold text-[#173F68] transition hover:bg-[#173F68] hover:text-white">View all {isUmrah ? 'Umrah & Hajj packages' : 'Northern Areas tours'} →</Link></div>
    </div>
  </section>
}

export function PakistanOfferingsHome() { return <><OfferingSection kind="umrah"/><OfferingSection kind="tours"/></> }

export function UmrahPage() {
  return <div className="min-h-[70vh] bg-[#F4F8FC] pb-16 pt-12">
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
      <div className="mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B1D35] via-[#173F68] to-[#2879A8] px-6 py-10 text-white shadow-xl sm:px-10">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#FFD27A]">Trexifly pilgrimage travel</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-black sm:text-5xl">Umrah & Hajj Packages</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-sky-100">Economy, executive family and VIP Haram-view options for travellers departing from Pakistan. Contact us for today's rate and a tailored itinerary.</p>
      </div>
      <OfferingTrustBadges />
      <PackageCards packages={umrahPackages} cta="Get Today's Rate on WhatsApp" />
      <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950">Prices are starting indications, not confirmed quotations. Visa eligibility, airline schedules, hotel distance, transport, taxes and availability must be reconfirmed for your travel dates. Hajj arrangements are subject to official quotas, approvals and applicable regulations.</p>
    </div>
  </div>
}

export function PakistanToursPage() {
  return <main className="min-h-[70vh] bg-[#F4F8FC] pb-16 pt-12">
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
      <div className="mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B1D35] via-[#173F68] to-[#2879A8] px-6 py-10 text-white shadow-xl sm:px-10">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#FFD27A]">Explore the mountains of Pakistan</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-black sm:text-5xl">Pakistan Northern Areas Tours</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-sky-100">Discover Hunza, Attabad Lake, Skardu, Deosai and Swat. Choose a sample itinerary and customize your trip with our team on WhatsApp.</p>
      </div>
      <OfferingTrustBadges />
      <PackageCards packages={pakistanTours} cta="Customize & Book on WhatsApp" />
      <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950">Tour rates are indicative starting prices, not live quotes. Road access, weather, park entry, boating, chairlift operations, flight schedules, hotel availability and final inclusions are confirmed for the selected dates.</p>
    </div>
  </main>
}
