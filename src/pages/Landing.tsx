import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../components/Icons'
import type { SearchQuery } from '../lib/data'

const SearchWidget = lazy(() => import('../components/SearchWidget').then((module) => ({ default: module.SearchWidget })))

export type LandingConfig = {
  path: string
  title: string
  description: string
  eyebrow: string
  heading: string
  intro: string
  search: Partial<SearchQuery>
  faqs: { question: string; answer: string }[]
}

const LANDING_CONTENT: Record<string, { heading: string; paragraphs: string[]; links?: { label: string; to: string }[] }[]> = {
  '/flights/lahore-to-dubai': [
    { heading: 'Compare Lahore to Dubai flight options', paragraphs: ['The route connects Allama Iqbal International Airport (LHE) with Dubai International Airport (DXB). Compare the dates that suit your plans and review the full itinerary rather than relying on a headline fare. A nonstop journey and a connecting itinerary can differ in total travel time, airport experience and baggage conditions.', 'Schedules and airline availability vary by date. Confirm the operating airline, departure terminal, arrival details and ticket conditions with the booking provider before payment.'] },
    { heading: 'Check the complete fare before booking', paragraphs: ['Compare cabin and checked baggage, seat selection, meals, payment charges, change fees and cancellation or refund eligibility for the exact fare family. A low base fare may exclude checked baggage or other services. For connecting journeys, check whether the itinerary is on one ticket and whether baggage is checked through to Dubai.', 'If your plans are flexible, compare nearby departure dates and return combinations. Recheck passenger names, travel dates and passport details before confirming. The airline or booking provider issues the ticket and handles changes.'] },
    { heading: 'Plan your arrival in Dubai', paragraphs: ['Before departure, confirm the arrival airport and terminal shown on your itinerary and plan onward transport to your hotel or destination. Check entry and transit requirements using official sources for your passport and travel circumstances.'], links: [{ label: 'Dubai and Makkah stays guide', to: '/guides/stays-dubai-makkah' }, { label: 'International airport transfers guide', to: '/guides/international-airport-transfers' }] },
  ],
  '/flights/islamabad-to-london': [
    { heading: 'Compare Islamabad to London itineraries', paragraphs: ['Flights from Islamabad International Airport (ISB) to London can differ by arrival airport, connection city, total journey time and operating carrier. Compare the complete itinerary, including connection duration and whether the booking is issued as one ticket or separate tickets.', 'London has more than one airport. Choose the arrival airport that best fits your accommodation and onward journey, and include ground transport time and cost when comparing offers. Schedules and available connections change by date, so verify the current details with the airline or booking provider.'] },
    { heading: 'Review baggage, transit and ticket conditions', paragraphs: ['Check the exact fare rules for cabin and checked baggage, seat selection, meals, changes, cancellation and refunds. If a connection is involved, confirm minimum connection time, terminal changes, baggage transfer and any transit permission required for your passport.', 'Compare nearby travel dates if your schedule allows, but do not assume that a lower fare has the same flexibility. Check the final price, taxes, payment currency and passenger details before purchase.'] },
    { heading: 'Prepare for arrival in the United Kingdom', paragraphs: ['Confirm your London airport, arrival terminal and onward route to the hotel or final destination. Review current UK entry requirements through official government information before travel; requirements depend on nationality and individual circumstances.'], links: [{ label: 'Smart flight comparison checklist', to: '/guides/smart-flight-comparison-tips' }, { label: 'London and Europe stays guide', to: '/guides/stays-london-europe' }] },
  ],
  '/hotels/hunza-valley': [
    { heading: 'Choose the right area for your Hunza Valley hotel', paragraphs: ['Hunza Valley hotels and guesthouses are spread across several villages, so the best base depends on the places you plan to visit. Karimabad is a useful starting point for central Hunza and nearby heritage sites. Aliabad can suit travellers who prioritise access to everyday services and the main road. Stays around Attabad Lake and Passu offer a different mountain and lake setting, but may mean longer drives to shops and other services.', 'Before booking, check the property’s exact village and map location rather than relying on a broad Hunza label. Compare the road approach, parking, check-in arrangements and journey to your planned stops. If you have mobility needs or are travelling with children, ask the property about the route from parking to the room and any stairs.'] },
    { heading: 'Check facilities and seasonal availability', paragraphs: ['Facilities can differ between properties and villages. Ask the hotel or host to confirm heating, hot water, backup electricity, mobile coverage, meals, parking and its operating dates for your exact stay. Conditions vary with elevation and season. In colder months, confirm that the property is open and ask about the condition of the access road before travelling.', 'For family bookings, confirm the maximum room occupancy, bed configuration, child policy and whether an extra bed or cot is actually available. Check whether breakfast and other meals are included in the rate or charged separately.'] },
    { heading: 'Compare Hunza hotel prices and booking terms', paragraphs: ['Compare the same check-in and check-out dates, number of adults and children, room count and room category across providers. Review the full amount after taxes and service fees, plus breakfast, deposits, payment currency, payment timing and cancellation deadlines. Confirm whether the rate is refundable and whether payment is collected online or at the property.', 'A search result is not a confirmed reservation. Property availability, final prices and policies are confirmed by the hotel or booking provider at checkout. Use the [Northern Pakistan stays guide](/guides/stays-northern-pakistan) and [best time to visit Hunza and Skardu](/guides/hunza-skardu-best-time) to plan the wider trip.'], links: [{ label: 'Northern Pakistan stays guide', to: '/guides/stays-northern-pakistan' }, { label: 'Best time to visit Hunza and Skardu', to: '/guides/hunza-skardu-best-time' }, { label: 'Pakistan tours', to: '/pakistan-tours' }] }
  ],
  '/hotels/skardu': [
    { heading: 'Find a useful base in Skardu', paragraphs: ['Skardu town can be a practical base for shops, services and onward transport. Properties near Lower Kachura and Shangrila, Satpara Lake or routes towards Shigar and Khaplu offer different settings and journey times. Check the exact property location and road approach against the places on your itinerary.', 'If you plan day trips beyond the town, consider how much time you want to spend travelling each day and whether the property can help arrange reliable local transport. Confirm transfer details directly with the accommodation provider.'] },
    { heading: 'Check facilities and access for your dates', paragraphs: ['Ask about heating, hot water, backup electricity, meals, parking, mobile coverage and seasonal operating dates. Weather can affect flights and mountain roads, so build flexibility into connections and avoid assuming that a route or property will operate exactly as planned.', 'For families or groups, confirm room capacity, bedding, child policies and any extra charges. Check whether the property has step-free access or other facilities required by your party.'] },
    { heading: 'Compare rates and cancellation rules', paragraphs: ['Compare the same check-in and check-out dates, occupancy and room type across providers. Review the total after taxes and fees, breakfast, deposits, payment timing and cancellation deadline. Verify the address and contact details before paying.'], links: [{ label: 'Northern Pakistan stays guide', to: '/guides/stays-northern-pakistan' }, { label: 'Hunza–Skardu seasonal planning guide', to: '/guides/hunza-skardu-best-time' }, { label: 'Pakistan tours', to: '/pakistan-tours' }] },
  ],
}

