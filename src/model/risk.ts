import { evaluate, frames, scaled } from './impact.ts'
import { checkInputs, species, type StudyFile } from './impactConfig.ts'
import { monthStudy, type AnnualPlan } from './annual.ts'
import type { Item } from './site.ts'
import type { Checked } from './field.ts'

export const cases = {
  nominal: 'Expected conditions',
  growth: '20% slower growth',
  inflation: '15% cost increase',
  late: 'Activities 30 min later',
  oneDay: 'One fewer use day',
  short: '5% fewer use days',
  failure: 'One tree fails',
  low: 'Lower buildings',
  high: 'Taller buildings',
  first: 'At installation',
  combined: 'Combined pressure',
}
export type Case = keyof typeof cases
export type Stress = { id: Case; hours: number; cost: number; detail: string }
export type Exposure = {
  refinedHours: number
  tested: Stress[]
  exclusions: string[]
  failedAsset: number | null
}
export const contingency = (upfront: number) => Math.ceil((upfront * 15) / 100)
export const countDays = (n: number) => Math.max(1, Math.floor(n * 0.95))
export function quantities(study: StudyFile, plan: AnnualPlan) {
  const c = study.settings,
    v = plan.cost
  const lines = [
    { name: species[c.kind].label + ' planting', count: v.trees, unit: c.tree, care: c.treeCare },
    { name: '12 × 8 m canopy', count: v.roofs, unit: c.roof, care: c.roofCare },
  ].filter((a) => a.count)
  const reserve = contingency(v.upfront)
  return {
    lines,
    reserve,
    allowance: v.upfront + reserve,
    periods: [1, 5, 10].map((years) => ({
      years,
      base: v.upfront + years * v.annual,
      withReserve: v.upfront + reserve + years * v.annual,
    })),
  }
}
export function fieldSummary(rows: Checked[]) {
  const count = rows.length
  if (!count) return null
  return {
    count,
    distinct: new Set(rows.map((r) => r.date + '/' + r.minute)).size,
    length: rows.reduce((a, b) => a + b.error, 0) / count,
    angle: rows.reduce((a, b) => a + b.angleError, 0) / count,
    worst: Math.max(...rows.map((r) => r.error)),
  }
}
// Run one month at a time so no multi-year raster cache is retained.
// Every case reuses fixed installed coordinates. Missing trees cost the full original amount.
export async function stressTest(
  study: StudyFile,
  plans: AnnualPlan[],
  checkpoint: (month: number) => Promise<void> = async () => {},
): Promise<Exposure[]> {
  const c = study.settings
  checkInputs(study.project, c)
  const active = Array.from({ length: 12 }, (_, i) => i).filter((m) => c.openMonths?.[m] ?? true)
  const timeShift = c.uses.every((u) => !u.people || u.end <= 1410)
  const late = {
    ...c,
    uses: c.uses.map((u) => (u.people ? { ...u, start: u.start + 30, end: u.end + 30 } : u)),
  }
  const slow = { ...c, rate: c.rate * 0.8 }
  const site = scaled(study),
    changed = scaled(study, 1 + c.spread / 100)
  const height =
    c.spread > 0 &&
    (site.items.some((i) => i.kind === 'building') ||
      changed.site.blocks?.some((b, i) => b.h !== site.site.blocks?.[i].h))
  const sums = plans.map((p) => ({
    refined: 0,
    first: 0,
    growth: 0,
    late: 0,
    low: 0,
    high: 0,
    combined: 0,
    missing: p.items.map(() => 0),
  }))
  for (const [index, m] of active.entries()) {
    await checkpoint(index / active.length)
    const sample = monthStudy(study, m)
    const normal = frames(sample)
    // Compare the same assets and dates. This isolates temporal quadrature
    // error from calendar sampling and from the optimiser's choice of layout.
    const precise = frames(sample, 1, 1)
    const later = timeShift ? frames({ ...sample, settings: late }) : null
    const low = height ? frames(sample, 1 - c.spread / 100) : null
    const high = height ? frames(sample, 1 + c.spread / 100) : null
    plans.forEach((p, i) => {
      const s = sums[i]
      const hours = (g: typeof normal, settings = c, age = c.horizon, items = p.items) =>
        evaluate(g, settings, items, age).people / active.length
      s.refined += hours(precise)
      s.first += hours(normal, c, 0)
      s.growth += hours(normal, slow)
      if (later) s.late += hours(later, late)
      if (low && high) {
        s.low += hours(low)
        s.high += hours(high)
      }
      s.combined += hours(later ?? normal, slow)
      p.items.forEach((item, k) => {
        if (item.kind === 'tree')
          s.missing[k] += hours(
            normal,
            c,
            c.horizon,
            p.items.filter((_, j) => j !== k),
          )
      })
    })
  }
  await checkpoint(1)
  return plans.map((p, i) => {
    const s = sums[i],
      v = p.cost,
      price = v.upfront + contingency(v.upfront)
    const tested: Stress[] = [],
      exclusions: string[] = []
    const add = (id: Case, hours: number, detail: string, cost = v.upfront) =>
      tested.push({ id, hours, cost, detail })
    add('nominal', p.annual, 'Study assumptions at age ' + c.horizon)
    if (c.horizon > 0 && v.trees)
      add('growth', s.growth * c.days, '80% of the selected growth rate')
    else exclusions.push('Growth and establishment need proposed trees and a positive design age.')
    if (v.upfront)
      add('inflation', p.annual, 'Installation only, rounded up to whole rupees', price)
    else exclusions.push('No installation expense to increase.')
    if (timeShift) add('late', s.late * c.days, 'All occupied periods shift together')
    else exclusions.push('A 30-minute shift would cross midnight.')
    if (c.days > 1) add('oneDay', p.daily * (c.days - 1), c.days - 1 + ' use days')
    const fewer = countDays(c.days)
    if (fewer < c.days - 1) add('short', p.daily * fewer, fewer + ' use days, rounded down')
    else exclusions.push('Reduced calendar cases that duplicate another day count are omitted.')
    let failedAsset: number | null = null
    if (v.trees) {
      const worst = p.items
        .map((a, k) => ({ a, k, h: s.missing[k] }))
        .filter((x) => x.a.kind === 'tree')
        .sort((a, b) => a.h - b.h || a.k - b.k)[0]
      failedAsset = worst.k + 1
      add(
        'failure',
        worst.h * c.days,
        'Loss of asset ' + failedAsset + ' · worst of ' + v.trees + ' individual losses',
      )
    } else exclusions.push('No new tree to lose.')
    if (height) {
      const detail = c.spread + '% variation in local buildings and inferred heights'
      add('low', s.low * c.days, detail)
      add('high', s.high * c.days, detail)
    } else exclusions.push('No applicable building-height variation.')
    if (c.horizon > 0 && v.trees) add('first', s.first * c.days, 'New trees at planting size')
    const shocks = [
      timeShift ? 'later activities' : '',
      fewer < c.days ? 'shorter year' : '',
      v.trees && c.horizon ? 'slower growth' : '',
      v.upfront ? 'higher cost' : '',
    ].filter(Boolean)
    if (shocks.length >= 2) add('combined', s.combined * fewer, shocks.join(', '), price)
    return { tested, exclusions, failedAsset, refinedHours: s.refined * c.days }
  })
}
export function assess(result: Exposure, cap: number, target: number) {
  if (
    !Number.isInteger(cap) ||
    cap < 0 ||
    cap > 100000000 ||
    !Number.isInteger(target) ||
    target < 1 ||
    target > 9999999999
  )
    throw Error('Check target and spending limit.')
  const rows = result.tested.map((s) => ({
    ...s,
    margin: s.hours - target,
    balance: cap - s.cost,
    pass: s.hours >= target && s.cost <= cap,
  }))
  const worst = rows.reduce((a, b) => (b.hours < a.hours ? b : a))
  const passed = rows.filter((r) => r.pass).length
  const gap = Math.max(0, ...rows.map((r) => -r.balance))
  const difference = result.refinedHours - rows[0].hours
  const flips = rows[0].hours >= target !== result.refinedHours >= target
  return {
    rows,
    passed,
    worst,
    gap,
    total: rows.length,
    difference,
    flips,
    sensitive: flips || Math.abs(difference) > Math.max(1, rows[0].hours * 0.01),
  }
}
export function riskCSV(result: Exposure, cap: number, target: number) {
  return [
    'scenario,annual_extra_person_hours,target_hours,hours_margin,installation_inr,limit_inr,budget_balance_inr,both_met,base_one_minute_hours,failed_asset_number',
    ...assess(result, cap, target).rows.map((r) =>
      [
        r.id,
        r.hours.toFixed(4),
        target,
        r.margin.toFixed(4),
        r.cost,
        cap,
        r.balance,
        Number(r.pass),
        r.id === 'nominal' ? result.refinedHours.toFixed(4) : '',
        r.id === 'failure' ? result.failedAsset : '',
      ].join(','),
    ),
  ].join('\n')
}
export function scheduleCSV(items: Item[], study: StudyFile) {
  const c = study.settings
  return [
    'asset,type,east_m,south_m,initial_width_m,initial_depth_m,initial_height_m,unit_inr,care_inr_per_year,supports',
    ...items.map((a, i) =>
      [
        i + 1,
        a.kind === 'tree' ? c.kind : 'canopy',
        a.x,
        a.y,
        a.w,
        a.d,
        a.h,
        a.kind === 'tree' ? c.tree : c.roof,
        a.kind === 'tree' ? c.treeCare : c.roofCare,
        a.kind === 'tree' ? 'pit' : a.mount ? 'cantilever_' + a.mount : 'four_posts',
      ].join(','),
    ),
  ].join('\n')
}
