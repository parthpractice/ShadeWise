import { campusLimits } from './clearance.ts'
import {
  bounds,
  fit,
  limit,
  round,
  validItem,
  validSite,
  zones,
  type Site,
  type Item,
  type Zone,
  type Block,
} from './site.ts'
import { supportsHeight } from './heights.ts'
import { validLandmark } from './landmarks.ts'
import { inRange, sunAt, intervalSun } from './solar.ts'
import { contextShadows, coverage, shadow, corners } from './geometry.ts'

export type Surface = { image: string; span: number; depth: number }
/** Imagery is session-only. Project files retain the alternative street layer and footprints. */
export function serializeProject(project: Project) {
  return JSON.stringify({ ...project, satellite: undefined })
}
export type Project = {
  satellite?: import('./atlas.ts').Imagery
  version: 2
  context?: boolean
  title: string
  place: string
  site: Site
  baseline: Item[]
  proposal: Item[]
  source: 'boston' | 'world' | 'photo' | 'grid'
  surface?: Surface
}
export const groundWidth = 451.84628323788365
export const plazaLocation = { lat: 42.360431, lon: -71.05919 }
export function plaza(): Project {
  // Coordinates digitised on the public MassGIS 2025 reference. Heights are design assumptions.
  const m = groundWidth / 1024
  const mass = (h: number, points: number[][]): Block => ({
    h,
    points: points.map(([x, y]) => ({ x: round((x - 327) * m), y: round((y - 548) * m) })),
  })
  const blocks = [
    mass(31, [
      [458, 473],
      [626, 453],
      [653, 675],
      [479, 694],
    ]),
    mass(24, [
      [220, 310],
      [475, 140],
      [530, 224],
      [276, 391],
    ]),
    mass(16, [
      [95, 320],
      [182, 267],
      [248, 411],
      [158, 467],
    ]),
    mass(7, [
      [256, 753],
      [328, 643],
      [383, 689],
      [309, 800],
    ]),
    mass(30, [
      [0, 404],
      [126, 538],
      [83, 601],
      [-39, 491],
    ]),
    mass(29, [
      [274, 801],
      [303, 763],
      [449, 826],
      [427, 884],
    ]),
    mass(34, [
      [463, 753],
      [550, 761],
      [522, 917],
      [430, 906],
    ]),
    mass(19, [
      [603, 760],
      [658, 758],
      [682, 877],
      [635, 877],
    ]),
    mass(27, [
      [537, 55],
      [669, -23],
      [762, 120],
      [641, 222],
    ]),
    mass(22, [
      [697, 225],
      [791, 162],
      [842, 275],
      [751, 345],
    ]),
  ]
  const regions = [
    { name: 'Civic terrace', x: 37, y: 21, w: 34, d: 20 },
    { name: 'Event plaza', x: 64, y: 48, w: 35, d: 21 },
  ]
  const site: Site = {
    ...plazaLocation,
    width: 92,
    depth: 68,
    date: '2026-06-21',
    minute: 990,
    offset: -4,
    zoneId: 'America/New_York',
    blocks,
    regions,
  }
  const tree = (id: number, x: number, y: number, w: number, h: number): Item => ({
    kind: 'tree',
    id,
    x,
    y,
    w,
    d: w,
    h,
  })
  const baseline: Item[] = [
    tree(1, 10, 11, 13, 12),
    tree(2, 9, 26, 12, 10),
    tree(3, 11, 41, 14, 13),
    tree(4, 16, 55, 12, 11),
    tree(5, 26, 59, 11, 10),
    tree(6, 43, 7, 11, 11),
    tree(7, 55, 8, 12, 12),
    tree(8, 82, 20, 13, 12),
    { kind: 'building', id: 9, x: 28, y: 35, w: 15, d: 10, h: 7 },
  ]
  return {
    version: 2,
    title: 'City Hall Plaza',
    place: 'Boston, Massachusetts, US',
    source: 'boston',
    site,
    baseline,
    proposal: [
      ...baseline,
      { kind: 'canopy', id: 10, x: 28, y: 18, w: 18, d: 13, h: 5.5 },
      { kind: 'canopy', id: 11, x: 50, y: 48, w: 18, d: 13, h: 5 },
      tree(12, 72, 30, 11, 10),
      tree(13, 36, 55, 10, 9),
      tree(14, 65, 58, 11, 11),
    ],
  }
}

