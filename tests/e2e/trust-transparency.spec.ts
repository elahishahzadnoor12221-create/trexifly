import { expect, test } from '@playwright/test'

test('new visitors see the current dark-theme homepage and transparent partner trust information', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('heading', { name: 'Find your next stay' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Trexifly trust benefits' })).toContainText('Trusted travel partners')
  await expect(page.getByRole('region', { name: 'Trexifly trust benefits' })).toContainText('Clear booking handoff')
  await expect(page.getByRole('navigation', { name: 'Travel categories' }).getByRole('link', { name: 'Airport Transfers' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Top Car Rental Destinations' })).toHaveCount(0)
  await expect(page.getByText('Example', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('note')).toHaveCount(0)
})

test('account panel does not collect credentials while account service is unavailable', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('banner').getByRole('button', { name: 'Account', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Account access is not available yet')
  await expect(dialog).toContainText('Sign-in and registration are not connected yet')
  await expect(dialog).toContainText('Do not enter a password here')
  await expect(dialog.locator('input[type="password"]')).toHaveCount(0)
  await expect(dialog.getByRole('link', { name: 'Open My Trips' })).toBeVisible()
})

test('language selector discloses that translation coverage is partial', async ({ page }) => {
  await page.goto('/')
  const currencyButton = page.locator('header').getByRole('button').filter({ hasText: 'USD' })
  await currencyButton.click()
  const dialog = page.getByRole('dialog', { name: 'Select your currency and language' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Only selected interface labels are translated. Some pages and partner content remain in English.')
})
