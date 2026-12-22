import { campusLimits } from './clearance.ts'
import { parseProject, serializeProject, validZone, type Project } from './project.ts'
import { zones, type Item } from './site.ts'
import { inRange } from './solar.ts'

export const species = {
  neem: {
    label: 'Neem',
    crown: 8.4,
    height: 11,
    years: 14,
    care: 'Allow room for a broad crown. Budget for establishment watering and pruning.',
  },
  pongamia: {
    label: 'Pongamia',
    crown: 7,
    height: 9,
    years: 12,
    care: 'Include early weed control, watering and annual clearance checks.',
  },
  compact: {
    label: 'Compact ornamental',
    crown: 5,
    height: 6,
    years: 9,
    care: 'Check overhead clearance and allow for replacement of failed saplings.',
  },
} as const
export type Species = keyof typeof species
export type Use = { people: number; start: number; end: number; weight: number }
export type Inputs = {
  budget: number
  roof: number
  tree: number
  roofCare: number
  treeCare: number
  days: number
  goal: number
  focus: number
  horizon: number
  kind: Species
  clear: boolean
  cantilever?: boolean
  spread: number
  rate: number
  openMonths?: boolean[]
  uses: Use[]
}
export type AnnualView = {
  goal: import('./annual.ts').Objective
  cap: number
  month: number
  minute: number
  target: number
}
export type StudyFile = {
  annualView?: AnnualView
  project: Project
  settings: Inputs
  preview?: { mode: import('./impact.ts').Mode; age: number; minute: number }
}
export { overlaps } from './clearance.ts'
export function defaults(p: Project): Inputs {
  return {
    budget: 200000,
    roof: 112000,
    tree: 14500,
    roofCare: 3600,
    treeCare: 1250,
    days: 200,
    goal: 40,
    focus: -1,
    horizon: 5,
    kind: 'neem',
    clear: true,
    spread: 20,
    rate: 100,
    uses: zones(p.site).map(() => ({ people: 60, start: 540, end: 1020, weight: 1 })),
  }
}
export function school(): StudyFile {
  const building = (id: number, x: number, y: number, w: number, d: number, h: number): Item => ({
    id,
    x,
    y,
    w,
    d,
    h,
    kind: 'building',
  })
  const trees: Item[] = [
    [5, 6, 7],
    [5, 17, 6],
    [5, 31, 7],
    [6, 45, 7],
    [23, 48, 6],
    [30, 49, 6],
    [46, 48, 6],
    [67, 7, 7],
    [79, 6, 7],
    [79, 17, 7],
    [79, 39, 7],
    [70, 47, 6],
    [60, 15.5, 6],
    [21.5, 24, 5],
  ].map(([x, y, w], i) => ({ id: i + 5, x, y, w, d: w, h: w + 1, kind: 'tree' }))
  const baseline = [
    building(1, 29, 6.5, 36, 9, 10),
    building(2, 14, 29, 9, 25, 7),
    building(3, 60, 6.5, 11, 9, 5),
    building(4, 70, 36.5, 10, 9, 6),
    ...trees,
    building(19, 37, 42, 12, 8, 10),
  ]
  const project: Project = {
    version: 2,
    title: 'Nila Public School',
    place: 'Bengaluru, India · Synthetic campus',
    source: 'grid',
    baseline,
    proposal: baseline.map((i) => ({ ...i })),
    site: {
      lat: 12.9716,
      lon: 77.5946,
      zoneId: 'Asia/Kolkata',
      offset: 5.5,
      date: '2026-04-15',
      minute: 510,
      width: 84,
      depth: 54,
      protectedAreas: campusLimits(),
      regions: [
        { name: 'Assembly court', x: 34, y: 25, w: 24, d: 20 },
        { name: 'Lunch courtyard', x: 61, y: 22, w: 22, d: 14 },
        { name: 'Pickup queue', x: 54, y: 44, w: 18, d: 7 },
      ],
    },
  }
  const settings = defaults(project)
  settings.cantilever = true
  settings.focus = 0
  settings.uses = [
    { people: 240, start: 480, end: 570, weight: 1 },
    { people: 144, start: 720, end: 810, weight: 1.5 },
    { people: 72, start: 900, end: 990, weight: 2 },
  ]
  return { project, settings }
}
export function checkInputs(p: Project, c: Inputs) {
  const whole = (n: number, min: number, max: number) => Number.isInteger(n) && inRange(n, min, max)
  const areas = zones(p.site)
  const limits = p.site.protectedAreas
  if (
    limits !== undefined &&
    (!Array.isArray(limits) ||
      limits.length > 24 ||
      !limits.every((z) => z && validZone(z, p.site)))
  )
    throw Error('Keep each exclusion rectangle inside the site.')
  if (
    !c ||
    typeof c.clear !== 'boolean' ||
    (c.cantilever !== undefined && typeof c.cantilever !== 'boolean') ||
    (c.openMonths !== undefined &&
      (!Array.isArray(c.openMonths) ||
        c.openMonths.length !== 12 ||
        Array.from(c.openMonths).some((v) => typeof v !== 'boolean') ||
        !c.openMonths.some(Boolean))) ||
    !Array.isArray(c.uses) ||
    c.uses.length !== areas.length ||
    typeof c.kind !== 'string' ||
    !Object.hasOwn(species, c.kind) ||
    !whole(c.budget, 0, 100000000) ||
    ![c.tree, c.roof].every((n) => whole(n, 1, 10000000)) ||
    ![c.treeCare, c.roofCare].every((n) => whole(n, 0, 1000000)) ||
    !whole(c.days, 1, 365) ||
    !whole(c.goal, 1, 100) ||
    !whole(c.focus, -1, areas.length - 1) ||
    !whole(c.horizon, 0, 15) ||
    !whole(c.spread, 0, 50) ||
    !whole(c.rate, 50, 150)
  )
    throw Error('Check the budget, prices, goal and growth settings.')
  if (c.openMonths) {
    const year = Number(p.site.date.slice(0, 4))
    const available = c.openMonths.reduce(
      (n, open, i) => n + (open ? new Date(Date.UTC(year, i + 1, 0)).getUTCDate() : 0),
      0,
    )
    if (c.days > available)
      throw Error('Reduce use days to ' + available + ' or fewer, or select more active months.')
  }
  for (const u of c.uses)
    if (
      !u ||
      !whole(u.people, 0, 10000) ||
      !whole(u.start, 0, 1410) ||
      !whole(u.end, 30, 1440) ||
      u.start % 30 ||
      u.end % 30 ||
      u.start >= u.end ||
      ![1, 1.5, 2, 3].includes(u.weight)
    )
      throw Error('Use non-negative attendance and a later end time in every row.')
  if (!c.uses.some((u) => u.people)) throw Error('Enter attendance for at least one zone.')
  if (c.focus >= 0 && !c.uses[c.focus].people) throw Error('The priority zone needs attendance.')
}
export function stringifyStudy(study: StudyFile) {
  checkInputs(study.project, study.settings)
  return JSON.stringify({
    format: 'ShadeWise-Impact-1',
    project: JSON.parse(serializeProject(study.project)),
    settings: study.settings,
    preview: study.preview,
    annualView: study.annualView,
  })
}
export function parseStudy(text: string): StudyFile {
  if (text.length > 12500000) throw Error('File too large.')
  const raw = JSON.parse(text)
  if (raw?.format !== 'ShadeWise-Impact-1') throw Error('Select a ShadeWise Impact study.')
  const project = parseProject(JSON.stringify(raw.project))
  checkInputs(project, raw.settings)
  const preview = raw.preview
  if (
    preview !== undefined &&
    (!preview ||
      !['people', 'equal', 'tree', 'canopy'].includes(preview.mode) ||
      !Number.isInteger(preview.age) ||
      !inRange(preview.age, 0, 15) ||
      !Number.isInteger(preview.minute) ||
      !inRange(preview.minute, 0, 1439))
  )
    throw Error('Invalid preview.')
  const a = raw.annualView
  if (
    a !== undefined &&
    (!a ||
      !['volume', 'equity', 'priority', 'floor'].includes(a.goal) ||
      !Number.isInteger(a.cap) ||
      !inRange(a.cap, 0, 100000000) ||
      !Number.isInteger(a.minute) ||
      !inRange(a.minute, 0, 1439) ||
      !Number.isInteger(a.month) ||
      !inRange(a.month, 0, 11) ||
      !Number.isInteger(a.target) ||
      !inRange(a.target, 1, 9999999999))
  )
    throw Error('Invalid annual view.')
  return {
    project,
    settings: raw.settings,
    ...(preview ? { preview } : {}),
    ...(a
      ? {
          annualView: {
            goal: a.goal,
            cap: a.cap,
            month: a.month,
            minute: a.minute,
            target: a.target,
          },
        }
      : {}),
  }
}
// Illustrative, bounded growth assumptions. Only new trees age. Existing trees stay fixed.
export function mature(a: Item, c: Inputs, year: number): Item {
  if (a.kind !== 'tree') return a
  const preset = species[c.kind]
  const factor = Math.min(1, (Math.max(0, year) * c.rate) / 100 / preset.years)
  const w = 2 + (preset.crown - 2) * factor
  return { ...a, w, d: w, h: 2.5 + (preset.height - 2.5) * factor }
}
export function finance(items: Item[], c: Inputs) {
  const trees = items.filter((a) => a.kind === 'tree').length,
    roofs = items.filter((a) => a.kind === 'canopy').length
  const upfront = trees * c.tree + roofs * c.roof,
    annual = trees * c.treeCare + roofs * c.roofCare
  return {
    trees,
    roofs,
    upfront,
    annual,
    five: upfront + 5 * annual,
    ten: upfront + 10 * annual,
    balance: c.budget - upfront,
  }
}
