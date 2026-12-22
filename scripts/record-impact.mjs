// Rehearse the real offline school study. No geocoder, imagery service or credential is used.
import { chromium, expect } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
const url = pathToFileURL(resolve('release/ShadeWise-Impact.html')).href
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
  await page.getByRole('heading', { name: 'Nila Public School' }).waitFor()
  await page.evaluate(() => globalThis.document.fonts.ready)
  await caption('A Bengaluru school has ₹2 lakh for shade. Where will it help the most students?')
  await wait(4700)
  await caption('This illustrative campus has three busy periods. Morning assembly has priority.')
  await wait(4200)
  await click('Swipe')
  await caption(
    'Move the divider to compare the same site before and after planting and construction.',
  )
  for (const n of [75, 95, 74, 55, 36, 15, 0]) {
    await page.getByLabel('Before and after split').fill(String(n))
    await wait(560)
  }
  await click('Proposed')
  await click('Play local time')
  await caption(
    'The sun moves over the campus. Each zone is scored only during its occupied daylight hours.',
  )
  await wait(6200)
  await click('Pause local time')
  await page.getByLabel('Impact local time').fill('510')
  await scroll(360)
  await caption(
    'The same budget can fund trees, canopies or a combination. Compare the trade-offs.',
  )
  await wait(3800)
  await page.getByRole('button', { name: /Equal zones/ }).click()
  await caption('Equal zones delivers about 70 extra shaded person-hours on this study day.')
  await wait(4500)
  await page.getByRole('button', { name: /People first/ }).click()
  await caption('For this schedule the two goals select the same positions. Check a second month.')
  await wait(5000)
  await scroll(130)
  await page.getByLabel('Tree age').fill('0')
  await caption(
    'A new sapling casts limited shade. Watch the predicted crowns and person-hours grow.',
  )
  await wait(2300)
  await click('Play tree growth')
  await wait(8200)
  await click('Pause tree growth')
  await page.getByLabel('Tree age').fill('5')
  await scroll(0)
  await click('Costs & growth')
  await caption(
    'Two trees and a cantilever cost ₹1,41,000 upfront. Annual care adds ₹6,100 at these sample rates.',
  )
  await wait(5300)
  await scroll(270)
  await caption('Five- and ten-year costs use editable prices and a repeated-day projection.')
  await wait(3700)
  await scroll(0)
  await click('Confidence')
  await caption(
    'Vary estimated building heights, then check whether the preferred placements change.',
  )
  await wait(5100)
  await click('Field checks')
  await caption('Compare real pole measurements with the model. No field readings are assumed.')
  await wait(3600)
  await click('Site comparison')
  await page.evaluate(() => globalThis.document.getElementById('caption-track')?.remove())
  await click('Executive brief')
  await expect(page.getByRole('dialog')).toContainText('₹2,02,000')
  await wait(5200)
  expect(external).toEqual([])
  expect(errors).toEqual([])
  await ctx.close()
  await video.saveAs('release/ShadeWise-Walkthrough.webm')
  console.log('Recorded offline walkthrough with no external traffic or browser errors.')
} finally {
  await browser.close()
}
