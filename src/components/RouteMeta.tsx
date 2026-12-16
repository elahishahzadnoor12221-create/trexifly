import { useEffect } from 'react'
import { useLocation } from 'react-router'

const ORIGIN = 'https://trexifly.com'
const HOME_TITLE = 'Trexifly | Compare Flights, Hotels, Car Rentals & Airport Transfers'
const HOME_DESCRIPTION = 'Compare flights, hotels, car rentals, activities and airport transfers with Trexifly. Explore travel options in Pakistan and worldwide, then book with trusted partners.'

const PAGE_META: Record<string, { title: string; description: string }> = {
  '/': { title: HOME_TITLE, description: HOME_DESCRIPTION },
  '/about': { title: 'About Trexifly | Worldwide Travel Discovery & Metasearch', description: 'Learn how Trexifly helps travellers discover and compare flights, accommodation, car rentals, activities and airport transfers worldwide.' },
  '/contact': { title: 'Contact Trexifly | Travel Support & Enquiries', description: 'Contact Trexifly for website support, travel enquiries and route comparison assistance. Find our WhatsApp travel desk and enquiry options.' },
  '/privacy': { title: 'Privacy Policy | Trexifly', description: 'Read the Trexifly privacy policy and learn how browser preferences, optional analytics, contact enquiries and affiliate referrals are handled.' },
  '/privacy-policy': { title: 'Privacy Policy | Trexifly', description: 'Read the Trexifly privacy policy and learn how browser preferences, optional analytics, contact enquiries and affiliate referrals are handled.' },
  '/terms': { title: 'Terms & Conditions of Use | Trexifly', description: 'Review Trexifly terms for travel discovery, partner referrals, indicative prices, bookings and affiliate relationships.' },
  '/affiliate-disclosure': { title: 'Affiliate Disclosure | Trexifly', description: 'Learn how Trexifly partner referrals work, how affiliate links may earn a commission and why booking providers control final prices and terms.' },
  '/umrah': { title: 'Umrah & Hajj Packages from Pakistan | Trexifly', description: 'Explore economy, executive family and VIP Haram-view Umrah packages from Pakistan. Enquire about current rates and tailored Hajj arrangements.' },
  '/pakistan-tours': { title: 'Pakistan Northern Areas Tours | Hunza, Skardu & Swat | Trexifly', description: 'Explore Hunza, Attabad Lake, Skardu, Deosai and Swat tour ideas. Plan a northern Pakistan trip with Trexifly.' },
  '/guides': { title: 'Travel Guides & Route Insights | Trexifly', description: 'Read practical travel guides on airport transfers, comparing flights, baggage rules, Hunza and Skardu seasons, and safe road travel in northern Pakistan.' },
  '/flights/lahore-to-dubai': { title: 'Flights from Lahore to Dubai | Compare Airfares | Trexifly', description: 'Compare flight options from Lahore (LHE) to Dubai (DXB), check travel dates and review airline booking details with Trexifly.' },
  '/flights/islamabad-to-london': { title: 'Flights from Islamabad to London | Compare Airfares | Trexifly', description: 'Explore flights from Islamabad to London. Compare dates, connections, airlines and booking options on Trexifly.' },
  '/hotels/hunza-valley': { title: 'Hotels in Hunza Valley, Pakistan | Compare Stays | Trexifly', description: 'Explore hotels and stays in Hunza Valley, Pakistan. Compare locations, dates and accommodation options with Trexifly.' },
  '/hotels/skardu': { title: 'Hotels in Skardu, Pakistan | Compare Stays | Trexifly', description: 'Compare accommodation options in Skardu, Pakistan. Check stay dates, guest details and property booking terms.' },
  '/guides/stays-dubai-makkah': { title: 'Where to Stay in Dubai and Makkah: Neighbourhoods, Transport and Hotel Planning | Trexifly', description: 'An independent planning guide to choosing accommodation in Dubai and Makkah, comparing locations, transport, guest needs and booking terms.' },
  '/guides/stays-london-europe': { title: 'London and Europe Hotel Guide: Areas, Rail Connections and Booking Checks | Trexifly', description: 'Plan a London or European city stay with neighbourhood guidance, public transport considerations and a consistent hotel comparison checklist.' },
  '/guides/stays-new-york-toronto': { title: 'New York and Toronto Hotel Guide: Neighbourhoods, Transit and Cross-Border Trips | Trexifly', description: 'Compare accommodation areas in New York City and Toronto, including transit access, airport journeys, taxes and booking conditions.' },
  '/guides/stays-sydney-auckland': { title: 'Sydney and Auckland Accommodation Guide: Waterfronts, Transport and Seasonal Planning | Trexifly', description: 'Explore where to stay in Sydney and Auckland, how to plan airport transfers and what to check when comparing hotel rates.' },
  '/guides/stays-northern-pakistan': { title: 'Northern Pakistan Stays Guide: Hunza, Skardu, Naran and Seasonal Access | Trexifly', description: 'Plan accommodation in northern Pakistan with practical advice on valley bases, road access, weather flexibility and property verification.' },
  '/guides/international-airport-transfers': { title: 'How to Book International Airport Transfers Smoothly: Step-by-Step Traveler Guide | Trexifly', description: 'Learn how to plan an international airport transfer, choose the correct airport, enter a hotel address and compare transfer options online with Trexifly.' },
  '/guides/hunza-skardu-best-time': { title: 'Best Time to Visit Hunza & Skardu: Seasonal Weather & Travel Preparation Guide | Trexifly', description: 'Understand typical Hunza and Skardu seasons, mountain road access, flights, packing and practical preparation before travelling in northern Pakistan.' },
  '/guides/smart-flight-comparison-tips': { title: 'How to Compare International & Domestic Flights Smartly: Booking & Baggage Checklist | Trexifly', description: 'Compare international and domestic flights with practical advice on flexible dates, connections, baggage allowances and a clear pre-booking checklist.' },
  '/guides/northern-pakistan-road-safety-packing': { title: 'Northern Pakistan Road Travel & Packing Checklist: Safety Tips for Mountain Routes | Trexifly', description: 'Prepare for northern Pakistan road trips with KKH/N-35 safety checks, vehicle readiness, weather updates, altitude awareness and a practical packing list.' },
  '/results': { title: 'Travel Search Results | Trexifly', description: 'Review travel comparison results and confirm current availability, final prices and booking terms with the selected provider.' },
  '/my-trips': { title: 'My Trips | Trexifly', description: 'View and manage travel itineraries saved in this browser on this device.' },
  '/admin/alerts': { title: 'Trexifly Admin | Alerts & B2B Outreach', description: 'Secure Trexifly administration page.' },
  '/admin/affiliates': { title: 'Trexifly Admin | Affiliate Performance', description: 'Secure Trexifly affiliate reporting page.' },
}

