import { checkInputs, finance, type StudyFile } from './impactConfig.ts'
import { stepMinutes, evaluate, frames, keyOf, modes, optimise, options, pick } from './impact.ts'
import { offsetOn } from './project.ts'
import type { Item } from './site.ts'

export const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]
export const objectives = {
  volume: 'Most hours',
  equity: 'Shade equity',
  floor: 'Weakest month',
  priority: 'Priority hours',
} as const
export type Objective = keyof typeof objectives
export function monthStudy(study: StudyFile, month: number): StudyFile {
  if (!Number.isInteger(month) || month < 0 || month > 11) throw Error('Invalid month.')
  const p = study.project,
    s = p.site
  const date = s.date.slice(0, 4) + '-' + String(month + 1).padStart(2, '0') + '-15'
  const offset = s.zoneId ? offsetOn(date, s.zoneId) : s.offset
  if (offset === undefined) throw Error('Check the local time zone.')
  return { ...study, project: { ...p, site: { ...s, date, offset } } }
}
// A local planning metric. Equal voice per eligible zone, with a second
// half of the score reserved for the least-served zone. 0.4 means 40% shade.
export function equityIndex(fractions: (number | null)[], target: number) {
  if (!Number.isFinite(target) || target <= 0 || target > 1) throw Error('Invalid shade target.')
  const ratios: number[] = []
  for (const value of fractions) {
    if (value === null) continue
    if (!Number.isFinite(value) || value < 0 || value > 1) throw Error('Invalid shade fraction.')
    ratios.push(Math.min(1, value / target))
  }
  if (!ratios.length) return null
  return 50 * (ratios.reduce((n, r) => n + r, 0) / ratios.length + Math.min(...ratios))
}
export function budgetLevels(cap: number) {
  if (!Number.isInteger(cap) || cap < 0 || cap > 100000000)
    throw Error('Invalid installation budget.')
  const base = cap || 200000
  return Array.from(
    new Set(
      [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map((f) => Math.min(100000000, Math.round(base * f))),
    ),
  )
}
type Day = ReturnType<typeof prepare>
function prepare(study: StudyFile, month: number, max: number) {
  const sample = monthStudy(study, month),
    grid = frames(sample)
  const pool = options(grid, { ...study.settings, budget: max })
  return {
    date: sample.project.site.date,
    offset: sample.project.site.offset,
    open: study.settings.openMonths?.[month] ?? true,
    grid,
    pool,
    lookup: new Map(pool.map((o) => [keyOf([o.item]), o])),
  }
}
function measure(days: Day[], study: StudyFile, items: Item[]) {
  const c = study.settings,
    first = days[0]
  const totals = first.grid.areas.map((z) => ({ name: z.name, before: 0, after: 0, count: 0 }))
  let weighted = 0
  const monthly = days.map(({ date, offset, open, grid, lookup }) => {
    const selected = items.map((item) => lookup.get(keyOf([item]))!)
    const result = evaluate(grid, c, items, c.horizon, selected)
    if (open)
      result.byZone.forEach((zone, i) => {
        const total = totals[i]
        total.before += zone.before * zone.count
        total.after += zone.after * zone.count
        total.count += zone.count
        weighted += zone.people * c.uses[i].weight * (c.focus === i ? 3 : 1)
      })
    return {
      date,
      offset,
      open,
      people: result.people,
      samples: grid.slots.length,
      zones: result.byZone.map(({ before, after, count }) => ({ before, after, count })),
    }
  })
  const zones = totals.map((z) => ({
    ...z,
    before: z.count ? z.before / z.count : null,
    after: z.count ? z.after / z.count : null,
  }))
  const active = monthly.filter((m) => m.open)
  const daily = active.reduce((n, m) => n + m.people, 0) / active.length
  const weakest = active.reduce((a, b) => (a.people <= b.people ? a : b))
  return {
    items,
    key: keyOf(items),
    cost: finance(items, c),
    monthly,
    zones,
    daily,
    annual: daily * c.days,
    priority: weighted / active.length,
    weakest,
    before: equityIndex(
      zones.map((z) => z.before),
      c.goal / 100,
    ),
    equity: equityIndex(
      zones.map((z) => z.after),
      c.goal / 100,
    ),
  }
}
export type AnnualPlan = ReturnType<typeof measure>
function score(p: AnnualPlan, goal: Objective) {
  switch (goal) {
    case 'volume':
      return p.daily
    case 'floor':
      return p.weakest.people
    case 'priority':
      return p.priority
    case 'equity':
      return p.equity ?? 0
  }
}
// Resolve equal scores by actual hours, then lower cost and canonical coordinates.
export function best(plans: AnnualPlan[], cap: number, goal: Objective) {
  const eligible = plans.filter((p) => p.cost.upfront <= cap)
  if (!eligible.length) throw Error('No affordable layout.')
  return eligible.reduce((a, b) => {
    const diff = score(b, goal) - score(a, goal)
    if (Math.abs(diff) > 1e-8) return diff > 0 ? b : a
    if (Math.abs(b.daily - a.daily) > 1e-8) return b.daily > a.daily ? b : a
    if (b.cost.upfront !== a.cost.upfront) return b.cost.upfront < a.cost.upfront ? b : a
    return b.key < a.key ? b : a
  })
}
export function leastCost(plans: AnnualPlan[], hours: number) {
  if (!Number.isFinite(hours) || hours < 0) throw Error('Invalid annual target.')
  const passing = plans.filter((p) => p.annual >= hours)
  if (!passing.length) return null
  return best(passing, Math.min(...passing.map((p) => p.cost.upfront)), 'volume')
}
export function budgetCurve(plans: AnnualPlan[], caps: number[]) {
  let previous: AnnualPlan | undefined
  return caps.map((cap) => {
    const plan = best(plans, cap, 'volume')
    const extra = plan.annual - (previous?.annual ?? 0)
    const spend = plan.cost.upfront - (previous?.cost.upfront ?? 0)
    previous = plan
    return { cap, plan, extra, spend, marginal: extra > 1e-8 && spend > 0 ? spend / extra : null }
  })
}
// One lattice, evaluated over all active dates. The pooled search can select
// layouts that no single month prefers. Individual months add alternatives.
// A checkpoint lets the view yield to input and cancel outdated calculations.
export async function analyseYear(
  study: StudyFile,
  checkpoint: (progress: number) => Promise<void> = async () => {},
) {
  const c = study.settings
  checkInputs(study.project, c)
  const caps = budgetLevels(c.budget),
    max = caps[caps.length - 1]
  const layouts = new Map<string, Item[]>()
  function include(items: Item[]) {
    for (let i = 0; i <= items.length; i++) {
      const subset = items.slice(0, i)
      layouts.set(keyOf(subset), subset)
    }
  }
  await checkpoint(0)
  const reference = optimise(study).plans[0]
  include(reference.items)
  const days: Day[] = []
  for (let m = 0; m < 12; m++) {
    const day = prepare(study, m, max)
    days.push(day)
    if (day.open)
      for (const mode of modes) {
        include(pick(day.grid, c, day.pool, mode, false).items)
        if (mode === 'people' || mode === 'equal')
          include(pick(day.grid, c, day.pool, mode, true).items)
      }
    await checkpoint((m + 1) * 4)
  }
  // Clearance, prices and geometry stay fixed. Options have identical order on every date.
  const active = days.filter((d) => d.open)
  const grid = { ...active[0].grid, slots: active.flatMap((d) => d.grid.slots) }
  const pool = active[0].pool.map((o, i) => ({ ...o, hits: active.flatMap((d) => d.pool[i].hits) }))
  for (const [i, budget] of caps.entries()) {
    for (const mode of ['volume', 'fair', 'equal', 'people', 'tree', 'canopy'] as const) {
      if (!budget) break
      include(pick(grid, { ...c, budget }, pool, mode, false).items)
      if (mode === 'fair' || mode === 'volume' || mode === 'equal' || mode === 'people')
        include(pick(grid, { ...c, budget }, pool, mode, true).items)
    }
    await checkpoint(48 + Math.floor((22 * (i + 1)) / caps.length))
  }
  const plans: AnnualPlan[] = []
  for (const items of layouts.values()) {
    plans.push(measure(days, study, items))
    if (plans.length % 12 === 0)
      await checkpoint(70 + Math.floor((29 * plans.length) / layouts.size))
  }
  await checkpoint(100)
  return {
    plans,
    caps,
    reference: plans.find((p) => p.key === keyOf(reference.items))!,
    curve: budgetCurve(plans, caps),
  }
}
export type Analysis = Awaited<ReturnType<typeof analyseYear>>

// Only program-defined labels, dates and numbers enter these tables. Site names,
// drawn geometry, private notes and user-entered strings are deliberately omitted.
export function annualCSV(plan: AnnualPlan, study: StudyFile, cap: number) {
  const c = study.settings
  return [
    'sample_date,utc_offset,open,days_per_year,tree_age,zone_1_based,attendance,daylight_5min_intervals,goal_pct,before_pct,after_pct,extra_zone_person_hours_per_day,annual_plan_extra_hours,annual_equity,installation_inr,cap_inr,care_per_year_inr,trees,canopies',
    ...plan.monthly.flatMap((m) =>
      m.zones.map((z, i) =>
        [
          m.date,
          m.offset,
          Number(m.open),
          c.days,
          c.horizon,
          i + 1,
          c.uses[i].people,
          z.count,
          c.goal,
          z.count ? (z.before * 100).toFixed(3) : '',
          z.count ? (z.after * 100).toFixed(3) : '',
          m.open
            ? (((z.after - z.before) * z.count * c.uses[i].people * stepMinutes) / 60).toFixed(4)
            : '',
          plan.annual.toFixed(3),
          plan.equity?.toFixed(3) ?? '',
          plan.cost.upfront,
          cap,
          plan.cost.annual,
          plan.cost.trees,
          plan.cost.roofs,
        ].join(','),
      ),
    ),
  ].join('\n')
}
export function curveCSV(data: Analysis) {
  return [
    'cap_inr,installation_inr,unspent_inr,care_per_year_inr,five_year_inr,ten_year_inr,trees,canopies,extra_annual_person_hours,equity,extra_hours_vs_previous,extra_spend_inr,incremental_inr_per_hour',
    ...data.curve.map(({ cap, plan: p, extra, spend, marginal }) =>
      [
        cap,
        p.cost.upfront,
        cap - p.cost.upfront,
        p.cost.annual,
        p.cost.five,
        p.cost.ten,
        p.cost.trees,
        p.cost.roofs,
        p.annual.toFixed(3),
        p.equity?.toFixed(3) ?? '',
        extra.toFixed(3),
        spend,
        marginal?.toFixed(3) ?? '',
      ].join(','),
    ),
  ].join('\n')
}
