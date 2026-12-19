import { createItem, limit, round, zones, type Site, type Item, type Rect } from './site.ts'
import { coverage, shadow, contextShadows } from './geometry.ts'
import type { Sun } from './solar.ts'

const overlaps = (a: Rect, b: Rect) =>
  Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 1e-8 && Math.abs(a.y - b.y) < (a.d + b.d) / 2 - 1e-8
export type Suggestion = { item: Item; gain: number; tested: number }
/** Compare a 6 × 4 m canopy on a 9 × 7 lattice plus zone centres.
 * Score mean gain in activity-zone coverage. Keep the first position on ties. */
export function suggest(items: Item[], sun: Sun, s: Site, id: number): Suggestion | null {
  if (!sun.light || items.length >= limit) return null
  const base = createItem('canopy', id, s)
  const existing = [...items.map((a) => shadow(a, sun, s)), ...contextShadows(s, sun)]
  const footprints = (s.blocks ?? []).map((b) => {
    const xs = b.points.map((p) => p.x),
      ys = b.points.map((p) => p.y)
    return {
      x: s.width / 2 + (Math.min(...xs) + Math.max(...xs)) / 2,
      y: s.depth / 2 + (Math.min(...ys) + Math.max(...ys)) / 2,
      w: Math.max(...xs) - Math.min(...xs),
      d: Math.max(...ys) - Math.min(...ys),
    }
  })
  const areas = zones(s)
  const original = areas.map((z) => coverage(existing, z, 96, 64))
  const candidates = []
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 9; i++) {
      candidates.push({
        x: base.w / 2 + ((s.width - base.w) * i) / 8,
        y: base.d / 2 + ((s.depth - base.d) * j) / 6,
      })
    }
  candidates.push(...areas)
  let best: Item | undefined,
    gain = 0,
    tested = 0
  for (const { x, y } of candidates) {
    const item = { ...base, x: round(x), y: round(y) }
    if (x < 3 || y < 2 || x > s.width - 3 || y > s.depth - 2) continue
    if ([...items, ...footprints].some((a) => overlaps(a, item))) continue
    tested++
    const shapes = [...existing, shadow(item, sun, s)]
    const score =
      areas.reduce((sum, z, i) => sum + coverage(shapes, z, 96, 64) - original[i], 0) / areas.length
    if (score > gain + 1e-10) {
      best = item
      gain = score
    }
  }
  return best ? { item: best, gain, tested } : null
}
