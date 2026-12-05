import { expect, test } from '@playwright/test'

function futureDate(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}

test('Current navigation offers Stays, Flights, Airport Transfers, Umrah & Hajj and Northern Areas Tours only', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Travel categories' })
  for (const label of ['Stays', 'Flights', 'Airport Transfers', 'Umrah & Hajj', 'Northern Areas Tours']) {
    await expect(nav.getByRole('link', { name: label })).toBeVisible()
  }
  await expect(nav.getByRole('link', { name: /Car rentals|Activities/ })).toHaveCount(0)
})

test('Airport transfers use all configured verified GetTransfer, Intui and Kiwitaxi handoffs', async ({ page }) => {
  await page.goto('/results?type=transfers&service=airport-transfer&from=Dubai%20International%20Airport&to=Dubai%20Marina&out=' + futureDate(10) + '&back=' + futureDate(12) + '&pickupTime=08%3A15&passengers=3&luggage=4')
  await expect(page.getByRole('heading', { name: 'Airport transfers' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Your Trip Search Summary' })).toContainText('Dubai International Airport')
  await expect(page.getByRole('region', { name: 'Your Trip Search Summary' })).toContainText('Dubai Marina')
  for (const id of ['gettransfer', 'intui', 'kiwitaxi']) {
    const link = page.locator('a[data-affiliate-partner="' + id + '"]').first()
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('data-affiliate-status', 'verified')
    const url = new URL(await link.getAttribute('href') ?? '', page.url())
    expect(url.pathname).toBe('/api/affiliates/link')
    expect(url.searchParams.get('id')).toBe(id)
    expect(url.searchParams.get('from')).toBe('Dubai International Airport')
    expect(url.searchParams.get('to')).toBe('Dubai Marina')
  }
  await expect(page.getByText(/confirm the final itinerary with the provider/i).first()).toBeVisible()
  await expect(page.locator('main article')).toHaveCount(6)
  await expect(page.getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)
})

test('Car rental results show the expanded fleet while activities remain unavailable', async ({ page }) => {
  await page.goto('/results?type=cars&from=Heathrow&to=London&out=' + futureDate(10) + '&back=' + futureDate(14))
  await expect(page.getByRole('heading', { name: 'Car rentals in Heathrow' })).toBeVisible()
  await expect(page.locator('main article')).toHaveCount(6)
  await expect(page.locator('a[data-affiliate-partner="autoeurope"], a[data-affiliate-partner="qeeq"]')).toHaveCount(12)
  await page.goto('/results?type=tours&to=Paris&out=' + futureDate(10))
  await expect(page).toHaveURL('/')
  await expect(page.locator('a[data-affiliate-partner="tiqets"]')).toHaveCount(0)
})
