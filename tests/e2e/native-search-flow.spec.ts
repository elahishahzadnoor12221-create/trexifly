import { test, expect } from '@playwright/test'

test.use({ video: 'off', trace: 'off' })

const flightSearchUrl = '**/api/flights/search?*'
const sampleOffer = {
  id: 'LHE-DXB-EK-204', price: 100, currency: 'USD', airlineCode: 'EK', flightNumber: '204',
  departureAt: '2026-12-20T10:00:00Z', arrivalAt: '2026-12-20T12:00:00Z',
  stops: 0, durationMinutes: 120, bookingUrl: 'https://aviasales.tpx.lv/ZOqzJHaf',
  trexiflyBookingUrl: 'https://flights.trexifly.com/?flightSearch=LHE2012DXB', markerId: '806576', cached: true,
}

test('Flights render native Trexifly fare cards and never expose WhatsApp or an embedded provider widget', async ({ page }) => {
  await page.route(flightSearchUrl, route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ ok: true, offers: [sampleOffer], markerId: '806576', cached: true }),
  }))
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=2026-12-20&back=2026-12-20&tripType=one-way&adults=1&children=0&infants=0&cabin=Economy')
  const cards = page.getByRole('region', { name: 'Flight result cards' })
  await expect(cards).toBeVisible()
  await expect(cards.getByRole('heading', { name: 'Available flight fares' })).toBeVisible()
  await expect(cards.getByText('Emirates')).toBeVisible()
  await expect(cards.getByText(/Flight 204.*EK/)).toBeVisible()
  await expect(cards.getByText('USD 100')).toBeVisible()
  await expect(cards.getByText('Non-stop')).toBeVisible()
  await expect(cards.getByRole('link', { name: /Book on Aviasales/ })).toHaveAttribute('href', 'https://aviasales.tpx.lv/ZOqzJHaf')
  await expect(cards.getByRole('link', { name: /Compare on Trip.com/ })).toHaveAttribute('href', 'https://www.trip.com/t/SsY6ZaegIX2')
  await expect(cards.locator('a[data-affiliate-marker="806576"]')).toHaveCount(2)
  await expect(page.locator('#tpwl-search, #tpwl-tickets, script#tpwl-widget-main, iframe')).toHaveCount(0)
  await expect(page.locator('main').getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: 'WhatsApp Support' })).toHaveCount(1)
  await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveCount(1)
  await expect(page.locator('body')).not.toContainText('806576')
})

test('Homepage Flights search navigates to branded Results in the same tab', async ({ page }) => {
  await page.route(flightSearchUrl, route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ ok: true, offers: [sampleOffer], markerId: '806576', cached: true }),
  }))
  await page.goto('/?tab=flights#search-widget', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page).toHaveURL(/\/results\?type=flights/)
  await expect(page.getByRole('region', { name: 'Flight result cards' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Available flight fares' })).toBeVisible()
  await expect(page.locator('main').getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: 'WhatsApp Support' })).toHaveCount(1)
  await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveCount(1)
})

test('Invalid airport input keeps the validation alert and does not navigate', async ({ page }) => {
  await page.goto('/?tab=flights', { waitUntil: 'domcontentloaded' })
  const airports = page.locator('input[role="combobox"]')
  await airports.nth(0).fill('Somewhere Unknown')
  await airports.nth(1).fill('Dubai (DXB)')
  const originalPath = new URL(page.url()).pathname
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('recognised airport locations')
  await expect.poll(() => new URL(page.url()).pathname).toBe(originalPath)
})

test('Stays results disclose the Trip.com partner handoff without fabricated inventory', async ({ page }) => {
  await page.goto('/results?type=hotels&to=Dubai&out=2026-12-15&back=2026-12-20&adults=2&children=0&rooms=1')
  await expect(page.getByRole('heading', { name: 'Stays in Dubai', exact: true })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Native stay options' })).toBeVisible()
  const tripLink = page.getByRole('link', { name: 'Search stays on Trip.com' }).first()
  const tripUrl = new URL(await tripLink.getAttribute('href') ?? '', page.url())
  expect(tripUrl.pathname).toBe('/api/affiliates/link')
  expect(tripUrl.searchParams.get('to')).toBe('Dubai')
  expect(tripUrl.searchParams.get('out')).toBe('2026-12-15')
  expect(tripUrl.searchParams.get('back')).toBe('2026-12-20')
  await expect(tripLink).toHaveAttribute('data-affiliate-status', 'dynamic')
  await expect(page.getByText(/does not display live hotel listings or prices/i).last()).toBeVisible()
  await expect(page.locator('main article')).toHaveCount(7)
})

test('Trip.com Stays handoff remains readable in light and dark themes', async ({ page }) => {
  await page.goto('/results?type=hotels&to=Dubai&out=2026-12-15&back=2026-12-20')
  const notice = page.getByRole('link', { name: 'Search stays on Trip.com' }).first()
  await expect(notice).toBeVisible()
  await page.evaluate(() => document.documentElement.classList.add('dark'))
  await expect(notice).toBeVisible()
  await page.evaluate(() => document.documentElement.classList.remove('dark'))
  await expect(notice).toBeVisible()
})
