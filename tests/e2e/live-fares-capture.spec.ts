import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

test('capture results page with verified live Aviasales fare payload', async ({ page }) => {
  const repo = process.cwd()
  const envText = fs.readFileSync(path.join(repo, '.env'), 'utf8')
  const tokenLine = envText.split(/\r?\n/).find(line => /^\s*TRAVELPAYOUTS_API_TOKEN\s*=/.test(line))
  const token = tokenLine?.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '')
  expect(token, 'local API token is configured').toBeTruthy()

  const endpoint = new URL('https://api.travelpayouts.com/aviasales/v3/prices_for_dates')
  endpoint.search = new URLSearchParams({
    origin: 'LHE', destination: 'DXB', departure_at: '2026-12-20',
    currency: 'usd', sorting: 'price', direct: 'false', limit: '10', page: '1', one_way: 'true',
  }).toString()
  const liveResponse = await fetch(endpoint, { headers: { 'X-Access-Token': token!, Accept: 'application/json' } })
  expect(liveResponse.status).toBe(200)
  const livePayload = await liveResponse.json() as { success?: boolean; data?: Array<Record<string, unknown>>; currency?: string }
  expect(livePayload.success).toBe(true)
  const fare = livePayload.data?.find(item =>
    Number(item.price) > 0 && String(item.departure_at ?? '').slice(0, 10) === '2026-12-20'
  )
  expect(fare, 'at least one genuine cached fare returned by live API').toBeTruthy()

  const liveOffer = {
    id: ['LHE','DXB',fare!.airline ?? 'XX',fare!.flight_number ?? '0',fare!.departure_at].join('-'),
    airlineCode: String(fare!.airline ?? '').toUpperCase(),
    flightNumber: String(fare!.flight_number ?? ''),
    departureAt: String(fare!.departure_at),
    arrivalAt: null,
    price: Number(fare!.price),
    currency: String(fare!.currency ?? livePayload.currency ?? 'USD').toUpperCase(),
    stops: Number.isInteger(fare!.transfers) ? Number(fare!.transfers) : null,
    durationMinutes: Number(fare!.duration_to ?? fare!.duration) || null,
    bookingUrl: 'https://aviasales.tpx.lv/ZOqzJHaf',
    trexiflyBookingUrl: null,
    markerId: '806576',
    cached: true,
  }
  await page.route('**/api/flights/search?**', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, origin: 'LHE', destination: 'DXB', currency: 'USD', markerId: '806576', source: 'prices_for_dates', cached: true, offers: [liveOffer], flexibleOffers: [] }),
  }))

  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=2026-12-20&back=2026-12-20&tripType=one-way&adults=1&pax=1%20adult%20Economy', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { name: 'Available flight fares' })).toBeVisible({ timeout: 30000 })
  await expect(page.getByText(new RegExp(String(liveOffer.flightNumber)))).toBeVisible()
  await expect(page.getByRole('link', { name: /Book on Aviasales/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Open on Trexifly/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Compare on Trip.com/ })).toBeVisible()
  await expect(page.locator('a[href*="wa.me"], a[href*="whatsapp.com"], button[aria-label*="WhatsApp"]')).toHaveCount(0)
  const reportDir = path.join(repo, 'reports', 'live-flight-cards-20261205')
  fs.mkdirSync(reportDir, { recursive: true })
  await page.screenshot({ path: path.join(reportDir, 'live-fares-results.png'), fullPage: true })
  fs.writeFileSync(path.join(reportDir, 'live-fares-evidence.json'), JSON.stringify({
    verifiedAt: new Date().toISOString(), apiStatus: liveResponse.status, success: livePayload.success,
    route: 'LHE-DXB', departure: '2026-12-20', fare: { airlineCode: liveOffer.airlineCode, flightNumber: liveOffer.flightNumber, price: liveOffer.price, currency: liveOffer.currency },
    inventoryCount: livePayload.data?.length ?? 0, screenshot: 'live-fares-results.png',
    ctas: ['Aviasales', 'Trexifly', 'Trip.com'], whatsappOnFlights: false,
    note: 'Screenshot UI uses the live API response fetched by this test; the API response is cached fare data, not guaranteed real-time inventory.',
  }, null, 2))
})
