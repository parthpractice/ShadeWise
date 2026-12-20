import type { Block } from './site.ts'
import { buildingCentre, origin } from './heights.ts'

type XY = { x: number; y: number }
export function inside(points: XY[], x: number, y: number) {
  let yes = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i],
      b = points[j]
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) yes = !yes
  }
  return yes
}
export function extent(points: XY[]) {
  const xx = points.map((p) => p.x),
    yy = points.map((p) => p.y)
  return { x0: Math.min(...xx), x1: Math.max(...xx), y0: Math.min(...yy), y1: Math.max(...yy) }
}
// Screen the secondary building layer against already accepted map outlines.
// Prefer missing a small annex over drawing two overlapping copies of a house.
export function combine(primary: Block[], secondary: Block[]) {
  const records = primary.map((b) => ({ b, rect: extent(b.points) }))
  const out: Block[] = []
  for (const b of secondary) {
    const c = buildingCentre(b),
      r = extent(b.points),
      a = (r.x1 - r.x0) * (r.y1 - r.y0)
    if (a < 10 || a > 120000) continue
    const conflict = records.some(({ rect: t, b: old }) => {
      const w = Math.min(r.x1, t.x1) - Math.max(r.x0, t.x0),
        d = Math.min(r.y1, t.y1) - Math.max(r.y0, t.y0)
      if (w <= 0 || d <= 0) return false
      return (
        inside(old.points, c.x, c.y) ||
        inside(b.points, (t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2) ||
        w * d > 0.24 * Math.min(a, (t.x1 - t.x0) * (t.y1 - t.y0))
      )
    })
    if (!conflict) {
      out.push(b)
      records.push({ b, rect: r })
    }
  }
  return [...primary, ...out]
}
export type Patch = {
  left: number
  top: number
  width: number
  depth: number
  heights: Float32Array
  presence: Float32Array
}
export function sampledHeight(
  b: Block,
  project: (x: number, y: number) => XY,
  patches: Patch[],
): Block {
  if (
    !patches.length ||
    b.landmark ||
    b.originalH !== undefined ||
    b.base ||
    !['default', 'map', 'floors'].includes(origin(b))
  )
    return b
  const polygon = b.points.map((p) => project(p.x, p.y)),
    r = extent(polygon)
  const values: number[] = []
  let sampled = 0
  for (const p of patches) {
    const x0 = Math.max(0, Math.ceil((r.x0 - p.left - 1) / 2)),
      x1 = Math.min(p.width - 1, Math.floor((r.x1 - p.left - 1) / 2))
    const y0 = Math.max(0, Math.ceil((p.top - r.y1 - 1) / 2)),
      y1 = Math.min(p.depth - 1, Math.floor((p.top - r.y0 - 1) / 2))
    const step = Math.max(
      1,
      Math.ceil(Math.sqrt((Math.max(0, x1 - x0 + 1) * Math.max(0, y1 - y0 + 1)) / 2400)),
    )
    for (let y = y0; y <= y1; y += step)
      for (let x = x0; x <= x1; x += step) {
        if (!inside(polygon, p.left + 2 * x + 1, p.top - 2 * y - 1)) continue
        sampled++
        const i = y * 512 + x,
          h = p.heights[i],
          score = p.presence[i]
        if (score >= 0.55 && score <= 1 && h >= 2 && h <= 100) values.push(h)
      }
  }
  // A missing or weak signal must not silently turn into a height. Preserve floor
  // counts and map heights beyond the model range when no better evidence exists.
  if (values.length < 3 || values.length < sampled * 0.35 || b.h > 100) return b
  values.sort((a, b) => a - b)
  const mid = Math.floor(values.length / 2)
  const h = Math.round(((values[mid] + values[Math.floor((values.length - 1) / 2)]) / 2) * 10) / 10
  if (b.floors && (h < b.floors * 2.1 || h > b.floors * 5)) return b
  return { ...b, h, origin: 'temporal' }
}
