import { lazy, Suspense, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router'

import { Footer, Header, MobileTabBar } from './components/Chrome'
import { PrefsProvider } from './lib/prefs'
import { Home } from './pages/Home'
import { Results } from './pages/Results'
const MyTrips = lazy(() => import('./pages/MyTrips').then(module => ({ default: module.MyTrips })))
import { Landing, type LandingConfig } from './pages/Landing'
import { GuidesPage, LegalPage, WhatsAppFloat } from './pages/TrustPages'
const GuideIndexEnhancements = lazy(() => import('./pages/TravelGuidePages').then(module => ({ default: module.GuideIndexEnhancements })))
const TravelGuideArticle = lazy(() => import('./pages/TravelGuidePages').then(module => ({ default: module.TravelGuideArticle })))
const TravelAssistant = lazy(() => import('./components/TravelAssistant').then(module => ({ default: module.TravelAssistant })))
import { CookieConsent } from './components/CookieConsent'
import { RouteMeta } from './components/RouteMeta'
const AdminAlertsPage = lazy(() => import('./pages/AdminAlertsPage').then(module => ({ default: module.AdminAlertsPage })))
const AdminAffiliatePage = lazy(() => import('./pages/AdminAffiliatePage').then(module => ({ default: module.AdminAffiliatePage })))
const StaysGuideArticle = lazy(() => import('./pages/StaysGuides').then(module => ({ default: module.StaysGuideArticle })))
const StaysGuideIndex = lazy(() => import('./pages/StaysGuides').then(module => ({ default: module.StaysGuideIndex })))
const UmrahPage = lazy(() => import('./pages/PakistanOfferings').then(module => ({ default: module.UmrahPage })))
const PakistanToursPage = lazy(() => import('./pages/PakistanOfferings').then(module => ({ default: module.PakistanToursPage })))

const seoPages: LandingConfig[] = [
  {
    path: '/flights/lahore-to-dubai', title: 'Flights from Lahore to Dubai | Compare Airfares | Trexifly',
    description: 'Compare flight options from Lahore (LHE) to Dubai (DXB), check travel dates and review airline booking details with Trexifly.',
    eyebrow: 'Pakistan to UAE flights', heading: 'Flights from Lahore to Dubai',
    intro: 'Explore flight options between Allama Iqbal International Airport and Dubai International Airport. Compare travel dates, airlines, journey duration and booking conditions.',
    search: { type: 'flights', from: 'Lahore (LHE)', to: 'Dubai (DXB)' },
    faqs: [
      { question: 'How long is a flight from Lahore to Dubai?', answer: 'Non-stop flight duration varies by airline and schedule. Check the selected itinerary for its exact departure and arrival times.' },
      { question: 'Which airlines fly from Lahore to Dubai?', answer: 'Airline schedules change. Compare available operators and confirm the current route directly with the booking provider.' },
      { question: 'Can I compare return flights?', answer: 'Yes. Choose departure and return dates in the search form to explore round-trip options.' },
    ],
  },
  {
    path: '/flights/islamabad-to-london', title: 'Islamabad to London Flights | Compare Fares | Trexifly',
    description: 'Explore flights from Islamabad to London. Compare dates, connections, airlines and booking options on Trexifly.',
    eyebrow: 'Pakistan to United Kingdom flights', heading: 'Flights from Islamabad to London',
    intro: 'Compare journey options from Islamabad International Airport to London airports. Review connections, total travel time, baggage terms and provider details before booking.',
    search: { type: 'flights', from: 'Islamabad (ISB)', to: 'London (LHR)' },
    faqs: [
      { question: 'Are there direct flights from Islamabad to London?', answer: 'Direct and connecting schedules depend on the travel date and airline. Check current schedules in the results and confirm with the airline.' },
      { question: 'Which London airport should I choose?', answer: 'Compare the arrival airport, onward transport and total journey cost when choosing an itinerary.' },
      { question: 'How can I compare baggage allowances?', answer: 'Review the baggage allowance displayed by the airline or booking provider for the exact fare before purchase.' },
    ],
  },
  {
    path: '/hotels/hunza-valley', title: 'Hunza Valley Hotels in Pakistan | Compare Stays | Trexifly',
    description: 'Compare Hunza Valley hotels in Pakistan. Explore stays in Karimabad, Aliabad, Attabad Lake and Passu, then check availability, prices and booking terms.',
    eyebrow: 'Pakistan hotel search', heading: 'Hotels in Hunza Valley',
    intro: 'Compare hotels in Hunza Valley, from Karimabad and Aliabad to stays near Attabad Lake and Passu. Choose your dates and guests, then review each property’s location and booking policies.',
    search: { type: 'hotels', to: 'Hunza' },
    faqs: [
      { question: 'Where is the best area to stay in Hunza Valley?', answer: 'Karimabad is a useful base for central Hunza, while Aliabad can be practical for everyday services and road access. Attabad Lake and Passu offer a different setting. Choose based on your itinerary and check the exact property location.' },
      { question: 'What should I check before booking a Hunza hotel?', answer: 'Confirm the exact village and address, access road, parking, heating, hot water, backup power, room occupancy, meals and seasonal opening dates for your stay.' },
      { question: 'Are Hunza hotel prices and availability guaranteed?', answer: 'No. Prices, room availability, taxes and cancellation terms can change. The hotel or booking provider confirms the final offer at checkout.' },
    ],
  },
  {
    path: '/hotels/skardu', title: 'Hotels in Skardu, Pakistan | Compare Stays | Trexifly',
    description: 'Compare accommodation options in Skardu, Pakistan. Check stay dates, guest details and property booking terms.',
    eyebrow: 'Pakistan hotel search', heading: 'Hotels in Skardu',
    intro: 'Explore stays in Skardu for trips to Shangrila, Satpara Lake and the surrounding mountain region. Compare property locations and booking conditions.',
    search: { type: 'hotels', to: 'Skardu' },
    faqs: [
      { question: 'Where are hotels located in Skardu?', answer: 'Accommodation is available in and around Skardu town and nearby scenic areas. Check distance to your planned attractions and transport.' },
      { question: 'Should I book accommodation in advance?', answer: 'Advance booking can be useful during busy travel periods. Confirm cancellation rules and road or flight access for your dates.' },
      { question: 'Do hotel rates include taxes?', answer: 'Tax and fee treatment varies by property and booking provider. Review the final price breakdown before confirming.' },
    ],
  },
]

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); return }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])
  return null
}

