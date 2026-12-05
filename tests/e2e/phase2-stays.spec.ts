import { expect, test } from '@playwright/test'

const staysUrl = '/results?type=hotels&to=London%2C%20United%20Kingdom&out=2026-12-10&back=2026-12-14&adults=2&children=1&rooms=2&childAges=7&pax=2%20adults%20%2F%201%20child%20%2F%202%20rooms'

test('Stays results expose the configured Trip.com handoff without fabricated listings', async ({ page }) => {
  await page.goto(staysUrl)
  await expect(page.getByRole('heading', { name: 'Stays in London, United Kingdom', exact: true })).toBeVisible()
  const summary = page.getByRole('region', { name: 'Your Trip Search Summary' })
  await expect(summary).toContainText('2 adults / 1 children / 2 rooms')
  await expect(summary).toContainText('7 years')
  const links = page.getByRole('region', { name: 'Native stay options' }).getByRole('link', { name: 'Search stays on Trip.com' })
  await expect(links).toHaveCount(7)
  const tripUrl = new URL(await links.first().getAttribute('href') ?? '', page.url())
  expect(tripUrl.pathname).toBe('/api/affiliates/link')
  expect(tripUrl.searchParams.get('to')).toBe('London, United Kingdom')
  expect(tripUrl.searchParams.get('out')).toBe('2026-12-10')
  expect(tripUrl.searchParams.get('back')).toBe('2026-12-14')
  expect(tripUrl.searchParams.get('adults')).toBe('2')
  expect(tripUrl.searchParams.get('children')).toBe('1')
  expect(tripUrl.searchParams.get('childAges')).toBe('7')
  expect(tripUrl.searchParams.get('rooms')).toBe('2')
  await expect(links.first()).toHaveAttribute('target', '_blank')
  await expect(links.first()).toHaveAttribute('rel', /sponsored/)
  await expect(links.first()).toHaveAttribute('data-affiliate-status', 'dynamic')
  await expect(page.getByRole('link', { name: /Search on Klook Hotels/ })).toHaveCount(7)
  await expect(page.getByText(/does not display live hotel listings or prices/i).last()).toBeVisible()
  await expect(page.locator('main article')).toHaveCount(7)
})

test('Stays search form submits a global destination and selected dates', async ({ page }) => {
  await page.goto('/?tab=hotels#search-widget')
  await page.getByRole('combobox', { name: 'Destination' }).fill('Dublin, Ireland')
  await page.getByLabel('Check-in').fill('2026-12-10')
  await page.getByLabel('Check-out').fill('2026-12-13')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page).toHaveURL(/\/results\?type=hotels/)
  await expect(page.getByRole('heading', { name: 'Stays in Dublin, Ireland', exact: true })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Native stay options' }).getByRole('link', { name: 'Search stays on Trip.com' }).first()).toBeVisible()
  await expect(page.locator('main article')).toHaveCount(7)
})

test('Stays results support Light and Dark themes without showing sample inventory', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('trexifly.theme', 'light'))
  await page.goto(staysUrl)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.getByRole('region', { name: 'Native stay options' })).toBeVisible()
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('region', { name: 'Native stay options' })).toBeVisible()
  await expect(page.locator('main article')).toHaveCount(7)
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('five original stays destination guides are reachable and SEO titled', async ({ page }) => {
  const routes = [
    '/guides/stays-dubai-makkah',
    '/guides/stays-london-europe',
    '/guides/stays-new-york-toronto',
    '/guides/stays-sydney-auckland',
    '/guides/stays-northern-pakistan',
  ]
  for (const route of routes) {
    await page.goto(route)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page).toHaveTitle(/\| Trexifly$/)
    await expect(page.getByRole('link', { name: 'Search Stays' })).toBeVisible()
  }
})
