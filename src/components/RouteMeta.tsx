import { useEffect } from 'react'
import { useLocation } from 'react-router'

const HOME_TITLE = 'Trexifly | Compare Flights, Hotels, Car Rentals & Airport Transfers'
const HOME_DESCRIPTION = 'Compare flights, hotels, car rentals and airport transfers with Trexifly. Explore travel options in Pakistan and worldwide, then book with trusted partners.'

const LEGAL_META: Record<string, { title: string; description: string }> = {
  '/about': { title: 'About Trexifly | Worldwide Travel Discovery', description: 'Learn how Trexifly helps travellers compare travel options and connect with independent booking providers.' },
  '/contact': { title: 'Contact Trexifly | Travel Support', description: 'Contact Trexifly for website support, travel enquiries and route comparison assistance.' },
  '/privacy': { title: 'Privacy Policy | Trexifly', description: 'Read how Trexifly handles site preferences, optional analytics, affiliate referrals and contact information.' },
  '/privacy-policy': { title: 'Privacy Policy | Trexifly', description: 'Read how Trexifly handles site preferences, optional analytics, affiliate referrals and contact information.' },
  '/terms': { title: 'Terms & Conditions | Trexifly', description: 'Review Trexifly terms for travel discovery, partner referrals, pricing, bookings and affiliate relationships.' },
  '/affiliate-disclosure': { title: 'Affiliate Disclosure | Trexifly', description: 'Learn how Trexifly affiliate links work and how partner referrals may earn a commission.' },
}

export function RouteMeta() {
  const location = useLocation()

  useEffect(() => {
    const path = location.pathname
    const legal = LEGAL_META[path]
    const isLanding = /^\/(flights|hotels)\//.test(path)
    const isNoIndex = path === '/results' || path === '/my-trips' || path.startsWith('/admin/')
    const isKnown = path === '/' || path === '/results' || path === '/my-trips' || path === '/umrah' || path === '/pakistan-tours' || path.startsWith('/guides') || path.startsWith('/admin/') || Boolean(legal) || isLanding
    const robots = document.querySelector('meta[name="robots"]')
    if (robots) robots.setAttribute('content', isKnown && !isNoIndex ? 'index,follow' : 'noindex,nofollow')

    if (legal) {
      document.title = legal.title
      document.querySelector('meta[name="description"]')?.setAttribute('content', legal.description)
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', legal.title)
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', legal.description)
      document.querySelector('meta[property="og:url"]')?.setAttribute('content', 'https://trexifly.com' + (path === '/privacy' ? '/privacy-policy' : path))
      document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', legal.title)
      document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', legal.description)
    } else if (!isLanding && path !== '/') {
      document.title = isKnown ? HOME_TITLE : 'Page Not Found | Trexifly'
      document.querySelector('meta[name="robots"]')?.setAttribute('content', isKnown && !isNoIndex ? 'index,follow' : 'noindex,nofollow')
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title)
      document.querySelector('meta[property="og:url"]')?.setAttribute('content', 'https://trexifly.com' + path)
    } else if (path === '/') {
      document.title = HOME_TITLE
      document.querySelector('meta[name="description"]')?.setAttribute('content', HOME_DESCRIPTION)
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', HOME_TITLE)
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', HOME_DESCRIPTION)
      document.querySelector('meta[property="og:url"]')?.setAttribute('content', 'https://trexifly.com/')
      document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', HOME_TITLE)
      document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', HOME_DESCRIPTION)
      document.querySelector('meta[name="robots"]')?.remove()
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = 'https://trexifly.com' + (path === '/privacy' ? '/privacy-policy' : path === '/' ? '/' : path)
  }, [location.pathname])

  return null
}
