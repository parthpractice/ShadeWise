import { type AnnualPlan, type Analysis } from './annual.ts'
import { school, type StudyFile } from './impactConfig.ts'

export type Campus = { study: StudyFile; options: Option[] }
export type Basis = 'upfront' | 'ten'
export type Policy = 'hours' | 'access'
export type Option = {
  plan: Pick<AnnualPlan, 'key' | 'cost' | 'annual' | 'items'>
  coverage: number | null
  before: number | null
}
export type Allocation = {
  choices: Option[]
  hours: number
  upfront: number
  care: number
  ten: number
  floor: number | null
  key: string
}
export const district = () => {
  // A controlled comparison with a shared template. Vary exposure, people,
  // local assumptions, tree inventory and price independently of actual schools.
  const rows: [string, string, number, number, number, number, number, number, number][] = [
    ['Nila', 'Bengaluru', 12.9716, 77.5946, 240, 144, 72, 112000, 19],
    ['Gulmohar', 'Mumbai', 19.076, 72.8777, 180, 240, 90, 185000, 11],
    ['Deccan', 'Hyderabad', 17.385, 78.4867, 360, 120, 100, 175000, 9],
    ['Marina', 'Chennai', 13.0827, 80.2707, 150, 204, 110, 160000, 15],
    ['Aravali', 'New Delhi', 28.6139, 77.209, 300, 252, 130, 215000, 6],
  ]
  return rows.map(([name, city, lat, lon, a, b, c, roof, keep], i) => {
    const s = school()
    if (!i) return s
    const p = s.project
    p.title = name + ' Public School'
    p.place = city + ', India · Synthetic campus'
    Object.assign(p.site, { lat, lon })
    p.baseline = p.baseline.filter((o) => o.kind !== 'tree' || o.id <= keep)
    p.proposal = p.baseline.map((o) => ({ ...o }))
    Object.assign(s.settings, { roof, budget: 350000, tree: 14500 + i * 1500, days: 200 - i * 4 })
    s.settings.uses.forEach((u, j) => {
      u.people = [a, b, c][j]
    })
    return s
  })
}

// Attendance-weighted shaded fraction across occupied daylight on open dates.
// The common time interval and per-day annual multiplier cancel in this ratio.
export function coverage(study: StudyFile, plan: AnnualPlan, when: 'before' | 'after' = 'after') {
  let total = 0,
    shaded = 0
  plan.zones.forEach((z, i) => {
    const w = z.count * study.settings.uses[i].people
    if (z[when] !== null) {
      total += w
      shaded += w * z[when]
    }
  })
  return total ? shaded / total : null
}
export function optionsFor({ study, data }: { study: StudyFile; data: Analysis }): Option[] {
  return data.plans
    .filter((p) => p.cost.upfront <= study.settings.budget)
    .map((p) => ({
      plan: { key: p.key, cost: p.cost, annual: p.annual, items: p.items },
      coverage: coverage(study, p),
      before: coverage(study, p, 'before'),
    }))
}
const minAccess = (a: number | null, b: number | null) =>
  a === null ? b : b === null ? a : Math.min(a, b)
const empty: Allocation = {
  choices: [],
  hours: 0,
  upfront: 0,
  care: 0,
  ten: 0,
  floor: null,
  key: '',
}
function extend(a: Allocation, o: Option): Allocation {
  const p = o.plan
  return {
    choices: [...a.choices, o],
    hours: a.hours + p.annual,
    upfront: a.upfront + p.cost.upfront,
    care: a.care + p.cost.annual,
    ten: a.ten + p.cost.ten,
    floor: minAccess(a.floor, o.coverage),
    key: a.key + '|' + p.key,
  }
}
// For the max-min policy a coverage threshold is feasible exactly when
// the sum of the cheapest qualifying options fits. Then solve the remaining
// multiple-choice knapsack, discarding dominated partial allocations.
export function allocate(
  groups: Option[][],
  budget: number,
  basis: Basis,
  policy: Policy,
): Allocation {
  if (
    !Number.isInteger(budget) ||
    budget < 0 ||
    budget > 1_000_000_000 ||
    !groups.length ||
    groups.length > 5 ||
    groups.some((g) => !g.length || !g.some((o) => o.plan.cost[basis] === 0))
  )
    throw Error('Check the portfolio and budget.')
  let floor = 0
  if (policy === 'access') {
    const levels = [...new Set(groups.flatMap((g) => g.map((o) => o.coverage ?? 0)))].sort(
      (a, b) => b - a,
    )
    for (const level of levels) {
      const minimum = groups.reduce(
        (total, g) =>
          total +
          Math.min(
            ...g
              .filter((o) => o.coverage === null || o.coverage >= level)
              .map((o) => o.plan.cost[basis]),
          ),
        0,
      )
      if (minimum <= budget) {
        floor = level
        break
      }
    }
  }
  let frontier = [empty]
  for (const group of groups) {
    const winners = new Map<number, Allocation>()
    for (const a of frontier)
      for (const o of group) {
        if (o.coverage !== null && o.coverage < floor) continue
        const spend = a[basis] + o.plan.cost[basis]
        if (spend > budget) continue
        const cur = winners.get(spend)
        if (cur && cur.hours > a.hours + o.plan.annual) continue
        const next = extend(a, o)
        if (
          !cur ||
          next.hours > cur.hours ||
          next.ten < cur.ten ||
          (next.ten === cur.ten &&
            (next.upfront < cur.upfront || (next.upfront === cur.upfront && next.key < cur.key)))
        )
          winners.set(spend, next)
      }
    frontier = []
    for (const a of [...winners.values()].sort((a, b) => a[basis] - b[basis])) {
      if (!frontier.length || a.hours > frontier[frontier.length - 1].hours) frontier.push(a)
    }
  }
  return frontier[frontier.length - 1]
}
export function portfolioCSV(
  a: Allocation,
  campuses: Campus[],
  budget: number,
  basis: Basis,
  policy: Policy,
) {
  return [
    'site_number,policy,budget_basis,budget_inr,site_install_cap_inr,installation_inr,annual_care_inr,ten_year_inr,trees,canopies,extra_person_hours_per_year,existing_coverage_pct,proposed_coverage_pct,requires_cantilever_review',
    ...a.choices.map(({ plan: p, coverage: after, before }, i) => {
      const s = campuses[i].study
      return [
        i + 1,
        policy,
        basis,
        budget,
        s.settings.budget,
        p.cost.upfront,
        p.cost.annual,
        p.cost.ten,
        p.cost.trees,
        p.cost.roofs,
        p.annual.toFixed(4),
        before === null ? '' : (100 * before).toFixed(3),
        after === null ? '' : (100 * after).toFixed(3),
        Number(p.items.some((v) => v.mount)),
      ].join(',')
    }),
  ].join('\n')
}
