import test from 'node:test'
import assert from 'node:assert/strict'
import { contextShadows, measure, coverage } from '../src/model/geometry.ts'
import { bounds, validItem, zones } from '../src/model/site.ts'
import { sunAt } from '../src/model/solar.ts'
import {
  csv,
  dayProfile,
  exposure,
  geojson,
  offsetOn,
  parseProject,
  plaza,
  resize,
  summary,
  translate,
  validZone,
} from '../src/model/project.ts'
import { suggest } from '../src/model/placement.ts'
const p = plaza(),
  s = p.site

test('Boston example round trips with measured and design geometry separated', () => {
  assert.deepEqual(parseProject(JSON.stringify(p)), p)
  assert.ok(p.proposal.every((a) => validItem(a, s)))
  assert.ok(zones(s).every((z) => validZone(z, s)))
  const smaller = resize(p, { ...s, width: 30, depth: 20 })
  assert.ok(smaller.proposal.every((a) => validItem(a, smaller.site)))
  assert.equal(smaller.site.blocks, s.blocks)
  assert.equal(smaller.site.regions![0].x, (37 * 30) / 92)
})
test('project schema rejects unsafe image URLs, forged types and excessive input', () => {
  const check = (q: unknown) => assert.throws(() => parseProject(JSON.stringify(q)), /Invalid/)
  check({
    ...p,
    source: 'world',
    surface: { image: 'https://example.invalid/a.jpg', span: 100, depth: 100 },
  })
  check({ ...p, site: { ...s, blocks: 0 } })
  check({ ...p, site: { ...s, blocks: [{ h: 3, points: [] }] } })
  check({ ...p, proposal: [p.proposal[0], p.proposal[0]] })
  check({ ...p, site: { ...s, regions: [{ name: '', x: 1, y: 1, w: 2, d: 2 }] } })
  check({ ...p, site: { ...s, lat: 123 } })
  check({ ...p, source: 'world' })
  check({ ...p, context: 'false' })
  assert.equal(parseProject(JSON.stringify({ ...p, context: false })).context, false)
  check({ ...p, site: { ...s, zoneId: 'Bad/Region' } })
  assert.throws(() => parseProject('x'.repeat(12000001)))
})
test('local date selects summer and winter offsets and nonintegral hours', () => {
  assert.equal(offsetOn('2026-01-12', 'America/New_York'), -5)
  assert.equal(offsetOn('2026-06-21', 'America/New_York'), -4)
  assert.equal(offsetOn('2026-06-21', 'Asia/Kolkata'), 5.5)
  assert.equal(offsetOn('2026-06-21', 'Asia/Kathmandu'), 5.75)
  assert.equal(offsetOn('2026-01-12', 'Australia/Sydney'), 11)
  assert.equal(offsetOn('2026-01-12', 'Missing/Zone'), undefined)
})
test('mapped building beyond west boundary casts into the study rectangle', () => {
  const site = {
    ...s,
    width: 20,
    depth: 20,
    blocks: [
      {
        h: 10,
        points: [
          { x: -15, y: -5 },
          { x: -11, y: -5 },
          { x: -11, y: 5 },
          { x: -15, y: 5 },
        ],
      },
    ],
  }
  const sun = { ...sunAt(site), east: -1, up: 1, north: 0, light: true }
  assert.equal(coverage(contextShadows(site, sun), bounds(site), 100, 100), 0.225)
  assert.equal(contextShadows(site, { ...sun, light: false }).length, 0)
  assert.equal(contextShadows(site, { ...sun, east: 1 }).length, 0)
})
test('profile, CSV and accumulated hours agree and ignore overlapping objects', () => {
  const rows = dayProfile(p),
    active = summary(rows)!
  assert.equal(rows.length, 48)
  assert.equal(active.count, 16)
  assert.ok(active.plan > active.base)
  assert.equal(csv(rows, p).split('\r\n').length, 49)
  assert.equal(rows[0].plan, null)
  const a = exposure(p.proposal, s),
    b = exposure([...p.proposal, ...p.proposal], s)
  assert.equal(a.samples, 16)
  assert.deepEqual(a.cells, b.cells)
  const fraction = a.cells.reduce((x, y) => x + y, 0) / (a.samples * a.cells.length)
  assert.ok(Math.abs(fraction - active.plan) < 0.003)
  const polar = { ...s, lat: 90, date: '2026-12-21' }
  assert.equal(exposure(p.proposal, polar).samples, 0)
  assert.equal(summary(dayProfile({ ...p, site: polar })), null)
})
test('geographic export uses longitude first and closes rings, detects date-line crossings', () => {
  const data = geojson(p)
  assert.equal(data.features.length, 26)
  const ring = data.features[0].geometry.coordinates[0]
  assert.deepEqual(ring[0], ring.at(-1))
  assert.ok(Math.abs(ring[0][0] - s.lon) < 0.001)
  assert.ok(translate(20, 179.99999, 200, 0).lon < 0)
  for (const patch of [{ lat: 90 }, { lon: 180 }])
    assert.throws(() => geojson({ ...p, site: { ...s, ...patch } }))
})
test('placement increases average coverage with geographic building context enabled', () => {
  const sun = sunAt(s),
    result = suggest(p.proposal, sun, s, 15)!
  assert.ok(result.gain > 0 && result.tested <= 105)
  const sum = (items: typeof p.proposal) =>
    measure(items, sun, s).zones.reduce((x, z) => x + z.fraction / 2, 0)
  assert.ok(Math.abs(sum([...p.proposal, result.item]) - sum(p.proposal) - result.gain) < 1e-8)
})

test('all-day recommendation matches independent half-hour zone means', () => {
  const result = suggest(p.proposal, sunAt(s), s, 15, true)!
  assert.equal(result.samples, 16)
  let gain = 0
  for (let minute = 555; minute < 1020; minute += 30) {
    const sun = sunAt({ ...s, minute })
    const avg = (items: typeof p.proposal) =>
      measure(items, sun, s).zones.reduce((sum, z) => sum + z.fraction, 0) / 2
    gain += avg([...p.proposal, result.item]) - avg(p.proposal)
  }
  assert.ok(Math.abs(gain / 16 - result.gain) < 1e-9)
})
