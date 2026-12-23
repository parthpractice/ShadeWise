// Generate reproducible sample exports from the synthetic campus only.
import { chromium, expect } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1010 }, offline: true })
const errors = []
page.on('pageerror', (e) => errors.push(e.name))
page.on('request', (r) => {
  if (/^https?:/.test(r.url())) errors.push('network')
})
const click = (name) => page.getByRole('button', { name, exact: true }).click()
async function print(file, n) {
  const data = await page.pdf({
    path: 'release/' + file + '.pdf',
    format: 'A4',
    preferCSSPageSize: true,
    printBackground: true,
    displayHeaderFooter: false,
  })
  expect(Array.from(data.toString('latin1').matchAll(/\/Type\s*\/Page\b/g))).toHaveLength(n)
  expect(data.toString('latin1')).not.toMatch(/file:\/\/\/|[a-z]:[\\/]Users[\\/]/i)
  console.log(file, n, 'pages verified')
}
try {
  await page.goto(pathToFileURL(resolve('release/ShadeWise-Enterprise.html')).href)
  await expect(page.locator('.dFigure')).toHaveText('+15,601', { timeout: 45000 })
  await page.evaluate(() => globalThis.document.fonts.ready)
  await page.screenshot({ path: 'docs/images/decision.png', fullPage: true })
  await click('Portfolio')
  await expect(page.locator('.ePolicies')).toContainText('99,605')
  await page.screenshot({ path: 'docs/images/portfolio.png', fullPage: true })
  await click('Dependencies')
  await expect(page.locator('.eDepend')).toContainText('2,166')
  await page.screenshot({ path: 'docs/images/dependencies.png', fullPage: true })
  await click('Risk & resilience')
  await expect(page.locator('.dRisk')).toContainText('0 / 11', { timeout: 45000 })
  await page.screenshot({ path: 'docs/images/resilience.png', fullPage: true })
  await click('Investment proposal')
  await expect(page.locator('.dPaper')).toContainText('No field observations included')
  await print('ShadeWise-School-Proposal', 3)
  await click('Field checks')
  await expect(page.locator('.dValidation')).toContainText('No readings yet')
  await print('ShadeWise-Field-Sheet', 1)
  expect(errors).toEqual([])
} finally {
  await browser.close()
}
