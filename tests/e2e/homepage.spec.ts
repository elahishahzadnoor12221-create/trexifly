import { expect, test } from '@playwright/test'

test('TREXIFLY homepage responds and renders the current five-category travel experience', async ({ page }) => {
  await page.route('https://tpembars.com/**', route => route.abort())
  await page.route('https://open.er-api.com/**', route => route.abort())
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' })
  expect(response, 'Homepage should return an HTTP response').not.toBeNull()
  expect(response!.status(), 'Homepage should not return an HTTP error').toBeLessThan(400)
  await expect(page.locator('#root')).not.toBeEmpty()
  await expect(page.getByRole('heading', { name: 'Find your next stay' })).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'Travel categories' })
  for (const category of ['Stays', 'Flights', 'Airport Transfers', 'Umrah & Hajj', 'Northern Areas Tours']) {
    await expect(nav.getByRole('link', { name: category })).toBeVisible()
  }
  await expect(nav.getByRole('link', { name: /Car rentals|Activities/ })).toHaveCount(0)
})
