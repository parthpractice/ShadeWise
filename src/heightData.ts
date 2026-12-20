import { PMTiles } from 'pmtiles'
import { PbfReader } from 'pbf'
import { VectorTile } from '@mapbox/vector-tile'
import { applyRecord, buildingCentre } from './model/heights.ts'
import type { Block } from './model/site.ts'

// Lock the public data vintage for repeatable studies. No cookies, address text or drawings.
const archive =
  'https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/tiles/2026-12-16.0/buildings.pmtiles'
type Mapped = Block & { tileId?: number }
type Tile = { x: number; y: number }
export async function heightData(
  coords: Tile[],
  cx: number,
  cy: number,
  metres: number,
  parent: AbortSignal,
) {
  const signal = AbortSignal.any([parent, AbortSignal.timeout(11000)])
  const source = new PMTiles({
    getKey: () => archive,
    async getBytes(offset, length) {
      if (
        !Number.isSafeInteger(offset) ||
        offset < 0 ||
        !Number.isInteger(length) ||
        length < 1 ||
        length > 8000000
      )
        throw Error('Invalid data range.')
      const r = await fetch(archive, {
        signal,
        headers: { Range: 'bytes=' + offset + '-' + (offset + length - 1) },
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
      })
      if (r.status !== 206 || Number(r.headers.get('content-length')) > length) {
        await r.body?.cancel()
        throw Error('Byte ranges unavailable.')
      }
      const data = await r.arrayBuffer()
      if (data.byteLength !== length) throw Error('Incomplete building tile.')
      return { data }
    },
  })
  const extra = new Map<string, Block>()
  const index = new Map<number, { x: number; y: number; props: Record<string, unknown> }[]>()
  await Promise.all(
    coords.map(async ({ x, y }) => {
      const result = await source.getZxy(14, (x + 16384) % 16384, y, signal)
      if (!result) return
      if (result.data.byteLength > 24000000) throw Error('Excessive map data.')
      const layers = new VectorTile(new PbfReader(new Uint8Array(result.data))).layers
      for (const layer of [layers.building, layers.building_part]) {
        if (!layer) continue
        for (let i = 0; i < Math.min(40000, layer.length); i++) {
          const f = layer.feature(i),
            [left, top, right, bottom] = f.bbox()
          const dx = (x + (left + right) / (2 * f.extent) - cx) * metres,
            dy = (y + (top + bottom) / (2 * f.extent) - cy) * metres
          if (Math.abs(dx) > 460 || Math.abs(dy) > 460) continue
          const p = f.properties
          if (p.is_underground || typeof p.sources !== 'string' || p.sources.length > 16000)
            continue
          // Supplement the street layer in areas that have not been fully mapped.
          // Overture's ML polygons are footprints, not proof of a height or an address.
          if (
            layer === layers.building &&
            Math.max(Math.abs(dx), Math.abs(dy)) < 315 &&
            (p['@geometry_source'] === 'Google Open Buildings' ||
              p['@geometry_source'] === 'Microsoft ML Buildings') &&
            extra.size < 3200
          ) {
            const geometry = f.loadGeometry()
            for (const ring of geometry) {
              if (ring.length < 4 || ring.length > 161) continue
              const points = ring.slice(0, -1).map((pt) => ({
                x: Math.round((x + pt.x / f.extent - cx) * metres * 100) / 100,
                y: Math.round((y + pt.y / f.extent - cy) * metres * 100) / 100,
              }))
              const area = points.reduce((sum, pt, i) => {
                const q = points[(i + 1) % points.length]
                return sum + pt.x * q.y - q.x * pt.y
              }, 0)
              if (area < 18 || points.some((pt) => Math.max(Math.abs(pt.x), Math.abs(pt.y)) > 1400))
                continue
              const key = points[0].x + ',' + points[0].y + ',' + points.length
              extra.set(
                key,
                applyRecord({ points, h: 8, origin: 'default', outline: 'overture' }, p),
              )
            }
          }
          try {
            const src = JSON.parse(p.sources)
            if (!Array.isArray(src)) continue
            for (const entry of src) {
              if (
                entry?.dataset !== 'OpenStreetMap' ||
                (entry.property && entry.property !== 'geometry')
              )
                continue
              const m = /^[wr](\d+)@/.exec(String(entry.record_id))
              if (!m) continue
              const key = Number(m[1])
              const arr = index.get(key) ?? []
              arr.push({ x: dx, y: dy, props: p })
              index.set(key, arr)
            }
          } catch {
            continue
          }
        }
      }
    }),
  )
  // Require the same OSM identifier and consistent location. Never transfer height by proximity alone.
  const enrich = (b: Mapped): Block => {
    if (!b.tileId) return b
    const center = buildingCentre(b)
    const candidate = index
      .get(Math.floor(b.tileId / 10))
      ?.find((c) => Math.hypot(c.x - center.x, c.y - center.y) < 3)
    return candidate ? applyRecord(b, candidate.props) : b
  }
  return { enrich, extra: [...extra.values()] }
}
