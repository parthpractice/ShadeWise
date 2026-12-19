// Capture only the built-in synthetic demo on the loopback server.
import { chromium } from '@playwright/test'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4179, strictPort: true } })
try {
  const browser = await chromium.launch({ headless: true })
  try {
    for (const [name, width, height] of [
      ['planner', 1440, 900],
      ['mobile', 390, 844],
      ['suggestion', 1366, 820],
    ]) {
      const page = await browser.newPage({ viewport: { width, height } })
      await page.goto('http://127.0.0.1:4179/', { waitUntil: 'networkidle' })
      await page.getByTestId('coverage').waitFor()
      if (name === 'suggestion') {
        await page.getByRole('button', { name: 'Suggest placement' }).click()
        await page.getByText('Canopy preview').waitFor()
      }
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
