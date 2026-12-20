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
  return (b: Mapped): Block => {
    if (!b.tileId) return b
    const center = buildingCentre(b)
    const candidate = index
      .get(Math.floor(b.tileId / 10))
      ?.find((c) => Math.hypot(c.x - center.x, c.y - center.y) < 3)
    return candidate ? applyRecord(b, candidate.props) : b
  }
}
