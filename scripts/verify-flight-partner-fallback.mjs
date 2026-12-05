import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const code = 'LHE1501DXB20012'
let apiProbeUrl = ''
await page.route('**/api/flights/search?**', async route => {
  apiProbeUrl = route.request().url()
  await route.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ error: 'Flight data is temporarily unavailable.', upstreamStatus: 401 }) })
})
const url = new URL('http://127.0.0.1:5365/results')
for (const [key, value] of Object.entries({
  type: 'flights', from: 'Lahore (LHE)', to: 'Dubai (DXB)',
  out: '2027-01-15', back: '2027-01-20', adults: '2', children: '0',
  pax: 'Economy', flightSearch: code,
})) url.searchParams.set(key, value)

await page.goto(url.toString(), { waitUntil: 'domcontentloaded' })
await page.getByRole('region', { name: 'Live flight search fallback' }).waitFor({ timeout: 20000 })
const card = page.getByRole('region', { name: 'Live flight search fallback' })
const href = await card.getByRole('link', { name: /Continue Search on Partner Portal/ }).getAttribute('href')
const tripComLink = card.getByRole('link', { name: /Compare on Trip.com/ })
const tripComHref = await tripComLink.getAttribute('href')
const checks = {
  brandedFallbackVisible: await card.isVisible(),
  partnerPortalButtonVisible: await card.getByRole('link', { name: /Continue Search on Partner Portal/ }).isVisible(),
  tripComCompareButtonVisible: await tripComLink.isVisible(),
  tripComCompareUrl: tripComHref === 'https://www.trip.com/t/SsY6ZaegIX2',
  tripComOpensNewTab: await tripComLink.getAttribute('target') === '_blank',
  directAviasalesSearch: href === `https://www.aviasales.com/search/${code}?marker=806576`,
  opensNewTab: await card.getByRole('link', { name: /Continue Search on Partner Portal/ }).getAttribute('target') === '_blank',
  markerAttached: href?.includes('marker=806576') ?? false,
  iframeHiddenOnFailure: await page.locator('iframe[title*="live flight search"]').count() === 0,
  noWhatsAppCta: await page.locator('a[href*="wa.me"], a[aria-label*="WhatsApp"], a[title*="WhatsApp"]').count() === 0,
  noRawProviderError: !(await page.locator('body').innerText()).includes('Access denied'),
  apiProbePreservesRoute: apiProbeUrl.includes('origin=LHE') && apiProbeUrl.includes('destination=DXB') && apiProbeUrl.includes('departure_at=2027-01-15') && apiProbeUrl.includes('return_at=2027-01-20'),
}
await page.screenshot({ path: 'reports/final-skyscanner-polish/flight-partner-fallback-desktop.png', fullPage: true })
await page.setViewportSize({ width: 390, height: 844 })
await page.screenshot({ path: 'reports/final-skyscanner-polish/flight-partner-fallback-mobile.png', fullPage: true })
await page.goto('http://127.0.0.1:5365/?tab=flights', { waitUntil: 'domcontentloaded' })
const homeFlightWhatsAppCount = await page.locator('a[href*="wa.me"], a[aria-label*="WhatsApp"], a[title*="WhatsApp"]').count()
await page.goto('http://127.0.0.1:5365/flights/lahore-to-dubai', { waitUntil: 'domcontentloaded' })
const flightLandingWhatsAppCount = await page.locator('a[href*="wa.me"], a[aria-label*="WhatsApp"], a[title*="WhatsApp"]').count()
await page.goto('http://127.0.0.1:5365/umrah', { waitUntil: 'domcontentloaded' })
const umrahWhatsAppCount = await page.locator('a[href*="wa.me"]').count()
await page.goto('http://127.0.0.1:5365/pakistan-tours', { waitUntil: 'domcontentloaded' })
const toursWhatsAppCount = await page.locator('a[href*="wa.me"]').count()
checks.homeFlightNoWhatsApp = homeFlightWhatsAppCount === 0
checks.flightLandingNoWhatsApp = flightLandingWhatsAppCount === 0
checks.umrahWhatsAppRetained = umrahWhatsAppCount >= 3
checks.northernToursWhatsAppRetained = toursWhatsAppCount >= 3

console.log(JSON.stringify({ checks, href, apiProbeUrl, homeFlightWhatsAppCount, flightLandingWhatsAppCount, umrahWhatsAppCount, toursWhatsAppCount }, null, 2))
await browser.close()
if (Object.values(checks).some(value => !value)) process.exit(1)
