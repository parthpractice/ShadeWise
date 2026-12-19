import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  matchNotice,
  addresses,
  queryText,
  windowAt,
  imageryZoom,
  attribution,
} from '../src/model/atlas.ts'
import { plaza, parseProject, serializeProject } from '../src/model/project.ts'

test('address matches preserve street numbers, Unicode and longitude-first positions', () => {
  const result = addresses({
    features: [
      {
        geometry: { type: 'Point', coordinates: [77.606, 12.97] },
        properties: {
          street: 'एम जी रोड',
          housenumber: '12',
          city: 'Bengaluru',
          country: 'India',
          osm_value: 'office',
        },
      },
    ],
  })
  assert.equal(result[0].label, '12 एम जी रोड, Bengaluru, India')
  assert.equal(result[0].lon, 77.606)
  assert.equal(result[0].lat, 12.97)
  assert.equal(queryText('  221B    Baker Street  '), '221B Baker Street')
})
test('malformed features, duplicates and out-of-range points cannot become addresses', () => {
  const item = (coordinates: unknown) => ({
    properties: { name: 'Plaza' },
    geometry: { type: 'Point', coordinates },
  })
  assert.deepEqual(
    addresses({
      features: [
        null,
        {},
        item([181, 0]),
        item([-180, -91]),
        item([null, 2]),
        item([2, '4']),
        item([NaN, Infinity]),
      ],
    }),
    [],
  )
  assert.equal(addresses({ features: [item([180, 90]), item([180, 90])] }).length, 1)
  assert.throws(() => addresses({}))
  for (const input of ['ab', 'bad\u0000query', 'a'.repeat(181)])
    assert.throws(() => queryText(input))
})
test('satellite pixels align to the same local east and south scale as vector footprints', () => {
  for (const [lat, lon] of [
    [12.98, 77.59],
    [18.92, 72.83],
    [28.63, 77.22],
    [-33.87, 151.21],
    [85, -180],
    [-85, 180],
    [0, 0],
  ]) {
    const zoom = imageryZoom(lat, 410)
    const w = windowAt(lat, lon, 410, zoom)
    assert.ok(w.tiles.length <= 16 && w.tiles.length > 1)
    assert.ok(Math.abs(w.size * w.metresPerPixel - 410) < 1e-8)
    const n = 2 ** zoom
    assert.ok(w.tiles.every((t) => t.col >= 0 && t.col < n && t.row >= 0 && t.row < n))
    const centre = w.tiles.find(
      (t) =>
        t.x <= w.size / 2 && t.x + 256 > w.size / 2 && t.y <= w.size / 2 && t.y + 256 > w.size / 2,
    )!
    const x = ((centre.col + (w.size / 2 - centre.x) / 256) / n) * 360 - 180
    const y =
      (Math.atan(
        Math.sinh(Math.PI * (1 - (2 * (centre.row + (w.size / 2 - centre.y) / 256)) / n)),
      ) *
        180) /
      Math.PI
    assert.ok(Math.abs(((x - lon + 540) % 360) - 180) < 1e-8 && Math.abs(y - lat) < 1e-8)
  }
})
test('satellite requests wrap at the date line, reject polar requests and bound tile count', () => {
  const { tiles } = windowAt(0, 180, 410, 18)
  assert.ok(tiles.some((t) => t.col === 0) && tiles.some((t) => t.col === 2 ** 18 - 1))
  for (const lat of [NaN, 91, -86, Infinity]) assert.throws(() => windowAt(lat, 0, 410, 18))
  assert.throws(() => windowAt(84, 0, 410, 19))
  assert.throws(() => windowAt(0, 181, 410, 18))
})
test('imagery credits are selected for zoom and map extent including wrapped areas', () => {
  const contributors = [
    {
      attribution: 'Provider A',
      coverageAreas: [{ zoomMin: 15, zoomMax: 19, bbox: [-1, -180, 1, -179] }],
    },
    {
      attribution: 'Provider B',
      coverageAreas: [{ zoomMin: 1, zoomMax: 10, bbox: [-90, -180, 90, 180] }],
    },
  ]
  assert.equal(attribution({ contributors }, 0, 179.9999, 410, 18), 'Esri, Provider A')
  assert.match(attribution(null, 1, 2, 410, 18), /Esri/)
})
test('project round trips exclude transient imagery and reject injection of online resources', () => {
  const p = plaza()
  p.satellite = {
    image: 'https://example.invalid/not-allowed',
    credit: 'Transient',
    span: 410,
    depth: 410,
    zoom: 18,
  }
  const text = serializeProject(p)
  assert.ok(!text.includes('satellite') && !text.includes('example.invalid'))
  assert.equal(parseProject(text).title, p.title)
  assert.throws(() => parseProject(JSON.stringify(p)))
})

import { coverage, contextShadows } from '../src/model/geometry.ts'
import { bounds } from '../src/model/site.ts'
test('U-shaped buildings leave recessed space open and cast moving side-wall shadows in both windings', () => {
  const pts = [
    [0, 0],
    [10, 0],
    [10, 10],
    [8, 10],
    [8, 2],
    [2, 2],
    [2, 10],
    [0, 10],
  ].map(([x, y]) => ({ x: x - 5, y: y - 5 }))
  const site = { ...plaza().site, width: 20, depth: 20, blocks: [{ h: 1, points: pts }] }
  const sun = { east: 0, north: 0, up: 1, elevation: 90, azimuth: 0, light: true }
  for (const ring of [pts, pts.slice().reverse()]) {
    site.blocks[0].points = ring
    assert.equal(coverage(contextShadows(site, sun), bounds(site), 100, 100), 52 / 400)
    for (const east of [1, -1]) {
      const shapes = contextShadows(site, { ...sun, east })
      assert.equal(coverage(shapes, bounds(site), 100, 100), 70 / 400)
      assert.equal(coverage(shapes, { x: 10, y: 12, w: 2, d: 2 }), 0)
    }
  }
})

test('street matches and unconfirmed house numbers carry precision warnings', () => {
  const point = (properties: object) =>
    addresses({
      features: [
        {
          geometry: { type: 'Point', coordinates: [77.207, 28.596] },
          properties: { name: 'Safdarjung Road', ...properties },
        },
      ],
    })[0]
  assert.match(matchNotice(point({ osm_key: 'highway' }), '1 Safdarjung Road'), /Street match only/)
  assert.match(matchNotice(point({}), '1, Safdarjung Road'), /unconfirmed/)
  assert.equal(matchNotice(point({ housenumber: '1' }), '1, Safdarjung Road'), '')
})
