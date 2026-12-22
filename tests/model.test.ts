import test from 'node:test'
import assert from 'node:assert/strict'
import { sunAt, lightBands, validClock, validDate, type Sun } from '../src/model/solar.ts'
import { clip, coverage, displacement, measure, shadow, status } from '../src/model/geometry.ts'
import {
  bounds,
  createItem,
  demo,
  fit,
  limit,
  numeric,
  validItem,
  validSite,
  zones,
} from '../src/model/site.ts'
import { suggest } from '../src/model/placement.ts'

const { site, proposal } = demo()
const equinox = { ...site, date: '2026-03-20', lat: 0, lon: 0, offset: 0, minute: 720 }
const noon = sunAt(equinox)
const night = sunAt({ ...equinox, minute: 0 })
const west: Sun = {
  east: -Math.SQRT1_2,
  north: 0,
  up: Math.SQRT1_2,
  light: true,
  elevation: 45,
  azimuth: 270,
}
const overhead: Sun = { east: 0, north: 0, up: 1, light: true, elevation: 90, azimuth: 0 }
const near = (a: number, b: number, tolerance = 0.00001) =>
  assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b)
const canopy = createItem('canopy', 9, site)

test('equinox at equator gives a high noon sun, rising east and setting west', () => {
  assert.ok(noon.elevation > 87)
  near(sunAt({ ...equinox, minute: 540 }).azimuth, 90, 2)
  near(sunAt({ ...equinox, minute: 900 }).azimuth, 270, 2)
})
test('June solstice noon at 40° N', () => {
  near(sunAt({ ...equinox, date: '2024-06-21', lat: 40 }).elevation, 73.44, 0.4)
})
test('offset and UTC year rollover describe the same instant', () => {
  const a = sunAt({ ...equinox, date: '2026-01-01', minute: 90, offset: 5.5 })
  const b = sunAt({ ...equinox, date: '2025-12-31', minute: 1200 })
  near(a.elevation, b.elevation)
  near(a.azimuth, b.azimuth)
})
test('polar day and polar night include both poles', () => {
  for (const lat of [-90, 90]) {
    const summer = lat > 0 ? '2024-06-21' : '2024-12-21'
    const winter = lat < 0 ? '2024-06-21' : '2024-12-21'
    assert.deepEqual(lightBands({ ...equinox, lat, date: summer }), [[0, 1440]])
    assert.deepEqual(lightBands({ ...equinox, lat, date: winter }), [])
  }
})
test('night yields no projected shade, recommendation or invalid coordinates', () => {
  assert.ok(!night.light)
  assert.equal(displacement(night, 10), null)
  assert.deepEqual(shadow(canopy, night, site), [])
  assert.equal(measure(proposal, night, site).fraction, 0)
  assert.equal(suggest(proposal, night, site, 9), null)
})
test('45° casts opposite the sun by one height and screen north points up', () => {
  const v = displacement(west, 8)!
  near(v.x, 8)
  near(v.y, 0)
  near(displacement({ ...west, east: 0, north: -west.up }, 8)!.y, -8)
  assert.equal(displacement(west, -1), null)
})
test('a thin roof translates and solid wall shadow includes footprint', () => {
  const roof = shadow(canopy, west, site)
  near(Math.min(...roof.map((p) => p.x)), canopy.x)
  near(Math.max(...roof.map((p) => p.x)), canopy.x + 6)
  near(coverage([roof], bounds(site)) * 1440, 24, 1)
  near(
    coverage([shadow({ ...canopy, kind: 'building' }, west, site)], bounds(site)) * 1440,
    36,
    1.5,
  )
})
test('clip crossing, completely offsite, grazing horizon and overhead rays', () => {
  const p = clip(
    [
      { x: -2, y: -2 },
      { x: 70, y: -2 },
      { x: 70, y: 60 },
      { x: -2, y: 60 },
    ],
    site,
  )
  assert.equal(coverage([p], bounds(site)), 1)
  assert.deepEqual(shadow({ ...canopy, x: 45, h: 15 }, west, site), [])
  const low = shadow({ ...canopy, kind: 'building' }, { ...west, up: 1e-8 }, site)
  assert.ok(low.length >= 3 && low.every((p) => p.x >= 0 && p.x <= 48 && p.y >= 0 && p.y <= 30))
  near(coverage([shadow({ ...canopy, kind: 'building' }, overhead, site)], canopy), 1)
})
test('union counts duplicate shade once and can isolate half of a zone', () => {
  const z = zones(site)[0]
  const half = shadow({ ...canopy, ...z, x: z.x - z.w / 4, w: z.w / 2 }, overhead, site)
  near(coverage([half, half], z), 0.5)
  assert.equal(coverage([], z), 0)
  assert.deepEqual([0, 0.3, 0.5, 1].map(status), [
    'Open sun',
    'Partly shaded',
    'Mostly shaded',
    'Mostly shaded',
  ])
})
test('disc approximation and summary of one completely shaded zone', () => {
  const tree = shadow(createItem('tree', 1, site), overhead, site)
  near(coverage([tree], bounds(site)) * 1440, Math.PI * 9, 1)
  const m = measure([{ ...canopy, ...zones(site)[0] }], overhead, site)
  near(m.zones[0].fraction, 1)
  near(m.zones[1].fraction, 0)
})
test('suggestion is deterministic, legal, reproducible and improves average coverage', () => {
  const sun = sunAt(site)
  const found = suggest(proposal, sun, site, 9)!
  assert.ok(
    found.gain > 0 && found.tested > 0 && found.tested <= 105 && validItem(found.item, site),
  )
  assert.deepEqual(found, suggest(proposal, sun, site, 9))
  const before = measure(proposal, sun, site),
    after = measure([...proposal, found.item], sun, site)
  near(
    after.zones.reduce((v, z, i) => v + (z.fraction - before.zones[i].fraction) / 2, 0),
    found.gain,
  )
})
test('equal scores keep first lattice point and blocked sites have no result', () => {
  const small = {
    ...site,
    width: 16,
    depth: 18,
    regions: [
      { name: 'Queue A', x: 3, y: 2, w: 2, d: 1 },
      { name: 'Queue B', x: 13, y: 16, w: 2, d: 1 },
    ],
  }
  const pick = suggest([], overhead, small, 2)!
  const choices = []
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 9; i++)
      choices.push({ x: 3 + (10 * i) / 8, y: Math.round((2 + (14 * j) / 6) * 100) / 100 })
  const scores = [...choices, ...zones(small)].map(({ x, y }) =>
    zones(small).reduce(
      (v, z) =>
        v +
        coverage(
          [
            shadow(
              { ...canopy, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 },
              overhead,
              small,
            ),
          ],
          z,
          96,
          64,
        ) /
          2,
      0,
    ),
  )
  const max = Math.max(...scores)
  assert.ok(scores.filter((v) => Math.abs(v - max) < 1e-10).length > 1)
  const first = choices[scores.findIndex((v) => Math.abs(v - max) < 1e-10)]
  assert.deepEqual([pick.item.x, pick.item.y], [first.x, first.y])
  assert.equal(suggest([{ ...canopy, ...bounds(site) }], west, site, 9), null)
  assert.equal(suggest(Array(limit).fill(canopy), west, site, 99), null)
})
test('date validity, malformed numbers and coordinate boundaries', () => {
  assert.ok(validDate('2024-02-29'))
  for (const date of ['2025-02-29', '2000-04-31', '2026-2-5', '2100-01-01', ''])
    assert.ok(!validDate(date))
  for (const str of ['', ' ', '1e20', 'Infinity', '3m', '0xFF', '1.2.3'])
    assert.ok(Number.isNaN(numeric(str)))
  assert.equal(numeric(' -12.25 '), -12.25)
  for (const lat of [-90, 90])
    for (const lon of [-180, 180])
      for (const offset of [-12, 5.75, 14]) assert.ok(validClock({ ...site, lat, lon, offset }))
  for (const patch of [
    { lat: NaN },
    { lat: 91 },
    { lon: 181 },
    { lon: -181 },
    { offset: 5.1 },
    { offset: -13 },
    { minute: -1 },
    { minute: 1440 },
    { minute: 0.1 },
  ])
    assert.throws(() => sunAt({ ...site, ...patch }), RangeError)
})
test('reject invalid dimensions and keep resized objects on the site', () => {
  assert.ok(!validSite({ ...site, width: 0 }))
  assert.ok(!validSite({ ...site, depth: 301 }))
  for (const h of [NaN, 0, 251]) assert.ok(!validItem({ ...canopy, h }, site))
  assert.ok(!validItem({ ...canopy, x: 0 }, site))
  const small = { ...site, width: 16, depth: 12 }
  for (const a of proposal) assert.ok(validItem(fit(a, small), small))
})
