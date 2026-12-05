import { expect, test } from '@playwright/test'

test('SEO and trust routes expose crawl metadata, sitemap and custom not-found content', async ({ page, request }) => {
  const robots = await request.get('/robots.txt')
  expect(robots.ok()).toBeTruthy()
  expect(await robots.text()).toContain('Sitemap: https://trexifly.com/sitemap.xml')

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBeTruthy()
  const sitemapText = await sitemap.text()
  expect(sitemapText).toContain('https://trexifly.com/privacy-policy')
  expect(sitemapText).toContain('https://trexifly.com/terms')
  expect(sitemapText).toContain('https://trexifly.com/pakistan-tours')

  await page.goto('/privacy')
  await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible()
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://trexifly.com/privacy-policy')

  await page.goto('/privacy-policy')
  await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible()
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://trexifly.com/privacy-policy')
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Privacy Policy | Trexifly')

  await page.goto('/terms')
  await expect(page.getByRole('heading', { name: 'Terms & Conditions of Use' })).toBeVisible()
  await expect(page.getByText(/Trexifly may earn a commission/i)).toBeVisible()

  await page.goto('/flights/lahore-to-dubai')
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://trexifly.com/flights/lahore-to-dubai')
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')

  await page.goto('/not-a-real-trexifly-page')
  await expect(page.getByRole('heading', { name: 'This route has not taken off.' })).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow')
})

test('cookie preference banner stores rejection and can be reopened from the footer', async ({ page }) => {
  await page.goto('/')
  const banner = page.getByRole('complementary', { name: 'Cookie preferences' })
  await expect(banner).toBeVisible()
  await banner.getByRole('button', { name: 'Reject optional' }).click()
  await expect(banner).toBeHidden()
  await page.reload()
  await expect(banner).toBeHidden()

  const footerButton = page.getByRole('button', { name: 'Cookie Preferences' })
  await footerButton.scrollIntoViewIfNeeded()
  await footerButton.click()
  await expect(banner).toBeVisible()
})

test('site image elements provide alt attributes', async ({ page }) => {
  await page.goto('/')
  const allHaveAlt = await page.locator('img').evaluateAll((images) =>
    images.every((image) => image.hasAttribute('alt')),
  )
  expect(allHaveAlt).toBeTruthy()
})
