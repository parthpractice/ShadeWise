// Rehearse the real offline school study. No geocoder, imagery service or credential is used.
import { chromium, expect } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
const url = pathToFileURL(resolve('release/ShadeWise-Decision-Intelligence.html')).href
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
      bottom: '36px',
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
  await expect(page.locator('.dFigure')).toContainText('25,477', { timeout: 45000 })
  await page.evaluate(() => globalThis.document.fonts.ready)
  await caption('A fictional Bengaluru school has ₹2 lakh. Where should it invest in shade?')
  await wait(4100)
  await click('Existing')
  await caption('Students use different parts of the campus at assembly, lunch and pickup.')
  await wait(2800)
  await click('Proposed')
  await caption('Six trees and one canopy cost ₹1,99,000. Watch the same layout through the day.')
  for (const minute of [
    480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960,
  ]) {
    await page.getByLabel('Overview shadow time').fill(String(minute))
    await wait(320)
  }
  await click('Annual strategy')
  await caption(
    'One design stays fixed across twelve months. Gold marks show the study-day alternative.',
  )
  await wait(4400)
  await click('Shade equity')
  await caption(
    'Choose equity to prioritise the least-served zone. The annual hours and coverage change.',
  )
  await wait(4100)
  await click('Most hours')
  await click('Risk & resilience')
  await expect(page.locator('.dRisk')).toContainText('4 / 11', { timeout: 45000 })
  await caption('Can the plan deliver 25,000 extra shaded person-hours within ₹2 lakh?')
  await wait(3900)
  await caption(
    'It meets both limits in four of eleven scenarios. This count is not a probability.',
  )
  await wait(3900)
  await scroll(
    await page
      .locator('.dRiskGrid')
      .evaluate((el) => el.getBoundingClientRect().top + globalThis.window.scrollY - 40),
  )
  await caption(
    'Slower growth, later activities or a failed tree can push the design below target.',
  )
  await wait(4600)
  await scroll(0)
  await click('Inspect this cost')
  await expect(page.locator('.dRisk .iKpis')).toContainText('2 / 11')
  await caption('Saving ₹14,500 removes one tree. The lower-cost design passes only two cases.')
  await wait(4500)
  await click('Restore study budget')
  await click('Preview with reserve')
  await caption(
    'Protect a 15% installation reserve and compare the hours the remaining funds can buy.',
  )
  await wait(4200)
  await click('Exit reserve preview')
  await click('Investment proposal')
  await expect(page.locator('.dPaper')).toContainText('₹2,28,850')
  await caption(
    'Export a proposal with numbered locations, annual benefits and the zones still short of shade.',
  )
  await wait(4100)
  await scroll(
    await page
      .locator('.dPaper article')
      .nth(1)
      .evaluate((el) => el.getBoundingClientRect().top + globalThis.window.scrollY - 20),
  )
  await caption(
    'Check local quotes, long-term upkeep and clearance before committing public funds.',
  )
  await wait(4200)
  await click('Field checks')
  await caption(
    'A field sheet lets the planner compare real pole shadows with predictions. No readings are assumed.',
  )
  await wait(4000)
  await click('Overview')
  await caption(
    'ShadeWise Decision Intelligence · A planning study that runs offline, without an account.',
  )
  await wait(4000)
  expect(external).toEqual([])
  expect(errors).toEqual([])
  await ctx.close()
  await video.saveAs('release/ShadeWise-Decision-Walkthrough.webm')
  console.log('Recorded the working Decision Intelligence demo offline without page errors.')
} finally {
  await browser.close()
}