export function RouteMeta() {
  const location = useLocation()
  useEffect(() => {
    const path = location.pathname
    const page = PAGE_META[path]
    const canonicalPath = path === '/privacy' ? '/privacy-policy' : path
    const noIndex = path === '/privacy' || path === '/results' || path === '/my-trips' || path.startsWith('/admin/') || !page
    const title = page?.title || 'Page Not Found | Trexifly'
    const description = page?.description || 'The requested page could not be found on Trexifly.'
    document.title = title

    const setMeta = (selector: string, attribute: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector)
      if (!element) {
        element = document.createElement('meta')
        if (selector.startsWith('meta[name=')) element.name = selector.match(/name="([^"]+)"/)?.[1] || ''
        else element.setAttribute('property', selector.match(/property="([^"]+)"/)?.[1] || '')
        document.head.appendChild(element)
      }
      element.setAttribute(attribute, value)
    }
    setMeta('meta[name="description"]', 'content', description)
    setMeta('meta[name="robots"]', 'content', noIndex ? 'noindex,nofollow' : 'index,follow')
    setMeta('meta[property="og:type"]', 'content', 'website')
    setMeta('meta[property="og:site_name"]', 'content', 'Trexifly')
    setMeta('meta[property="og:title"]', 'content', title)
    setMeta('meta[property="og:description"]', 'content', description)
    setMeta('meta[property="og:url"]', 'content', ORIGIN + canonicalPath)
    setMeta('meta[property="og:image"]', 'content', ORIGIN + '/trexifly-logo.png')
    setMeta('meta[property="og:image:alt"]', 'content', 'Trexifly travel discovery and comparison')
    setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image')
    setMeta('meta[name="twitter:title"]', 'content', title)
    setMeta('meta[name="twitter:description"]', 'content', description)
    setMeta('meta[name="twitter:image"]', 'content', ORIGIN + '/trexifly-logo.png')

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = ORIGIN + canonicalPath

    let schema = document.getElementById('trexifly-identity-schema') as HTMLScriptElement | null
    if (!schema) {
      schema = document.createElement('script')
      schema.id = 'trexifly-identity-schema'
      schema.type = 'application/ld+json'
      document.head.appendChild(schema)
    }
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'TravelAgency', '@id': ORIGIN + '/#travel-agency', name: 'Trexifly', url: ORIGIN + '/', description: 'Trexifly is a travel discovery and metasearch platform helping travellers compare flights, accommodation, car rentals, activities and airport transfers.', areaServed: { '@type': 'Place', name: 'Worldwide' } },
        { '@type': 'WebSite', '@id': ORIGIN + '/#website', url: ORIGIN + '/', name: 'Trexifly', publisher: { '@id': ORIGIN + '/#travel-agency' }, inLanguage: 'en' },
      ],
    })
  }, [location.pathname])
  return null
}
