import { expect, test } from '@playwright/test'

const stayLink = (page: import('@playwright/test').Page) => page.getByRole('link', { name: 'Search stays on Trip.com' }).first()

test('Stays pass the complete selected search through the owner-supplied Trip.com affiliate redirect', async ({ page }) => {
  await page.goto('/results?type=hotels&to=Tokyo&out=2026-12-10&back=2026-12-14&adults=2&children=2&childAges=5%2C8&rooms=2&pax=2%20adults')
  await expect(page.getByRole('region', { name: 'Native stay options' })).toBeVisible()
  const link = stayLink(page)
  await expect(link).toBeVisible()
  const href = new URL(await link.getAttribute('href') ?? '', page.url())
  expect(href.pathname).toBe('/api/affiliates/link')
  expect(href.searchParams.get('id')).toBe('trip')
  expect(href.searchParams.get('to')).toBe('Tokyo')
  expect(href.searchParams.get('out')).toBe('2026-12-10')
  expect(href.searchParams.get('back')).toBe('2026-12-14')
  expect(href.searchParams.get('adults')).toBe('2')
  expect(href.searchParams.get('children')).toBe('2')
  expect(href.searchParams.get('childAges')).toBe('5,8')
  expect(href.searchParams.get('rooms')).toBe('2')
  await expect(link).toHaveAttribute('data-affiliate-status', 'dynamic')
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(page.locator('a[href="https://www.trip.com/t/SsY6ZaegIX2"]')).toHaveCount(0)
})

test('Stays expose only the configured Trip.com partner handoff and no fabricated inventory', async ({ page }) => {
  await page.goto('/results?type=hotels&to=Dubai&out=2026-12-10&back=2026-12-14&adults=1&children=0&rooms=1')
  await expect(page.getByRole('heading', { name: 'Stays in Dubai' })).toBeVisible()
  await expect(stayLink(page)).toBeVisible()
  await expect(page.getByRole('link', { name: /Search hotels on Klook|Search hotels on KKday/ })).toHaveCount(0)
  await expect(page.locator('main article')).toHaveCount(3)
  await expect(page.getByText(/does not display live hotel listings or prices/i)).toBeVisible()
})
