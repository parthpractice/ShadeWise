import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { createAtlasServer } from '../scripts/atlas-server.mjs'
import { BoxGeometry, Matrix4 } from 'three'
import { Ellipsoid } from '3d-tiles-renderer/three'

// Authored local geometry. No Google tiles, token or map data in the test suite.
function block() {
  const g = new BoxGeometry(90, 72, 86).toNonIndexed().translate(0, 36, 0)
  const positions = Buffer.from(g.attributes.position.array.buffer),
    normals = Buffer.from(g.attributes.normal.array.buffer)
  const mesh = Buffer.concat([positions, normals])
  const meta = JSON.stringify({
    asset: { version: '2.0', copyright: 'Local specimen;ShadeWise test geometry' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, material: 0 }] }],
    materials: [
      { pbrMetallicRoughness: { baseColorFactor: [0.22, 0.5, 0.35, 1] }, doubleSided: true },
    ],
    buffers: [{ byteLength: mesh.length }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: positions.length },
      { buffer: 0, byteOffset: positions.length, byteLength: normals.length },
    ],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 36,
        type: 'VEC3',
        min: [-45, 0, -43],
        max: [45, 72, 43],
      },
      { bufferView: 1, componentType: 5126, count: 36, type: 'VEC3' },
    ],
  })
  const json = Buffer.from(meta.padEnd(Math.ceil(meta.length / 4) * 4, ' '))
  const hdr = Buffer.alloc(20),
    data = Buffer.alloc(8)
  hdr.write('glTF')
  hdr.writeUInt32LE(2, 4)
  hdr.writeUInt32LE(28 + json.length + mesh.length, 8)
  hdr.writeUInt32LE(json.length, 12)
  hdr.write('JSON', 16)
  data.writeUInt32LE(mesh.length)
  data.write('BIN', 4)
  return Buffer.concat([hdr, json, data, mesh])
}
test('real renderer and gateway load an artificial GLB at an Indian camera position with no external traffic', async ({
  page,
}) => {
  const secret = randomUUID(),
    requests: string[] = [],
    errors: string[] = [],
    calls: string[] = []
  const transform = new Ellipsoid(6378137, 6378137, 6356752.314245)
    .getEastNorthUpFrame((12.929 * Math.PI) / 180, (77.6259 * Math.PI) / 180, 0, new Matrix4())
    .toArray()
  const server = createAtlasServer(secret, async (u: URL) => {
    calls.push(u.pathname)
    if (u.pathname.endsWith('.glb')) return new Response(new Uint8Array(block()))
    return Response.json({
      asset: { version: '1.0' },
      geometricError: 100,
      root: {
        boundingVolume: { sphere: [0, 0, 0, 300] },
        transform,
        refine: 'REPLACE',
        geometricError: 0,
        content: { uri: '/v1/3dtiles/datasets/sample/files/block.glb?session=test' },
      },
    })
  })
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
  try {
    const address = server.address()
    if (!address || typeof address === 'string') throw Error('Local test failed')
    const origin = 'http://127.0.0.1:' + address.port
    page.on('request', (r) => requests.push(r.url()))
    page.on('pageerror', (e) => errors.push(e.name))
    let interrupted = false
    await page.route(origin + '/atlas-api/status', async (route) => {
      if (!interrupted) {
        interrupted = true
        await route.abort('timedout')
        return
      }
      await route.continue()
    })
    await page.goto(origin + '/#google')
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    await expect(page.getByLabel('Site to view')).toBeVisible()
    await page.getByLabel('Site to view').selectOption('1')
    await expect(page.getByText('Building mesh coverage unconfirmed here')).toBeVisible()
    expect(calls).toEqual([])
    await expect(button('Start Google 3D session')).toBeVisible()
    expect(interrupted).toBe(true)
    expect(calls).toEqual([])
    await button('Start Google 3D session').click()
    await expect(page.locator('.photoCredits')).toContainText('ShadeWise test geometry', {
      timeout: 26000,
    })
    await expect(page.locator('.photoScene canvas')).toBeVisible()
    await button('Simulate sunlight').click()
    await button('Play sunlight').click()
    await expect(page.getByLabel('Viewer local time')).not.toHaveValue('990')
    await button('Pause').click()
    await page.locator('.photoTools').getByRole('button', { name: 'Orbit right' }).click()
    await button('Recenter').click()
    if (process.env.ATLAS_LOCAL_INSPECT === 'yes')
      await page.screenshot({ path: '.local/fixture.png' })
    await button('Close').click()
    expect(calls).toHaveLength(2)
    expect(
      requests.some(
        (u) => u.includes(secret) || u.includes('session=test') || u.startsWith('https:'),
      ),
    ).toBe(false)
    expect(errors).toEqual([])
  } finally {
    server.closeAllConnections()
    server.close()
  }
})
test('no credentials or Google request on a static release, all four India areas show clear coverage guidance', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const hosts: string[] = []
  page.on('request', (r) => {
    if (r.url().startsWith('https:')) hosts.push(new URL(r.url()).hostname)
  })
  await page.goto('/atlas.html')
  await page.getByRole('button', { name: /^Workspace/ }).click()
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Guided study' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Google 3D', exact: true }).click()
  await expect(page.getByText('Local setup required')).toBeVisible()
  for (const id of ['1', '2', '3', '4']) {
    await page.getByLabel('Site to view').selectOption(id)
    await expect(page.getByText('Building mesh coverage unconfirmed here')).toBeVisible()
  }
  expect(hosts).toEqual([])
  await expect(page.locator('.launchPanel input')).toHaveCount(0)
  if (process.env.ATLAS_LOCAL_INSPECT === 'yes')
    await page.screenshot({ path: '.local/offphone.png' })
  await page.route('https://photon.komoot.io/**', (route) =>
    route.fulfill({
      json: {
        features: [
          {
            geometry: { type: 'Point', coordinates: [77.6259, 12.929] },
            properties: { name: 'Koramangala', city: 'Bengaluru', country: 'India' },
          },
        ],
      },
    }),
  )
  const find = page.getByRole('button', { name: 'Find another address' }),
    input = page.getByLabel('Viewer address')
  await find.click()
  await input.fill('100, -185')
  await input.press('Enter')
  await expect(page.getByText(/Enter latitude from/)).toBeVisible()
  await input.fill('17.487, 78.388')
  await input.press('Enter')
  await expect(page.locator('.viewerCoords')).toContainText('17.48700')
  await find.click()
  await input.fill('Koramangala, Bengaluru, India')
  expect(hosts).toEqual([])
  await input.press('Enter')
  await page.locator('.viewerHit').getByText('12.92900, 77.62590').click()
  await expect(page.locator('.viewerCoords')).toContainText('12.92900')
  await expect(page.getByText('Building mesh coverage unconfirmed here')).toBeVisible()
  expect(hosts).toEqual(['photon.komoot.io'])
  expect(
    await page.locator('.launchPanel').evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1)
})
test('decision brief compares seasons and targets, exports half-hour detail and navigates to a sampled low', async ({
  page,
}) => {
  await page.goto('/atlas.html')
  await page.getByRole('button', { name: 'Decision brief', exact: true }).click()
  await page.getByLabel('Review area').selectOption('1')
  await page.getByLabel('Occupied hours').selectOption('2')
  await page.getByLabel('Shade target').fill('70')
  const csv = page.getByRole('button', { name: 'Review CSV' })
  await expect(csv).toBeEnabled({ timeout: 24000 })
  if (process.env.ATLAS_LOCAL_INSPECT === 'yes') await page.screenshot({ path: '.local/brief.png' })
  const pdf = await page.pdf({ format: 'A4', printBackground: true })
  expect(pdf.length).toBeGreaterThan(10000)
  const dl = page.waitForEvent('download')
  await csv.click()
  const content = await readFile(await (await dl).path(), 'utf8')
  expect(content.split('\n')[0]).toContain('meets_target')
  expect(content).toContain(',70\n')
  expect(content).toContain('2026-12-21')
  await page.getByRole('button', { name: /Inspect 2026-12-21/ }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  const minute = Number(await page.getByRole('slider').inputValue())
  expect(minute).toBeGreaterThanOrEqual(660)
  expect(minute).toBeLessThan(900)
  expect(minute % 30).toBe(15)
  const clock =
    String(Math.floor(minute / 60)).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0')
  expect(content).toContain('2026-12-21,' + clock + ',')
})
