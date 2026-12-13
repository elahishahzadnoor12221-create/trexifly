import { test, expect } from '@playwright/test'

function futureDate(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}

test('Flights preserve route, dates, cabin and every passenger in the API request and partner handoff', async ({ page }) => {
  let requested: URL | undefined
  const departure = futureDate(21)
  const returning = futureDate(25)
  await page.route('**/api/flights/search?*', async route => {
    requested = new URL(route.request().url())
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, markerId: '806576', offers: [{
        id: 'test-flight-1', price: 100, currency: 'USD', airlineCode: 'EK', flightNumber: '204',
        departureAt: departure + 'T10:00:00Z', arrivalAt: departure + 'T12:00:00Z',
        stops: 0, durationMinutes: 120, bookingUrl: 'https://aviasales.tpx.lv/ZOqzJHaf',
        trexiflyBookingUrl: 'https://flights.trexifly.com/?flightSearch=LHE' + departure.slice(8, 10) + departure.slice(5, 7) + 'DXB',
        markerId: '806576',
      }] }),
    })
  })
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=' + departure + '&back=' + returning + '&adults=2&children=1&infants=1&cabin=Business&pax=Business')
  await expect.poll(() => requested?.searchParams.get('origin')).toBe('LHE')
  await expect.poll(() => requested?.searchParams.get('destination')).toBe('DXB')
  await expect.poll(() => requested?.searchParams.get('departure_at')).toBe(departure)
  await expect.poll(() => requested?.searchParams.get('return_at')).toBe(returning)
  await expect.poll(() => requested?.searchParams.get('adults')).toBe('2')
  await expect.poll(() => requested?.searchParams.get('children')).toBe('1')
  await expect.poll(() => requested?.searchParams.get('infants')).toBe('1')
  await expect.poll(() => requested?.searchParams.get('trip_class')).toBe('C')
  const cards = page.getByRole('region', { name: 'Flight result cards' })
  await expect(cards).toBeVisible()
  await expect(cards.getByRole('link', { name: /Book on Aviasales/ })).toHaveAttribute('href', 'https://aviasales.tpx.lv/ZOqzJHaf')
  await expect(cards.getByRole('link', { name: /Open on Trexifly/ })).toBeVisible()
  await expect(cards.getByRole('link', { name: /Compare on Trip.com/ })).toHaveAttribute('href', 'https://www.trip.com/t/SsY6ZaegIX2')
  await expect(page.locator('main').getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: 'WhatsApp Support' })).toHaveCount(1)
  await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveCount(1)
})

test('WhatsApp remains hidden on every Results route while Umrah and Northern Areas remain separate top-level pages', async ({ page }) => {
  const departure = futureDate(21)
  await page.goto('/results?type=hotels&to=Makkah&out=' + departure + '&back=' + futureDate(25) + '&adults=2&children=1&childAges=7&rooms=1')
  await expect(page.getByRole('region', { name: 'Native stay options' })).toBeVisible()
  await expect(page.locator('main').getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: 'WhatsApp Support' })).toHaveCount(1)
  await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveCount(1)

  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=' + departure + '&back=' + departure + '&tripType=one-way')
  await expect(page.locator('main').getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: 'WhatsApp Support' })).toHaveCount(1)
  await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveCount(1)

  await page.goto('/umrah')
  await expect(page.getByRole('heading', { name: 'Umrah & Hajj Packages' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Get Today's Rate on WhatsApp/ }).first()).toBeVisible()

  await page.goto('/pakistan-tours')
  await expect(page.getByRole('heading', { name: 'Pakistan Northern Areas Tours' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Customize & Book on WhatsApp/ }).first()).toBeVisible()
})
