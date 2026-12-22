import {
  checkInputs,
  finance,
  mature,
  overlaps,
  species,
  type Inputs,
  type StudyFile,
} from './impactConfig.ts'
import { coverage, corners, contextShadows, shadow, type Polygon } from './geometry.ts'
import { permitted } from './clearance.ts'
import { intervalSun, type Sun } from './solar.ts'
import { limit, round, zones, type Site, type Item } from './site.ts'
import { origin } from './heights.ts'
import { solids } from './landmarks.ts'

export const modes = ['people', 'equal', 'canopy', 'tree'] as const
export type Mode = (typeof modes)[number]
export const labels = {
  people: 'People first',
  equal: 'Equal zones',
  canopy: 'Canopies only',
  tree: 'Trees only',
}
const cols = 40,
  rows = 28,
  n = cols * rows
type Slot = {
  zone: number
  minute: number
  sun: Sun
  weight: number
  ground: number
  base: number
  mask: Uint8Array
}
export function scaled(study: StudyFile, factor = 1) {
  const { site, proposal, context } = study.project
  const items = proposal.map((a) => (a.kind === 'building' ? { ...a, h: a.h * factor } : a))
  const blocks =
    context === false
      ? undefined
      : site.blocks?.map((b) =>
          ['published', 'entered', 'osm'].includes(origin(b))
            ? b
            : { ...b, h: Math.max(b.base ?? 0, b.h * factor) },
        )
  return { items, site: { ...site, blocks } }
}
function basePolys(s: Site, items: Item[]) {
  const polys = items.filter((a) => a.kind === 'building').map(corners)
  for (const b of s.blocks ?? []) {
    if (b.base) continue
    const rings = b.landmark
      ? solids(b)
          .filter((a) => !a.low)
          .map((a) => a.bottom)
      : [b.points]
    for (const ring of rings)
      polys.push(ring.map((p) => ({ x: p.x + s.width / 2, y: p.y + s.depth / 2 })))
  }
  return polys
}
function raster(polys: Polygon[], z: ReturnType<typeof zones>[number]) {
  const mask = new Uint8Array(n)
  coverage(polys, z, cols, rows, mask)
  return mask
}
export const stepMinutes = 5
export function frames(study: StudyFile, factor = 1, step: 1 | 5 = stepMinutes) {
  if (step !== 1 && step !== 5) throw Error('Use one or five minute intervals.')
  const { settings: c } = study,
    { site: s, items } = scaled(study, factor)
  const areas = zones(s),
    bases = basePolys(s, items),
    slots: Slot[] = []
  const cached = new Map<number, { sun: Sun; polys: Polygon[] }>()
  areas.forEach((z, i) => {
    const u = c.uses[i]
    if (!u.people) return
    const ground = n - raster(bases, z).reduce((a, b) => a + b, 0)
    if (!ground) return
    for (let minute = u.start; minute < u.end; minute += step) {
      const sun = intervalSun({ ...s, minute }, step)
      if (!sun.light) continue
      if (!cached.has(minute))
        cached.set(minute, {
          sun,
          polys: [...bases, ...contextShadows(s, sun), ...items.map((a) => shadow(a, sun, s))],
        })
      const mask = raster(cached.get(minute)!.polys, z)
      const base = mask.reduce((a, b) => a + b, 0) - (n - ground)
      slots.push({
        zone: i,
        minute,
        sun,
        weight: u.people * u.weight * (c.focus === i ? 3 : 1),
        ground,
        base,
        mask,
      })
    }
  })
  return { slots, site: s, areas, items, hours: step / 60 }
}
type Grid = ReturnType<typeof frames>
function newCells(a: Item, f: Slot, grid: Grid) {
  const z = grid.areas[f.zone],
    poly = shadow(a, f.sun, grid.site)
  if (
    !poly.length ||
    poly.every((p) => p.x < z.x - z.w / 2) ||
    poly.every((p) => p.x > z.x + z.w / 2) ||
    poly.every((p) => p.y < z.y - z.d / 2) ||
    poly.every((p) => p.y > z.y + z.d / 2)
  )
    return []
  const mask = raster([poly], z),
    cells: number[] = []
  for (let j = 0; j < n; j++) if (mask[j] && !f.mask[j]) cells.push(j)
  return cells
}
const emptyCells = new Uint16Array(0)
export function options(grid: Grid, c: Inputs) {
  const { site: s, items, areas, slots } = grid
  const buildings = (s.blocks ?? []).map((b) => {
    const xs = b.points.map((p) => p.x),
      ys = b.points.map((p) => p.y)
    return {
      x: s.width / 2 + (Math.min(...xs) + Math.max(...xs)) / 2,
      y: s.depth / 2 + (Math.min(...ys) + Math.max(...ys)) / 2,
      w: Math.max(...xs) - Math.min(...xs),
      d: Math.max(...ys) - Math.min(...ys),
    }
  })
  const candidates = []
  const points: number[][] = []
  // Bound the candidate pool for long multi-zone timetables. Use timetable
  // length, never daylight length, to keep indexing identical across months.
  const dense = c.uses.reduce((n, u) => n + (u.people ? u.end - u.start : 0), 0) <= 1200
  // Add perimeter candidates on both sides of each activity. Never rely on
  // zone-centre heuristics to satisfy the actual exclusion masks.
  for (const z of areas) {
    points.push([z.x, z.y])
    if (dense)
      for (const side of [-1, 1])
        for (const dx of [-5, -2, 0, 2, 5])
          points.push(
            [z.x + dx, z.y + side * (z.d / 2 - 3)],
            [z.x + dx, z.y + side * (z.d / 2 - 2)],
          )
    if (dense)
      for (const v of [-0.4, -0.2, 0, 0.2, 0.4])
        for (const side of [-1, 1]) {
          for (const a of [2.6, 3.6]) {
            points.push(
              [z.x + v * z.w, z.y + side * (z.d / 2 + a)],
              [z.x + side * (z.w / 2 + a), z.y + v * z.d],
            )
          }
        }
    for (const sign of [-1, 1]) {
      for (const t of dense ? [-0.33, 0, 0.33] : [0]) {
        for (const gap of [c.clear ? 1.5 : 1, 4, 6]) {
          points.push(
            [z.x + sign * (z.w / 2 + gap), z.y + t * z.d],
            [z.x + t * z.w, z.y + sign * (z.d / 2 + gap)],
          )
        }
      }
    }
  }
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 9; i++) points.push([((i + 0.5) * s.width) / 9, ((j + 0.5) * s.depth) / 6])
  for (const kind of ['canopy', 'tree'] as const) {
    const price = kind === 'tree' ? c.tree : c.roof
    if (price > c.budget) continue
    const seen = new Set<string>()
    for (const [x, y] of points) {
      const item: Item = {
        kind,
        id: 1,
        x: round(x),
        y: round(y),
        w: kind === 'tree' ? 2 : 12,
        d: kind === 'tree' ? 2 : 8,
        h: kind === 'tree' ? 2.5 : 4,
      }
      const key = item.x + '/' + item.y
      if (seen.has(key)) continue
      if (!permitted(item, s, c.clear)) {
        if (kind !== 'canopy' || !c.cantilever) continue
        const edge = (['north', 'south'] as const).find((mount) =>
          permitted({ ...item, mount }, s, c.clear),
        )
        if (!edge) continue
        item.mount = edge
      }
      seen.add(key)
      const w = species[c.kind].crown
      const space = kind === 'tree' ? { ...item, w, d: w } : item
      if (
        space.x < space.w / 2 ||
        space.x > s.width - space.w / 2 ||
        space.y < space.d / 2 ||
        space.y > s.depth - space.d / 2 ||
        items.some((a) => overlaps(a, space)) ||
        buildings.some((b) => overlaps(b, space))
      )
        continue
      const grown = mature(item, c, c.horizon)
      const hits = slots.map((f) => {
        const cells = newCells(grown, f, grid)
        return cells.length ? Uint16Array.from(cells) : emptyCells
      })
      candidates.push({ item, price, space, hits })
    }
  }
  return candidates
}
type Option = ReturnType<typeof options>[number]
function nextId(items: Item[]) {
  let id = 1
  while (items.some((a) => a.id === id)) id++
  return id
}
// Greedy portfolios with two deterministic ranking rules. Exact ties keep lattice order.
export function pick(
  grid: Grid,
  c: Inputs,
  pool: Option[],
  mode: Mode | 'volume' | 'fair',
  value: boolean,
) {
  const selected: Option[] = [],
    items: Item[] = []
  const used = grid.slots.map(() => new Uint8Array(n))
  const gains = grid.slots.map(() => 0)
  const samples = grid.areas.map((_, i) => grid.slots.filter((f) => f.zone === i).length)
  let budget = c.budget,
    total = 0
  while (items.length < Math.min(8, limit - grid.items.length)) {
    let best: Option | undefined,
      score = 0,
      raw = 0
    // The fairness pass scores the change in capped zone attainment, including
    // the floor. Omit zones with no usable daylight. Each has one vote.
    const served = grid.areas.map(() => 0)
    if (mode === 'fair')
      grid.slots.forEach((f, i) => {
        served[f.zone] += (f.base + gains[i]) / f.ground / samples[f.zone]
      })
    const attainment = (delta: number[]) => {
      const ratios = served
        .map((v, i) => Math.min(1, ((v + delta[i]) * 100) / c.goal))
        .filter((_, i) => samples[i])
      return ratios.length
        ? Math.min(...ratios) + ratios.reduce((a, b) => a + b, 0) / ratios.length
        : 0
    }
    const current = mode === 'fair' ? attainment(served.map(() => 0)) : 0
    for (const opt of pool) {
      if (
        opt.price > budget ||
        ((mode === 'tree' || mode === 'canopy') && opt.item.kind !== mode) ||
        selected.some((a) => overlaps(a.space, opt.space))
      )
        continue
      let extra = 0
      const delta = mode === 'fair' ? served.map(() => 0) : null
      opt.hits.forEach((cells, i) => {
        if (!cells.length) return
        let add = 0
        for (const j of cells) if (!used[i][j]) add++
        const f = grid.slots[i]
        if (delta) {
          delta[f.zone] += add / f.ground / samples[f.zone]
          return
        }
        const gap = Math.max(0, (c.goal / 100) * f.ground - f.base - gains[i])
        extra +=
          mode === 'volume'
            ? (add * c.uses[f.zone].people) / f.ground
            : mode === 'equal'
              ? add / f.ground / samples[f.zone]
              : ((add + Math.min(gap, add)) * f.weight) / f.ground
      })
      if (delta) extra = attainment(delta) - current
      const rank = value ? extra / opt.price : extra
      if (rank > score + 1e-12) {
        best = opt
        score = rank
        raw = extra
      }
    }
    if (!best) break
    best.hits.forEach((cells, i) => {
      for (const j of cells)
        if (!used[i][j]) {
          used[i][j] = 1
          gains[i]++
        }
    })
    items.push({ ...best.item, id: nextId([...grid.items, ...items]) })
    selected.push(best)
    budget -= best.price
    total += raw
  }
  return { items, total }
}
function choose(grid: Grid, c: Inputs, pool: Option[], mode: Mode) {
  const a = pick(grid, c, pool, mode, false),
    b = pick(grid, c, pool, mode, true)
  return b.total > a.total + 1e-9 ||
    (Math.abs(a.total - b.total) < 1e-9 &&
      finance(b.items, c).upfront < finance(a.items, c).upfront)
    ? b.items
    : a.items
}
// Use cached candidate masks for repeated annual comparisons. A cell shared
// by several objects contributes once, in exactly the same grid as the daily report.
export function evaluate(grid: Grid, c: Inputs, plan: Item[], year: number, cached?: Option[]) {
  const grown = plan.map((a) => mature(a, c, year))
  const seen = new Uint16Array(n)
  const readings = grid.slots.map((f, i) => {
    let count = 0
    for (let k = 0; k < grown.length; k++) {
      const cells = cached ? cached[k].hits[i] : newCells(grown[k], f, grid)
      for (const j of cells)
        if (seen[j] !== i + 1) {
          seen[j] = i + 1
          count++
        }
    }
    return {
      minute: f.minute,
      zone: f.zone,
      before: f.base / f.ground,
      after: (f.base + count) / f.ground,
      added: count / f.ground,
      area: (count / n) * grid.areas[f.zone].w * grid.areas[f.zone].d,
    }
  })
  const byZone = grid.areas.map((z, i) => {
    const rows = readings.filter((r) => r.zone === i)
    const average = (k: 'before' | 'after') =>
      rows.reduce((a, b) => a + b[k], 0) / (rows.length || 1)
    const before = average('before'),
      after = average('after'),
      u = c.uses[i]
    return {
      name: z.name,
      before,
      after,
      count: rows.length,
      meets: rows.filter((r) => r.after * 100 >= c.goal).length,
      people: (after - before) * u.people * rows.length * grid.hours,
      area: rows.reduce((v, r) => v + r.area * grid.hours, 0),
    }
  })
  const people = byZone.reduce((a, b) => a + b.people, 0),
    area = byZone.reduce((a, b) => a + b.area, 0)
  return { year, byZone, people, area, readings, grown }
}
export type ImpactResult = ReturnType<typeof evaluate>
export function optimise(study: StudyFile, factor = 1) {
  const { settings: c } = study
  checkInputs(study.project, c)
  const grid = frames(study, factor),
    pool = options(grid, c)
  const plans = modes.map((mode) => {
    const items = choose(grid, c, pool, mode)
    return { mode, items, cost: finance(items, c), result: evaluate(grid, c, items, c.horizon) }
  })
  return {
    plans,
    tested: pool.length,
    slots: grid.slots.length,
    at: (items: Item[], year: number) => evaluate(grid, c, items, year),
  }
}
export type Portfolio = ReturnType<typeof optimise>['plans'][number]
export function keyOf(items: Item[]) {
  return items
    .map((a) => [a.kind + (a.mount ?? ''), a.x, a.y].join('/'))
    .sort()
    .join(';')
}
export function sensitivity(study: StudyFile, plan: Portfolio) {
  const c = study.settings
  return [-1, 0, 1].map((sign) => {
    const factor = 1 + (sign * c.spread) / 100
    const run = optimise(study, factor)
    const winner = run.plans.find((p) => p.mode === plan.mode)!
    return {
      factor,
      fixed: run.at(plan.items, c.horizon).people,
      alternative: winner.result.people,
      changed: keyOf(winner.items) !== keyOf(plan.items),
    }
  })
}
export function asProject(study: StudyFile, result: ImpactResult, minute: number) {
  const p = study.project
  return {
    ...p,
    title: (p.title + ' · +' + result.year + 'y').slice(0, 80),
    site: { ...p.site, minute },
    baseline: p.proposal,
    proposal: [...p.proposal, ...result.grown],
  }
}
