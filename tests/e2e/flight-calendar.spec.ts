import { test, expect } from '@playwright/test'

function futureDate(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}

test('homepage flight calendar selects departure and return, toggles trip type, and loads rolling prices', async ({ page }) => {
  const requests: Array<{ month: string; oneWay: string | null }> = []
  const departure = futureDate(21)
  const returning = futureDate(28)
  await page.route('**/api/flights/search?*', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ ok: true, offers: [], flexibleOffers: [] }),
  }))
  await page.route('**/api/flights/calendar**', route => {
    const url = new URL(route.request().url())
    const month = url.searchParams.get('month') ?? ''
    const oneWay = url.searchParams.get('one_way')
    requests.push({ month, oneWay })
    const prices = [departure, returning].filter(date => date.slice(0, 7) === month).map((date, index) => ({ date, price: index ? 145 : 99, currency: 'USD' }))
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, month, prices, markerId: '806576' }) })
  })

  await page.goto('/?tab=flights#search-widget')
  await expect(page.getByRole('tablist', { name: 'Travel search type' })).toHaveCount(0)
  await page.locator('[data-search-field="Departure / Return"] button').first().click()
  let calendar = page.getByRole('dialog', { name: 'Flight price calendar' })
  await expect(calendar).toBeVisible()
  await expect(calendar.getByRole('heading', { name: /December|January/ }).first()).toBeVisible()
  await expect.poll(() => requests.some(request => request.oneWay === 'false')).toBeTruthy()

  await calendar.getByRole('button', { name: new RegExp('^' + departure) }).click()
  await expect(calendar.getByText('2. Choose return date (dates before departure are disabled)')).toBeVisible()
  await expect(calendar.getByRole('button', { name: new RegExp('^' + futureDate(20)) })).toBeDisabled()
  await calendar.getByRole('button', { name: new RegExp('^' + returning) }).click()
  const roundTripCta = calendar.getByRole('button', { name: /Select for round-trip/ })
  await expect(roundTripCta).toBeEnabled()
  await roundTripCta.click()
  await expect(page.locator('[data-search-field="Departure / Return"]')).toContainText(departure)
  await expect(page.locator('[data-search-field="Departure / Return"]')).toContainText(returning)

  await page.locator('[data-search-field="Departure / Return"] button').first().click()
  calendar = page.getByRole('dialog', { name: 'Flight price calendar' })
  await calendar.getByRole('group', { name: 'Calendar trip type' }).getByRole('button', { name: 'One-way' }).click()
  await expect.poll(() => requests.some(request => request.oneWay === 'true')).toBeTruthy()
  const oneWayCta = calendar.getByRole('button', { name: /Select for one-way trip/ })
  await expect(oneWayCta).toBeEnabled()
  await oneWayCta.click()

  await page.locator('[data-search-field="Departure / Return"] button').first().click()
  calendar = page.getByRole('dialog', { name: 'Flight price calendar' })
  const years = calendar.getByLabel('Calendar year')
  await expect(years.locator('option')).toHaveCount(2)
  await years.selectOption(String(new Date().getFullYear() + 1))
  await expect(calendar.getByRole('heading', { name: 'January ' + (new Date().getFullYear() + 1) })).toBeVisible()
  await expect(calendar.getByRole('heading', { name: 'February ' + (new Date().getFullYear() + 1) })).toBeVisible()
  const octoberRequest = page.waitForRequest(request => request.url().includes('month=' + (new Date().getFullYear() + 1) + '-10'))
  await calendar.getByLabel('Calendar month').selectOption('9')
  await octoberRequest
  await expect(calendar.getByRole('heading', { name: 'October ' + (new Date().getFullYear() + 1) })).toBeVisible()
  await expect(calendar.getByRole('heading', { name: 'November ' + (new Date().getFullYear() + 1) })).toBeVisible()
  await expect(calendar.getByRole('button', { name: 'Next month' })).toBeDisabled()
  expect(requests.some(request => request.month === (new Date().getFullYear() + 1) + '-10')).toBeTruthy()
})
