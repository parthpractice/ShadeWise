import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
test('no automated WCAG A/AA violations in the planner or site settings', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('coverage').waitFor()
  for (const view of ['planner', 'settings']) {
    if (view === 'settings') await page.getByRole('button', { name: 'Site settings' }).click()
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect
      .soft(
        results.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
        view,
      )
      .toEqual([])
  }
})
