import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { parseProject } from '../src/model/project.ts'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function mockServices(page: Page, missingImage = false) {
  const requests: string[] = []
  const data = await page.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#a3794b'
    ctx.fillRect(0, 0, 256, 256)
    return c.toDataURL('image/png').split(',')[1]
  })
  await page.route('https://**/*', async (r) => {
    const url = new URL(r.request().url())
    requests.push(url.hostname)
    const headers = { 'access-control-allow-origin': '*' }
    if (url.hostname === 'photon.komoot.io') {
      const q = url.searchParams.get('q')
      if (q === 'missing') return r.fulfill({ headers, json: { features: [] } })
      if (q === 'offline') return r.abort()
      return r.fulfill({
        headers,
        json: {
          features: [
            {
              properties: {
                osm_key: 'highway',
                name: 'Public square',
                city: 'Bengaluru',
                country: 'India',
              },
              geometry: { type: 'Point', coordinates: [77.59, 12.97] },
            },
          ],
        },
      })
    }
    if (url.hostname === 'tiles.openfreemap.org') {
      if (url.pathname === '/planet')
        return r.fulfill({
          headers,
          json: { tiles: ['https://tiles.openfreemap.org/planet/demo/{z}/{x}/{y}.pbf'] },
        })
      return r.fulfill({ headers, contentType: 'application/octet-stream', body: Buffer.alloc(0) })
    }
    if (url.hostname === 'static.arcgis.com')
      return r.fulfill({ headers, json: { contributors: [] } })
    if (url.hostname === 'server.arcgisonline.com') {
      if (missingImage) return r.fulfill({ headers, status: 404, body: '' })
      return r.fulfill({ headers, contentType: 'image/png', body: Buffer.from(data, 'base64') })
    }
    return r.abort()
  })
  await page.goto('/atlas.html')
  await button(page, 'Search address').click()
  return requests
}
test('online opt-in, imagery preview, recenter, layer switch and local persistence boundaries', async ({
  page,
}) => {
  const requests = await mockServices(page)
  const input = page.getByRole('searchbox')
  await input.fill('A public square, India')
  expect(requests).toEqual([])
  await input.press('Enter')
  await expect(page.locator('.addressHits button')).toHaveCount(1)
  expect(requests).toEqual(['photon.komoot.io'])
  await page.locator('.addressHits button').click()
  const image = page.getByAltText('Satellite preview with study centre')
  await expect(image).toBeVisible()
  await expect(page.getByText(/Street match only/)).toBeVisible()
  await expect(page.getByText(/No mapped buildings found/)).toBeVisible()
  await expect(page.getByLabel('Latitude', { exact: true })).toHaveValue('12.970000')
  await button(page, 'Recenter map').click({ position: { x: 60, y: 60 } })
  await expect(page.getByLabel('Latitude', { exact: true })).not.toHaveValue('12.970000')
  await expect(image).toBeVisible()
  await button(page, 'Open site').click()
  await expect(page.locator('.mapFoot')).toContainText('Powered by Esri')
  await button(page, 'Map layers').click()
  await button(page, 'Satellite imagery').click()
  await expect(page.locator('.mapFoot')).not.toContainText('Powered by Esri')
  await button(page, 'Satellite imagery').click()
  await button(page, 'Export report').click()
  await expect(page.getByText(/Satellite imagery is view-only and excluded/)).toBeVisible()
  await expect(page.locator('figure img')).toHaveCount(0)
  await button(page, 'Close').click()
  await button(page, 'Save project').click()
  const file = page.waitForEvent('download')
  await button(page, 'Download JSON').click()
  const data = await readFile(await (await file).path(), 'utf8')
  expect(data).not.toContain('"satellite"')
  expect(parseProject(data).source).toBe('world')
})
test('missing satellite tiles explicitly fall back to streets with no invented buildings', async ({
  page,
}) => {
  await mockServices(page, true)
  await button(page, 'Load satellite + 3D').click()
  await expect(page.getByText(/Satellite imagery is unavailable/)).toBeVisible()
  await expect(button(page, 'Streets')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByAltText('Street map with study centre')).toBeVisible()
  await button(page, 'Open site').click()
  await expect(page.locator('.mapFoot')).not.toContainText('Powered by Esri')
})
test('phone search handles no match, polar bounds and cancellation without replacing the site', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 })
  const requests = await mockServices(page)
  await page.getByRole('searchbox').fill('missing')
  await button(page, 'Search').click()
  await expect(page.getByText(/No address match/)).toBeVisible()
  await page.getByRole('searchbox').fill('86, 77')
  await page.getByRole('searchbox').press('Enter')
  await button(page, 'Load satellite + 3D').click()
  await expect(page.getByRole('alert')).toContainText('±85°')
  expect(requests).toEqual(['photon.komoot.io'])
  expect(
    await page.getByRole('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true)
  await button(page, 'Close').click()
  await expect(page.getByTestId('coverage')).toHaveText('28.4%')
})
test('address service errors leave city search and offline study available', async ({ page }) => {
  await mockServices(page)
  await page.getByRole('searchbox').fill('offline')
  await button(page, 'Search').click()
  await expect(page.getByText(/Address search is unavailable/)).toBeVisible()
  await page.getByRole('searchbox').fill('Bengaluru')
  await page.locator('.matches button').first().click()
  await button(page, 'Survey grid').click()
  await button(page, 'Open site').click()
  await expect(page.locator('.place')).toContainText('Bengaluru')
})