function ResultsRoute() {
  return <Results />
}

function NotFound() {
  return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 pt-24 text-center">
    <p className="eyebrow text-rose">404</p>
    <h1 className="mt-3 font-display text-3xl font-semibold text-ink">This route has not taken off.</h1>
    <p className="mt-3 text-sm text-muted">The page you were looking for is not in the network.</p>
    <Link to="/" className="mt-6 rounded-pill bg-ink px-5 py-2.5 text-sm font-semibold text-white">Back to search</Link>
  </div>
}

export function App() {
  const [assistantReady, setAssistantReady] = useState(false)
  useEffect(() => {
    // Keep the static SEO fallback available until React mounts, then remove it so crawlers and assistive technology see one page H1.
    document.getElementById('seo-prerender')?.remove()
  }, [])
  const footerRoot = document.getElementById('footer-root')
  useEffect(() => {
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number
      cancelIdleCallback?: (handle: number) => void
    }
    if (idleWindow.requestIdleCallback) {
      const handle = idleWindow.requestIdleCallback(() => setAssistantReady(true), { timeout: 8000 })
      return () => idleWindow.cancelIdleCallback?.(handle)
    }
    const timer = window.setTimeout(() => setAssistantReady(true), 5000)
    return () => window.clearTimeout(timer)
  }, [])
  return <BrowserRouter><PrefsProvider>
    <ScrollManager />
    <RouteMeta />
    <a href="#main" className="sr-only z-[70] rounded-pill bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
    <Header />
    <Suspense fallback={<main id="main" className="min-h-[50vh]" aria-busy="true" />}>
    <main id="main"><Routes>
      <Route index element={<Home />} />
      <Route path="admin/alerts" element={<AdminAlertsPage />} />
      <Route path="admin/affiliates" element={<AdminAffiliatePage />} />
      <Route path="results" element={<ResultsRoute />} />
      <Route path="umrah" element={<UmrahPage />} />
      <Route path="pakistan-tours" element={<PakistanToursPage />} />
      <Route path="tours/northern-areas-pakistan" element={<Navigate to="/pakistan-tours" replace />} />
      <Route path="my-trips" element={<MyTrips />} />
      <Route path="about" element={<LegalPage page="about" />} />
      <Route path="contact" element={<LegalPage page="contact" />} />
      <Route path="privacy" element={<LegalPage page="privacy" />} />
      <Route path="privacy-policy" element={<LegalPage page="privacy" />} />
      <Route path="terms" element={<LegalPage page="terms" />} />
      <Route path="affiliate-disclosure" element={<LegalPage page="affiliate-disclosure" />} />
      <Route path="guides" element={<><GuideIndexEnhancements /><StaysGuideIndex /><GuidesPage /></>} />
      <Route path="guides/stays-dubai-makkah" element={<StaysGuideArticle guide="dubai-makkah" />} />
      <Route path="guides/stays-london-europe" element={<StaysGuideArticle guide="london-europe" />} />
      <Route path="guides/stays-new-york-toronto" element={<StaysGuideArticle guide="new-york-toronto" />} />
      <Route path="guides/stays-sydney-auckland" element={<StaysGuideArticle guide="sydney-auckland" />} />
      <Route path="guides/stays-northern-pakistan" element={<StaysGuideArticle guide="northern-pakistan" />} />
      <Route path="guides/international-airport-transfers" element={<TravelGuideArticle guide="transfers" />} />
      <Route path="guides/hunza-skardu-best-time" element={<TravelGuideArticle guide="northern" />} />
      <Route path="guides/smart-flight-comparison-tips" element={<TravelGuideArticle guide="flights" />} />
      <Route path="guides/northern-pakistan-road-safety-packing" element={<TravelGuideArticle guide="road" />} />
      {seoPages.map((page) => <Route key={page.path} path={page.path} element={<Landing config={page} />} />)}
      <Route path="*" element={<NotFound />} />
    </Routes></main>
    {footerRoot ? createPortal(<Footer />, footerRoot) : <Footer />}
    </Suspense>
    <MobileTabBar /><WhatsAppFloat />
    <Suspense fallback={null}>{assistantReady ? <TravelAssistant /> : null}</Suspense>
    <CookieConsent />
  </PrefsProvider></BrowserRouter>
}
