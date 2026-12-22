import { zones, type Item, type Site, type Rect, type Zone } from './site.ts'

// All offsets in metres from the north-west site corner. The school paths
// match the widths in ImpactMap. A road and court are full no-build areas.
export function campusLimits(): Zone[] {
  return [
    { name: 'Assembly playing surface', x: 34, y: 25, w: 26, d: 22 },
    { name: 'Entrance road and crossing', x: 42, y: 51.25, w: 84, d: 5.5 },
    { name: 'North walk', x: 42.5, y: 13, w: 65, d: 2.1 },
    { name: 'West walk', x: 20, y: 29.5, w: 2.1, d: 33 },
    { name: 'South walk', x: 41.5, y: 46, w: 43, d: 2.1 },
    { name: 'Central walk', x: 47, y: 29.5, w: 2.1, d: 33 },
    { name: 'Gate walk', x: 63, y: 42, w: 2.1, d: 24 },
  ]
}
export function protectedAreas(s: Site) {
  return s.protectedAreas ?? []
}
export function overlaps(a: Rect, b: Rect) {
  return (
    Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 1e-7 && Math.abs(a.y - b.y) < (a.d + b.d) / 2 - 1e-7
  )
}
// The mature crown can cast over a path. Its planting pit cannot occupy it.
// Reserve at least 1 m each side of each trunk, and 0.5 m around each post.
export function supports(a: Item, extra = false): Rect[] {
  if (a.kind === 'tree') return [{ x: a.x, y: a.y, w: extra ? 3 : 2, d: extra ? 3 : 2 }]
  const sides = a.mount === 'north' ? [-1] : a.mount === 'south' ? [1] : [-1, 1]
  return [-1, 1].flatMap((i) =>
    sides.map((j) => ({ x: a.x + i * (a.w / 2 - 0.5), y: a.y + j * (a.d / 2 - 0.5), w: 1, d: 1 })),
  )
}
export function conflicts(a: Item, s: Site, extra = false): string[] {
  const pads = supports(a, extra)
  const blocked = protectedAreas(s).filter((z) =>
    a.kind === 'tree' ? pads.some((p) => overlaps(p, z)) : overlaps(a, z),
  )
  const occupied = zones(s).filter((z) => pads.some((p) => overlaps(p, z)))
  return [...new Set([...blocked, ...occupied].map((z) => z.name))]
}
export function permitted(a: Item, s: Site, extra = false) {
  return conflicts(a, s, extra).length === 0
}
