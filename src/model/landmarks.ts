import { buildingCentre } from './heights.ts'
import type { Block } from './site.ts'
type XY = { x: number; y: number }
// Fixed public study anchors. Published overall heights, approximate architectural proportions.
// yaw rotates east toward south in this local map. Additional sources are in docs/HEIGHTS.md.
export const monuments = {
  gateway: {
    name: 'Gateway of India',
    city: 'Mumbai',
    lat: 18.92197,
    lon: 72.83457,
    h: 26,
    w: 45,
    d: 20,
    yaw: -0.653,
    credit: 'Mumbai City',
    url: 'https://mumbaicity.gov.in/en/tourist-place/gateway-of-india/',
  },
  india: {
    name: 'India Gate',
    city: 'New Delhi',
    lat: 28.61293,
    lon: 77.22949,
    h: 42,
    w: 29,
    d: 17,
    yaw: 1.63,
    credit: 'New Delhi District',
    url: 'https://dmnewdelhi.delhi.gov.in/tourist-place/india-gate/',
  },
  qutb: {
    name: 'Qutb Minar',
    city: 'New Delhi',
    lat: 28.524416,
    lon: 77.18545,
    h: 72.5,
    w: 14.32,
    d: 14.32,
    yaw: 0,
    credit: 'Archaeological Survey of India',
    url: 'https://asi.gov.in/pages/WorldHeritageQutbMinar',
  },
  char: {
    name: 'Charminar',
    city: 'Hyderabad',
    lat: 17.361604,
    lon: 78.47464,
    h: 56,
    w: 25,
    d: 25,
    yaw: 0.2,
    credit: 'Incredible India',
    url: 'https://www.incredibleindia.gov.in/en/telangana/hyderabad/a-journey-of-divine-discovery-in-hyderabad',
  },
} as const
export type LandmarkId = keyof typeof monuments
export const ids = Object.keys(monuments) as LandmarkId[]
export function offset(id: LandmarkId, lat: number, lon: number) {
  const loc = monuments[id],
    m = 40075016.68557849 / 360
  return { x: (loc.lon - lon) * m * Math.cos((lat * Math.PI) / 180), y: (lat - loc.lat) * m }
}
function at(p: XY, a: number, x: number, y: number) {
  return { x: p.x + x * Math.cos(a) - y * Math.sin(a), y: p.y + x * Math.sin(a) + y * Math.cos(a) }
}
function corners(p: XY, a: number, w: number, d: number) {
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, y]) => at(p, a, (x * w) / 2, (y * d) / 2))
}
export function withLandmarks(blocks: Block[], lat: number, lon: number) {
  let out = blocks
  for (const id of ids) {
    const m = monuments[id],
      center = offset(id, lat, lon)
    if (Math.max(Math.abs(center.x), Math.abs(center.y)) > 165) continue
    out = out.filter((b) => {
      const c = buildingCentre(b)
      const pos = at({ x: 0, y: 0 }, -m.yaw, c.x - center.x, c.y - center.y)
      return Math.abs(pos.x) > m.w / 2 + 2.5 || Math.abs(pos.y) > m.d / 2 + 2.5
    })
    out.unshift({ h: m.h, label: m.name, landmark: id, points: corners(center, m.yaw, m.w, m.d) })
  }
  return out.slice(0, 260)
}
export function validLandmark(b: Block, lat: number, lon: number) {
  if (b.landmark === undefined) return true
  if (typeof b.landmark !== 'string' || !Object.hasOwn(monuments, b.landmark)) return false
  const c = offset(b.landmark, lat, lon),
    m = monuments[b.landmark]
  return (
    (b.originalH ?? b.h) === m.h &&
    b.label === m.name &&
    !b.base &&
    Math.hypot(c.x, c.y) < 240 &&
    b.points.length === 4 &&
    corners(c, m.yaw, m.w, m.d).every(
      (p, i) => Math.hypot(p.x - b.points[i].x, p.y - b.points[i].y) < 0.25,
    )
  )
}

export type Solid = {
  bottom: XY[]
  top: XY[]
  low: number
  high: number
  colour: number
  detail: boolean
}
const cache = new WeakMap<Block, Solid[]>()
/** One set of metre-scale solids feeds both the visible mesh and ground silhouette.
 * Sub-metre decorative bands are retained for display only. */
