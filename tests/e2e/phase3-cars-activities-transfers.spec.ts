import { test, expect } from '@playwright/test'

function futureDate(offsetDays: number) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}

test('Homepage exposes the three native search controls and all five top-level travel categories', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('tablist', { name: 'Travel search type' })).toHaveCount(0)
  const navigation = page.getByRole('navigation', { name: 'Travel categories' })
  for (const name of ['Stays', 'Flights', 'Airport Transfers', 'Umrah & Hajj', 'Northern Areas Tours']) {
    await expect(navigation.getByRole('link', { name })).toBeVisible()
  }
  await expect(navigation.getByRole('link', { name: /Car|Activity/ })).toHaveCount(0)
})

test('Legacy homepage tabs remain hidden while the dedicated car results route renders the expanded rental fleet', async ({ page }) => {
  await page.goto('/?tab=cars')
  await expect(page.getByRole('heading', { name: 'Find your next stay' })).toBeVisible()
  await expect(page.getByRole('tab', { name: /Car rentals/ })).toHaveCount(0)
  await page.goto('/?tab=tours')
  await expect(page.getByRole('heading', { name: 'Find your next stay' })).toBeVisible()
  await expect(page.getByRole('tab', { name: /Activities|Tours/ })).toHaveCount(0)
  await page.goto('/results?type=cars&from=Heathrow&to=London&out=' + futureDate(10) + '&back=' + futureDate(14))
  await expect(page.getByRole('heading', { name: 'Car rentals in Heathrow' })).toBeVisible()
  await expect(page.locator('main article')).toHaveCount(6)
})

test('Airport transfer route is carried to the Kiwitaxi handoff and unsupported flight-tracking or guaranteed-price claims stay absent', async ({ page }) => {
  const date = futureDate(10)
  await page.goto('/results?type=transfers&service=airport-transfer&from=Dubai%20International%20Airport&to=Downtown%20Dubai&out=' + date + '&back=' + date + '&pickupTime=10%3A00&passengers=2&luggage=2')
  const link = page.locator('a[data-affiliate-partner="kiwitaxi"]').first()
  await expect(link).toBeVisible()
  const url = new URL(await link.getAttribute('href') ?? '', page.url())
  expect(url.pathname).toBe('/api/affiliates/link')
  expect(url.searchParams.get('id')).toBe('kiwitaxi')
  expect(url.searchParams.get('from')).toBe('Dubai International Airport')
  expect(url.searchParams.get('to')).toBe('Downtown Dubai')
  const text = (await page.locator('body').innerText()).toLowerCase()
  expect(text).not.toContain('flight tracking')
  expect(text).not.toContain('we monitor your flight')
  expect(text).not.toContain('guaranteed live price')
  expect(text).toContain('continue to partner websites to review their own current options')
})

test('Airport transfer handoffs expose Kiwitaxi, GetTransfer and Intui with verified tracked links', async ({ page }) => {
  await page.goto('/results?type=transfers&service=airport-transfer&from=DXB&to=Dubai%20Marina&out=' + futureDate(10))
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

test('Legacy activity result URLs do not display unsupported Tiqets inventory or activity cards', async ({ page }) => {
  await page.goto('/results?type=tours&to=Paris%2C%20France&out=' + futureDate(10))
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'Find your next stay' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Tiqets|Check Availability/ })).toHaveCount(0)
})
