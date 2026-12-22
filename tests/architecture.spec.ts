import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { parseProject } from '../src/model/project.ts'
test('standalone landmark study updates inspection, projected shade, undo and exported height with no provider', async ({
  page,
}) => {
  const faults: string[] = [],
    outgoing: string[] = []
  page.on('pageerror', (err) => faults.push(err.name))
  page.on('request', (r) => {
    if (r.url().startsWith('https://')) outgoing.push(new URL(r.url()).hostname)
  })
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await page.goto('/atlas.html')
  await button('Explore India in 3D').click()
  await expect(button('View Qutb Minar')).toBeVisible()
  await page.getByRole('searchbox').fill('28.524416,77.18545')
  await page.getByRole('searchbox').press('Enter')
  await button('Survey grid').click()
  await button('Open site').click()
  const inspect = button('Inspect building heights')
  await expect(inspect).toContainText('72.5 m')
  await inspect.click()
  const input = page.getByLabel('Building height above ground')
  await expect(input).toHaveValue('72.5')
  const dimension = page.getByTestId('building-dimension')
  await expect(dimension).toHaveText('72.5 m')
  const coverage = page.getByTestId('coverage')
  const before = await coverage.innerText()
  await input.fill('-5')
  await expect(button('Apply')).toBeDisabled()
  await input.fill('25')
  await button('Apply').click()
  await expect(coverage).not.toHaveText(before)
  await expect(dimension).toHaveText('25 m')
  await expect(page.locator('.heightLine')).toContainText('Entered height')
  await button('Undo').click()
  await expect(coverage).toHaveText(before)
  await expect(dimension).toHaveText('72.5 m')
  await button('Redo').click()
  await button('Close building heights').click()
  await button('Save project').click()
  const d = page.waitForEvent('download')
  await button('Download JSON').click()
  const project = parseProject(await readFile(await (await d).path(), 'utf8'))
  expect(project.site.blocks?.[0]).toMatchObject({ landmark: 'qutb', h: 25, originalH: 72.5 })
  expect(outgoing).toEqual([])
  expect(faults).toEqual([])
})
