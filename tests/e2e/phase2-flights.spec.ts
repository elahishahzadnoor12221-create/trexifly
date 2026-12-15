import { test, expect } from '@playwright/test'
import { buildWhiteLabelSearchCode } from '../../src/lib/whiteLabel'

const flightSearchUrl = '**/api/flights/search?*'
const localDateOffset = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}
const flightCode = (departure: string, returnDate?: string, cabin = '', passengers = '2') =>
  'LHE' + departure.slice(8, 10) + departure.slice(5, 7) + 'DXB' +
  (returnDate ? returnDate.slice(8, 10) + returnDate.slice(5, 7) : '') + cabin + passengers

test('flight result cards show the cached fare, route, transparent caveat and all verified CTAs', async ({ page }) => {
  const departure = localDateOffset(21)
  const arrival = new Date(departure + 'T12:00:00Z')
  arrival.setHours(arrival.getHours() + 2)
  const offer = {
    id: 'LHE-DXB-EK-204',
    price: 100,
    currency: 'USD',
    airlineCode: 'EK',
    flightNumber: '204',
    departureAt: departure + 'T10:00:00Z',
    arrivalAt: arrival.toISOString(),
    stops: 0,
    durationMinutes: 120,
    bookingUrl: 'https://aviasales.tpx.lv/ZOqzJHaf',
    trexiflyBookingUrl: null,
    markerId: '806576',
    cached: true,
  }
  await page.route(flightSearchUrl, route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, markerId: '806576', cached: true, offers: [offer] }),
  }))
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=' + departure + '&back=' + departure + '&tripType=one-way&adults=2&children=0&infants=0&pax=Economy')
  await expect(page.getByRole('region', { name: 'Flight result cards' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Available flight fares' })).toBeVisible()
  await expect(page.getByText('Emirates', { exact: true })).toBeVisible()
  await expect(page.getByText('Flight 204 · EK')).toBeVisible()
  await expect(page.getByText('USD 100')).toBeVisible()
  await expect(page.getByText('Non-stop')).toBeVisible()
  await expect(page.getByText(/Cached fare observations for your selected route/)).toBeVisible()
  await expect(page.getByRole('link', { name: /Book on Aviasales/ })).toHaveAttribute('href', 'https://aviasales.tpx.lv/ZOqzJHaf')
  await expect(page.getByRole('link', { name: /Open on Trexifly/ })).toHaveAttribute('href', 'https://flights.trexifly.com/?flightSearch=' + flightCode(departure))
  await expect(page.getByRole('link', { name: /Compare on Trip.com/ })).toHaveAttribute('href', 'https://www.trip.com/t/SsY6ZaegIX2')
  await expect(page.locator('main a[href*="wa.me"], main a[href*="whatsapp.com"], main button[aria-label*="WhatsApp"]')).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: 'WhatsApp Support' })).toHaveCount(1)
  await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveCount(1)
})

test('live White Label CTA opens the complete matching Lahore to Dubai search without an iframe', async ({ page }) => {
  const departure = localDateOffset(28)
  const offer = {
    id: 'LHE-DXB-EK-live-link', price: 245, currency: 'USD', airlineCode: 'EK', flightNumber: '204',
    departureAt: departure + 'T10:00:00Z', arrivalAt: departure + 'T12:00:00Z',
    stops: 0, durationMinutes: 120, bookingUrl: 'https://aviasales.tpx.lv/ZOqzJHaf',
    trexiflyBookingUrl: null, markerId: '806576', cached: true,
  }
  await page.route(flightSearchUrl, route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ ok: true, markerId: '806576', cached: true, offers: [offer] }),
  }))
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=' + departure + '&back=' + departure + '&tripType=one-way&adults=2&children=0&infants=0&cabin=Economy')

  const liveLink = page.getByTestId('white-label-live-results')
  await expect(liveLink).toBeVisible()
  await expect(liveLink).toHaveText(/See all live results from more airlines/)
  await expect(liveLink).toHaveAttribute('target', '_blank')
  await expect(liveLink).toHaveAttribute('rel', 'noopener')
  const expectedCode = buildWhiteLabelSearchCode({ origin: 'LHE', destination: 'DXB', departDate: departure, adults: 2, children: 0, infants: 0, cabin: 'economy' })
  const href = await liveLink.getAttribute('href')
  expect(href).toMatch(/^https:\/\/flights\.trexifly\.com\/\?flightSearch=/)
  expect(new URL(href!).searchParams.get('flightSearch')).toBe(expectedCode)
  await expect(page.locator('iframe')).toHaveCount(0)
})

