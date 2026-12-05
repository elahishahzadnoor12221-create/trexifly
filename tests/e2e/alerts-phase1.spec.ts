import { expect, test } from '@playwright/test'

test('removed public alerts signup is not exposed on the current five-category homepage', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Find your next stay' })).toBeVisible()
  await expect(page.locator('#smart-travel-alerts')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Travel categories' }).getByRole('link', { name: 'Airport Transfers' })).toBeVisible()
})

test('Phase 1 Admin Alerts route shows a password gate', async ({ page }) => {
  await page.goto('/admin/alerts')
  await expect(page.getByRole('heading', { name: 'Alerts & B2B Outreach' })).toBeVisible()
  await expect(page.getByPlaceholder('Admin password')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Secure Admin Login' })).toBeVisible()
})
