import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readFile } from 'node:fs/promises'
import { school, stringifyStudy } from '../src/model/impactConfig.ts'
const b = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
async function start(p: Page) {
  await p.goto('/')
  await expect(p.locator('.dFigure')).toHaveText('+15,601', { timeout: 60000 })
}
async function exportCSV(p: Page, label: string) {
  const event = p.waitForEvent('download')
  await b(p, label).click()
  return readFile(await (await event).path(), 'utf8')
}
test('lower cost preview is reversible, dependency search updates costs, target, export and proposal', async ({
  page: p,
}) => {
  await start(p)
  const card = p.locator('.eCards')
  await expect(card).toContainText('₹54,000')
  await expect(card).toContainText('99.17%')
  await expect(card).toContainText('86.1% less')
  await b(p, 'Preview lower-cost layout').click()
  await expect(p.locator('.dFigure')).toHaveText('+15,472')
  await b(p, 'Restore study budget').click()
  await b(p, 'Inspect dependencies').click()
  await expect(b(p, 'Dependency CSV')).toBeEnabled({ timeout: 80000 })
  await expect(p.locator('.eResult')).toHaveCount(5)
  await expect(p.locator('.eResult').first()).toContainText('2,166')
  await p.getByRole('button', { name: /Annual care \+50%/ }).click()
  await expect(p.locator('.eNumbers')).toContainText('₹2,65,750')
  const csv = await exportCSV(p, 'Dependency CSV')
  expect(csv.split('\n')).toHaveLength(7)
  expect(csv).not.toMatch(/Nila|77\.5946/)
  await b(p, 'Investment proposal').click()
  await expect(p.locator('.dPaper')).toContainText('2,166')
  await expect(p.locator('.dPaper')).toContainText('₹1,75,000')
})
test('portfolio budget, coverage goal, exclusions, private import and study isolation', async ({
  page: p,
}) => {
  await start(p)
  await b(p, 'Portfolio').click()
  const cap = p.getByLabel('Shared budget')
  const ui = p.locator('.ePortfolio')
  await expect(ui).toContainText('99,605')
  await p.getByRole('button', { name: /Lift the lowest/ }).click()
  await expect(ui).toContainText('98,945')
  await expect(p.locator('.eResult[aria-pressed=true]')).toHaveCount(1)
  await cap.fill('-1')
  await expect(p.getByRole('alert')).toContainText('whole budget')
  await expect(b(p, 'Portfolio CSV')).toHaveCount(0)
  await cap.fill('0')
  await expect(ui).toContainText('0 of 5')
  await cap.fill('500000')
  await expect(ui).toContainText('45,605')
  await p.getByLabel('Limit applies to').selectOption('ten')
  await p.getByLabel('Exclude cantilever layouts').check()
  const rows = (await exportCSV(p, 'Portfolio CSV'))
    .split('\n')
    .slice(1)
    .map((line) => line.split(','))
  expect(rows).toHaveLength(5)
  expect(rows.every((r) => r[2] === 'ten' && r.at(-1) === '0')).toBe(true)
  expect(rows.reduce((n, r) => n + Number(r[7]), 0)).toBeLessThanOrEqual(500000)
  const upload = p.getByLabel('Replace from file')
  const file = (value: string) => ({
    name: 'campus.json',
    mimeType: 'application/json',
    buffer: Buffer.from(value),
  })
  await upload.setInputFiles(file('{}'))
  await expect(p.getByRole('alert')).toContainText('Unable')
  const local = school()
  local.project.title = 'Private fixture'
  local.project.site.lat = 15
  await upload.setInputFiles(file(stringifyStudy(local)))
  await expect(ui).toContainText('Private fixture', { timeout: 60000 })
  expect(await exportCSV(p, 'Portfolio CSV')).not.toContain('Private')
  await b(p, 'Remove site').click()
  await expect(p.locator('.eResult')).toHaveCount(4)
  await p.getByLabel('Add another study').setInputFiles(file(stringifyStudy(local)))
  await expect(ui).toContainText('Private fixture')
  await b(p, 'ShadeWise Enterprise home').press('Enter')
  await expect(p.locator('.dFigure')).toHaveText('+15,601')
  await b(p, 'Portfolio').click()
  await expect(ui).toContainText('Private fixture')
  await b(p, 'Reset sample network').click()
  await expect(ui).toContainText('99,605')
  await expect(ui).not.toContainText('Private fixture')
})
test('offline tour pauses, restarts, closes with Escape and preserves custom inputs in reduced motion', async ({
  page: p,
}) => {
  const requests: string[] = []
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) requests.push('external')
  })
  await p.context().setOffline(true)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.goto(pathToFileURL(resolve('release/ShadeWise-Enterprise.html')).href)
  await b(p, 'Optimise my campus').click()
  await p.getByLabel('Installation budget').fill('50000')
  await b(p, 'Recalculate plans').click()
  await expect(p.locator('.dDecision')).toContainText('3 trees')
  const figure = await p.locator('.dFigure').innerText()
  await b(p, 'Start 90-second demo').click()
  const tour = p.locator('.eTour')
  await expect(tour).toContainText('Paused', { timeout: 60000 })
  await b(p, 'Next').click()
  await expect(tour).toContainText('Reduced motion')
  await b(p, 'Play').click()
  await expect(tour).toContainText('16 / 90')
  await b(p, 'Pause').click()
  await b(p, 'Back').click()
  await b(p, '4. Dependency').click()
  await expect(tour).toContainText('86.1%')
  await b(p, 'Restart').click()
  await expect(tour).toContainText('0 / 90')
  await b(p, '6. Decision').click()
  await b(p, 'Return to my study').click()
  await expect(p.locator('.dFigure')).toHaveText(figure)
  await b(p, 'Start 90-second demo').click()
  await p.keyboard.press('Escape')
  await expect(tour).toHaveCount(0)
  expect(requests).toEqual([])
})
test('Enterprise screens fit narrow displays and pass automated keyboard and contrast checks', async ({
  page: p,
}) => {
  await start(p)
  for (const name of ['Portfolio', 'Dependencies', 'Overview', 'Start 90-second demo']) {
    await b(p, name).click()
    if (name === 'Dependencies')
      await expect(b(p, 'Dependency CSV')).toBeEnabled({ timeout: 65000 })
    if (name === 'Start 90-second demo') await b(p, 'Pause').click()
    for (const width of [320, 375, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 870 })
      expect
        .soft(
          await p.evaluate(() =>
            Math.max(
              ...[document.documentElement, ...document.querySelectorAll('dialog[open]')].map(
                (el) => el.scrollWidth - el.clientWidth,
              ),
            ),
          ),
          name + ' ' + width,
        )
        .toBeLessThanOrEqual(1)
    }
    const findings = await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect
      .soft(
        findings.violations.map((v) => [
          v.id,
          v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
        ]),
        name,
      )
      .toEqual([])
  }
  await b(p, '6. Decision').click()
  await b(p, 'Open the investment proposal').click()
  await expect(p.locator('.dPaper')).toContainText('Investment decision')
})

test('the timed walkthrough reaches every step and stops after 90 seconds', async ({ page: p }) => {
  await start(p)
  await p.clock.install()
  await b(p, 'Start 90-second demo').click()
  await expect(p.locator('.eSteps [aria-current]')).toHaveText('1. The brief')
  for (let step = 2; step <= 6; step++) {
    await p.clock.fastForward(15010)
    await expect(p.locator('.eSteps [aria-current]')).toHaveText(new RegExp('^' + step + '[.]'))
  }
  await p.clock.fastForward(15010)
  await expect(p.locator('.ePlayback')).toContainText('90 / 90 s · Complete')
  await b(p, 'Replay').click()
  await expect(p.locator('.eSteps [aria-current]')).toHaveText('1. The brief')
  await b(p, 'Close demonstration').click()
  await expect(b(p, 'Start 90-second demo')).toBeFocused()
})
