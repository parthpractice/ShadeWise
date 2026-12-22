import { test, expect, type Page } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { readFile } from 'node:fs/promises'
import { parseProject } from '../src/model/project.ts'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const coverage = (page: Page) => page.getByTestId('coverage')
async function launch(page: Page) {
  await page.goto('/atlas.html')
  await expect(coverage(page)).toHaveText('28.4%')
}
test('loads the aerial locally, compares plans and applies a preview with undo and redo', async ({
  page,
}) => {
  const faults: string[] = []
  page.on('pageerror', (err) => faults.push(err.name))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith('http://127.0.0.1:4173/'))
      faults.push('external request')
  })
  const response = await page.goto('/atlas.html')
  expect(response?.headers()['x-content-type-options']).toBe('nosniff')
  await expect(coverage(page)).toHaveText('28.4%')
  await button(page, 'Baseline').click()
  await expect(coverage(page)).toHaveText('16.8%')
  await button(page, 'Proposed').click()
  await button(page, 'Suggest placement').click()
  await expect(page.getByText('Canopy preview')).toBeVisible()
  await button(page, '09–17 average').click()
  await expect(page.getByText(/16 daylight samples/)).toBeVisible()
  await button(page, 'Selected time').click()
  await button(page, 'Apply').click()
  await expect(coverage(page)).not.toHaveText('28.4%')
  await button(page, 'Undo').click()
  await expect(coverage(page)).toHaveText('28.4%')
  await button(page, 'Redo').click()
  await expect(coverage(page)).not.toHaveText('28.4%')
  expect(faults).toEqual([])
})
test('daylight, night, keyboard and playback', async ({ page }) => {
  await launch(page)
  const slider = page.getByRole('slider')
  await page.getByLabel('Local time', { exact: true }).fill('00:00')
  await expect(coverage(page)).toHaveText('Night')
  await expect(button(page, 'Suggest placement')).toBeDisabled()
  await button(page, 'Noon').click()
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('721')
  await button(page, 'Play day').click()
  await expect(slider).not.toHaveValue('721')
  await button(page, 'Pause day').click()
})
test('3D, overhead, viewing layers, rotation, measurement and shade duration', async ({ page }) => {
  await launch(page)
  await expect(button(page, 'Switch to 2D overhead plan')).toBeVisible()
  await button(page, 'Switch to 2D overhead plan').click()
  await button(page, 'Switch to 3D').click()
  const area = page.getByRole('application')
  await area.press('Shift+ArrowRight')
  await button(page, 'Zoom in').click()
  await button(page, 'Fit site').click()
  await button(page, 'Shade hours').click()
  await expect(page.getByText('09–17 · Estimated shade')).toBeVisible()
  await button(page, 'Shade hours').click()
  await button(page, 'Map layers').click()
  await button(page, 'Building context').click()
  await expect(button(page, 'Building context')).toHaveAttribute('aria-pressed', 'false')
  await button(page, 'Measure distance').click()
  await area.click({ position: { x: 300, y: 160 } })
  await area.click({ position: { x: 500, y: 160 } })
  await expect(page.getByText(/m · Click to measure/)).toBeVisible()
})
test('validate, add, move numerically, and remove an asset', async ({ page }) => {
  await launch(page)
  await button(page, 'Place a tree').click()
  await page.getByRole('application').click({ position: { x: 530, y: 300 } })
  const height = page.getByLabel('Height (m)')
  await height.fill('bad')
  await button(page, 'Add tree').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await height.fill('8')
  await page.getByLabel('From west (m)').fill('37')
  await page.getByLabel('From north (m)').fill('21')
  await button(page, 'Add tree').click()
  await expect(page.getByRole('alert')).toContainText('Civic terrace')
  await page.getByLabel('From west (m)').fill('29')
  await page.getByLabel('From north (m)').fill('40')
  await button(page, 'Add tree').click()
  await page.locator('.tabs button').nth(1).click()
  const tree = page.locator('.asset').filter({ hasText: 'Tree 15' })
  await tree.click()
  await page.getByLabel('From west (m)').fill('18')
  await button(page, 'Save changes').click()
  await tree.click()
  await expect(page.getByLabel('From west (m)')).toHaveValue('18')
  await button(page, 'Remove').click()
  await expect(tree).toHaveCount(0)
})
test('edit an activity zone and save an independent baseline', async ({ page }) => {
  await launch(page)
  await button(page, 'Add activity zone').click()
  await page.getByLabel('Zone name').fill('Assembly')
  await button(page, 'Save zone').click()
  await expect(button(page, 'Assembly')).toBeVisible()
  await page.locator('.tabs button').nth(1).click()
  await button(page, 'Save proposal as baseline').click()
  await button(page, 'Replace baseline').click()
  await button(page, 'Baseline').click()
  await expect(coverage(page)).toHaveText('28.4%')
})
test('offline catalogue, correct zone offset, invalid coordinates and polar night', async ({
  page,
}) => {
  await launch(page)
  await page.locator('.place').click()
  await page.getByRole('searchbox').fill('Bengaluru')
  await page.locator('.matches button').first().click()
  await expect(page.getByLabel('UTC offset (hours)')).toHaveValue('5.5')
  await button(page, 'Survey grid').click()
  await page.getByLabel('Latitude', { exact: true }).fill('95')
  await button(page, 'Open site').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Latitude', { exact: true }).fill('-90')
  await button(page, 'Open site').click()
  await expect(coverage(page)).toHaveText('Night')
  await page.locator('.date').click()
  await page.getByLabel('Width (m)').fill('120')
  await page.getByLabel('Local date').fill('2026-12-21')
  await button(page, 'Apply settings').click()
  await expect(coverage(page)).toHaveText('0.0%')
})
test('map provider failure preserves the local plan and supports an aerial upload', async ({
  page,
}) => {
  await page.route('https://tiles.openfreemap.org/**', (route) => route.abort())
  await launch(page)
  await page.locator('.place').click()
  await button(page, 'Streets').click()
  await button(page, 'Load map').click()
  await expect(page.getByRole('alert')).toContainText('Map unavailable')
  await button(page, 'Local aerial').click()
  await page.locator('input[type=file]').setInputFiles('src/data/boston.jpg')
  await button(page, 'Open site').click()
  await expect(page.getByText('Local orthophoto')).toBeVisible()
  await expect(coverage(page)).toHaveText('0.0%')
})
test('revision library and portable project exchange with untrusted file rejection', async ({
  page,
}) => {
  await launch(page)
  await button(page, 'Save project').click()
  await button(page, 'Save local revision').click()
  await expect(page.getByText('Saved on this device.', { exact: true })).toBeVisible()
  const dl = page.waitForEvent('download')
  await button(page, 'Download JSON').click()
  const file = await dl
  const data = await readFile(await file.path(), 'utf8')
  expect(parseProject(data).proposal.length).toBe(14)
  const upload = page.locator('input[type=file]')
  await upload.setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":8}'),
  })
  await expect(page.getByRole('alert')).toBeVisible()
  await upload.setInputFiles({
    name: 'ok.json',
    mimeType: 'application/json',
    buffer: Buffer.from(data),
  })
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.reload()
  await button(page, 'Save project').click()
  await expect(page.locator('.revision')).toHaveCount(1)
  await page.locator('.revision button').first().click()
  await expect(coverage(page)).toHaveText('28.4%')
})
test('report, numeric CSV and valid GeoJSON downloads', async ({ page }) => {
  await launch(page)
  await button(page, 'Export report').click()
  await expect(page.getByText('Proposed asset schedule')).toBeVisible()
  for (const name of ['CSV', 'GeoJSON']) {
    const dl = page.waitForEvent('download')
    await button(page, name).click()
    const text = await readFile(await (await dl).path(), 'utf8')
    if (name === 'CSV') expect(text.split('\r\n')).toHaveLength(49)
    else expect(JSON.parse(text).features).toHaveLength(26)
  }
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.report')).toBeVisible()
  await expect(page.locator('.appHeader')).toBeHidden()
  const pdf = await page.pdf({ format: 'A4', printBackground: true })
  expect(pdf.byteLength).toBeGreaterThan(25000)
})
test('guided review and resettable study', async ({ page }) => {
  await launch(page)
  await button(page, 'How it works').click()
  await expect(page.getByText('Sun and geometry')).toBeVisible()
  await page.keyboard.press('Escape')
  await button(page, 'Guided study').click()
  await button(page, 'Start guide').click()
  await expect(button(page, 'Baseline')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Show proposal').click()
  await button(page, 'Test placement').click()
  await expect(page.getByText('Canopy preview')).toBeVisible()
  await button(page, 'Finish').click()
  await button(page, 'Cancel').click()
  await button(page, 'Workspace · City Hall Plaza').click()
  await button(page, 'Restore Boston study').click()
  await button(page, 'Restore study').click()
  await expect(coverage(page)).toHaveText('28.4%')
})
for (const width of [320, 390, 768, 1024, 1440])
  test('responsive layout and settings at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await launch(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.locator('.date').click()
    expect(await page.getByRole('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1)).toBe(
      true,
    )
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
test('offline HTML renders without a network and can apply a canopy', async ({ page, context }) => {
  const faults: string[] = []
  page.on('pageerror', (e) => faults.push(e.name))
  page.on('console', (e) => {
    if (e.type() === 'error') faults.push(e.text().slice(0, 80))
  })
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) faults.push('network')
  })
  await context.setOffline(true)
  await page.goto(pathToFileURL(resolve('release/ShadeWise.html')).href)
  await expect(coverage(page)).toHaveText('28.4%')
  await button(page, 'Suggest placement').click()
  await button(page, 'Apply').click()
  await expect(coverage(page)).not.toHaveText('28.4%')
  expect(faults).toEqual([])
})

