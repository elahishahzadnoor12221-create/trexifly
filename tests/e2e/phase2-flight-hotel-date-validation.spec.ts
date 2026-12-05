import { expect, test } from '@playwright/test'

function localDateOffset(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}

test('Hotels block past check-in dates with the native date constraint', async ({ page }) => {
  await page.goto('/?tab=hotels#search-widget')
  const checkIn = page.getByLabel('Check-in')
  await expect(checkIn).toHaveAttribute('min', localDateOffset(0))
  await checkIn.fill('2020-01-01')
  expect(await checkIn.evaluate(input => (input as HTMLInputElement).validity.rangeUnderflow)).toBe(true)
  expect(await page.locator('#search-widget form').evaluate(form => (form as HTMLFormElement).checkValidity())).toBe(false)
  expect(new URL(page.url()).pathname).toBe('/')
})

test('Hotels require check-out strictly after check-in', async ({ page }) => {
  await page.goto('/?tab=hotels#search-widget')
  const checkIn = localDateOffset(10)
  await page.getByLabel('Check-in').fill(checkIn)
  const checkOut = page.getByLabel('Check-out')
  await checkOut.fill(checkIn)
  await expect(checkOut).toHaveAttribute('min', localDateOffset(11))
  expect(await checkOut.evaluate(input => (input as HTMLInputElement).validity.rangeUnderflow)).toBe(true)
  expect(await page.locator('#search-widget form').evaluate(form => (form as HTMLFormElement).checkValidity())).toBe(false)
  expect(new URL(page.url()).pathname).toBe('/')
})

test('Flights reject a return date equal to departure before navigation', async ({ page }) => {
  const sameDay = localDateOffset(10)
  await page.goto('/?tab=flights#search-widget')
  const datePicker = page.locator('[data-search-field="Departure / Return"]')
  await datePicker.locator('button').first().click()
  const calendar = page.getByRole('dialog', { name: 'Flight price calendar' })
  const sameDayButton = calendar.getByRole('button', { name: new RegExp('^' + sameDay) })
  await expect(sameDayButton).toBeVisible()
  await sameDayButton.click()
  await sameDayButton.click()
  await page.getByRole('button', { name: /Select for round-trip/ }).click()
  await page.locator('#search-widget form button[data-search-field="Search"]').click()
  await expect(page.getByRole('alert')).toContainText('Return date must be after the departure date.')
  expect(new URL(page.url()).pathname).toBe('/')
})
