import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import AxeBuilder from '@axe-core/playwright'
import { parseStudy } from '../src/model/impactConfig.ts'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function open(page: Page, url = '/intelligence.html') {
  await page.goto(url)
  await expect(page.locator('.yMetrics')).toContainText('15,601', { timeout: 30000 })
}
async function save(page: Page, name: string) {
  const download = page.waitForEvent('download')
  await button(page, name).click()
  return readFile(await (await download).path(), 'utf8')
}
test('standalone annual planner works offline with four objectives, monthly shadows, two exports and printable brief', async ({
  page,
}) => {
  const errors: string[] = [],
    external: string[] = []
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) external.push('unexpected')
  })
  page.on('pageerror', (e) => errors.push(e.name))
  await page.context().setOffline(true)
  await open(page, pathToFileURL(resolve('release/ShadeWise-Intelligence.html')).href)
  await expect(page.locator('.yMetrics')).toContainText('45.6')
  await button(page, 'Shade equity').click()
  await expect(page.locator('.yMetrics')).toContainText('15,561')
  await button(page, 'Weakest month').click()
  await expect(page.locator('.yMetrics')).toContainText('66.0')
  await button(page, 'Priority hours').click()
  await expect(page.locator('.yMetrics')).toContainText('15,601')
  await button(page, 'Most hours').click()
  await page.locator('.yMonths button').last().click()
  await expect(page.getByLabel('Inspect month')).toHaveValue('11')
  await page.getByLabel('Annual preview time').fill('0')
  await expect(page.locator('.yInspection .iPlot')).toHaveAttribute('aria-label', /Night/)
  await page.locator('.yJump').nth(1).click()
  await expect(page.getByLabel('Annual preview time')).toHaveValue('720')
  expect((await save(page, 'Annual CSV')).trim().split('\n')).toHaveLength(37)
  expect((await save(page, 'Budget CSV')).trim().split('\n')).toHaveLength(9)
  await button(page, 'Annual brief').click()
  const brief = page.getByRole('dialog')
  await expect(brief).toContainText('15,601')
  await expect(brief).toContainText('2026-12-15')
  await page.emulateMedia({ media: 'print' })
  await expect(brief.locator('.iReport')).toBeVisible()
  await expect(brief.locator('.yPrintMonths>div')).toHaveCount(12)
  await expect(page.locator('.yBudget')).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await page.keyboard.press('Escape')
  expect(errors).toEqual([])
  expect(external).toEqual([])
})
test('capital scenarios show shortfalls, restore the study and can adopt the lowest qualifying cost', async ({
  page,
}) => {
  await open(page)
  const target = page.getByLabel('Annual extra person-hour target')
  await target.fill('-5')
  await expect(target).toHaveAttribute('aria-invalid', 'true')
  await target.fill('9999999')
  await expect(page.locator('.yTarget')).toContainText('No tested layout')
  await target.fill('25000')
  await expect(page.locator('.yTarget')).toContainText('No tested layout')
  await target.fill('15000')
  await expect(page.locator('.yTarget')).toContainText('₹1,26,500')
  await button(page, 'Preview lowest cost').click()
  await expect(page.locator('.yMetrics')).toContainText('15,472')
  await button(page, 'Restore budget').click()
  await expect(page.locator('.yMetrics')).toContainText('15,601')
  await button(page, 'Preview ₹0').click()
  await expect(page.locator('.yMetrics')).toContainText('₹0')
  await expect(page.getByText(/No beneficial addition/)).toBeVisible()
  await page.getByLabel('Spending limit').selectOption('300000')
  await expect(page.locator('.yMetrics')).toContainText('19,507')
  await button(page, 'Preview lowest cost').click()
  await button(page, 'Use this budget').click()
  await expect(page.getByLabel('Spending limit')).toHaveValue('126500', { timeout: 30000 })
  await button(page, 'Plan settings').click()
  await expect(page.getByLabel('Installation budget')).toHaveValue('126500')
})
test('calendar validation, study persistence, reset and fast navigation avoid stale results', async ({
  page,
}) => {
  await open(page, '/#intelligence')
  await button(page, 'Plan settings').click()
  const calendar = page.locator('.yCalendar input')
  for (const box of await calendar.all()) await box.uncheck()
  await button(page, 'Recalculate plans').click()
  await expect(page.getByRole('alert')).toContainText('at least one')
  await calendar.nth(3).check()
  await button(page, 'Recalculate plans').click()
  await expect(page.getByRole('alert')).toContainText('30 or fewer')
  await page.getByLabel('Use days per year').fill('20')
  await button(page, 'Recalculate plans').click()
  await expect(page.locator('.yChart')).toContainText('1 active month', { timeout: 30000 })
  await expect(page.locator('.yMonths button').first()).toContainText('Off')
  await button(page, 'Study library').click()
  const study = parseStudy(await save(page, 'Download study'))
  expect(study.settings.openMonths?.filter(Boolean)).toHaveLength(1)
  await button(page, 'Reset Bengaluru school').click()
  await button(page, 'Site comparison').click()
  await expect(page.locator('.iKpis')).toContainText('70.0')
  await button(page, 'Annual strategy').click()
  await expect(page.locator('.yMetrics')).toContainText('15,601', { timeout: 30000 })
})
test('the selected annual design transfers to the editable Atlas scene with undo', async ({
  page,
}) => {
  await open(page, '/impact.html#intelligence')
  await page.getByLabel('Annual extra person-hour target').fill('15000')
  await button(page, 'Preview lowest cost').click()
  await page.getByLabel('Inspect month').selectOption('9')
  await button(page, 'Open annual layout in 3D editor').click()
  await expect(page.getByRole('dialog')).toContainText('2026-10-15')
  await expect(page.getByRole('dialog')).toContainText('1 new tree')
  await button(page, 'Send to Atlas').click()
  await expect(page.locator('.projectName')).toContainText('Nila Public School')
  await expect(button(page, 'Switch to 2D overhead plan')).toBeVisible()
  await button(page, 'Undo').click()
  await expect(page.locator('.projectName')).toContainText('City Hall Plaza')
})
test('annual report and dashboard remain accessible across viewports', async ({ page }) => {
  await open(page)
  for (const width of [320, 390, 600, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 860 })
    await expect(page.locator('.yTarget')).toContainText('No tested layout')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      String(width),
    ).toBeLessThanOrEqual(1)
  }
  await page.locator('.yEquity summary').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.yEquity details')).toHaveAttribute('open', '')
  for (const view of ['dashboard', 'brief']) {
    if (view === 'brief') await button(page, 'Annual brief').click()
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

test('daily verification can be cancelled, exported and invalidated by a different layout', async ({
  page,
}) => {
  await open(page)
  await button(page, 'Check every date').click()
  await button(page, 'Cancel check').click()
  await button(page, 'Check every date').click()
  await expect(page.locator('.yCheck')).toContainText('15,672', { timeout: 60000 })
  await expect(page.locator('.yCheck')).toContainText('365 dates')
  expect((await save(page, 'Daily CSV')).trim().split('\n')).toHaveLength(366)
  await button(page, 'Shade equity').click()
  await expect(button(page, 'Check every date')).toBeVisible()
  await page.getByLabel('Inspect month').selectOption('9')
  await button(page, 'Study library').click()
  const file = await save(page, 'Download study')
  const study = parseStudy(file)
  expect(study.annualView?.month).toBe(9)
  expect(study.annualView?.goal).toBe('equity')
  await button(page, 'Reset Bengaluru school').click()
  await expect(page.locator('.yMetrics')).toContainText('15,601', { timeout: 30000 })
  await button(page, 'Study library').click()
  await page
    .locator('.iLib input[type=file]')
    .setInputFiles({ name: 'school.json', mimeType: 'application/json', buffer: Buffer.from(file) })
  await expect(page.locator('.yMetrics')).toContainText('15,561', { timeout: 30000 })
  await expect(page.getByLabel('Inspect month')).toHaveValue('9')
})
