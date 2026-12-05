import { expect, test } from '@playwright/test'

const flightSearchUrl = '**/api/flights/search?*'
const calendarUrl = '**/api/flights/calendar?*'
function futureDate(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}
function offerFor(departure: string) {
  return {
    id: 'LHE-DXB-EK-204', price: 100, currency: 'USD', airlineCode: 'EK', flightNumber: '204',
    departureAt: departure + 'T10:00:00Z', arrivalAt: departure + 'T12:00:00Z',
    stops: 0, durationMinutes: 120, bookingUrl: 'https://aviasales.tpx.lv/ZOqzJHaf',
    trexiflyBookingUrl: 'https://flights.trexifly.com/?flightSearch=LHE' + departure.slice(8, 10) + departure.slice(5, 7) + 'DXB',
    markerId: '806576', cached: true,
  }
}
async function mockFlightApi(page: import('@playwright/test').Page) {
  await page.route(flightSearchUrl, route => {
    const departure = new URL(route.request().url()).searchParams.get('departure_at') ?? futureDate(21)
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, offers: [offerFor(departure)], markerId: '806576', cached: true }) })
  })
  await page.route(calendarUrl, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prices: [] }) }))
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('trexifly.test.initialized')) {
      localStorage.removeItem('trexifly.my-trips.v1')
      sessionStorage.setItem('trexifly.test.initialized', '1')
    }
  })
})

test('My Trips saves an itinerary, stores a partner reference and supports manual status updates', async ({ page }) => {
  await page.goto('/my-trips')
  await expect(page.getByRole('heading', { name: 'My Trips' })).toBeVisible()
  await page.getByLabel('Trip name').fill('Islamabad to Dubai')
  await page.getByLabel('Category').selectOption('flights')
  await page.getByLabel('From / pickup').fill('Islamabad')
  await page.getByLabel('To / destination').fill('Dubai')
  await page.getByLabel('Start date').fill(futureDate(5))
  await page.getByLabel('Return / end date').fill(futureDate(10))
  await page.getByRole('button', { name: 'Save itinerary', exact: true }).click()
  const trip = page.locator('article').filter({ hasText: 'Islamabad to Dubai' })
  await expect(trip).toBeVisible()
  await expect(trip.getByLabel('Status for Islamabad to Dubai')).toHaveValue('Saved')
  await trip.getByRole('textbox', { name: 'Booking reference for Islamabad to Dubai' }).fill('AB12CD')
  await trip.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(trip.getByLabel('Status for Islamabad to Dubai')).toHaveValue('Reference Added')
  await trip.getByLabel('Status for Islamabad to Dubai').selectOption('Confirmed')
  await expect(trip.getByLabel('Status for Islamabad to Dubai')).toHaveValue('Confirmed')
  await expect(trip.getByRole('link', { name: /Request Trexifly support/ })).toHaveAttribute('href', /wa\.me\/923244921494/)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('trexifly.my-trips.v1') || '[]'))
  expect(saved).toHaveLength(1)
  expect(saved[0].bookingReference).toBe('AB12CD')
  expect(saved[0].status).toBe('Confirmed')
})

test('Saving a flight search from Results adds the itinerary to My Trips', async ({ page }) => {
  await mockFlightApi(page)
  const departure = futureDate(21)
  await page.goto('/results?type=flights&from=Islamabad%20(ISB)&to=Dubai%20(DXB)&out=' + departure + '&back=' + futureDate(26) + '&adults=2&children=0&infants=0&cabin=Economy')
  await page.getByRole('button', { name: 'Save Itinerary', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Itinerary saved')
  await page.goto('/my-trips')
  await expect(page.getByRole('heading', { name: 'Islamabad (ISB) to Dubai (DXB)' })).toBeVisible()
})

test('Transfer partner checkout CTA uses a tracked backend redirect and records Partner Checkout', async ({ page }) => {
  await page.goto('/results?type=transfers&service=airport-transfer&from=DXB&to=Dubai%20Marina&out=' + futureDate(10) + '&back=' + futureDate(10) + '&passengers=2&luggage=2')
  const link = page.locator('a[data-affiliate-partner="kiwitaxi"]').first()
  await expect(link).toBeVisible()
  const href = new URL(await link.getAttribute('href') ?? '', page.url())
  expect(href.pathname).toBe('/api/affiliates/link')
  expect(href.searchParams.get('id')).toBe('kiwitaxi')
  await link.evaluate(el => {
    document.addEventListener('click', event => event.preventDefault(), { once: true, capture: true })
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  })
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('trexifly.my-trips.v1') || '[]'))
  expect(saved).toHaveLength(1)
  expect(saved[0].partner).toBe('Kiwitaxi')
  expect(saved[0].status).toBe('Partner Checkout')
})

test('Verified flight, Trip.com Stays and all three transfer handoffs remain intact', async ({ page }) => {
  await mockFlightApi(page)
  const departure = futureDate(21)
  await page.goto('/results?type=flights&from=Islamabad%20(ISB)&to=Dubai%20(DXB)&out=' + departure + '&back=' + futureDate(26))
  const flight = page.getByRole('region', { name: 'Flight result cards' })
  await expect(flight.getByRole('link', { name: /Book on Aviasales/ })).toHaveAttribute('href', 'https://aviasales.tpx.lv/ZOqzJHaf')
  await expect(flight.getByRole('link', { name: /Compare on Trip.com/ })).toHaveAttribute('href', 'https://www.trip.com/t/SsY6ZaegIX2')
  await expect(flight.locator('a[data-affiliate-marker="806576"]')).toHaveCount(2)
  await expect(page.getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)

  await page.goto('/results?type=hotels&to=Dubai&out=' + futureDate(10) + '&back=' + futureDate(14))
  const hotel = page.getByRole('region', { name: 'Native stay options' }).getByRole('link', { name: 'Search stays on Trip.com' }).first()
  await expect(hotel).toBeVisible()
  const hotelUrl = new URL(await hotel.getAttribute('href') ?? '', page.url())
  expect(hotelUrl.pathname).toBe('/api/affiliates/link')
  expect(hotelUrl.searchParams.get('id')).toBe('trip')
  await expect(hotel).toHaveAttribute('data-affiliate-status', 'dynamic')

  await page.goto('/results?type=transfers&service=airport-transfer&from=DXB&to=Dubai%20Marina&out=' + futureDate(10))
  for (const id of ['kiwitaxi', 'gettransfer', 'intui']) {
    const partner = page.locator('a[data-affiliate-partner="' + id + '"]').first()
    await expect(partner).toBeVisible()
    const url = new URL(await partner.getAttribute('href') ?? '', page.url())
    expect(url.pathname).toBe('/api/affiliates/link')
    expect(url.searchParams.get('id')).toBe(id)
  }
  await expect(page.getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)
})

test('Homepage exposes the five current categories without obsolete promo partner cards', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Travel categories' })
  for (const category of ['Stays', 'Flights', 'Airport Transfers', 'Umrah & Hajj', 'Northern Areas Tours']) {
    await expect(nav.getByRole('link', { name: category })).toBeVisible()
  }
  await expect(page.locator('section[aria-labelledby="promo-deals-title"]')).toHaveCount(0)
  await expect(page.locator('a[href*="europcar.com"], a[href*="hertz.com"], a[href*="getyourguide.com"], a[href*="viator.com"]')).toHaveCount(0)
})
