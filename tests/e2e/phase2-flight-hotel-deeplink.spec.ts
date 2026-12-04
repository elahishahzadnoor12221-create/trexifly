import { test, expect } from '@playwright/test'

const deepLink = 'https://flights.trexifly.com/?flightSearch=LHE1012DXB1412c211'

test('Flights deep-link to Trexifly White Label with route, dates, cabin and every passenger', async ({ page }) => {
  let requested: URL | undefined
  await page.route('**/api/flights/search?*', async route => {
    requested = new URL(route.request().url())
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, searchUrl: 'https://aviasales.tpx.lv/should-not-be-used', deepLinkReady: true, offers: [{ id: 'test-flight-1', price: 100, currency: 'USD', airlineCode: 'EK', flightNumber: '204', departureAt: '2026-12-10T10:00:00Z', arrivalAt: '2026-12-10T12:00:00Z', stops: 0, durationMinutes: 120, bookingUrl: 'https://aviasales.tpx.lv/should-not-be-used', markerId: '806576' }], flexibleOffers: [] }),
    })
  })
  await page.route('**/api/flights/calendar?*', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prices: [] }) }))
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=2026-12-10&back=2026-12-14&adults=2&children=1&infants=1&pax=Business')
  await expect.poll(() => requested?.searchParams.get('origin')).toBe('LHE')
  await expect.poll(() => requested?.searchParams.get('destination')).toBe('DXB')
  await expect.poll(() => requested?.searchParams.get('departure_at')).toBe('2026-12-10')
  await expect.poll(() => requested?.searchParams.get('return_at')).toBe('2026-12-14')
  await expect.poll(() => requested?.searchParams.get('adults')).toBe('2')
  await expect.poll(() => requested?.searchParams.get('children')).toBe('1')
  await expect.poll(() => requested?.searchParams.get('infants')).toBe('1')
  await expect.poll(() => requested?.searchParams.get('trip_class')).toBe('C')
  await expect(page.getByRole('region', { name: 'Live flight prices' }).getByText('Your origin, destination, dates, passenger count and cabin are pre-filled on Trexifly White Label.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'See live prices' })).toHaveAttribute('href', deepLink)
  await expect(page.getByRole('link', { name: 'Search pre-filled' })).toHaveAttribute('href', deepLink)

  const whatsapp = new URL(await page.getByRole('link', { name: /Book via WhatsApp/ }).getAttribute('href') ?? '')
  const message = whatsapp.searchParams.get('text') ?? ''
  expect(whatsapp.origin).toBe('https://wa.me')
  expect(message).toContain('Origin: Lahore (LHE)')
  expect(message).toContain('Destination: Dubai (DXB)')
  expect(message).toContain('Passengers: 2 adults, 1 child, 1 infant')
  expect(message).toContain('Cabin: Business')
})

test('Hotel and Umrah package result pages expose a WhatsApp booking fallback', async ({ page }) => {
  await page.goto('/results?type=hotels&to=Makkah&out=2026-12-10&back=2026-12-14&adults=2&children=1&childAges=7&rooms=1')
  let whatsapp = new URL(await page.getByRole('link', { name: /Book via WhatsApp/ }).getAttribute('href') ?? '')
  let message = whatsapp.searchParams.get('text') ?? ''
  expect(message).toContain('Destination: Makkah')
  expect(message).toContain('Check-in: 2026-12-10')
  expect(message).toContain('Check-out: 2026-12-14')
  expect(message).toContain('Guests: 2 adults, 1 children')
  expect(message).toContain('Rooms: 1')
  expect(message).toContain('Child ages: 7')

  await page.goto('/results?type=tours&to=Makkah&out=2026-12-10&back=2026-12-14&duration=5-7%20days&pkg=Private')
  whatsapp = new URL(await page.getByRole('link', { name: /Book via WhatsApp/ }).getAttribute('href') ?? '')
  message = whatsapp.searchParams.get('text') ?? ''
  expect(message).toContain('Umrah / tour package')
  expect(message).toContain('Destination: Makkah')
  expect(message).toContain('Package: Private')
})
