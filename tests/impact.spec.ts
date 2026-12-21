import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { parseStudy } from '../src/model/impactConfig.ts'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const start = async (page: Page) => {
  await page.goto('/impact.html')
  await expect(page.getByRole('heading', { name: 'Nila Public School' })).toBeVisible()
}
test('school walkthrough works offline, changes time and crown age, exports samples and prints', async ({
  page,
}) => {
  const external: string[] = [],
    errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.name))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) external.push('unexpected')
  })
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(resolve('release/ShadeWise-Impact.html')).href)
  const kpis = page.locator('.iKpis').first()
  await expect(kpis).toContainText('+129.6')
  await expect(kpis).toContainText('₹1,99,000')
  await button(page, 'Side by side').click()
  await expect(page.locator('.iPlot')).toHaveCount(2)
  await button(page, 'Swipe').click()
  await page.getByLabel('Before and after split').fill('66')
  await button(page, 'Proposed').click()
  await page.getByLabel('Impact local time').fill('0')
  await expect(page.getByText('Night · no direct sun')).toHaveCount(1)
  await button(page, 'Play local time').click()
  await expect(page.getByLabel('Impact local time')).not.toHaveValue('0')
  await button(page, 'Pause local time').click()
  await page.getByLabel('Impact local time').fill('510')
  await page.getByLabel('Tree age').fill('0')
  await expect(kpis).not.toContainText('+129.6')
  await button(page, 'Play tree growth').click()
  await expect(page.getByLabel('Tree age')).not.toHaveValue('0')
  await button(page, 'Pause tree growth').click()
  await page.getByLabel('Tree age').fill('5')
  await button(page, 'Executive brief').click()
  await expect(page.getByRole('dialog')).toContainText('₹3,10,000')
  const pdf = await page.pdf({ format: 'A4', printBackground: true })
  expect(pdf.length).toBeGreaterThan(15000)
  const d = page.waitForEvent('download')
  await button(page, 'Sample CSV').click()
  const data = await readFile(await (await d).path(), 'utf8')
  expect(data.trim().split('\n')).toHaveLength(10)
  expect(data).toContain('extra_person_hours')
  expect(external).toEqual([])
  expect(errors).toEqual([])
})
test('priority, budget, tree assumptions, invalid schedules and financial scenarios', async ({
  page,
}) => {
  await start(page)
  await button(page, 'Plan settings').click()
  await page.getByLabel('Priority zone').selectOption('1')
  await page.getByLabel('Assembly court end').selectOption('450')
  await button(page, 'Recalculate plans').click()
  await expect(page.getByRole('alert')).toContainText('later end')
  await page.getByLabel('Assembly court end').selectOption('570')
  await button(page, 'Recalculate plans').click()
  await expect(page.locator('.iZone').nth(1)).toContainText('Priority')
  await expect(page.locator('.iKpis')).toContainText('+107.2')
  await button(page, 'Plan settings').click()
  await page.getByLabel('Installation budget').fill('0')
  await page.getByLabel('Tree profile').selectOption('pongamia')
  await button(page, 'Recalculate plans').click()
  await expect(page.getByRole('status')).toContainText('No new asset')
  await button(page, 'Costs & growth').click()
  await expect(page.locator('.iDetails')).toContainText('Pongamia')
  await button(page, 'Preview age 10').click()
  await expect(page.locator('.iDetails')).toContainText('Year 10')
  await button(page, 'Confidence').click()
  await expect(page.locator('.iDetails')).toContainText('No selected additions')
  await button(page, 'Plan settings').click()
  await page.getByLabel('Installation budget').fill('200000')
  await page.getByLabel('Assembly court attendance').fill('120')
  await button(page, 'Recalculate plans').click()
  await page.getByRole('button', { name: /Trees only/ }).click()
  await button(page, 'Costs & growth').click()
  await expect(page.locator('.iDetails')).toContainText('10 years')
  const placements = page.waitForEvent('download')
  await button(page, 'Placement CSV').click()
  expect(await readFile(await (await placements).path(), 'utf8')).toContain('pongamia')
  await button(page, 'Confidence').click()
  await expect(page.locator('.iDetails tbody tr')).toHaveCount(3)
})
test('field comparisons handle night and export only the supplied readings', async ({ page }) => {
  await start(page)
  await button(page, 'Field checks').click()
  await page.getByLabel('Local time', { exact: true }).fill('00:30')
  await page.getByLabel('Pole height').fill('2')
  await page.getByLabel('Measured length').fill('1.1')
  await page.getByLabel('Bearing').fill('320')
  await button(page, 'Check reading').click()
  await expect(page.getByRole('alert')).toContainText('No direct sun')
  await page.getByLabel('Local time', { exact: true }).fill('10:00')
  await button(page, 'Check reading').click()
  await expect(page.getByText(/Mean absolute length/)).toBeVisible()
  const d = page.waitForEvent('download')
  await button(page, 'Field CSV').click()
  expect(await readFile(await (await d).path(), 'utf8')).toContain('10:00,5.5,2,1.1')
  await button(page, 'Remove observation 1').click()
  await expect(button(page, 'Field CSV')).toBeDisabled()
})
test('local studies, file import, 3D transfer, Atlas site handoff and undo', async ({ page }) => {
  await start(page)
  await page.getByRole('button', { name: /Trees only/ }).click()
  await page.getByLabel('Tree age').fill('12')
  await button(page, 'Study library').click()
  await button(page, 'Save study locally').click()
  await expect(page.getByText('Saved in this browser.')).toBeVisible()
  const d = page.waitForEvent('download')
  await button(page, 'Download study').click()
  const path = await (await d).path()
  expect(parseStudy(await readFile(path, 'utf8')).project.title).toBe('Nila Public School')
  await page
    .locator('.iLib input[type=file]')
    .setInputFiles({ name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
  await expect(page.getByRole('status')).toContainText('Invalid study')
  await page.locator('.iLib input[type=file]').setInputFiles(path)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await button(page, 'Study library').click()
  await page.getByRole('button', { name: /Nila Public School · #/ }).click()
  await expect(page.getByLabel('Tree age')).toHaveValue('12')
  await expect(page.getByRole('button', { name: /Trees only/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await button(page, 'Open in 3D editor').click()
  await button(page, 'Send to Atlas').click()
  await expect(page.locator('.projectName')).toContainText('Nila Public School')
  await expect(page.getByRole('button', { name: 'Switch to 2D overhead plan' })).toBeVisible()
  await button(page, 'Undo').click()
  await expect(page.locator('.projectName')).toContainText('City Hall Plaza')
  await button(page, 'Impact studio').click()
  await button(page, 'Study library').click()
  await button(page, 'Use current Atlas site').click()
  await expect(page.getByRole('heading', { name: 'City Hall Plaza' })).toBeVisible()
  await button(page, 'Study library').click()
  await page.getByRole('button', { name: /Remove study/ }).click()
  await button(page, 'Confirm removal').click()
  await expect(page.getByText(/No saved studies/)).toBeVisible()
})
test('mobile, tablet, desktop and presentation retain controls without horizontal page overflow', async ({
  page,
}) => {
  await start(page)
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await expect(button(page, 'Plan settings')).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1)
    await button(page, 'Plan settings').click()
    expect(
      await page.getByRole('dialog').evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(1)
    await page.keyboard.press('Escape')
  }
  await button(page, 'Present').click()
  await expect(button(page, 'Exit presentation')).toBeVisible()
  await button(page, 'Exit presentation').click()
  await expect(button(page, 'Field checks')).toBeVisible()
})
test('automated accessibility checks on Impact dashboard and configuration', async ({ page }) => {
  await start(page)
  for (const view of ['overview', 'settings']) {
    if (view === 'settings') await button(page, 'Plan settings').click()
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect
      .soft(
        report.violations.map((v) => [
          v.id,
          v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
        ]),
        view,
      )
      .toEqual([])
  }
})
