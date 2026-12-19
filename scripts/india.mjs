// Opt-in network check using only named public places. Keep outside routine CI.
import { chromium, expect } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const samples = [
  ['Bengaluru', 'Mahatma Gandhi Road, Bengaluru, India', 12.975, 77.608],
  ['Mumbai', 'Gateway of India, Mumbai, India', 18.922, 72.835],
  ['Delhi', 'Connaught Place, New Delhi, India', 28.632, 77.219],
]
const browser = await chromium.launch()
let failures = 0
try {
  for (const [city, query, lat, lon] of samples) {
    const page = await browser.newPage({
      viewport: city === 'Delhi' ? { width: 390, height: 844 } : { width: 1366, height: 850 },
    })
    const button = (name) => page.getByRole('button', { name, exact: true })
    const requests = [],
      errors = []
    page.on('request', (r) => {
      if (r.url().startsWith('https:')) requests.push(new URL(r.url()).hostname)
    })
    page.on('pageerror', (e) => errors.push(e.name))
    page.on('requestfailed', (r) => {
      if (r.url().startsWith('https:'))
        console.log('Network error', new URL(r.url()).hostname, r.failure()?.errorText)
    })
    try {
      await page.goto(pathToFileURL(resolve('release/ShadeWise.html')).href)
      await button('Search address').click()
      await page.getByRole('searchbox').fill(query)
      assert.deepEqual(requests, [])
      await button('Search').click()
      const hits = page.locator('.addressHits button')
      await hits.first().waitFor({ timeout: 17000 })
      assert.deepEqual(requests, ['photon.komoot.io'])
      const match = (await hits.allTextContents()).findIndex((t) => {
        const pair = t.match(/(-?\d+\.\d+), (-?\d+\.\d+)$/)
        return (
          pair && Math.abs(Number(pair[1]) - lat) < 0.08 && Math.abs(Number(pair[2]) - lon) < 0.08
        )
      })
      assert.ok(match >= 0, 'No match in expected city centre')
      await hits.nth(match).click()
      await expect(page.getByLabel('UTC offset (hours)')).toHaveValue('5.5')
      const img = page.getByAltText('Satellite preview with study centre')
      await img.waitFor({ timeout: 31000 })
      const colors = await img.evaluate(async (el) => {
        await el.decode()
        const c = globalThis.document.createElement('canvas')
        c.width = c.height = 32
        const g = c.getContext('2d')
        g.drawImage(el, 0, 0, 32, 32)
        return new Set(new Uint32Array(g.getImageData(0, 0, 32, 32).data.buffer)).size
      })
      assert.ok(colors > 80, 'Blank or uniform imagery')
      const n = parseInt(await page.locator('.mapResult').innerText(), 10)
      assert.ok(n > 0, 'No mapped footprints')
      assert.ok(
        requests.includes('server.arcgisonline.com') && requests.includes('tiles.openfreemap.org'),
      )
      await button('Open site').click()
      await expect(page.locator('.mapFoot')).toContainText('Powered by Esri')
      await expect(button('Switch to 2D overhead plan')).toBeVisible()
      const time = page.getByLabel('Local time', { exact: true })
      const coverage = page.getByTestId('coverage')
      await time.fill('08:00')
      await expect(page.getByRole('slider')).toHaveValue('480')
      const morning = await coverage.innerText()
      await time.fill('16:00')
      await expect(page.getByRole('slider')).toHaveValue('960')
      const evening = await coverage.innerText()
      assert.notEqual(morning, evening, 'No change in computed shade')
      await button('Play day').click()
      await expect(page.getByRole('slider')).not.toHaveValue('960')
      await button('Pause day').click()
      await time.fill('16:00')
      if (process.argv.includes('--inspect'))
        await page.screenshot({ path: '.local/' + city + '.png' })
      await button('Map layers').click()
      await button('Building context').click()
      await expect(coverage).toHaveText('0.0%')
      assert.deepEqual(errors, [])
      console.log(
        city,
        'PASS',
        n,
        'footprints,',
        colors,
        'distinct colours, 08:00',
        morning,
        '16:00',
        evening,
        'context off 0.0%, IST, playback OK',
      )
    } catch (e) {
      failures++
      console.log(
        city,
        'FAIL',
        e.name,
        e.message.split('\n')[0].slice(0, 170),
        await page.locator('.lookupNote,.error').allTextContents(),
        errors,
      )
      if (process.argv.includes('--inspect'))
        await page.screenshot({ path: '.local/' + city + '-error.png' })
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}
if (failures) process.exitCode = 1
