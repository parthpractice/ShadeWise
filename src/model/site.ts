import { inRange, validClock, type Clock } from './solar.ts'
export type Kind = 'tree' | 'building' | 'canopy'
export type Rect = { x: number; y: number; w: number; d: number }
export type Item = Rect & { id: number; kind: Kind; h: number; mount?: 'north' | 'south' }
export type Block = {
  points: { x: number; y: number }[]
  h: number
  base?: number
  floors?: number
  origin?: import('./heights.ts').HeightSource
  originalH?: number
  outline?: 'overture'
  landmark?: import('./landmarks.ts').LandmarkId
  tint?: string
  label?: string
}
export type Site = Clock & {
  width: number
  depth: number
  regions?: Zone[]
  protectedAreas?: Zone[]
  blocks?: Block[]
  zoneId?: string
}
export type Zone = Rect & { name: string }
export const names = { tree: 'Tree', building: 'Building', canopy: 'Canopy' }
export const limit = 64
export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
export const round = (x: number) => Math.round(x * 100) / 100
export const locations = [
  { name: 'Bengaluru schoolyard', lat: 12.9716, lon: 77.5946, offset: 5.5 },
  { name: 'London community park', lat: 51.5072, lon: -0.1276, offset: 1 },
  { name: 'Sydney playground', lat: -33.8688, lon: 151.2093, offset: 10 },
]
export function demo(i = 0) {
  const { lat, lon, offset } = locations[i]
  const site: Site = {
    lat,
    lon,
    offset,
    date: '2026-04-15',
    minute: 15 * 60 + 30,
    width: 48,
    depth: 30,
  }
  const baseline: Item[] = [
    { id: 1, kind: 'building', x: 8.5, y: 7.25, w: 13, d: 9.5, h: 8 },
    { id: 2, kind: 'tree', x: 20, y: 5, w: 7, d: 7, h: 7 },
    { id: 3, kind: 'tree', x: 6, y: 20, w: 8, d: 8, h: 7.5 },
    { id: 4, kind: 'tree', x: 11, y: 25, w: 6.5, d: 6.5, h: 6 },
    { id: 5, kind: 'tree', x: 43, y: 6, w: 7.5, d: 7.5, h: 8 },
    { id: 6, kind: 'tree', x: 42, y: 24.5, w: 7, d: 7, h: 6.5 },
    { id: 7, kind: 'tree', x: 35, y: 26, w: 6, d: 6, h: 6 },
  ]
  const proposal: Item[] = [
    ...baseline,
    { id: 8, kind: 'canopy', x: 16.5, y: 19.5, w: 8, d: 5, h: 3.2 },
  ]
  return { site, baseline, proposal }
}
export function zones(s: Site): Zone[] {
  if (s.regions?.length) return s.regions
  return [
    {
      name: 'Play court',
      x: s.width * 0.66,
      y: s.depth * 0.355,
      w: s.width * 0.32,
      d: s.depth * 0.46,
    },
    {
      name: 'Picnic lawn',
      x: s.width * 0.435,
      y: s.depth * 0.785,
      w: s.width * 0.29,
      d: s.depth * 0.27,
    },
  ]
}
export const bounds = (s: Site): Rect => ({
  x: s.width / 2,
  y: s.depth / 2,
  w: s.width,
  d: s.depth,
})
export const validSite = (s: Site) =>
  validClock(s) && inRange(s.width, 16, 300) && inRange(s.depth, 12, 300)
export const validItem = (a: Item, s: Site) =>
  Object.hasOwn(names, a.kind) &&
  (a.mount === undefined ||
    (a.kind === 'canopy' && (a.mount === 'north' || a.mount === 'south'))) &&
  Number.isSafeInteger(a.id) &&
  a.id > 0 &&
  inRange(a.h, 0.5, 250) &&
  inRange(a.w, 1, s.width) &&
  inRange(a.d, 1, s.depth) &&
  (a.kind !== 'tree' || a.w === a.d) &&
  inRange(a.x, a.w / 2 - 1e-8, s.width - a.w / 2 + 1e-8) &&
  inRange(a.y, a.d / 2 - 1e-8, s.depth - a.d / 2 + 1e-8)
export function fit(a: Item, s: Site): Item {
  const w = Math.min(a.w, s.width, a.kind === 'tree' ? s.depth : Infinity)
  const d = a.kind === 'tree' ? w : Math.min(a.d, s.depth)
  return {
    ...a,
    w,
    d,
    x: clamp(a.x, w / 2, s.width - w / 2),
    y: clamp(a.y, d / 2, s.depth - d / 2),
  }
}
export function createItem(kind: Kind, id: number, s: Site): Item {
  const [w, d, h] = { tree: [6, 6, 6], canopy: [6, 4, 3], building: [9, 6, 7] }[kind]
  return { kind, id, w, d, h, x: s.width / 2, y: s.depth / 2 }
}
export function numeric(value: string): number {
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim()) ? Number(value) : NaN
}
