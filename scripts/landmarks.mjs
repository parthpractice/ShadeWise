// Use only on request. Exercises four public sites on the independent standalone release.
import { chromium, expect } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const samples = [
  ['Gateway of India', 26],
  ['India Gate', 42],
  ['Qutb Minar', 72.5],
  ['Charminar', 56],
]
const browser = await chromium.launch()
let failed = 0,
  osm = 0
try {
  for (const [index, [label, h]] of samples.entries()) {
    if (process.argv.includes('--mumbai') && index !== 0) continue
    const page = await browser.newPage({
      viewport: index === 3 ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    })
    page.setDefaultTimeout(60000)
    const button = (name) => page.getByRole('button', { name, exact: true })
    const coverage = page.getByTestId('coverage')
    const errors = [],
      ranges = []
    page.on('pageerror', (e) => errors.push(e.name + ': ' + e.message.slice(0, 80)))
    page.on('response', (r) => {
      if (r.url().includes('amazonaws.com')) ranges.push(r.status())
    })
    page.on('requestfailed', (r) => {
      if (r.url().startsWith('https:')) console.log(new URL(r.url()).host, r.failure()?.errorText)
    })
    page.on('console', (e) => {
      if (e.type() === 'error' && /shader|WebGL|Content Security/.test(e.text()))
        errors.push(e.text().slice(0, 140))
    })
    try {
      await page.goto(pathToFileURL(resolve('release/ShadeWise.html')).href, { timeout: 60000 })
      await button('Explore India in 3D').click()
      await button('View ' + label).click()
      await page.getByAltText('Satellite preview with study centre').waitFor({ timeout: 33000 })
      await expect(page.locator('.evidenceCount')).toContainText('1 published')
      const records = await page.locator('.evidenceCount').textContent()
      await button('Open site').click()
      await expect(button('Switch to 2D overhead plan')).toBeVisible()
      const clock = page.getByLabel('Local time', { exact: true })
      await clock.fill('08:00')
      await expect(page.getByRole('slider')).toHaveValue('480')
      const am = await coverage.innerText()
      await clock.fill('16:00')
      await expect(page.getByRole('slider')).toHaveValue('960')
      const pm = await coverage.innerText()
      assert.notEqual(am, pm)
      await button('Play day').click()
      await expect(page.getByRole('slider')).not.toHaveValue('960')
      await button('Pause day').click()
      await clock.fill('16:00')
      if (process.argv.includes('--inspect'))
        await page.screenshot({ path: '.local/site' + index + '.png' })
      await button('Inspect building heights').click()
      const field = page.getByLabel('Building height above ground')
      await expect(field).toHaveValue(String(h))
      await expect(page.locator('.heightLine')).toContainText('Published height')
      const tip = await page.locator('.sunLength').innerText()
      await field.fill(String(h * 0.5))
      await button('Apply').click()
      await expect(coverage).not.toHaveText(pm)
      await button('Restore ' + h + ' m').click()
      await expect(coverage).toHaveText(pm)
      await button('Close building heights').click()
      await button('Save project').click()
      const dl = page.waitForEvent('download')
      await button('Download JSON').click()
      const study = JSON.parse(await readFile(await (await dl).path(), 'utf8'))
      assert.equal(study.satellite, undefined)
      assert.equal(study.site.blocks[0].h, h)
      assert.equal(study.site.offset, 5.5)
      assert.deepEqual(errors, [])
      const count = study.site.blocks.filter((b) => b.origin === 'osm').length
      osm += count
      console.log(
        'PASS',
        label,
        h + ' m',
        am,
        pm,
        tip,
        '|',
        records,
        '|',
        ranges.length,
        'range requests',
      )
    } catch (e) {
      failed++
      console.log(
        'FAIL',
        label,
        e.name,
        e.message.split('\n')[0].slice(0, 120),
        ranges,
        errors,
        await page.locator('.error,.lookupNote').allTextContents(),
      )
      if (process.argv.includes('--inspect'))
        await page.screenshot({ path: '.local/site' + index + '-error.png' })
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}
console.log('Matched explicit OSM heights across the four studies:', osm)
if (failed || !osm) process.exitCode = 1
