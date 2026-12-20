// Explicit live checks for residential districts. No imagery is committed or exported.
import { chromium, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { parseProject } from '../src/model/project.ts'
const browser = await chromium.launch()
const cities = ['Koramangala', 'Kailash Colony', 'KPHB Colony', 'Lokhandwala', 'HSR Layout']
let failed = 0
try {
  for (const [index, city] of cities.entries()) {
    if (process.argv.includes('--districts') && city === 'HSR Layout') continue
    if (process.argv.includes('--search-only') && city !== 'HSR Layout') continue
    if (process.argv.includes('--one') && index !== 0) continue
    const page = await browser.newPage({
      viewport: index === 2 ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    })
    page.setDefaultTimeout(60000)
    const button = (name) => page.getByRole('button', { name, exact: true })
    const errors = [],
      tif = []
    page.on('pageerror', (e) => errors.push(e.name))
    page.on('response', (r) => {
      if (r.url().includes('storage.googleapis.com')) tif.push(r.status())
    })
    page.on('console', (m) => {
      if (m.type() === 'error') console.log('A browser resource reported an error.')
    })
    try {
      await page.goto(pathToFileURL(resolve('release/ShadeWise.html')).href)
      await button('Search address').click()
      assert.equal(tif.length, 0)
      if (city === 'HSR Layout') {
        await page.getByRole('searchbox').fill('HSR Layout, Bengaluru, India')
        await button('Search').click()
        const results = page.locator('.addressHits button')
        await results.first().waitFor({ timeout: 18000 })
        const i = (await results.allTextContents()).findIndex((name) => {
          const m = name.match(/(-?\d+\.\d+), (-?\d+\.\d+)$/)
          return (
            m && Math.abs(Number(m[1]) - 12.912) < 0.032 && Math.abs(Number(m[2]) - 77.642) < 0.032
          )
        })
        assert.ok(i >= 0, 'No search result within the expected residential district')
        await results.nth(i).click()
      } else await button('Explore ' + city).click()
      await page.getByAltText('Satellite preview with study centre').waitFor({ timeout: 35000 })
      console.log(city, await page.locator('.evidenceCount').textContent(), tif.join(' '))
      await button('Open site').click()
      await expect(button('Switch to 2D overhead plan')).toBeVisible()
      const clock = page.getByLabel('Local time', { exact: true }),
        coverage = page.getByTestId('coverage')
      await clock.fill('08:00')
      await expect(page.getByRole('slider')).toHaveValue('480')
      const morning = await coverage.innerText()
      await clock.fill('16:00')
      await expect(page.getByRole('slider')).toHaveValue('960')
      const pm = await coverage.innerText()
      assert.notEqual(morning, pm)
      await button('Play day').click()
      await expect(page.getByRole('slider')).not.toHaveValue('960')
      await button('Pause day').click()
      await clock.fill('16:00')
      if (process.argv.includes('--inspect'))
        await page.screenshot({ path: '.local/res' + index + '.png' })
      await button('Save project').click()
      const wait = page.waitForEvent('download')
      await button('Download JSON').click()
      const obj = parseProject(await readFile(await (await wait).path(), 'utf8'))
      const b = obj.site.blocks
      assert.equal(obj.satellite, undefined)
      assert.equal(obj.site.offset, 5.5)
      assert.ok(b.length > 5 && !b.some((t) => t.landmark))
      const heights = b.filter((t) => t.origin === 'temporal').map((t) => t.h)
      console.log(
        'Mapped',
        b.length,
        'Overture additions',
        b.filter((t) => t.outline === 'overture').length,
        'satellite',
        heights.length,
        'distinct',
        new Set(heights).size,
        Math.min(...heights),
        Math.max(...heights),
        morning,
        pm,
      )
      assert.ok(heights.length >= 4 && new Set(heights).size > 2 && tif.includes(206))
      await page.keyboard.press('Escape')
      await button('Inspect building heights').click()
      const i = b.findIndex((t) => t.origin === 'temporal')
      await page.getByLabel('Choose building').selectOption(String(i))
      await expect(page.locator('.heightLine')).toContainText('Satellite estimate')
      const input = page.getByLabel('Building height above ground')
      await expect(input).toHaveValue(String(b[i].h))
      await button('Focus on building').click()
      if (process.argv.includes('--inspect'))
        await page.screenshot({ path: '.local/focus' + index + '.png' })
      if (index === 2) await button('Edit building height').click()
      await input.fill('35')
      await button('Apply').click()
      await expect(page.locator('.heightLine')).toContainText('Entered height')
      await button('Restore ' + b[i].h + ' m').click()
      await expect(input).toHaveValue(String(b[i].h))
      assert.deepEqual(errors, [])
      console.log('PASS', city)
    } catch (e) {
      failed++
      console.log(
        'FAIL',
        city,
        e.name,
        e.message.split('\n')[0].slice(0, 110),
        tif,
        errors,
        await page.locator('.error,.lookupNote').allTextContents(),
      )
      if (process.argv.includes('--inspect'))
        await page.screenshot({ path: '.local/err' + index + '.png' })
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}
if (failed) process.exitCode = 1