test('pointer picking moves an editable object on the projected ground', async ({ page }) => {
  await launch(page)
  await button(page, 'Switch to 2D overhead plan').click()
  const stage = page.getByRole('application')
  const rect = await stage.boundingBox()
  if (!rect) throw Error('Missing site viewport')
  const centre = { x: Math.floor(rect.width / 2), y: Math.floor(rect.height / 2) }
  await button(page, 'Place a tree').click()
  await stage.click({ position: centre })
  const west = page.getByLabel('From west (m)')
  const before = Number(await west.inputValue())
  await button(page, 'Add tree').click()
  const x = rect.x + centre.x,
    y = rect.y + centre.y
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 52, y + 9, { steps: 5 })
  await page.mouse.up()
  await expect(page.getByRole('alert')).toContainText('Event plaza')
  await page.keyboard.press('Escape')
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 52, y - 21, { steps: 5 })
  await page.mouse.up()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.locator('.tabs button').nth(1).click()
  await page.locator('.asset').filter({ hasText: 'Tree 15' }).click()
  expect(Number(await west.inputValue())).toBeGreaterThan(before + 1)
})
test('the overhead fallback remains editable if WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (kind: string, ...args: unknown[]) {
        if (kind.startsWith('webgl')) return null
        return Reflect.apply(original, this, [kind, ...args])
      },
    })
  })
  await launch(page)
  await expect(page.getByText(/Plan fallback/)).toBeVisible()
  await button(page, 'Suggest placement').click()
  await button(page, 'Apply').click()
  await expect(coverage(page)).not.toHaveText('28.4%')
})
