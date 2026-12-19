import type { Sun } from './solar.ts'
import { bounds, zones, type Site, type Rect, type Item } from './site.ts'
export type Point = { x: number; y: number }
export type Polygon = Point[]
/** North is up on screen. Work in metres, x east and y south. */
export function displacement(sun: Sun, height: number) {
  if (!sun.light || sun.up <= 0 || height <= 0 || !Number.isFinite(height)) return null
  return { x: (-sun.east * height) / sun.up, y: (sun.north * height) / sun.up }
}
function corners(r: Rect): Polygon {
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([i, j]) => ({ x: r.x + (i * r.w) / 2, y: r.y + (j * r.d) / 2 }))
}
function hull(points: Polygon) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
  function half(list: Polygon) {
    const out: Polygon = []
    for (const p of list) {
      while (out.length >= 2) {
        const a = out[out.length - 2],
          b = out[out.length - 1]
        if ((b.x - a.x) * (p.y - a.y) > (b.y - a.y) * (p.x - a.x)) break
        out.pop()
      }
      out.push(p)
    }
    return out.slice(0, -1)
  }
  return [...half(sorted), ...half(sorted.reverse())]
}
/** Sutherland-Hodgman clipping keeps the projected footprint inside the site. */
export function clip(poly: Polygon, s: Site) {
  let result = poly
  for (const axis of ['x', 'y'] as const) {
    const max = axis === 'x' ? s.width : s.depth
    for (const edge of [0, max]) {
      const input = result
      result = []
      const inside = (p: Point) => (edge === 0 ? p[axis] >= 0 : p[axis] <= max)
      for (let i = 0; i < input.length; i++) {
        const a = input[(i + input.length - 1) % input.length],
          b = input[i]
        if (inside(a) !== inside(b)) {
          const ratio = (edge - a[axis]) / (b[axis] - a[axis])
          result.push({ x: a.x + ratio * (b.x - a.x), y: a.y + ratio * (b.y - a.y), [axis]: edge })
        }
        if (inside(b)) result.push(b)
      }
    }
  }
  return result
}
/** Buildings are solid extrusions (including footprint). Canopies are thin roofs.
 * Trees are opaque horizontal crown discs at 75% of their nominal height. */
export function shadow(a: Item, sun: Sun, s: Site): Polygon {
  const v = displacement(sun, a.kind === 'tree' ? a.h * 0.75 : a.h)
  if (!v) return []
  const base =
    a.kind === 'tree'
      ? Array.from({ length: 32 }, (_, i) => {
          const angle = (i * Math.PI) / 16
          return { x: a.x + (a.w / 2) * Math.cos(angle), y: a.y + (a.w / 2) * Math.sin(angle) }
        })
      : corners(a)
  const roof = base.map((p) => ({ x: p.x + v.x, y: p.y + v.y }))
  return clip(a.kind === 'building' ? hull([...base, ...roof]) : roof, s)
}

/** Sample the union at cell centres. Each convex polygon contributes a single
 * interval per row. Overlapping intervals set the same cells only once. */
export function coverage(polys: Polygon[], r: Rect, cols = 384, rows = 240) {
  const left = r.x - r.w / 2,
    top = r.y - r.d / 2
  const row = new Uint8Array(cols)
  let count = 0
  for (let j = 0; j < rows; j++) {
    const y = top + ((j + 0.5) * r.d) / rows
    row.fill(0)
    for (const poly of polys) {
      let lo = Infinity,
        hi = -Infinity
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i],
          b = poly[(i + 1) % poly.length]
        if (a.y > y === b.y > y) continue
        const x = a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y)
        lo = Math.min(lo, x)
        hi = Math.max(hi, x)
      }
      if (hi <= left || lo >= left + r.w || hi <= lo) continue
      const cell = (x: number) => Math.max(0, Math.ceil(((x - left) * cols) / r.w - 0.5))
      row.fill(1, cell(lo), cell(hi))
    }
    for (const v of row) count += v
  }
  return count / (cols * rows)
}
export function measure(items: Item[], sun: Sun, s: Site) {
  const shapes = items.map((a) => shadow(a, sun, s)).filter((poly) => poly.length > 2)
  return {
    shapes,
    fraction: coverage(shapes, bounds(s)),
    zones: zones(s).map((z) => ({ ...z, fraction: coverage(shapes, z, 96, 64) })),
  }
}
export function status(f: number) {
  return f >= 0.5 ? 'Mostly shaded' : f > 0 ? 'Partly shaded' : 'Open sun'
}
