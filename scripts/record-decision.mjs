// Rehearse the real offline school study. No geocoder, imagery service or credential is used.
import { chromium, expect } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
const url = pathToFileURL(resolve('release/ShadeWise-Enterprise.html')).href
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
  await expect(page.locator('.dFigure')).toContainText('15,601', { timeout: 45000 })
  await page.evaluate(() => globalThis.document.fonts.ready)
  await caption('A fictional Bengaluru school has ₹2 lakh. Where should it invest in shade?')
  await wait(4100)
  await click('Existing')
  await caption('Students use different parts of the campus at assembly, lunch and pickup.')
  await wait(2800)
  await click('Proposed')
  await click('Clearances')
  await caption(
    'Keep new trunks off the court and paths. The two dark squares on the roof mark support pads.',
  )
  await wait(4100)
  await click('Clearances')
  await caption(
    'Three trees and one conceptual cantilever cost ₹1,55,500. A structural review is still needed.',
  )
  for (const minute of [
    480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960,
  ]) {
    await page.getByLabel('Overview shadow time').fill(String(minute))
    await wait(320)
  }
  await click('Dependencies')
  await expect(page.locator('.eDepend')).toContainText('2,166')
  await caption(
    'If the cantilever is ruled out, re-planning cuts the gain by 86.1%. Check the supports first.',
  )
  await wait(4600)
  await page.getByRole('button', { name: /Canopy price/ }).click()
  await caption('A 50% increase in the canopy price changes the layout to two trees and one roof.')
  await wait(3900)
  await click('Portfolio')
  await caption(
    'Five fictional schools share ₹10 lakh. Compare maximum hours with the least-served school.',
  )
  await wait(4200)
  await page.getByLabel('Shared budget').fill('500000')
  await page.getByRole('button', { name: /Lift the lowest/ }).click()
  await caption('With ₹5 lakh, prioritising access shifts funds and gives up some total hours.')
  await wait(4400)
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
  await expect(page.locator('.dRisk')).toContainText('0 / 11', { timeout: 45000 })
  await caption('Can the plan deliver 25,000 extra shaded person-hours within ₹2 lakh?')
  await wait(3900)
  await caption(
    'None of the eleven cases meets both limits. The one-minute check agrees on the shortfall.',
  )
  await wait(3900)
  await scroll(
    await page
      .locator('.dRiskGrid')
      .evaluate((el) => el.getBoundingClientRect().top + globalThis.window.scrollY - 40),
  )
  await caption(
    'A later lunch or a shorter year reduces the benefit further. Inspect the cost of each risk.',
  )
  await wait(4600)
  await scroll(0)
  await click('Inspect this cost')
  await expect(page.locator('.dRisk .iKpis')).toContainText('₹1,26,500', { timeout: 60000 })
  await caption(
    'One tree and the roof retain over 99% of the hours and save ₹54,000 over ten years.',
  )
  await wait(4500)
  await click('Restore study budget')
  await caption(
    'Revise the brief before committing funds. A more expensive layout may still fall short.',
  )
  await click('Preview with reserve')
  await caption(
    'Protect a 15% installation reserve and compare the hours the remaining funds can buy.',
  )
  await wait(4200)
  await click('Exit reserve preview')
  await click('Investment proposal')
  await expect(page.locator('.dPaper')).toContainText('₹1,78,825', { timeout: 60000 })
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
  await click('ShadeWise Impact home')
  await page.locator('.pSites').scrollIntoViewIfNeeded()
  await caption(
    'Check two offline public examples. Boston has an actual aerial. Delhi uses a published height.',
  )
  await wait(3700)
  await click('Explore Delhi in 3D')
  await caption('Qutb Minar · A simplified 3D model with a published height of 72.5 metres.')
  await wait(4500)
  await click('ShadeWise home')
  await caption('ShadeWise Enterprise · Know when to revise a plan before spending the budget.')
  await wait(4000)
  expect(external).toEqual([])
  expect(errors).toEqual([])
  await ctx.close()
  await video.saveAs('release/ShadeWise-Enterprise-Walkthrough.webm')
  console.log('Recorded the working Enterprise demo offline without page errors.')
} finally {
  await browser.close()
}