test('no exact-date cached fare shows a clearly labelled partner fallback without fabricated flexible prices', async ({ page }) => {
  const departure = localDateOffset(24)
  await page.route(flightSearchUrl, route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, markerId: '806576', cached: true, offers: [] }),
  }))
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=' + departure + '&back=' + departure + '&tripType=one-way&adults=2')
  await expect(page.getByRole('region', { name: 'Live flight search fallback' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'No cached fares found for these exact dates' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Continue Search on Partner Portal/ })).toHaveAttribute('href', 'https://www.aviasales.com/search/' + flightCode(departure) + '?marker=806576')
  await expect(page.getByRole('link', { name: /Compare on Trip.com/ })).toHaveAttribute('href', 'https://www.trip.com/t/SsY6ZaegIX2')
  await expect(page.locator('body')).not.toContainText('USD 88')
  await expect(page.locator('body')).not.toContainText('Flexible dates in December 2026')
})

test('round-trip flight request and partner link preserve dates, passengers and cabin', async ({ page }) => {
  const departure = localDateOffset(30)
  const returnDate = localDateOffset(35)
  let requestUrl = ''
  await page.route(flightSearchUrl, route => {
    requestUrl = route.request().url()
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, offers: [] }) })
  })
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=' + departure + '&back=' + returnDate + '&tripType=round-trip&adults=2&children=1&infants=0&cabin=Business&pax=Business')
  await expect(page.getByRole('heading', { name: 'No cached fares found for these exact dates' })).toBeVisible()
  const request = new URL(requestUrl)
  expect(request.searchParams.get('origin')).toBe('LHE')
  expect(request.searchParams.get('destination')).toBe('DXB')
  expect(request.searchParams.get('departure_at')).toBe(departure)
  expect(request.searchParams.get('return_at')).toBe(returnDate)
  expect(request.searchParams.get('one_way')).toBe('false')
  expect(request.searchParams.get('adults')).toBe('2')
  expect(request.searchParams.get('children')).toBe('1')
  expect(request.searchParams.get('trip_class')).toBe('C')
  await expect(page.getByRole('link', { name: /Continue Search on Partner Portal/ })).toHaveAttribute('href', 'https://www.aviasales.com/search/' + flightCode(departure, returnDate, 'c', '21') + '?marker=806576')
})

test('provider errors show the safe partner fallback and never expose diagnostics', async ({ page }) => {
  const departure = localDateOffset(21)
  await page.route(flightSearchUrl, route => route.fulfill({
    status: 503,
    contentType: 'application/json',
    body: JSON.stringify({ error: 'TRAVELPAYOUTS_API_TOKEN invalid; upstream provider authorization failed.' }),
  }))
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=' + departure + '&back=' + departure + '&tripType=one-way&adults=2')
  await expect(page.getByRole('region', { name: 'Live flight search fallback' })).toBeVisible()
  await expect(page.getByText('No cached fares found for these exact dates')).toBeVisible()
  await expect(page.getByRole('link', { name: /Continue Search on Partner Portal/ })).toBeVisible()
  await expect(page.locator('body')).not.toContainText('TRAVELPAYOUTS_API_TOKEN')
  await expect(page.locator('body')).not.toContainText('upstream provider authorization failed')
})

test('uses nearby-date cached fares as full flight cards when exact-date offers are empty', async ({ page }) => {
  const departure = localDateOffset(21)
  const nearbyDeparture = localDateOffset(24)
  const nearbyOffer = {
    id: 'LHE-DXB-EK-204-nearby', price: 287, currency: 'USD', airlineCode: 'EK', flightNumber: '204',
    departureAt: nearbyDeparture + 'T10:00:00+05:00', arrivalAt: nearbyDeparture + 'T13:35:00+05:00',
    stops: 0, durationMinutes: 215, bookingUrl: 'https://www.aviasales.com/search/LHE-DXB?marker=806576',
    trexiflyBookingUrl: 'https://flights.trexifly.com/search/LHE-DXB', markerId: '806576', cached: true,
  }
  await page.route(flightSearchUrl, route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ ok: true, offers: [], flexibleOffers: [nearbyOffer] }),
  }))
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=' + departure + '&back=' + departure + '&tripType=one-way&adults=1')
  const cards = page.getByRole('region', { name: 'Flight result cards' })
  await expect(cards).toBeVisible()
  await expect(cards.getByText('Nearby date fare · ' + nearbyDeparture)).toBeVisible()
  await expect(cards.getByText('Emirates', { exact: true })).toBeVisible()
  await expect(cards.getByText('USD 287')).toBeVisible()
  await expect(cards.getByRole('link', { name: /Book on Aviasales/ })).toHaveAttribute('href', nearbyOffer.bookingUrl)
  await expect(cards.getByRole('link', { name: /Open on Trexifly/ })).toHaveAttribute('href', nearbyOffer.trexiflyBookingUrl)
  await expect(cards.getByRole('link', { name: /Compare on Trip.com/ })).toHaveAttribute('href', 'https://www.trip.com/t/SsY6ZaegIX2')
  await expect(page.getByRole('heading', { name: 'No cached fares found for these exact dates' })).toHaveCount(0)
  await expect(page.locator('main a[href*="wa.me"], main a[href*="whatsapp.com"], main button[aria-label*="WhatsApp"]')).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: 'WhatsApp Support' })).toHaveCount(1)
  await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveCount(1)
})
