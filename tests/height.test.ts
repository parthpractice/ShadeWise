import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sunAt } from '../src/model/solar.ts'
import { contextShadows, coverage, displacement } from '../src/model/geometry.ts'
import { ids, monuments, solids, withLandmarks } from '../src/model/landmarks.ts'
import { applyRecord, changeHeight, origin } from '../src/model/heights.ts'
import { plaza, parseProject, serializeProject } from '../src/model/project.ts'
import { bounds } from '../src/model/site.ts'
// JPL Horizons, observer on Earth at zero altitude. Sun, quantity 4, AIRLESS,
// 21 June 2026 at 02:30, 06:30 and 10:30 UTC. Details in docs/HEIGHTS.md.
const refs = [
  [
    18.92197,
    72.83457,
    26,
    [
      [72.320791098, 25.112419194],
      [62.629960672, 79.553600258],
      [284.736817846, 43.487262222],
    ],
  ],
  [
    28.61291,
    77.22951,
    42,
    [
      [78.614808201, 31.457131806],
      [133.944283577, 82.713138922],
      [277.090321468, 41.354060821],
    ],
  ],
  [
    28.52443,
    77.18546,
    72.5,
    [
      [78.54541978, 31.401690897],
      [133.211721243, 82.746107678],
      [277.150800628, 41.381482321],
    ],
  ],
  [
    17.36156,
    78.47466,
    56,
    [
      [72.464037139, 29.751048291],
      [33.815457823, 82.622108398],
      [286.543002161, 37.905562452],
    ],
  ],
] as const
for (const [lat, lon, h, observations] of refs)
  test('JPL airless sun and reference tip projection at ' + lat + ' N', () => {
    for (const [i, [az, el]] of observations.entries()) {
      const sun = sunAt({ lat, lon, date: '2026-06-21', offset: 5.5, minute: 480 + 240 * i })
      assert.ok(Math.abs(sun.azimuth - az) < 0.011)
      assert.ok(Math.abs(sun.elevation - el) < 0.004)
      const tip = displacement(sun, h)!
      const length = h / Math.tan((el * Math.PI) / 180)
      const angle = (az * Math.PI) / 180
      assert.ok(
        Math.hypot(tip.x + length * Math.sin(angle), tip.y - length * Math.cos(angle)) < 0.025,
      )
    }
  })
const overhead = { north: 0, east: 0, up: 1, elevation: 90, azimuth: 0, light: true }
for (const id of ids)
  test(id + ' official height, arch or taper, local override and safe project round trip', () => {
    const m = monuments[id]
    const b = withLandmarks([], m.lat, m.lon)[0]
    assert.equal(b.landmark, id)
    assert.equal(origin(b), 'published')
    assert.equal(Math.max(...solids(b).map((s) => s.high)), m.h)
    const p = plaza()
    p.source = 'grid'
    p.site = { ...p.site, lat: m.lat, lon: m.lon, blocks: [b], offset: 5.5, zoneId: 'Asia/Kolkata' }
    const polys = contextShadows(p.site, overhead)
    assert.ok(coverage(polys, bounds(p.site)) > 0)
    const opening = { x: p.site.width / 2, y: p.site.depth / 2, w: 1, d: 1 }
    // With the sun overhead the roof shades the floor. A low ray through the passage reaches the centre.
    assert.equal(coverage(polys, opening), 1)
    const through = contextShadows(p.site, {
      ...overhead,
      east: Math.sin(m.yaw),
      north: Math.cos(m.yaw),
      up: 0.35,
    })
    assert.equal(coverage(through, opening), id === 'qutb' ? 1 : 0)
    const changed = changeHeight(b, m.h * 2)
    assert.equal(Math.max(...solids(changed).map((s) => s.high)), m.h * 2)
    assert.equal(origin(changed), 'entered')
    assert.equal(changeHeight(changed).h, m.h)
    assert.equal(parseProject(serializeProject(p)).site.blocks![0].h, m.h)
    p.site.blocks = [{ ...b, h: m.h + 1 }]
    assert.throws(() => parseProject(serializeProject(p)))
    p.site.blocks = [b]
    p.site.lon = 0
    assert.throws(() => parseProject(serializeProject(p)))
  })
test('a raised slab projects from its elevated base and leaves the open ground unshaded', () => {
  const s = {
    ...plaza().site,
    width: 50,
    depth: 50,
    blocks: [
      {
        base: 10,
        h: 14,
        points: [
          { x: -2, y: -2 },
          { x: 2, y: -2 },
          { x: 2, y: 2 },
          { x: -2, y: 2 },
        ],
      },
    ],
  }
  const shapes = contextShadows(s, { ...overhead, east: -1 })
  assert.equal(coverage(shapes, { x: 25, y: 25, w: 4, d: 4 }), 0)
  assert.equal(coverage(shapes, { x: 37, y: 25, w: 8, d: 4 }), 1)
  assert.throws(() => changeHeight(s.blocks[0], 10))
})
test('OSM height tag and proprietary estimates are distinguished from defaults', () => {
  const base = { h: 8, points: [], origin: 'default' } as const
  const b = { ...base, points: [] }
  assert.equal(origin(applyRecord(b, { height: 52, '@height_source': 'OpenStreetMap' })), 'osm')
  assert.equal(origin(applyRecord(b, { height: 25, '@height_source': 'Microsoft' })), 'dataset')
  assert.equal(origin(applyRecord(b, { num_floors: 4 })), 'floors')
  assert.equal(origin(applyRecord(b, { height: Infinity })), 'default')
  assert.equal(withLandmarks([b], 0, 0)[0], b)
})

test('Gateway of India replaces both mapped side halls without deleting an unrelated building', () => {
  const m = monuments.gateway
  const rings = [
    [11.6, -9.1],
    [-13.3, 10.8],
    [40, 30],
  ].map(([x, y]) => ({
    h: 20,
    points: [
      { x: x - 1, y: y - 1 },
      { x: x + 1, y: y - 1 },
      { x: x + 1, y: y + 1 },
      { x: x - 1, y: y + 1 },
    ],
  }))
  const merged = withLandmarks(rings, m.lat, m.lon)
  assert.equal(merged.length, 2)
  assert.equal(merged[0].landmark, 'gateway')
  assert.equal(merged[1], rings[2])
})