/** Offset for local midday on a date. We keep one offset per study day. */
export function offsetOn(date: string, zone: string) {
  try {
    const now = new Date(date + 'T12:00:00Z')
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: zone, timeZoneName: 'longOffset' })
    const tag = f.formatToParts(now).find((p) => p.type === 'timeZoneName')?.value
    if (tag === 'GMT') return 0
    const parts = /^GMT([+-])(\d\d):(\d\d)$/.exec(tag ?? '')
    if (!parts) return undefined
    const n = (parts[1] === '-' ? -1 : 1) * (Number(parts[2]) + Number(parts[3]) / 60)
    return inRange(n, -12, 14) && Number.isInteger(n * 4) ? n : undefined
  } catch {
    return undefined
  }
}
export function resize(p: Project, s: Site): Project {
  const rx = s.width / p.site.width,
    ry = s.depth / p.site.depth
  const regions = zones(p.site).map((z) => ({
    ...z,
    x: z.x * rx,
    y: z.y * ry,
    w: z.w * rx,
    d: z.d * ry,
  }))
  const adjust = (a: Item) => fit({ ...a, x: round(a.x * rx), y: round(a.y * ry) }, s)
  return {
    ...p,
    site: {
      ...s,
      regions,
      protectedAreas: p.site.protectedAreas?.map((z) => ({
        ...z,
        x: z.x * rx,
        y: z.y * ry,
        w: z.w * rx,
        d: z.d * ry,
      })),
    },
    proposal: p.proposal.map(adjust),
    baseline: p.baseline.map(adjust),
  }
}
export function validZone(z: Zone, s: Site) {
  return (
    typeof z.name === 'string' &&
    z.name.trim().length > 0 &&
    z.name.length <= 42 &&
    inRange(z.w, 0.1, s.width) &&
    inRange(z.d, 0.1, s.depth) &&
    inRange(z.x, z.w / 2 - 1e-6, s.width - z.w / 2 + 1e-6) &&
    inRange(z.y, z.d / 2 - 1e-6, s.depth - z.d / 2 + 1e-6)
  )
}
const isText = (s: unknown, max: number) =>
  typeof s === 'string' &&
  !!s.trim() &&
  s.length <= max &&
  Array.from(s).every((ch) => ch.charCodeAt(0) >= 32)
/** Limit all imported inputs including object counts, coordinates, polygon complexity and raster type. */
export function parseProject(text: string): Project {
  try {
    if (text.length > 12000000) throw Error()
    const p = JSON.parse(text) as Project
    const s = p.site
    if (
      p.version !== 2 ||
      p.satellite !== undefined ||
      (p.context !== undefined && typeof p.context !== 'boolean') ||
      !validSite(s) ||
      typeof s.date !== 'string' ||
      !isText(p.title, 80) ||
      !isText(p.place, 140) ||
      !['boston', 'world', 'photo', 'grid'].includes(p.source)
    )
      throw Error()
    if (
      s.zoneId !== undefined &&
      (!isText(s.zoneId, 80) || offsetOn(s.date, s.zoneId) === undefined)
    )
      throw Error()
    if (
      !Array.isArray(s.regions) ||
      !s.regions.length ||
      s.regions.length > 8 ||
      !s.regions.every((z) => validZone(z, s)) ||
      (s.protectedAreas !== undefined &&
        (!Array.isArray(s.protectedAreas) ||
          s.protectedAreas.length > 24 ||
          !s.protectedAreas.every((z) => z && validZone(z, s))))
    )
      throw Error()
    if (
      p.source === 'grid' &&
      p.place === 'Bengaluru, India · Synthetic campus' &&
      s.width === 84 &&
      s.depth === 54
    ) {
      const fixed = campusLimits()
      const extras = (s.protectedAreas ?? []).filter(
        (r) => !fixed.some((z) => r.x === z.x && r.y === z.y && r.w === z.w && r.d === z.d),
      )
      if (extras.length + fixed.length > 24) throw Error()
      s.protectedAreas = [...fixed, ...extras]
    }
    if (p.source === 'boston' && (s.lat !== plazaLocation.lat || s.lon !== plazaLocation.lon))
      throw Error()
    for (const items of [p.baseline, p.proposal]) {
      if (
        !Array.isArray(items) ||
        items.length > limit ||
        new Set(items.map((a) => a.id)).size !== items.length ||
        !items.every((a) => typeof a.kind === 'string' && a.id < 10000000 && validItem(a, s))
      )
        throw Error()
    }
    if (
      s.blocks !== undefined &&
      (!Array.isArray(s.blocks) ||
        s.blocks.length > 260 ||
        s.blocks.filter((b) => b.landmark !== undefined).length > 1 ||
        !s.blocks.every(
          (b) =>
            inRange(b.h, 1, 900) &&
            Array.isArray(b.points) &&
            inRange(b.points.length, 3, 160) &&
            b.points.every((pt) => inRange(pt.x, -3500, 3500) && inRange(pt.y, -3500, 3500)) &&
            supportsHeight(b) &&
            validLandmark(b, s.lat, s.lon),
        ))
    )
      throw Error()
    if ((p.source === 'world' || p.source === 'photo') !== !!p.surface) throw Error()
    if (
      p.surface &&
      (!inRange(p.surface.span, 1, 10000) ||
        !inRange(p.surface.depth, 1, 10000) ||
        typeof p.surface.image !== 'string' ||
        !/^data:image\/(webp|jpeg|png);base64,[a-zA-Z0-9+/]+={0,2}$/.test(p.surface.image))
    )
      throw Error()
    return p
  } catch {
    throw new Error(
      'Invalid or incompatible ShadeWise project. Open a version 2 JSON file under 12 MB.',
    )
  }
}