export function solids(b: Block): Solid[] {
  if (!b.landmark) return []
  const saved = cache.get(b)
  if (saved) return saved
  const m = monuments[b.landmark],
    center = buildingCentre(b),
    a = m.yaw,
    k = b.h / m.h,
    parts: Solid[] = []
  function block(
    x: number,
    y: number,
    width: number,
    depth: number,
    low: number,
    high: number,
    colour: number,
    detail = false,
  ) {
    const pts = corners(at(center, a, x, y), a, width, depth)
    parts.push({ bottom: pts, top: pts, low: low * k, high: high * k, colour, detail })
  }
  function column(
    x: number,
    y: number,
    r: number,
    rt: number,
    low: number,
    high: number,
    colour: number,
    detail = false,
    flute = false,
  ) {
    const base = at(center, a, x, y)
    const ring = (radius: number) =>
      Array.from({ length: flute ? 48 : 24 }, (_, i) => {
        const angle = (i * Math.PI) / (flute ? 24 : 12),
          size = radius * (flute && i % 2 ? 0.945 : 1)
        return at(base, a + angle, size, 0)
      })
    parts.push({ bottom: ring(r), top: ring(rt), low: low * k, high: high * k, colour, detail })
  }
  function cap(x: number, y: number, r: number, start: number, h: number, colour: number) {
    for (let j = 0; j < 6; j++) {
      const t = (j * Math.PI) / 12,
        u = ((j + 1) * Math.PI) / 12
      column(
        x,
        y,
        r * Math.cos(t),
        Math.max(0.025, r * Math.cos(u)),
        start + h * Math.sin(t),
        start + h * Math.sin(u),
        colour,
      )
    }
  }
  function arch(
    width: number,
    depth: number,
    opening: number,
    spring: number,
    rise: number,
    top: number,
    colour: number,
    cross = false,
  ) {
    // Matching section pairs preserve the curved underside of each arch.
    const half = (angle: number) => opening * 0.5 * Math.cos(angle)
    function pair(start: number, finish: number, low: number, high: number) {
      for (const sign of [-1, 1])
        for (const side of cross ? [-1, 1] : [0]) {
          const section = (outer: number) => {
            const span = width / 2 - outer
            const middle = (width / 2 + outer) / 2
            return corners(
              at(center, a, sign * middle, side * middle),
              a,
              span,
              cross ? span : depth,
            )
          }
          parts.push({
            bottom: section(start),
            top: section(finish),
            low: low * k,
            high: high * k,
            colour,
            detail: false,
          })
        }
    }
    pair(opening / 2, opening / 2, 0, spring)
    for (let j = 0; j < 14; j++) {
      const t = (j * Math.PI) / 28,
        u = ((j + 1) * Math.PI) / 28
      pair(half(t), half(u), spring + rise * Math.sin(t), spring + rise * Math.sin(u))
    }
    block(0, 0, width, depth, spring + rise, top, colour)
  }
  if (b.landmark === 'qutb') {
    const z = [0, 29, 44.5, 56.8, 65.3, 72.5],
      r = [7.16, 4.83, 3.6, 2.7, 2.02, 1.375]
    for (let i = 0; i < 5; i++) {
      const tone = [0xad5937, 0xbd7049, 0xa45334, 0xe6cdae, 0xcdac88][i]
      column(0, 0, r[i], r[i + 1], z[i], z[i + 1], tone, false, i < 3)
      const y = z[i + 1],
        radius = r[i + 1]
      column(0, 0, radius + 0.2, radius + (i === 4 ? 0.18 : 1.28), y - 1.9, y - 0.8, 0x773d27)
      column(
        0,
        0,
        radius + (i === 4 ? 0.18 : 1.28),
        radius + (i === 4 ? 0.18 : 1.28),
        y - 0.8,
        y,
        0xe1b280,
      )
      for (const t of [0.17, 0.28, 0.69, 0.8]) {
        const rr = r[i] + (r[i + 1] - r[i]) * t + 0.075,
          h = z[i] + (y - z[i]) * t
        column(0, 0, rr, rr, h, h + 0.24, 0x693422, true)
      }
    }
  } else if (b.landmark === 'char') {
    arch(20, 20, 11.7, 11.8, 7.3, 25.6, 0xd9bb8e, true)
    for (const z of [19.25, 24.8, 27.6]) block(0, 0, 21, 21, z, z + 0.62, 0xf2d6aa)
    block(0, 0, 19.6, 19.6, 25.4, 27.7, 0xcda87c)
    for (const side of [-1, 1]) {
      for (let j = -4; j <= 4; j++) {
        for (const z of [19.95, 25.6]) {
          block(j * 1.85, side * 10.03, 1.02, 0.22, z, z + (z < 22 ? 3.8 : 1.65), 0x594b3b, true)
          block(side * 10.03, j * 1.85, 0.22, 1.02, z, z + (z < 22 ? 3.8 : 1.65), 0x594b3b, true)
        }
      }
      for (const sign of [-1, 1]) {
        const x = side * 10,
          y = sign * 10
        column(x, y, 2.8, 2.19, 0, 28, 0xdbc196)
        column(x, y, 2.18, 1.57, 28, 50, 0xe1c79e)
        for (const z of [18.8, 25, 29, 36.8, 44.2, 49]) {
          const rr = z < 28 ? 3.15 : 2.7
          column(x, y, rr - 0.7, rr, z - 0.9, z, 0x9a7653)
          column(x, y, rr, rr, z, z + 0.66, 0xf0d3a1)
        }
        cap(x, y, 2.3, 49.7, 4.35, 0xdfc493)
        column(x, y, 0.43, 0.04, 54.05, 56, 0x957347)
      }
    }
  } else if (b.landmark === 'india') {
    arch(28, 15.6, 10.8, 19.4, 5.5, 30, 0xc18d64)
    for (const sign of [-1, 1]) {
      for (const face of [-1, 1]) {
        for (const x of [6.1, 12.65])
          block(x * sign, face * 8, 1.18, 0.95, 1.6, 26.9, 0xe0b28c, true)
        block(sign * 9.65, face * 8, 7.75, 0.85, 0, 2.5, 0x9d694c)
      }
    }
    for (const [w, d, y, top, col] of [
      [29.6, 17.4, 26.4, 27.9, 0x9b6343],
      [30.3, 18.1, 28, 28.8, 0xe3ba8d],
      [28.8, 16.7, 30, 35.4, 0xc38c62],
      [30.5, 18.6, 35.4, 36.5, 0x855434],
      [31, 19, 36.5, 37.3, 0xdaa676],
      [25, 15.6, 37.3, 39.6, 0xba825d],
      [21, 12, 39.6, 41, 0xd1a27d],
    ])
      block(0, 0, w, d, y, top, col)
    column(0, 0, 4.5, 5.4, 41, 42, 0x9c6541)
  } else {
    // Long facade runs northeast/southwest between the two flanking halls.
    arch(19.8, 17.5, 13.3, 10.2, 7.15, 21.8, 0xc09d68)
    for (const y of [18.8, 20.8, 21.6]) block(0, 0, 20.4, 18.1, y, y + 0.41, 0xe1c28c)
    block(0, 0, 19.4, 17.6, 21, 22, 0xac8247)
    cap(0, 0, 6.95, 22, 4, 0xb89a68)
    for (const sign of [-1, 1]) {
      const chamber = sign * 15.9
      block(chamber, 0, 12.4, 12.6, 0, 16.7, 0xb08a55)
      block(chamber, 0, 12.9, 13.15, 15.9, 16.45, 0x826341)
      block(chamber, 0, 12.8, 13, 16.65, 17.22, 0xe2c698)
      column(chamber, 0, 4.35, 4.33, 17.22, 17.8, 0xb69b75)
      cap(chamber, 0, 4.33, 17.8, 3.7, 0xdfcaab)
      for (const side of [-1, 1]) {
        const x = sign * 9.09,
          y = side * 8.3
        column(x, y, 1.46, 1.22, 0, 23.45, 0xc7ac7c)
        for (const h of [2.3, 10, 18.1, 21.1, 23])
          column(x, y, 1.65, 1.65, h, h + 0.32, 0x745339, true)
        cap(x, y, 1.36, 23.45, 1.7, 0xd1b47d)
        column(x, y, 0.2, 0.015, 25.15, 25.95, 0x937247, true)
        for (let i = 0; i < 7; i++) {
          const x = sign * (11.25 + i * 1.52)
          block(x, side * 6.33, 0.72, 0.23, 11.7, 14.45, 0x614c36, true)
          block(x, side * 6.38, 0.97, 0.14, 14.45, 14.77, 0xdabc88, true)
        }
        block(chamber, side * 6.37, 4.15, 0.21, 0, 7.7, 0x4f3928, true)
        block(chamber, side * 6.47, 4.65, 0.23, 7.7, 8.08, 0xd5b380, true)
        block(chamber, side * 6.47, 12.6, 0.27, 10.15, 10.55, 0xdebf84, true)
        block(sign * 7.02, side * 8.75, 0.63, 0.85, 0, 10.1, 0xe1c493, true)
      }
    }
  }
  cache.set(b, parts)
  return parts
}
