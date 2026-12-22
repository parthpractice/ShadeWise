import { test, expect } from '@playwright/test'
import { plaza, serializeProject } from '../src/model/project.ts'
for (const width of [390, 1366]) {
  test(
    'residential height provenance, camera focus and restore at ' + width + 'px',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 860 })
      const remote: string[] = []
      page.on('request', (r) => {
        if (r.url().startsWith('https:')) remote.push(new URL(r.url()).hostname)
      })
      const button = (name: string) => page.getByRole('button', { name, exact: true })
      await page.goto('/atlas.html')
      const p = plaza()
      p.source = 'world'
      p.title = 'Synthetic test block'
      p.place = 'Illustrative neighbourhood'
      p.site.lat = 12.929
      p.site.lon = 77.6259
      p.site.offset = 5.5
      p.site.zoneId = 'Asia/Kolkata'
      p.baseline = []
      p.proposal = []
      p.surface = {
        span: 420,
        depth: 420,
        image: await page.evaluate(() => {
          const c = document.createElement('canvas')
          c.width = 32
          c.height = 32
          return c.toDataURL()
        }),
      }
      p.site.blocks = [
        {
          h: 11.4,
          origin: 'temporal',
          outline: 'overture',
          points: [
            { x: -8, y: -6 },
            { x: 8, y: -6 },
            { x: 8, y: 6 },
            { x: -8, y: 6 },
          ],
        },
      ]
      await button('Save project').click()
      await page.locator('input[type=file]').setInputFiles({
        name: 'fixture.json',
        mimeType: 'application/json',
        buffer: Buffer.from(serializeProject(p)),
      })
      await button('Inspect building heights').click()
      await expect(page.locator('.heightLine')).toContainText('Satellite estimate')
      await button('Focus on building').click()
      await expect(page.getByTestId('building-dimension')).toContainText('11.4 m')
      if (width === 390) await button('Edit building height').click()
      const c = page.getByTestId('coverage'),
        before = await c.innerText()
      await page.getByLabel('Building height above ground').fill('24')
      await button('Apply').click()
      await expect(c).not.toHaveText(before)
      await expect(page.locator('.heightLine')).toContainText('Entered height')
      await button('Restore 11.4 m').click()
      await expect(c).toHaveText(before)
      await expect(page.locator('.heightLine')).toContainText('Satellite estimate')
      expect(remote).toEqual([])
    },
  )
}