/** One cell per ground sample. Overlapping objects contribute once per half hour. */
export function exposure(items: Item[], site: Site) {
  const w = 180,
    h = 128,
    cells = new Uint8Array(w * h)
  let samples = 0
  for (let minute = 540; minute < 1020; minute += 30) {
    const sun = intervalSun({ ...site, minute }, 30)
    if (!sun.light) continue
    samples++
    coverage(
      [...contextShadows(site, sun), ...items.map((a) => shadow(a, sun, site))],
      bounds(site),
      w,
      h,
      cells,
    )
  }
  return { w, h, cells, samples }
}
export type Sample = { minute: number; elevation: number; base: number | null; plan: number | null }
export function dayProfile(p: Project): Sample[] {
  const { site: s } = p
  return Array.from({ length: 48 }, (_, i) => {
    const minute = i * 30 + 15,
      sun = sunAt({ ...s, minute })
    const context = contextShadows(s, sun)
    const union = (items: Item[]) =>
      sun.light
        ? coverage([...context, ...items.map((a) => shadow(a, sun, s))], bounds(s), 144, 96)
        : null
    return { minute, elevation: sun.elevation, base: union(p.baseline), plan: union(p.proposal) }
  })
}
export function summary(data: Sample[]) {
  const usable = data.filter((v) => v.minute >= 540 && v.minute < 1020 && v.plan !== null)
  if (!usable.length) return null
  return {
    count: usable.length,
    plan: usable.reduce((v, s) => v + s.plan!, 0) / usable.length,
    base: usable.reduce((v, s) => v + s.base!, 0) / usable.length,
  }
}
export function csv(rows: Sample[], p: Project) {
  return [
    'local_date,local_time,utc_offset_hours,solar_elevation_deg,baseline_shade_pct,proposed_shade_pct,change_m2',
    ...rows.map((r) =>
      [
        p.site.date,
        String(Math.floor(r.minute / 60)).padStart(2, '0') +
          ':' +
          String(r.minute % 60).padStart(2, '0'),
        p.site.offset,
        r.elevation.toFixed(2),
        r.base === null ? '' : (r.base * 100).toFixed(2),
        r.plan === null ? '' : (r.plan * 100).toFixed(2),
        r.plan === null ? '' : ((r.plan - r.base!) * p.site.width * p.site.depth).toFixed(1),
      ].join(','),
    ),
  ].join('\r\n')
}
export function translate(lat: number, lon: number, east: number, south: number) {
  const scale = 40075016.68557849 / 360
  return {
    lat: lat - south / scale,
    lon:
      ((((lon + east / scale / Math.max(1e-8, Math.cos((lat * Math.PI) / 180)) + 540) % 360) +
        360) %
        360) -
      180,
  }
}
export function geojson(p: Project) {
  const s = p.site
  if (Math.abs(s.lat) > 85)
    throw Error('GeoJSON export supports study centres within 85° latitude.')
  function feature(z: Zone | Item, layer: string) {
    const ring = corners(z)
      .reverse()
      .map((pt) => {
        const pos = translate(s.lat, s.lon, pt.x - s.width / 2, pt.y - s.depth / 2)
        return [pos.lon, pos.lat]
      })
    if (Math.max(...ring.map((pt) => pt[0])) - Math.min(...ring.map((pt) => pt[0])) > 180)
      throw Error('GeoJSON export cannot split a site at the date line.')
    return {
      type: 'Feature',
      properties: {
        layer,
        ...('name' in z
          ? { name: z.name }
          : {
              id: z.id,
              kind: z.kind,
              height_m: z.h,
              shape: z.kind === 'tree' ? 'crown bounds' : 'footprint',
            }),
      },
      geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] },
    }
  }
  return {
    type: 'FeatureCollection',
    features: [
      feature({ ...bounds(s), name: p.title }, 'site'),
      ...zones(s).map((z) => feature(z, 'zone')),
      ...(s.protectedAreas ?? []).map((z) => feature(z, 'exclusion')),
      ...p.baseline.map((a) => feature(a, 'baseline')),
      ...p.proposal.map((a) => feature(a, 'proposal')),
    ],
  }
}
