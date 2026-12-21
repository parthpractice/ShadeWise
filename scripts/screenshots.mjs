// Only bundled Boston imagery and the local Qutb Minar grid are redistributable here.
import { chromium } from '@playwright/test'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4179, strictPort: true } })
try {
  const browser = await chromium.launch({ headless: true })
  try {
    for (const [name, width, height] of [
      ['brief', 1440, 1180],
      ['tower', 1440, 900],
      ['planner', 1440, 900],
      ['mobile', 390, 844],
      ['suggestion', 1366, 820],
      ['hours', 1366, 860],
    ]) {
      const page = await browser.newPage({ viewport: { width, height } })
      await page.goto('http://127.0.0.1:4179/', { waitUntil: 'networkidle' })
      await page.getByTestId('coverage').waitFor()
      if (name === 'brief') {
        await page.getByRole('button', { name: 'Decision brief' }).click()
        await page.getByRole('button', { name: 'Review CSV' }).waitFor()
        await page.getByRole('button', { name: 'Review CSV' }).evaluate(
          (el) =>
            new Promise((resolve) => {
              const ready = () => {
                if (!el.hasAttribute('disabled')) resolve(true)
                else globalThis.requestAnimationFrame(ready)
              }
              ready()
            }),
        )
      }
      if (name === 'tower') {
        const button = (label) => page.getByRole('button', { name: label, exact: true })
        await button('Explore India in 3D').click()
        await page.getByRole('searchbox').fill('28.524416,77.18545')
        await page.getByRole('searchbox').press('Enter')
        await button('Survey grid').click()
        await button('Open site').click()
        await button('Inspect building heights').click()
        await button('Zoom out').click()
        await button('Zoom out').click()
      }
      if (name === 'suggestion') {
        await page.getByRole('button', { name: 'Suggest placement' }).click()
        await page.getByText('Canopy preview').waitFor()
      }
      if (name === 'hours') await page.getByRole('button', { name: 'Shade hours' }).click()
      await page.evaluate(() => globalThis.document.fonts.ready)
      await page.screenshot({ path: 'docs/images/' + name + '.png', fullPage: true })
      await page.close()
    }
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
