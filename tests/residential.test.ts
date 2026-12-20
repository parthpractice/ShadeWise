import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deflateSync } from 'node:zlib'
import { region, utm, s2Region } from '../src/model/geodesy.ts'
import { directory, unpack, bounded } from '../src/model/raster.ts'
import { combine, sampledHeight, type Patch } from '../src/model/residential.ts'
import { changeHeight, origin, supportsHeight } from '../src/model/heights.ts'
import { contextShadows, coverage } from '../src/model/geometry.ts'
import { plaza, parseProject, serializeProject } from '../src/model/project.ts'
import { sunAt } from '../src/model/solar.ts'
import type { Block } from '../src/model/site.ts'

function house(x = 0, y = 0): Block {
  return {
    h: 8,
    origin: 'default',
    points: [
      { x, y },
      { x: x + 10, y },
      { x: x + 10, y: y + 10 },
      { x, y: y + 10 },
    ],
  }
}
const project = (x: number, y: number) => ({ x, y })
function grid(h: number, p = 0.98): Patch {
  return {
    left: 0,
    top: 10,
    width: 5,
    depth: 5,
    heights: new Float32Array(512 * 5).fill(h),
    presence: new Float32Array(512 * 5).fill(p),
  }
}
test('regional index selects Bengaluru, Delhi, Hyderabad, Nairobi and Brazil with no lookup for London or invalid positions', () => {
  assert.equal(s2Region(12.928, 77.627), '3b')
  assert.equal(region(28.556, 77.243)?.key, 'v1/manifests/39_EPSG_32643_2023_06_30.json')
  assert.match(region(17.487, 78.388)!.key, /3b_EPSG_32644/)
  assert.match(region(-1.29, 36.823)!.key, /19_EPSG_32737/)
  assert.match(region(-23.55, -46.63)!.key, /95_EPSG_32723/)
  for (const x of [region(51.51, -0.12), region(NaN, 77), region(0, 181), region(-90, 0)])
    assert.equal(x, undefined)
})
test('UTM central meridian, southern false northing and 100 m map offsets', () => {
  assert.deepEqual(utm(0, 75), { x: 500000, y: 0, zone: 43 })
  assert.ok(Math.abs(utm(-1, 75).y - 9889469.84) < 0.1)
  const { o, project } = region(12.928, 77.627)!
  assert.ok(Math.abs(o.x - 785048) < 1 && Math.abs(o.y - 1430636) < 1)
  assert.ok(project(100, 0).x - o.x > 99 && project(100, 0).x - o.x < 101)
  assert.ok(project(0, 100).y - o.y < -99 && project(0, 100).y - o.y > -101)
})
test('secondary footprints fill gaps without duplicating, overlapping or nesting a house', () => {
  const a = house(),
    b = house(10, 0),
    c = house(12, 12)
  assert.deepEqual(combine([a], [house(), house(3, 0), b, c, house(12, 12)]), [a, b, c])
})
test('a median rejects roof outliers and unrelated pixels and survives export and restore', () => {
  const p = grid(7.25)
  p.heights[0] = 96
  p.heights[1] = NaN
  p.heights[2] = -99
  const b = sampledHeight(house(), project, [p])
  assert.equal(b.h, 7.3)
  assert.equal(origin(b), 'temporal')
  const edited = changeHeight(b, 16)
  assert.equal(origin(edited), 'entered')
  const plan = plaza()
  plan.site.blocks = [{ ...edited, outline: 'overture' }]
  const saved = parseProject(serializeProject(plan)).site.blocks![0]
  assert.equal(saved.outline, 'overture')
  const restored = changeHeight(saved)
  assert.equal(origin(restored), 'temporal')
  assert.equal(restored.h, b.h)
  assert.equal(supportsHeight({ ...b, outline: 'invalid' as 'overture' }), false)
})
test('low confidence, no coverage, partial patches and too little evidence keep the map height', () => {
  const b = house()
  for (const patch of [
    grid(5, 0.2),
    grid(0),
    grid(-99),
    grid(101),
    { ...grid(9), width: 2, depth: 1 },
    grid(Infinity),
  ])
    assert.equal(sampledHeight(b, project, [patch]), b)
  assert.equal(sampledHeight(b, project, []), b)
  assert.equal(sampledHeight(house(20, 10), project, [grid(5)]).h, 8)
})
test('published, tagged, regional dataset and entered heights take precedence over the satellite layer', () => {
  for (const b of [
    { ...house(), origin: 'osm' as const },
    { ...house(), origin: 'dataset' as const },
    { ...house(), landmark: 'qutb' as const },
    { ...house(), base: 1 },
    { ...house(), h: 107 },
    { ...house(), floors: 7 },
    changeHeight(house(), 12),
  ]) {
    assert.equal(sampledHeight(b, project, [grid(8.2)]), b)
  }
})
test('residential estimates feed both the shadow and the sampled ground coverage', () => {
  const site = {
    ...plaza().site,
    lat: 12.929,
    lon: 77.6259,
    offset: 5.5,
    minute: 960,
    width: 100,
    depth: 100,
  }
  const sun = sunAt(site)
  const shade = (h: number) => {
    const s = { ...site, blocks: [sampledHeight(house(), project, [grid(h)])] }
    return contextShadows(s, sun)
  }
  assert.ok(
    Math.max(
      ...shade(18)
        .flat()
        .map((p) => p.x),
    ) >
      Math.max(
        ...shade(5)
          .flat()
          .map((p) => p.x),
      ),
  )
  assert.ok(
    coverage(shade(18), { x: 50, y: 50, w: 100, d: 100 }, 200, 200) >
      coverage(shade(5), { x: 50, y: 50, w: 100, d: 100 }, 200, 200),
  )
})
test('binary directory picks separate height and presence planes and refuses invalid sizes and coordinates', () => {
  const buf = new ArrayBuffer(512),
    dv = new DataView(buf)
  const u16 = (k: number, x: number) => dv.setUint16(k, x, true),
    u32 = (k: number, x: number) => dv.setUint32(k, x, true)
  u16(0, 0x4949)
  u16(2, 42)
  u32(4, 8)
  const tags = [
    [256, 512],
    [257, 512],
    [259, 8],
    [284, 2],
    [317, 3],
    [277, 3],
    [322, 512],
    [323, 512],
    [324, 200],
    [325, 256],
  ]
  u16(8, tags.length)
  tags.forEach(([k, v], i) => {
    u16(10 + i * 12, k)
    u32(18 + i * 12, v)
  })
  u32(204, 99999)
  u32(260, 73248)
  u32(208, 222222)
  u32(264, 56222)
  const dir = directory(buf, 2048, 2048)
  assert.deepEqual(dir(0, 0, 1), { start: 99999, size: 73248 })
  assert.deepEqual(dir(0, 0, 2), { start: 222222, size: 56222 })
  assert.equal(dir(1, 0, 1), undefined)
  u32(260, 2000000)
  assert.equal(dir(0, 0, 1), undefined)
  assert.throws(() => directory(buf, 128, 128))
  assert.throws(() => directory(new ArrayBuffer(6), 1, 1))
})
test('deflate floating-point predictor restores rows and rejects truncated data or overflow', async () => {
  const bytes = new Uint8Array(512 * 512 * 4)
  for (let row = 0; row < 512; row++) {
    const line = bytes.subarray(row * 2048, row * 2048 + 2048)
    line.fill(0x41, 0, 512)
    line.fill(row % 2 ? 0x28 : 0x18, 512, 1024)
    for (let i = 2047; i > 0; i--) line[i] -= line[i - 1]
  }
  const result = await unpack(Uint8Array.from(deflateSync(bytes)).buffer)
  assert.equal(result[511], 9.5)
  assert.equal(result[512], 10.5)
  await assert.rejects(unpack(Uint8Array.from(deflateSync(new Uint8Array([1, 2, 3]))).buffer))
  await assert.rejects(bounded(new Blob(['over']).stream(), 3))
})