export function Landing({ config }: { config: LandingConfig }) {
  const isLahoreDubai = config.path === '/flights/lahore-to-dubai'
  const isHunza = config.path === '/hotels/hunza-valley'
  const [searchWidgetReady, setSearchWidgetReady] = useState(!isLahoreDubai)
  const [belowFoldReady, setBelowFoldReady] = useState(false)

  useEffect(() => {
    if (!isLahoreDubai) return
    let firstFrame = 0
    let secondFrame = 0
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => setSearchWidgetReady(true))
    })
    return () => {
      window.cancelAnimationFrame(firstFrame)
      window.cancelAnimationFrame(secondFrame)
    }
  }, [isLahoreDubai])

  useEffect(() => {
    if (config.path === '/flights/lahore-to-dubai') return
    let frame = 0
    let idleHandle: number | undefined
    let timer = 0
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number
      cancelIdleCallback?: (handle: number) => void
    }
    frame = window.requestAnimationFrame(() => {
      if (idleWindow.requestIdleCallback) {
        idleHandle = idleWindow.requestIdleCallback(() => setBelowFoldReady(true), { timeout: 1500 })
      } else {
        timer = window.setTimeout(() => setBelowFoldReady(true), 0)
      }
    })
    return () => {
      window.cancelAnimationFrame(frame)
      if (idleHandle !== undefined) idleWindow.cancelIdleCallback?.(idleHandle)
      window.clearTimeout(timer)
    }
  }, [config.path])

  useEffect(() => {
    document.title = config.title
    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', config.description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', config.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', config.description)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', 'https://trexifly.com' + config.path)
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', config.title)
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', config.description)
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `https://trexifly.com${config.path}`
    const faqSchema = {
      '@type': 'FAQPage',
      '@id': `https://trexifly.com${config.path}#faq`,
      url: `https://trexifly.com${config.path}`,
      mainEntity: config.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    }
    const seoGraphScript = document.getElementById('trexifly-seo-schema') as HTMLScriptElement | null
    if (seoGraphScript) {
      try {
        const graphSchema = JSON.parse(seoGraphScript.textContent || '{}')
        if (Array.isArray(graphSchema['@graph'])) {
          const faqIndex = graphSchema['@graph'].findIndex((item: { '@type'?: string }) => item['@type'] === 'FAQPage')
          if (faqIndex >= 0) graphSchema['@graph'][faqIndex] = faqSchema
          else graphSchema['@graph'].push(faqSchema)
          seoGraphScript.textContent = JSON.stringify(graphSchema)
        }
      } catch {
        seoGraphScript.remove()
      }
    } else {
      let script = document.getElementById('landing-faq-schema') as HTMLScriptElement | null
      if (!script) {
        script = document.createElement('script')
        script.id = 'landing-faq-schema'
        script.type = 'application/ld+json'
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify({ '@context': 'https://schema.org', ...faqSchema })
    }
    return () => {
      document.getElementById('landing-faq-schema')?.remove()
      if (canonical) canonical.href = 'https://trexifly.com/'
    }
  }, [config])

  return (
    <div className={`landing-page min-h-screen bg-abyss pb-12 ${isHunza ? 'pt-12 sm:pt-14' : 'pt-28 sm:pt-32'}`}>
      <div className={`mx-auto px-4 sm:px-6 ${isHunza ? 'max-w-[1280px]' : 'max-w-[1180px]'}`}>
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-faint">
          <Link to="/" className="hover:text-ink">Home</Link><span className="mx-2">/</span><span>{config.eyebrow}</span>
        </nav>
        <section className={isHunza ? 'overflow-hidden rounded-3xl bg-[var(--primary-green-dark)] px-6 py-9 text-white shadow-xl sm:px-10 sm:py-10' : 'grid items-start gap-8 rounded-[28px] bg-white p-6 shadow-xl shadow-slate-900/5 ring-1 ring-slate-200 sm:p-10 lg:grid-cols-[1fr_0.9fr]'}>
          <div>
            <p className={isHunza ? 'text-xs font-extrabold uppercase tracking-[.2em] text-[#FFD27A]' : 'eyebrow text-[var(--primary-green)] [html[data-theme=dark]_&]:text-white'}>{isHunza ? 'Explore the mountains of Pakistan' : config.eyebrow}</p>
            <h1 className={isHunza ? 'mt-3 max-w-3xl font-display text-3xl font-black leading-tight sm:text-5xl' : 'mt-2 max-w-2xl font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl'}>{config.heading}</h1>
            <p className={isHunza ? 'mt-4 max-w-3xl text-sm leading-6 text-white sm:text-base' : 'mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base'}>{config.intro}</p>
            {isHunza ? <a href="https://wa.me/923244921494?text=Hello%20Trexifly%2C%20I%20would%20like%20to%20enquire%20about%20a%20stay%20in%20Hunza%20Valley." target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-[#073B24] shadow-sm transition hover:bg-[#20BD5A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"><Icon name="whatsapp" className="size-5" /> Enquire on WhatsApp</a> : <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-slate-600"><span className="inline-flex items-center gap-1.5"><Icon name="check" className="size-4 text-[var(--primary-green)] [html[data-theme=dark]_&]:text-white" /> Compare booking options</span><span className="inline-flex items-center gap-1.5"><Icon name="shield" className="size-4 text-[var(--primary-green)] [html[data-theme=dark]_&]:text-white" /> Clear partner pricing</span></div>}
          </div>
          {!isHunza && <div className={(config.path === '/flights/lahore-to-dubai' ? 'min-h-[787px] sm:min-h-[326px] ' : '') + "rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200 sm:p-4 [html[data-theme=dark]_&_label]:!text-slate-100 [html[data-theme=dark]_&_label_span]:!text-slate-100 [html[data-theme=dark]_&_input]:!text-white [html[data-theme=dark]_&_select]:!text-white [html[data-theme=dark]_&_input::placeholder]:!text-slate-300 [html[data-theme=dark]_&_div[data-search-field='Travellers']>span]:!text-slate-100 [html[data-theme=dark]_&_div[data-search-field*='Departure']>span]:!text-slate-100 [html[data-theme=dark]_&_div[data-search-field*='Departure']>button]:!text-white [html[data-theme=dark]_&_div[data-search-field*='Departure']>button_svg]:!text-slate-200"}>
            {searchWidgetReady && <Suspense fallback={null}><SearchWidget initial={config.search} compact /></Suspense>}
          </div>}
        </section>        {config.path !== '/flights/lahore-to-dubai' && belowFoldReady && <section className={`grid gap-6 lg:grid-cols-[1fr_300px] ${isHunza ? 'mt-6' : 'mt-10'}`}>
          <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-ink">Plan your journey with confidence</h2>
            <p className="mt-3 text-sm leading-7 text-muted">{config.description} Trexifly helps you explore available booking options and compare providers. Final prices, schedules, baggage rules and availability are confirmed on the booking partner's website.</p>
            {LANDING_CONTENT[config.path]?.map((section) => <section key={section.heading} className="mt-8">
              <h2 className="font-display text-xl font-semibold text-ink">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph} className="mt-3 text-sm leading-7 text-muted">{paragraph}</p>)}
              {section.links?.length ? <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">{section.links.map((link) => <li key={link.to}><Link to={link.to} className="text-[var(--primary-green)] underline underline-offset-4 [html[data-theme=dark]_&]:text-white">{link.label}</Link></li>)}</ul> : null}
            </section>)}
            <h2 className="mt-8 font-display text-xl font-semibold text-ink">Frequently asked questions</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {config.faqs.map((faq) => <details key={faq.question} className="py-4">
                <summary className="cursor-pointer font-semibold text-ink">{faq.question}</summary>
                <p className="mt-2 text-sm leading-6 text-muted">{faq.answer}</p>
              </details>)}
            </div>
          </div>
          <aside className="rounded-2xl bg-[var(--primary-green-dark)] p-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">Travel smarter</p>
            <h2 className="mt-3 text-xl font-semibold">Compare options before you book</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">Check dates, airport details and the provider's latest terms before confirming a reservation.</p>
            <Link to="/" className="mt-6 inline-flex rounded-full bg-amber-400 px-5 py-3 text-sm font-bold text-[var(--primary-green-dark)] hover:bg-amber-300">Explore Trexifly</Link>
          </aside>
        </section>}
      </div>
    </div>
  )
}
