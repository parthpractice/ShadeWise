import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import AxeBuilder from '@axe-core/playwright'
const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
async function start(p: Page, url = '/') {
  await p.goto(url)
  await expect(p.locator('.dFigure')).toHaveText('+15,601', { timeout: 30000 })
}
async function save(p: Page, name: string) {
  const result = p.waitForEvent('download')
  await btn(p, name).click()
  return readFile(await (await result).path(), 'utf8')
}
async function printPages(p: Page) {
  const buffer = await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })
  return Array.from(buffer.toString('latin1').matchAll(/\/Type\s*\/Page\b/g)).length
}
test('offline opening explains the school decision and moves real calculated shadows', async ({
  page,
}) => {
  const requests: string[] = [],
    errors: string[] = []
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) requests.push('external')
  })
  page.on('pageerror', (e) => errors.push(e.name))
  await page.context().setOffline(true)
  await start(page, pathToFileURL(resolve('release/ShadeWise-Enterprise.html')).href)
  await expect(page.locator('.dDecision')).toContainText('₹1,55,500')
  await btn(page, 'Existing').click()
  await expect(page.locator('.dCampus .iPlot')).toHaveAttribute('aria-label', /0 proposed/)
  await btn(page, 'Proposed').click()
  await expect(page.locator('.dCampus .iPlot')).toHaveAttribute('aria-label', /4 proposed/)
  await page.getByLabel('Overview shadow time').fill('0')
  await expect(page.locator('.dScene')).toContainText('No direct sun')
  await btn(page, 'Play shadows').click()
  await expect(page.getByLabel('Overview shadow time')).not.toHaveValue('0')
  await btn(page, 'Pause shadows').click()
  await page.getByLabel('Overview month').selectOption('9')
  await expect(page.locator('.dScene')).toContainText('2026-10-15')
  await page.getByLabel('Plan objective').selectOption('equity')
  await expect(page.locator('.dFigure')).toHaveText('+15,561')
  await page.getByRole('button', { name: /Analyse a campus/ }).click()
  await expect(page.locator('.yMetrics')).toContainText('15,561')
  await expect(page.getByLabel('Inspect month')).toHaveValue('9')
  expect(requests).toEqual([])
  expect(errors).toEqual([])
})
test('scenario outcomes, alternative investment, cost reserve and proposal remain in sync', async ({
  page,
}) => {
  await start(page)
  await btn(page, 'Stress-test this plan').click()
  await expect(page.locator('.dRisk')).toContainText('0 / 11')
  await expect(page.locator('.dRisk')).toContainText('15,605')
  await expect(page.locator('.dRisk')).toContainText('12,936')
  const csv = await save(page, 'Risk CSV')
  expect(csv.split('\n')).toHaveLength(12)
  expect(csv).toContain('failure,')
  await btn(page, 'Inspect this cost').click()
  await expect(page.locator('.dRisk .iKpis')).toContainText('0 / 11')
  await expect(page.locator('.dRisk .iKpis')).toContainText('₹1,26,500')
  await btn(page, 'Preview with reserve').click()
  await expect(page.locator('.dRisk .iKpis>div').nth(2)).toContainText('₹0')
  await btn(page, 'Exit reserve preview').click()
  await expect(page.locator('.dRisk .iKpis')).toContainText('0 / 11')
  const target = page.getByLabel('Annual target (person-hours)')
  await target.fill('-1')
  await expect(page.getByRole('alert')).toContainText('whole target')
  await target.fill('15000')
  await expect(page.locator('.dRisk .iKpis')).toContainText('6 / 11')
  await target.fill('26000')
  await expect(page.locator('.dRisk .iKpis')).toContainText('0 / 11')
  await target.fill('25000')
  await btn(page, 'Prepare investment proposal').click()
  const report = page.locator('.dPaper')
  await expect(report.locator('article')).toHaveCount(3)
  await expect(report).toContainText('₹1,78,825')
  await expect(report).toContainText('₹2,52,325')
  await expect(report).toContainText('Clearance check')
  await expect(report).toContainText('No field observations included')
  expect((await save(page, 'Quantities CSV')).split('\n')).toHaveLength(5)
  expect(await printPages(page)).toBe(3)
  await btn(page, 'Back to overview').click()
  await expect(page.locator('.dFigure')).toHaveText('+15,601')
})
test('field notes require consent, summaries omit the location and only enter the report on request', async ({
  page,
}) => {
  await start(page)
  await btn(page, 'Field checks').click()
  await expect(btn(page, 'Anonymous summary')).toBeDisabled()
  expect(await printPages(page)).toBe(1)
  await page.getByLabel('Pole height (m)').fill('2')
  await page.getByLabel('Measured length (m)').fill('1.2')
  await page.getByLabel('Bearing (°)').fill('90')
  for (const time of ['09:00', '12:00', '15:00']) {
    await page.getByLabel('Local time', { exact: true }).fill(time)
    await btn(page, 'Check reading').click()
  }
  await expect(page.locator('.dValidation')).toContainText('3 distinct observation times')
  const text = await save(page, 'Anonymous summary')
  expect(text).not.toContain('12.9716')
  expect(text).not.toContain('Nila Public School')
  await page.locator('.fieldGuide summary').click()
  await page.getByLabel('Anonymous feedback').fill('Synthetic test only')
  await expect(btn(page, 'Download feedback')).toBeDisabled()
  await page.getByLabel(/permission to record/).check()
  expect(await save(page, 'Download feedback')).toContain('Synthetic test only')
  await btn(page, 'Investment proposal').click()
  await expect(page.locator('.dPaper')).toContainText('No field observations included')
  await page.getByLabel('Include anonymous field error summary').check()
  await expect(page.locator('.dPaper')).toContainText('3 user-entered observations')
  await expect(page.locator('.dPaper')).not.toContainText('Synthetic test only')
})
test('new study, custom budget, zero assets and location search work from overview', async ({
  page,
}) => {
  await start(page, '/decision.html')
  await btn(page, 'Optimise my campus').click()
  await page.getByLabel('Installation budget').fill('0')
  await btn(page, 'Recalculate plans').click()
  await expect(page.locator('.dFigure')).toHaveText('+0', { timeout: 30000 })
  await btn(page, 'View proposal').click()
  await expect(page.locator('.dPaper')).toContainText('No new assets')
  await btn(page, 'Overview').click()
  await page.getByRole('button', { name: /Explore a location/ }).click()
  await expect(page.getByRole('searchbox')).toBeVisible()
  await page.keyboard.press('Escape')
  await btn(page, 'Impact studio').click()
  await expect(page.locator('.dFigure')).toHaveText('+0')
})
test('decision views remain within mobile and desktop screens and pass automated accessibility checks', async ({
  page,
}) => {
  await start(page)
  for (const [view, locator] of [
    ['Overview', '.dHome'],
    ['Risk & resilience', '.dRisk'],
    ['Investment proposal', '.dPaper'],
    ['Field checks', '.dValidation'],
  ]) {
    await btn(page, view).click()
    await page.locator(locator).waitFor()
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 860 })
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
          view + ' ' + width,
        )
        .toBeLessThanOrEqual(1)
    }
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect
      .soft(
        results.violations.map((v) => [
          v.id,
          v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
        ]),
        view,
      )
      .toEqual([])
  }
})
