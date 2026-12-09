import { expect, test } from '@playwright/test'

function futureDate(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}

test('header keeps the logo separate from the five-category navigation at desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const logo = page.getByRole('banner').getByRole('link', { name: 'Trexifly home' })
  const nav = page.locator('.site-header nav[aria-label="Travel categories"]:visible')
  await expect(logo).toBeVisible()
  await expect(nav).toBeVisible()
  for (const label of ['Stays', 'Flights', 'Airport Transfers', 'Umrah & Hajj', 'Northern Areas Tours']) {
    await expect(nav.getByRole('link', { name: label })).toBeVisible()
  }
  const logoBox = await logo.boundingBox()
  const navBox = await nav.boundingBox()
  expect(logoBox).not.toBeNull()
  expect(navBox).not.toBeNull()
  expect(navBox!.y).toBeGreaterThanOrEqual(logoBox!.y + logoBox!.height - 1)
})

test('transfer Results retain submitted search details and verified provider handoffs', async ({ page }) => {
  const date = futureDate(10)
  await page.goto('/results?type=transfers&service=airport-transfer&from=Dubai%20Airport&to=Downtown%20Dubai&out=' + date + '&back=' + date + '&pickupTime=11%3A30&passengers=3&luggage=2')
  const summary = page.getByRole('region', { name: 'Your Trip Search Summary' })
  await expect(summary).toBeVisible()
  for (const value of ['Dubai Airport', 'Downtown Dubai', '3', '2']) await expect(summary).toContainText(value)
  for (const id of ['kiwitaxi', 'gettransfer', 'intui']) {
    const link = page.locator('a[data-affiliate-partner="' + id + '"]').first()
    await expect(link).toBeVisible()
    const url = new URL(await link.getAttribute('href') ?? '', page.url())
    expect(url.pathname).toBe('/api/affiliates/link')
    expect(url.searchParams.get('id')).toBe(id)
  }
  await expect(page.locator('main article')).toHaveCount(6)
  await expect(page.locator('main').getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: 'WhatsApp Support' })).toHaveCount(1)
  await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveCount(1)
})

test('Stays Results show submitted details and the dynamic Trip.com partner handoff', async ({ page }) => {
  const date = futureDate(10)
  await page.goto('/results?type=hotels&to=Dubai&out=' + date + '&back=' + futureDate(14) + '&adults=2&children=1&rooms=2&childAges=7')
  const summary = page.getByRole('region', { name: 'Your Trip Search Summary' })
  await expect(summary).toBeVisible()
  await expect(summary).toContainText('Dubai')
  await expect(summary).toContainText('2 adults / 1 children / 2 rooms')
  await expect(summary).toContainText('7 years')
  await expect(page.getByRole('region', { name: 'Native stay options' })).toBeVisible()
  const link = page.getByRole('link', { name: 'Search stays on Trip.com' }).first()
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('data-affiliate-status', 'dynamic')
  const redirect = new URL(await link.getAttribute('href') ?? '', page.url())
  expect(redirect.pathname).toBe('/api/affiliates/link')
  expect(redirect.searchParams.get('id')).toBe('trip')
  await expect(page.locator('main article')).toHaveCount(7)
})

test('Flights without a cached fare show the safe Aviasales and Trip.com partner fallback', async ({ page }) => {
  const departure = futureDate(21)
  await page.route('**/api/flights/search?*', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ ok: true, cached: true, offers: [] }),
  }))
  await page.route('**/api/flights/calendar?*', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prices: [] }),
  }))
  await page.goto('/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=' + departure + '&back=' + departure + '&tripType=one-way&adults=2&children=1&infants=0&cabin=Economy')
  const fallback = page.getByRole('region', { name: 'Live flight search fallback' })
  await expect(fallback).toBeVisible()
  await expect(fallback.getByRole('heading', { name: 'No cached fares found for these exact dates' })).toBeVisible()
  const partner = fallback.getByRole('link', { name: /Continue Search on Partner Portal/ })
  await expect(partner).toHaveAttribute('href', /https:\/\/www\.aviasales\.com\/search\/.+marker=806576/)
  await expect(fallback.getByRole('link', { name: /Compare on Trip.com/ })).toHaveAttribute('href', 'https://www.trip.com/t/SsY6ZaegIX2')
  await expect(page.locator('main').getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: 'WhatsApp Support' })).toHaveCount(1)
  await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveCount(1)
})
