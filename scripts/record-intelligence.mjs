// Rehearse the real offline school study. No geocoder, imagery service or credential is used.
import { chromium, expect } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
const url = pathToFileURL(resolve('release/ShadeWise-Intelligence.html')).href
await mkdir('.local/recording', { recursive: true })
const browser = await chromium.launch()
const size = { width: 1440, height: 1050 }
const ctx = await browser.newContext({
  viewport: size,
  offline: true,
  recordVideo: { dir: '.local/recording', size },
})
const page = await ctx.newPage(),
  video = page.video()
const external = [],
  errors = []
page.on('request', (r) => {
  if (r.url().startsWith('http')) external.push('unexpected')
})
page.on('pageerror', (e) => errors.push(e.name))
const wait = (ms) => page.waitForTimeout(ms)
const click = (name) => page.getByRole('button', { name, exact: true }).click()
async function caption(text) {
  await page.evaluate((line) => {
    let label = globalThis.document.getElementById('caption-track')
    if (!label) {
      label = globalThis.document.createElement('div')
      label.id = 'caption-track'
      globalThis.document.body.append(label)
    }
    label.textContent = line
    Object.assign(label.style, {
      position: 'fixed',
      bottom: '0px',
      left: '0px',
      width: '100%',
      padding: '16px 25px',
      color: '#fff9ef',
      background: '#0b292ef7',
      fontSize: '21px',
      fontWeight: '600',
      letterSpacing: '-.2px',
      textAlign: 'center',
      borderTop: '3px solid #f2bc53',
      pointerEvents: 'none',
      zIndex: '999',
    })
  }, text)
}
async function scroll(y) {
  await page.evaluate((top) => globalThis.window.scrollTo({ top, behavior: 'smooth' }), y)
  await wait(850)
}
try {
  await page.goto(url)
  await expect(page.locator('.yMetrics')).toContainText('15,601', { timeout: 30000 })
  await page.evaluate(() => globalThis.document.fonts.ready)
  await caption('A Bengaluru school has ₹2 lakh. Which fixed layout shades the most student hours?')
  await wait(4500)
  await caption(
    'This fictional campus has a morning assembly, a lunch courtyard and an afternoon queue.',
  )
  await wait(4100)
  await click('Site comparison')
  await click('Swipe')
  await caption('The first plan prioritises attendance. Watch how the shadows move.')
  for (const hour of [480, 540, 600, 660, 720, 780, 840, 900, 960]) {
    await page.getByLabel('Impact local time').fill(String(hour))
    await wait(490)
  }
  await click('Annual strategy')
  await caption('One day can mislead. Compare the same installation across twelve months.')
  await wait(3800)
  await page.locator('.yMonths button').nth(5).click()
  await caption('The annual choice adds about 251 more shaded person-hours for ₹14,500 more.')
  await wait(4800)
  await click('Shade equity')
  await expect(page.locator('.yMetrics')).toContainText('15,561')
  await caption('The equity objective changes the layout and gives up some annual hours.')
  await wait(5200)
  await click('Most hours')
  await scroll(
    await page
      .locator('.yCheck')
      .evaluate((el) => el.getBoundingClientRect().top + globalThis.window.scrollY - 70),
  )
  await click('Check every date')
  await caption(
    'Check the two fixed layouts against every calendar date using local solar calculations.',
  )
  await expect(page.locator('.yCheck')).toContainText('365 dates', { timeout: 90000 })
  await wait(3200)
  await page.getByLabel('Annual extra person-hour target').fill('15000')
  await caption(
    'Try 15,000 hours. The lowest qualifying cost is ₹1,26,500 for one tree and a roof.',
  )
  await wait(4900)
  await click('Preview lowest cost')
  await expect(page.locator('.yMetrics')).toContainText('15,472')
  await caption('That leaves ₹73,500 for other needs. Upkeep is shown separately.')
  await wait(4200)
  await scroll(
    await page
      .locator('.yInspection')
      .evaluate((el) => el.getBoundingClientRect().top + globalThis.window.scrollY - 40),
  )
  await caption(
    'Inspect the exact proposal. New assets are outlined in gold. Verify clearances on site.',
  )
  for (const m of ['0', '3', '5', '9', '11']) {
    await page.getByLabel('Inspect month').selectOption(m)
    await wait(950)
  }
  for (const zone of await page.locator('.yJump').all()) {
    await zone.click()
    await wait(920)
  }
  await scroll(0)
  await page.evaluate(() => globalThis.document.getElementById('caption-track')?.remove())
  await click('Annual brief')
  await expect(page.getByRole('dialog')).toContainText('15,472')
  await wait(5200)
  expect(external).toEqual([])
  expect(errors).toEqual([])
  await ctx.close()
  await video.saveAs('release/ShadeWise-Walkthrough.webm')
  console.log(
    'Recorded the offline Intelligence case with zero external requests or browser errors.',
  )
} finally {
  await browser.close()
}
