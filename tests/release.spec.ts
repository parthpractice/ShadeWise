import { test, expect } from '@playwright/test'
import { spawn } from 'node:child_process'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve, sep } from 'node:path'
import { unzipSync } from 'fflate'

test('the extracted ZIP starts a keyless local service and opens the planner without npm', async ({
  page,
}, info) => {
  const zip = unzipSync(await readFile('release/ShadeWise-Atlas-Pro.zip'))
  const root = info.outputPath('extracted')
  expect(Object.keys(zip)).toContain('Start Atlas Pro.cmd')
  for (const [name, bytes] of Object.entries(zip)) {
    const path = resolve(root, name)
    expect(path.startsWith(root + sep)).toBeTruthy()
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, bytes)
  }
  const app = spawn(process.execPath, ['scripts/start-pro.mjs', '--no-browser', '--test-port'], {
    cwd: root,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'ignore'],
  })
  let line = ''
  app.stdout.on('data', (chunk) => {
    line += chunk.toString()
  })
  try {
    await expect
      .poll(() => line.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0], { timeout: 8000 })
      .toBeTruthy()
    const url = line.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0]
    if (!url) throw Error('Launcher URL not available')
    const external: string[] = []
    page.on('request', (req) => {
      if (req.url().startsWith('https:')) external.push(new URL(req.url()).hostname)
    })
    await page.goto(url)
    await page.getByRole('button', { name: 'Google 3D', exact: true }).click()
    await expect(page.getByText('Local setup required')).toBeVisible()
    expect(external).toEqual([])
    await page.goto(url + 'intelligence.html')
    await expect(page.locator('.yMetrics')).toContainText('15,601', { timeout: 30000 })
    expect(external).toEqual([])
    const decoder = await page.request.get(url + 'draco/draco_decoder.wasm')
    expect(decoder.ok()).toBeTruthy()
    expect(decoder.headers()['content-type']).toBe('application/wasm')
    expect((await decoder.body()).subarray(0, 4).toString('hex')).toBe('0061736d')
  } finally {
    app.kill()
  }
})
