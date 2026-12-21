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
    { heading: 'Choose the right area in Hunza Valley', paragraphs: ['Karimabad is a common base for exploring central Hunza and nearby heritage sites. Aliabad can be practical for services and road access, while properties around Attabad Lake and Passu offer a different setting and may involve longer drives to shops or other stops. Check the exact village and property address rather than relying only on a broad Hunza label.', 'Match the property location to your itinerary, transport plan and mobility needs. Review road access, parking, check-in hours and the distance to the places you expect to visit.'] },
    { heading: 'Check facilities and seasonal availability', paragraphs: ['Ask the accommodation provider about heating, hot water, backup power, mobile coverage, meals and any seasonal closure. Conditions can vary by elevation and time of year. In colder months, confirm that the property is operating and that the access route is suitable for your vehicle and travel dates.', 'For family stays, verify room occupancy, bed configuration, child policies and whether extra beds or cots are available. Do not assume that a room described as a family room accommodates every group size.'] },
    { heading: 'Compare the full booking terms', paragraphs: ['Use matching dates, guest counts and room counts when comparing offers. Review taxes, service fees, breakfast, deposits, payment currency and cancellation deadlines. Confirm the exact room category and whether payment is due online or at the property.'], links: [{ label: 'Northern Pakistan stays guide', to: '/guides/stays-northern-pakistan' }, { label: 'Best time to visit Hunza and Skardu', to: '/guides/hunza-skardu-best-time' }, { label: 'Pakistan tours', to: '/pakistan-tours' }] },
  ],
  '/hotels/skardu': [
    { heading: 'Find a useful base in Skardu', paragraphs: ['Skardu town can be a practical base for shops, services and onward transport. Properties near Lower Kachura and Shangrila, Satpara Lake or routes towards Shigar and Khaplu offer different settings and journey times. Check the exact property location and road approach against the places on your itinerary.', 'If you plan day trips beyond the town, consider how much time you want to spend travelling each day and whether the property can help arrange reliable local transport. Confirm transfer details directly with the accommodation provider.'] },
    { heading: 'Check facilities and access for your dates', paragraphs: ['Ask about heating, hot water, backup electricity, meals, parking, mobile coverage and seasonal operating dates. Weather can affect flights and mountain roads, so build flexibility into connections and avoid assuming that a route or property will operate exactly as planned.', 'For families or groups, confirm room capacity, bedding, child policies and any extra charges. Check whether the property has step-free access or other facilities required by your party.'] },
    { heading: 'Compare rates and cancellation rules', paragraphs: ['Compare the same check-in and check-out dates, occupancy and room type across providers. Review the total after taxes and fees, breakfast, deposits, payment timing and cancellation deadline. Verify the address and contact details before paying.'], links: [{ label: 'Northern Pakistan stays guide', to: '/guides/stays-northern-pakistan' }, { label: 'Hunza–Skardu seasonal planning guide', to: '/guides/hunza-skardu-best-time' }, { label: 'Pakistan tours', to: '/pakistan-tours' }] },
  ],
}

export function Landing({ config }: { config: LandingConfig }) {
  const isLahoreDubai = config.path === '/flights/lahore-to-dubai'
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
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: config.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    }
    let script = document.getElementById('landing-faq-schema') as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = 'landing-faq-schema'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(schema)
    return () => {
      document.getElementById('landing-faq-schema')?.remove()
      if (canonical) canonical.href = 'https://trexifly.com/'
    }
  }, [config])

  return (
    <div className="landing-page min-h-screen bg-abyss pb-12 pt-28 sm:pt-32">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-faint">
          <Link to="/" className="hover:text-ink">Home</Link><span className="mx-2">/</span><span>{config.eyebrow}</span>
        </nav>
        <section className="grid items-center gap-8 rounded-[28px] bg-white p-6 shadow-xl shadow-slate-900/5 ring-1 ring-slate-200 sm:p-10 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <p className="eyebrow text-[var(--primary-green)] [html[data-theme=dark]_&]:text-white">{config.eyebrow}</p>
            <h1 className="mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">{config.heading}</h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">{config.intro}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5"><Icon name="check" className="size-4 text-[var(--primary-green)] [html[data-theme=dark]_&]:text-white" /> Compare booking options</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="shield" className="size-4 text-[var(--primary-green)] [html[data-theme=dark]_&]:text-white" /> Clear partner pricing</span>
            </div>
          </div>
          <div className={(config.path === '/flights/lahore-to-dubai' ? 'min-h-[787px] sm:min-h-[326px] ' : '') + "rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200 sm:p-4 [html[data-theme=dark]_&_label]:!text-slate-100 [html[data-theme=dark]_&_label_span]:!text-slate-100 [html[data-theme=dark]_&_input]:!text-white [html[data-theme=dark]_&_select]:!text-white [html[data-theme=dark]_&_input::placeholder]:!text-slate-300 [html[data-theme=dark]_&_div[data-search-field='Travellers']>span]:!text-slate-100 [html[data-theme=dark]_&_div[data-search-field*='Departure']>span]:!text-slate-100 [html[data-theme=dark]_&_div[data-search-field*='Departure']>button]:!text-white [html[data-theme=dark]_&_div[data-search-field*='Departure']>button_svg]:!text-slate-200"}>
            {searchWidgetReady && <Suspense fallback={null}><SearchWidget initial={config.search} compact /></Suspense>}
          </div>
        </section>
        {config.path !== '/flights/lahore-to-dubai' && belowFoldReady && <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_300px]">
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
