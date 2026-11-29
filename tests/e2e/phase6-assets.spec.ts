import { expect, test } from '@playwright/test'

test('homepage assets, internal links and runtime diagnostics', async ({ page }) => {
  const consoleErrors: string[] = []
  const pageErrors: string[] = []
  const failedSameOriginResponses: string[] = []

  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  page.on('pageerror', error => pageErrors.push(error.message))
  page.on('response', response => {
    try {
      if (new URL(response.url()).origin === 'http://127.0.0.1:4174' && response.status() >= 400) {
        failedSameOriginResponses.push(`${response.status()} ${response.url()}`)
      }
    } catch { /* Ignore non-URL response values. */ }
  })

  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.locator('img').evaluateAll(images => {
    for (const image of images) (image as HTMLImageElement).loading = 'eager'
  })
  await page.waitForTimeout(1800)

  const imageResults = await page.locator('img').evaluateAll(images =>
    images.map(image => ({
      alt: (image as HTMLImageElement).alt,
      src: (image as HTMLImageElement).currentSrc || (image as HTMLImageElement).src,
      loaded: (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0,
    })),
  )
  const brokenImages = imageResults.filter(image => !image.loaded)

  const internalLinks = await page.locator('a[href]').evaluateAll(anchors => {
    const origin = window.location.origin
    return [...new Set(anchors.map(anchor => (anchor as HTMLAnchorElement).href)
      .filter(href => href.startsWith(origin + '/')))]
  })
  const brokenLinks: string[] = []
  for (const href of internalLinks) {
    const response = await page.request.get(href, { timeout: 15000 })
    if (response.status() >= 400) brokenLinks.push(`${response.status()} ${href}`)
  }

  console.log('ASSET_QA_IMAGES', JSON.stringify({ total: imageResults.length, broken: brokenImages }))
  console.log('ASSET_QA_INTERNAL_LINKS', JSON.stringify({ checked: internalLinks.length, broken: brokenLinks }))
  console.log('ASSET_QA_CONSOLE_ERRORS', JSON.stringify(consoleErrors))
  console.log('ASSET_QA_PAGE_ERRORS', JSON.stringify(pageErrors))
  console.log('ASSET_QA_HTTP_ERRORS', JSON.stringify(failedSameOriginResponses))

  expect(brokenImages, 'Homepage images should all load').toEqual([])
  expect(brokenLinks, 'Internal links should return successful HTTP responses').toEqual([])
  expect(pageErrors, 'Homepage should not throw uncaught runtime errors').toEqual([])
  expect(failedSameOriginResponses, 'Same-origin assets should not return HTTP errors').toEqual([])
  expect(consoleErrors, 'Homepage should not emit browser console errors').toEqual([])
})
