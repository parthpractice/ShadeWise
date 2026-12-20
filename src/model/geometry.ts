import { solids } from './landmarks.ts'
import type { Sun } from './solar.ts'
import { bounds, zones, type Site, type Rect, type Item } from './site.ts'
export type Point = { x: number; y: number }
export type Polygon = Point[]
/** North is up on screen. Work in metres, x east and y south. */
export function displacement(sun: Sun, height: number) {
  if (!sun.light || sun.up <= 0 || height <= 0 || !Number.isFinite(height)) return null
  return { x: (-sun.east * height) / sun.up, y: (sun.north * height) / sun.up }
}
export function corners(r: Rect): Polygon {
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([i, j]) => ({ x: r.x + (i * r.w) / 2, y: r.y + (j * r.d) / 2 }))
}
export function hull(points: Polygon) {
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

/** Sample the union at cell centres. Pair sorted scan-line intersections so
 * re-entrant corners keep their gaps. Multiple surfaces set each cell only once. */
export function coverage(
  polys: Polygon[],
  r: Rect,
  cols = 384,
  rows = 240,
  accumulation?: Uint8Array,
) {
  const left = r.x - r.w / 2,
    top = r.y - r.d / 2
  const row = new Uint8Array(cols)
  const bands = polys
    .filter((poly) => poly.length >= 3)
    .map((poly) => {
      let low = Infinity,
        high = -Infinity
      for (const p of poly) {
        low = Math.min(low, p.y)
        high = Math.max(high, p.y)
      }
      return { poly, low, high }
    })
  const crossings: number[] = []
  const cell = (x: number) => Math.max(0, Math.ceil(((x - left) * cols) / r.w - 0.5))
  let count = 0
  for (let j = 0; j < rows; j++) {
    const y = top + ((j + 0.5) * r.d) / rows
    row.fill(0)
    for (const { poly, low, high } of bands) {
      if (y < low || y >= high) continue
      crossings.length = 0
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i],
          b = poly[(i + 1) % poly.length]
        if (a.y > y === b.y > y) continue
        const x = a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y)
        crossings.push(x)
      }
      if (crossings.length === 2) {
        const [a, b] = crossings
        row.fill(1, cell(Math.min(a, b)), cell(Math.max(a, b)))
      } else {
        crossings.sort((a, b) => a - b)
        for (let i = 1; i < crossings.length; i += 2)
          row.fill(1, cell(crossings[i - 1]), cell(crossings[i]))
      }
    }
    for (let i = 0; i < cols; i++) {
      count += row[i]
      if (accumulation) accumulation[j * cols + i] += row[i]
    }
  }
  return count / (cols * rows)
}
/** Geographic footprints are relative to the site centre. The footprint plus the
 * sweep of each exterior-facing edge covers an extruded solid's ground shadow.
 * Keep recesses of irregular buildings. Interior courtyard rings are unavailable. */
export function contextShadows(s: Site, sun: Sun): Polygon[] {
  if (!sun.light) return []
  const out: Polygon[] = []
  for (const block of s.blocks ?? []) {
    const v = displacement(sun, block.h)
    if (!v) continue
    if (block.landmark) {
      // Project the same major solids used for rendering, preserving arch openings and taper.
      const project = (pt: Point, h: number) => ({
        x: pt.x + s.width / 2 + (v.x * h) / block.h,
        y: pt.y + s.depth / 2 + (v.y * h) / block.h,
      })
      for (const part of solids(block)) {
        if (part.detail) continue
        const ring = clip(
          hull([
            ...part.bottom.map((p) => project(p, part.low)),
            ...part.top.map((p) => project(p, part.high)),
          ]),
          s,
        )
        if (ring.length >= 3) out.push(ring)
      }
      continue
    }
    const ratio = (block.base ?? 0) / block.h
    const p = block.points.map((a) => ({
      x: a.x + s.width / 2 + v.x * ratio,
      y: a.y + s.depth / 2 + v.y * ratio,
    }))
    v.x *= 1 - ratio
    v.y *= 1 - ratio
    if (
      p.every((a) => Math.max(a.x, a.x + v.x) < 0) ||
      p.every((a) => Math.min(a.x, a.x + v.x) > s.width) ||
      p.every((a) => Math.max(a.y, a.y + v.y) < 0) ||
      p.every((a) => Math.min(a.y, a.y + v.y) > s.depth)
    )
      continue
    const roof = p.map((a) => ({ x: a.x + v.x, y: a.y + v.y }))
    function add(face: Polygon) {
      const poly = clip(face, s)
      if (poly.length >= 3) out.push(poly)
    }
    if (hull(p).length === p.length) {
      add(hull([...p, ...roof]))
      continue
    }
    add(p)
    let area = 0
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length]
      area += a.x * b.y - b.x * a.y
    }
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length,
        a = p[i],
        b = p[j]
      if (((b.x - a.x) * v.y - (b.y - a.y) * v.x) * area < 0) add([a, b, roof[j], roof[i]])
    }
  }
  return out
}
export function measure(items: Item[], sun: Sun, s: Site) {
  const shapes = items.map((a) => shadow(a, sun, s)).filter((poly) => poly.length > 2)
  shapes.push(...contextShadows(s, sun))
  return {
    shapes,
    fraction: coverage(shapes, bounds(s)),
    zones: zones(s).map((z) => ({ ...z, fraction: coverage(shapes, z, 96, 64) })),
  }
}
export function status(f: number) {
  return f >= 0.5 ? 'Mostly shaded' : f > 0 ? 'Partly shaded' : 'Open sun'
}
