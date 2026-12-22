import { createItem, limit, round, zones, type Site, type Item, type Rect } from './site.ts'
import { coverage, shadow, contextShadows } from './geometry.ts'
import { permitted } from './clearance.ts'
import { intervalSun, type Sun } from './solar.ts'

const overlaps = (a: Rect, b: Rect) =>
  Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 1e-8 && Math.abs(a.y - b.y) < (a.d + b.d) / 2 - 1e-8
export type Suggestion = {
  item: Item
  gain: number
  tested: number
  samples: number
  window: boolean
}
/** Compare a 6 × 4 m canopy on a 9 × 7 lattice plus zone centres and edges.
 * Score mean gain in activity-zone coverage. Keep the first position on ties. */
export function suggest(
  items: Item[],
  sun: Sun,
  s: Site,
  id: number,
  window = false,
): Suggestion | null {
  if (items.length >= limit) return null
  const light = (
    window
      ? Array.from({ length: 16 }, (_, i) => intervalSun({ ...s, minute: 540 + i * 30 }, 30))
      : [sun]
  ).filter((v) => v.light)
  if (!light.length) return null
  const base = createItem('canopy', id, s)
  const areas = zones(s)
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
  // Cache each reference union once. Candidate scoring visits only newly covered cells.
  const reference = light.map((v) => {
    const polygons = [...items.map((a) => shadow(a, v, s)), ...contextShadows(s, v)]
    return areas.map((z) => {
      const cells = new Uint8Array(96 * 64)
      coverage(polygons, z, 96, 64, cells)
      return cells
    })
  })
  const candidate = new Uint8Array(96 * 64)
  const candidates = []
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 9; i++) {
      candidates.push({
        x: base.w / 2 + ((s.width - base.w) * i) / 8,
        y: base.d / 2 + ((s.depth - base.d) * j) / 6,
      })
    }
  candidates.push(...areas)
  for (const z of areas)
    for (const side of [-1, 1])
      for (const t of [-0.4, -0.2, 0, 0.2, 0.4]) {
        candidates.push(
          { x: z.x + (side * (z.w + base.w)) / 2, y: z.y + t * z.d },
          { x: z.x + t * z.w, y: z.y + (side * (z.d + base.d)) / 2 },
        )
      }
  const seen = new Set<string>()
  let best: Item | undefined,
    gain = 0,
    tested = 0
  for (const { x, y } of candidates) {
    const item = { ...base, x: round(x), y: round(y) }
    if (item.x < 3 || item.y < 2 || item.x > s.width - 3 || item.y > s.depth - 2) continue
    const key = item.x + '/' + item.y
    if (seen.has(key)) continue
    seen.add(key)
    if ([...items, ...footprints].some((a) => overlaps(a, item))) continue
    if (!permitted(item, s)) continue
    tested++
    let extra = 0
    for (let t = 0; t < light.length; t++) {
      const roof = shadow(item, light[t], s)
      for (let i = 0; i < areas.length; i++) {
        const z = areas[i]
        if (
          roof.length === 0 ||
          roof.every((pt) => pt.x < z.x - z.w / 2) ||
          roof.every((pt) => pt.x > z.x + z.w / 2) ||
          roof.every((pt) => pt.y < z.y - z.d / 2) ||
          roof.every((pt) => pt.y > z.y + z.d / 2)
        )
          continue
        candidate.fill(0)
        coverage([roof], z, 96, 64, candidate)
        const covered = reference[t][i]
        for (let c = 0; c < candidate.length; c++) if (candidate[c] && !covered[c]) extra++
      }
    }
    const score = extra / (candidate.length * light.length * areas.length)
    if (score > gain + 1e-10) {
      best = item
      gain = score
    }
  }
  return best ? { item: best, gain, tested, samples: light.length, window } : null
}
