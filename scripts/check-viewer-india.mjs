// Manual network check. Only public district names go to Photon. No Google key or tiles.
import { chromium, expect } from '@playwright/test'
import { createAtlasServer } from './atlas-server.mjs'
import { setTimeout as delay } from 'node:timers/promises'
const districts = [
  ['Koramangala, Bengaluru, India', 12.929, 77.6259],
  ['Kailash Colony, New Delhi, India', 28.556, 77.243],
  ['Kukatpally, Hyderabad, India', 17.487, 78.388],
  ['Lokhandwala, Mumbai, India', 19.142, 72.825],
]
const server = createAtlasServer()
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const browser = await chromium.launch()
let failed = 0
try {
  const page = await browser.newPage()
  const hosts = new Set()
  page.on('request', (r) => {
    if (r.url().startsWith('https:')) hosts.add(new URL(r.url()).hostname)
  })
  for (const [text, lat, lon] of districts) {
    try {
      await page.goto('http://127.0.0.1:' + server.address().port + '/#google')
      await page.getByRole('button', { name: 'Find another address' }).click()
      await page.getByLabel('Viewer address').fill(text)
      await page.getByRole('button', { name: 'Find location' }).click()
      await page
        .locator('.viewerHit, .viewerSearch [role=status]')
        .first()
        .waitFor({ timeout: 20000 })
      const hits = page.locator('.viewerHit')
      const points = await hits.locator('small').allTextContents()
      const index = points.findIndex((p) => {
        const [y, x] = p.split(',').map(Number)
        return Math.hypot(y - lat, x - lon) < 0.05
      })
      if (index < 0) {
        console.log(text, 'No match within 0.05 degrees.', points.length, 'candidates.')
        failed++
      } else {
        await hits.nth(index).click()
        await expect(page.getByText('Building mesh coverage unconfirmed here')).toBeVisible()
        await expect(page.getByText('Local setup required')).toBeVisible()
        console.log(text, 'Matched district and displayed coverage warning.')
      }
    } catch {
      console.log(text, 'Search or local UI check unavailable.')
      failed++
    }
    await delay(1600)
  }
  expect([...hosts]).toEqual(['photon.komoot.io'])
} finally {
  await browser.close()
  server.closeAllConnections()
  server.close()
}
if (failed) process.exitCode = 1
