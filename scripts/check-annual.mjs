// Offline regression. Move one fictional campus to five city coordinates for a solar comparison.
// No location, geometry or model result is sent to a provider.
import { chromium, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { school } from '../src/model/impactConfig.ts'
import { analyseYear, best } from '../src/model/annual.ts'
import { optimise } from '../src/model/impact.ts'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
const page = await browser.newPage({ offline: true })
const btn = (name) => page.getByRole('button', { name, exact: true })
const errors = []
page.on('pageerror', (e) => errors.push(e.name))
try {
  await page.goto(pathToFileURL(resolve('release/ShadeWise-Intelligence.html')).href)
  await page.locator('.yMetrics').waitFor()
  await btn('Study library').click()
  await btn('Use current Atlas site').click()
  await expect(page.getByRole('heading', { name: 'City Hall Plaza' })).toBeVisible()
  await page.locator('.yMetrics').waitFor({ timeout: 90000 })
  await expect(page.locator('.yMonths button')).toHaveCount(12)
  console.log('Atlas handoff', await page.locator('.yMetrics').innerText())
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
for (const [name, lat, lon] of [
  ['Bengaluru', 12.9716, 77.5946],
  ['Mumbai', 19.076, 72.8777],
  ['Delhi', 28.6139, 77.209],
  ['Chennai', 13.0827, 80.2707],
  ['Hyderabad', 17.385, 78.4867],
]) {
  const s = school()
  Object.assign(s.project.site, { lat, lon })
  const result = await analyseYear(s)
  const p = best(result.plans, s.settings.budget, 'volume')
  assert.ok(
    p.cost.upfront <= s.settings.budget &&
      p.annual >= result.reference.annual &&
      p.equity >= p.before,
  )
  for (const m of p.monthly) {
    const day = school()
    Object.assign(day.project.site, { lat, lon, date: m.date })
    const replay = optimise(day).at(p.items, 5)
    assert.ok(Math.abs(replay.people - m.people) < 1e-7)
  }
  console.log(
    'Synthetic campus at',
    name,
    'coordinates',
    'layouts',
    result.plans.length,
    'annual gain',
    p.annual.toFixed(1),
    'equity',
    p.equity.toFixed(1),
  )
}
