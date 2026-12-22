import { test, expect, type Page } from '@playwright/test'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
test('logo returns to the saved overview by mouse or keyboard from every workspace', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('.dFigure')).toContainText('15,601')
  await page.getByLabel('Overview month').selectOption('7')
  for (const name of [
    'Annual strategy',
    'Site comparison',
    'Risk & resilience',
    'Investment proposal',
    'Costs & growth',
    'Confidence',
    'Field checks',
  ]) {
    await button(page, name).click()
    await page.getByRole('button', { name: /^ShadeWise.* home$/ }).press('Enter')
    await expect(page.getByLabel('Overview month')).toHaveValue('7')
  }
  for (const [label, title] of [
    ['Explore Delhi in 3D', 'Qutb Minar'],
    ['Compare Boston in 3D', 'City Hall Plaza'],
  ]) {
    await button(page, label).click()
    await expect(page.locator('.projectName')).toContainText(title)
    await page.getByRole('button', { name: /^ShadeWise.* home$/ }).click()
    await expect(page.getByLabel('Overview month')).toHaveValue('7')
  }
  await page.goto('/atlas.html')
  await page.getByRole('button', { name: /^ShadeWise.* home$/ }).press('Space')
  await expect(page.locator('.dFigure')).toContainText('15,601')
})
test('an added no-build area blocks the site and home preserves it', async ({ page }) => {
  await page.goto('/')
  await button(page, 'Clearances').click()
  await expect(page.getByTestId('protected-ground').locator('rect')).toHaveCount(7)
  await button(page, 'Optimise my campus').click()
  await button(page, 'Add protected area').click()
  await page.getByLabel('Width (m)', { exact: true }).fill('84')
  await button(page, 'Recalculate plans').click()
  await expect(page.locator('.dFigure')).toHaveText('+0')
  await button(page, 'Field checks').click()
  await page.getByText('How to run a field test').click()
  await expect(page.locator('.fieldSteps')).toContainText('true north')
  await page.getByRole('button', { name: /^ShadeWise.* home$/ }).click()
  await expect(page.locator('.dFigure')).toHaveText('+0')
})
test('one-minute comparison warns when it would change a funding decision', async ({ page }) => {
  await page.goto('/')
  await button(page, 'Risk & resilience').click()
  await page.getByLabel('Annual target (person-hours)').fill('15604')
  await expect(page.locator('.pCheck')).toContainText('Target result changes', { timeout: 65000 })
  await button(page, 'Investment proposal').click()
  await expect(page.locator('.dPaper')).toContainText('Hold for a sampling review')
})
