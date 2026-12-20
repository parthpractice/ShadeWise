import { temporal } from './temporal.ts'
import { combine } from './model/residential.ts'
import { heightData } from './heightData.ts'
import { withLandmarks } from './model/landmarks.ts'
import { VectorTile } from '@mapbox/vector-tile'
import { PbfReader } from 'pbf'
import { clamp, round, type Block } from './model/site.ts'
import type { Surface } from './model/project.ts'

type Town = { surface: Surface; blocks: Block[] }
const host = 'https://tiles.openfreemap.org'
/** Resolve a small window in one to four Web Mercator tiles. Only tile indexes leave the browser. */
export async function loadWorld(lat: number, lon: number, signal: AbortSignal): Promise<Town> {
  if (Math.abs(lat) > 85)
    throw Error('Vector data covers latitudes up to 85°. Use a local photo or survey grid here.')
  const opt = {
    signal,
    credentials: 'omit' as const,
    referrerPolicy: 'no-referrer' as const,
    redirect: 'error' as const,
  }
  const raster = temporal(lat, lon, signal).catch(() => undefined)
  const response = await fetch(host + '/planet', opt)
  if (!response.ok) throw Error('The map catalogue is unavailable.')
  const tiles = (await response.json()).tiles?.[0]
  if (
    typeof tiles !== 'string' ||
    !/^https:\/\/tiles\.openfreemap\.org\/planet\/[a-zA-Z0-9_-]+\/\{z\}\/\{x\}\/\{y\}\.pbf$/.test(
      tiles,
    )
  )
    throw Error('Unexpected map catalogue.')
  const n = 2 ** 14,
    phi = (lat * Math.PI) / 180,
    cx = (n * (lon + 180)) / 360,
    cy = (n * (1 - Math.asinh(Math.tan(phi)) / Math.PI)) / 2
  const metres = (40075016.68557849 * Math.cos(phi)) / n
  const span = Math.min(620, metres * 0.98),
    r = span / (2 * metres)
  const tasks = []
  const coords: { x: number; y: number }[] = []
  for (let x = Math.floor(cx - r); x <= Math.floor(cx + r); x++)
    for (let y = Math.floor(cy - r); y <= Math.floor(cy + r); y++) {
      coords.push({ x, y })
      const url = tiles
        .replace('{z}', '14')
        .replace('{x}', String((x + n) % n))
        .replace('{y}', String(y))
      tasks.push(
        fetch(url, opt).then(async (res) => {
          if (!res.ok) throw Error('No map coverage for this area.')
          const data = await res.arrayBuffer()
          if (data.byteLength > 8000000) throw Error('Map tile too large.')
          return { x, y, tile: new VectorTile(new PbfReader(data)) }
        }),
      )
    }
  const heights = heightData(coords, cx, cy, metres, signal).catch(() => undefined)
  const chunks = await Promise.all(tasks)
  const bitmap = document.createElement('canvas')
  bitmap.width = bitmap.height = 1800
  const ctx = bitmap.getContext('2d')!
  ctx.fillStyle = '#b6b9b3'
  ctx.fillRect(0, 0, 1800, 1800)
  ctx.translate(900, 900)
  ctx.scale(1800 / span, 1800 / span)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  const blocks: (Block & { tileId?: number })[] = [],
    seen = new Set<string>()
  const labels: { point: { x: number; y: number }; text: string; angle: number }[] = []
  for (const name of [
    'landuse',
    'landcover',
    'park',
    'water',
    'transportation',
    'building',
    'transportation_name',
  ])
    for (const { x, y, tile } of chunks) {
      const layer = tile.layers[name]
      if (!layer) continue
      for (let i = 0; i < Math.min(layer.length, 40000); i++) {
        const f = layer.feature(i),
          [l, t, right, bottom] = f.bbox()
        if (
          x + right / f.extent < cx - r ||
          x + l / f.extent > cx + r ||
          y + bottom / f.extent < cy - r ||
          y + t / f.extent > cy + r
        )
          continue
        const type = String(f.properties.class)
        if (name === 'building' && f.properties.hide_3d) continue
        const paths = f.loadGeometry().map((path) =>
          path.map((p) => ({
            x: round((x + p.x / f.extent - cx) * metres),
            y: round((y + p.y / f.extent - cy) * metres),
          })),
        )
        if (!paths.length) continue
        const path = new Path2D()
        for (const points of paths) {
          if (points.length < 2) continue
          path.moveTo(points[0].x, points[0].y)
          for (const point of points.slice(1)) path.lineTo(point.x, point.y)
          if (f.type === 3) path.closePath()
        }
        if (name === 'transportation') {
          const size =
            type === 'motorway'
              ? 15
              : ['primary', 'trunk', 'secondary'].includes(type)
                ? 11
                : ['path', 'track', 'footway'].includes(type)
                  ? 2
                  : 6
          ctx.strokeStyle = '#888f90'
          ctx.lineWidth = size + 0.8
          ctx.stroke(path)
          ctx.strokeStyle = size < 3 ? '#e2d9c2' : '#e5e5de'
          ctx.lineWidth = size
          ctx.stroke(path)
          if (size > 8) {
            ctx.setLineDash([3, 4])
            ctx.lineWidth = 0.4
            ctx.strokeStyle = '#b3aba2'
            ctx.stroke(path)
            ctx.setLineDash([])
          }
        } else if (name === 'transportation_name') {
          const pts = paths[0],
            a = pts[0],
            b = pts.at(-1)
          const text = String(f.properties.name || '').slice(0, 34)
          if (!a || !b || !text || Math.hypot(a.x - b.x, a.y - b.y) < text.length * 2.2) continue
          const point = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
          if (labels.some((p) => Math.hypot(p.point.x - point.x, p.point.y - point.y) < 55))
            continue
          labels.push({ point, text, angle: Math.atan2(b.y - a.y, b.x - a.x) })
        } else if (name === 'building') {
          ctx.fillStyle = '#919b9e'
          ctx.fill(path, 'evenodd')
          const h = clamp(Number(f.properties.render_height) || 8, 1, 900)
          for (const pts of paths) {
            const points = pts.slice(0, -1)
            if (
              points.length < 3 ||
              points.length > 160 ||
              points.some((p) => Math.abs(p.x) > 3500 || Math.abs(p.y) > 3500)
            )
              continue
            const ar = points.reduce((v, p, j) => {
              const q = points[(j + 1) % points.length]
              return v + p.x * q.y - q.x * p.y
            }, 0)
            if (ar < 6) continue
            const key = points[0].x + ' ' + points[0].y + ' ' + points.length
            if (!seen.has(key)) {
              seen.add(key)
              const base = Number(f.properties.render_min_height)
              const tint = String(f.properties.colour)
              blocks.push({
                h,
                points,
                tileId: f.id,
                base: base > 0 && base < h ? base : undefined,
                tint: /^#[0-9a-f]{6}$/i.test(tint) ? tint : undefined,
                origin: f.properties.render_height ? 'map' : 'default',
              })
            }
          }
        } else {
          ctx.fillStyle =
            name === 'water'
              ? '#6796a7'
              : name === 'park' ||
                  [
                    'grass',
                    'wood',
                    'forest',
                    'garden',
                    'park',
                    'cemetery',
                    'recreation_ground',
                    'grassland',
                  ].includes(type)
                ? '#849f82'
                : type === 'sand'
                  ? '#dbc599'
                  : type === 'residential'
                    ? '#b2b8b4'
                    : '#c5c5ba'
          ctx.fill(path, 'evenodd')
        }
      }
    }
  for (const { point, text, angle } of labels) {
    ctx.save()
    ctx.translate(point.x, point.y)
    ctx.rotate(Math.cos(angle) < 0 ? angle + Math.PI : angle)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold 3.8px sans-serif'
    ctx.fillStyle = '#4f595c'
    ctx.fillText(text, 0, 0)
    ctx.restore()
  }
  const distance = (b: Block) => Math.min(...b.points.map((p) => Math.hypot(p.x, p.y)))
  blocks.sort((a, b) => distance(a) - distance(b))
  const [data, estimate] = await Promise.all([heights, raster])
  const base = blocks.slice(0, 620).map((b) => {
    const item = (data ? data.enrich(b) : b) as Block & { tileId?: number }
    delete item.tileId
    return item
  })
  const extra = data?.extra.sort((a, b) => distance(a) - distance(b)).slice(0, 700) ?? []
  const mapped = combine(base, extra)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, 260)
    .map((b) => (estimate ? estimate(b) : b))
  return {
    surface: { span, depth: span, image: bitmap.toDataURL('image/webp', 0.91) },
    blocks: withLandmarks(mapped, lat, lon),
  }
}

export async function decodePhoto(file: File, span: number): Promise<Surface> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 15000000)
    throw Error('Choose a JPEG, PNG or WebP up to 15 MB.')
  const bmp = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas'),
      scale = Math.min(1, 2800 / Math.max(bmp.width, bmp.height))
    canvas.width = Math.max(1, Math.round(bmp.width * scale))
    canvas.height = Math.max(1, Math.round(bmp.height * scale))
    const depth = (span * bmp.height) / bmp.width
    if (depth < 1 || depth > 10000) throw Error('Check image dimensions and width.')
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
    return { span, depth, image: canvas.toDataURL('image/webp', 0.89) }
  } finally {
    bmp.close()
  }
}
