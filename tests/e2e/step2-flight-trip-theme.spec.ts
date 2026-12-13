import { expect, test } from '@playwright/test'

for (const dark of [false, true]) {
  test('Trip Type dropdown remains readable and unclipped in ' + (dark ? 'Dark' : 'Light') + ' Mode', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.route('https://tpembars.com/**', route => route.abort())
    await page.route('https://open.er-api.com/**', route => route.abort())
    await page.route('https://photon.komoot.io/**', route => route.abort())
    await page.route('https://nominatim.openstreetmap.org/**', route => route.abort())
    await page.goto('/?tab=flights', { waitUntil: 'domcontentloaded' })
    const themeToggle = page.getByRole('button', { name: /Switch to (dark|light) mode/ })
    const isDark = (await themeToggle.getAttribute('aria-pressed')) === 'true'
    if (isDark !== dark) await themeToggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', dark ? 'dark' : 'light')
    await expect(page.locator('#search-widget')).toBeVisible()

    const trip = page.locator('#search-widget select').filter({ has: page.locator('option', { hasText: 'Round-trip' }) }).first()
    await expect(trip).toBeVisible()
    await expect(trip).toHaveValue('Round-trip')
    const metrics = await trip.evaluate(el => {
      const parse = (value: string) => {
        const parts = value.match(/[\d.]+/g)?.map(Number) ?? []
        return parts.length >= 3 ? parts : [0, 0, 0, 0]
      }
      const luminance = (value: string) => {
        const channels = parse(value).slice(0, 3).map(v => {
          const c = v / 255
          return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
        })
        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
      }
      const foreground = getComputedStyle(el).color
      let node: HTMLElement | null = el as HTMLElement
      let background = 'rgb(255, 255, 255)'
      while (node) {
        const candidate = getComputedStyle(node).backgroundColor
        if (!candidate.includes(', 0)') && candidate !== 'rgba(0, 0, 0, 0)') { background = candidate; break }
        node = node.parentElement
      }
      const a = luminance(foreground), b = luminance(background)
      const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      const label = el.closest('label')!
      return { text: (el.querySelector('option:checked') as HTMLOptionElement | null)?.textContent?.trim(), contrast, width: el.getBoundingClientRect().width, containerWidth: label.getBoundingClientRect().width, fontSize: parseFloat(getComputedStyle(el).fontSize) }
    })
    expect(metrics.text).toBe('Round-trip')
    expect(metrics.contrast, 'Trip Type text must meet WCAG AA contrast').toBeGreaterThanOrEqual(4.5)
    expect(metrics.fontSize).toBeGreaterThanOrEqual(12)
    expect(metrics.containerWidth).toBeGreaterThanOrEqual(174)
    expect(metrics.width).toBeGreaterThanOrEqual(132)
    expect(metrics.width).toBeLessThanOrEqual(metrics.containerWidth - 12)
    await trip.selectOption('One-way')
    await expect(trip).toHaveValue('One-way')
    await trip.selectOption('Round-trip')
    await expect(trip).toHaveValue('Round-trip')
  })
}

test('Stays results show the dynamic Trip.com handoff and disclose that live inventory is not displayed', async ({ page }) => {
  await page.goto('/results?type=hotels&to=Dubai%2C%20United%20Arab%20Emirates&out=2026-12-10&back=2026-12-14')
  await expect(page.locator('.hotel-provider-link')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Stays in Dubai, United Arab Emirates', exact: true })).toBeVisible()
  const tripLink = page.getByRole('link', { name: 'Search stays on Trip.com' }).first()
  await expect(tripLink).toBeVisible()
  await expect(tripLink).toHaveAttribute('data-affiliate-status', 'dynamic')
  const tripRedirect = await tripLink.evaluate(node => {
    const url = new URL((node as HTMLAnchorElement).href)
    return { pathname: url.pathname, id: url.searchParams.get('id'), destination: url.searchParams.get('to'), departure: url.searchParams.get('out'), returnDate: url.searchParams.get('back') }
  })
  expect(tripRedirect).toEqual({ pathname: '/api/affiliates/link', id: 'trip', destination: 'Dubai, United Arab Emirates', departure: '2026-12-10', returnDate: '2026-12-14' })
  await expect(page.getByRole('link', { name: /Search on Klook Hotels/ })).toHaveCount(7)
  await expect(page.getByText(/does not display live hotel listings or prices/i).last()).toBeVisible()
  for (const dark of [false, true]) {
    const toggle = page.getByRole('button', { name: /Switch to (dark|light) mode/ })
    const isDark = (await toggle.getAttribute('aria-pressed')) === 'true'
    if (isDark !== dark) await toggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', dark ? 'dark' : 'light')
    await expect(page.getByRole('region', { name: 'Native stay options' })).toBeVisible()
    await expect(tripLink).toBeVisible()
  }
  await expect(page.locator('main').getByRole('link', { name: /WhatsApp|Chat with Trexifly/ })).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: 'WhatsApp Support' })).toHaveCount(1)
  await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveCount(1)
})
