import { expect, test } from '@playwright/test'

function futureDate(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}

test('results keeps the global category navigation and hides duplicate compact tabs', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.route('**/api/flights/search?*', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, offers: [], flexibleOffers: [] }) }))
  const departure = futureDate(21)
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=' + departure + '&back=' + futureDate(25))
  await expect(page.getByRole('link', { name: /Flights/ }).first()).toBeVisible()
  await expect(page.getByRole('tablist', { name: 'Travel search type' })).toHaveCount(0)
})

test('homepage desktop flight search controls stay on one aligned row at desktop breakpoints', async ({ page }) => {
  await page.route('https://photon.komoot.io/**', route => route.abort())
  await page.route('https://nominatim.openstreetmap.org/**', route => route.abort())
  await page.goto('/?tab=flights#search-widget')
  const form = page.locator('#search-widget > form')
  await expect(form.locator('[data-search-field="Trip type"]')).toBeVisible()
  const fields = ['Trip type', 'From', 'To', 'Departure / Return', 'Travellers', 'Search']
  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 900 })
    await form.scrollIntoViewIfNeeded()
    const boxes = await Promise.all(fields.map(async field => form.locator('[data-search-field="' + field + '"]').boundingBox()))
    expect(boxes.every(Boolean), 'All six controls must be present at ' + width + 'px').toBe(true)
    const positions = boxes as NonNullable<(typeof boxes)[number]>[]
    const firstY = positions[0].y
    for (const [index, box] of positions.entries()) {
      expect(Math.abs(box.y - firstY), fields[index] + ' must remain on the same row at ' + width + 'px').toBeLessThanOrEqual(8)
      if (index > 0) expect(box.x, fields[index] + ' must follow the previous control').toBeGreaterThanOrEqual(positions[index - 1].x + positions[index - 1].width - 1)
    }
  }
  for (const width of [768, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(form.locator('[data-search-field="Search"]')).toBeVisible()
    const dimensions = await form.evaluate(el => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }))
    expect(dimensions.scrollWidth, 'Search form must not overflow at ' + width + 'px').toBeLessThanOrEqual(dimensions.clientWidth + 1)
  }
})

test('mobile header and document remain inside the viewport', async ({ page }) => {
  for (const width of [390, 375]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    const dimensions = await page.evaluate(() => ({ viewport: window.innerWidth, body: document.body.scrollWidth, document: document.documentElement.scrollWidth }))
    expect(dimensions.body, 'Body must not overflow at ' + width + 'px').toBeLessThanOrEqual(dimensions.viewport)
    expect(dimensions.document, 'Document must not overflow at ' + width + 'px').toBeLessThanOrEqual(dimensions.viewport)
    await expect(page.getByRole('button', { name: /Switch to (dark|light) mode/ })).toBeVisible()
  }
})

test('flight calendar keeps future dates, long notices and selection CTA inside its card', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.route('**/api/flights/calendar**', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ ok: true, prices: [], message: 'No cached partner fares are currently available for this month. Check another month or continue to the booking partner to verify current schedules, fares, baggage and availability.' }),
  }))
  await page.goto('/?tab=flights#search-widget')
  await page.locator('[data-search-field="Departure / Return"] button').first().click()
  const calendar = page.getByRole('dialog', { name: 'Flight price calendar' })
  await expect(calendar.getByText(/No cached partner fares are currently available/)).toBeVisible()
  const cta = calendar.getByRole('button', { name: /Select for round-trip/ })
  const day = calendar.getByRole('button', { name: /price unavailable/ }).last()
  await expect(day).toBeVisible()
  await expect(cta).toBeEnabled()
  const card = await calendar.boundingBox()
  const button = await cta.boundingBox()
  const dayBox = await day.boundingBox()
  expect(card).not.toBeNull()
  expect(button).not.toBeNull()
  expect(dayBox).not.toBeNull()
  expect(button!.y + button!.height).toBeLessThanOrEqual(card!.y + card!.height + 1)
  expect(dayBox!.x).toBeGreaterThanOrEqual(card!.x)
  expect(dayBox!.x + dayBox!.width).toBeLessThanOrEqual(card!.x + card!.width + 1)
  const dimensions = await calendar.evaluate(el => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, overflowY: getComputedStyle(el).overflowY }))
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1)
  expect(dimensions.overflowY).toBe('auto')
})
