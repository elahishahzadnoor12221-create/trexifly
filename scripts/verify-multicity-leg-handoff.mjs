import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const url = new URL('http://127.0.0.1:5365/results')
const segments = [
  { origin: 'Lahore (LHE)', destination: 'Jeddah (JED)', date: '2027-01-12' },
  { origin: 'Madinah (MED)', destination: 'Lahore (LHE)', date: '2027-01-19' },
]
for (const [key, value] of Object.entries({
  type: 'flights',
  tripType: 'multi-city',
  flightSegments: JSON.stringify(segments),
  adults: '2',
  pax: 'Economy',
})) url.searchParams.set(key, value)

await page.goto(url.toString(), { waitUntil: 'domcontentloaded' })
await page.locator('a').filter({ hasText: 'Search this leg' }).first().waitFor({ timeout: 20000 })
const links = await page.locator('a').filter({ hasText: 'Search this leg' }).evaluateAll(nodes => nodes.map(node => node.href))
const body = await page.locator('body').innerText()
const visual = await page.locator('section').filter({ hasText: 'Your multi-city itinerary' }).evaluate(el => ({ card: getComputedStyle(el).backgroundColor, title: getComputedStyle(el.querySelector('p')).color, detail: getComputedStyle(el.querySelector('li')).color, note: getComputedStyle(el.querySelector('section p') ?? el.querySelector('ol + p')).color }))
const checks = {
  twoLegButtons: links.length === 2,
  firstLegPrefill: links[0] === 'https://www.aviasales.com/search/LHE1201JED2?marker=806576',
  secondLegPrefill: links[1] === 'https://www.aviasales.com/search/MED1901LHE2?marker=806576',
  limitationClearlyExplained: body.includes('not one combined fare'),
}
await page.screenshot({ path: 'reports/final-skyscanner-polish/multi-city-leg-handoff-desktop.png', fullPage: true })
console.log(JSON.stringify({ checks, links, visual }, null, 2))
await browser.close()
if (Object.values(checks).some(value => !value)) process.exit(1)
