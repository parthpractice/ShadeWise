import {
  analyseYear,
  best,
  leastCost,
  type Analysis,
  type AnnualPlan,
  type Objective,
} from './annual.ts'
import { finance, type StudyFile, type Inputs } from './impactConfig.ts'

// The comparison is about hours, even if the selected objective is equity.
// Never silently give up a target which the original option meets.
export function valueOption(
  plans: AnnualPlan[],
  selected: AnnualPlan,
  target: number | null,
  budget: number,
) {
  if (!(selected.annual > 0) || target === null) return null
  const floor = Math.max(selected.annual * 0.95, selected.annual >= target ? target : 0)
  const option = leastCost(
    plans.filter((p) => p.cost.upfront <= budget),
    floor,
  )
  if (!option || option.cost.upfront >= selected.cost.upfront) return null
  return {
    option,
    retained: option.annual / selected.annual,
    upfront: selected.cost.upfront - option.cost.upfront,
    care: selected.cost.annual - option.cost.annual,
    ten: selected.cost.ten - option.cost.ten,
    meets: option.annual >= target,
  }
}

export function scenarios(study: StudyFile) {
  const c = study.settings
  const uses = c.uses.map((u) => ({ ...u, people: Math.round(0.8 * u.people) }))
  const rate = Math.max(50, Math.round(c.rate * 0.75))
  const rows: { id: string; name: string; change: string; settings: Inputs | null }[] = []
  const add = (id: string, name: string, change: string, patch: Partial<Inputs> | null) => {
    rows.push({ id, name, change, settings: patch ? { ...c, ...patch } : null })
  }
  add(
    'structure',
    'No cantilevers',
    c.cantilever
      ? 'Allow conventional four-post canopies and trees only.'
      : 'Cantilevers are already excluded.',
    c.cantilever ? { cantilever: false } : null,
  )
  const roof = Math.round(c.roof * 1.5)
  add(
    'quote',
    'Canopy price +50%',
    roof <= 10000000
      ? 'Raise installation per roof to ₹' + roof.toLocaleString('en-IN') + '.'
      : 'Price would exceed the supported unit limit.',
    roof <= 10000000 ? { roof } : null,
  )
  add(
    'attendance',
    'Lower attendance',
    'Use 80% rounded per zone. New counts are ' + uses.map((u) => u.people).join(', ') + '.',
    uses.some((u, i) => u.people !== c.uses[i].people) ? { uses } : null,
  )
  const growth = c.horizon > 0 && c.rate !== rate
  add(
    'growth',
    'Slower tree growth',
    growth
      ? 'Reduce the growth rate from ' + c.rate + '% to ' + rate + '% of profile.'
      : 'At planting age or the minimum rate.',
    growth ? { rate } : null,
  )
  const treeCare = Math.round(c.treeCare * 1.5),
    roofCare = Math.round(c.roofCare * 1.5)
  const valid = Math.max(treeCare, roofCare) <= 1000000
  add(
    'care',
    'Annual care +50%',
    valid
      ? 'Reprice annual care at constant rates. Shade and installation stay fixed.'
      : 'Care would exceed the supported unit limit.',
    valid && (treeCare !== c.treeCare || roofCare !== c.roofCare) ? { treeCare, roofCare } : null,
  )
  return rows
}
export type Scenario = ReturnType<typeof scenarios>[number]
export type Outcome = {
  scenario: Scenario
  plan: AnnualPlan
  count: number
  change: number
  fraction: number | null
}
export function compare(
  scenario: Scenario,
  plan: AnnualPlan,
  base: AnnualPlan,
  count: number,
): Outcome {
  const change = plan.annual - base.annual
  return { scenario, plan, count, change, fraction: base.annual > 0 ? change / base.annual : null }
}
// Search again with the same candidate-generation budget. A preview cap only
// filters results, exactly as it does on the annual screen. Care is never a
// constraint of the single-site search and therefore requires no geometry run.
export async function recalculate(
  study: StudyFile,
  row: Scenario,
  checkpoint: (progress: number) => Promise<void>,
) {
  if (!row.settings || row.id === 'care') return null
  return analyseYear({ ...study, settings: row.settings }, checkpoint)
}
export function outcome(
  row: Scenario,
  data: Analysis | null,
  base: AnnualPlan,
  cap: number,
  goal: Objective,
) {
  if (!row.settings) return null
  if (row.id === 'care')
    return compare(row, { ...base, cost: finance(base.items, row.settings) }, base, 1)
  if (!data) return null
  const eligible = data.plans.filter((p) => p.cost.upfront <= cap)
  return compare(row, best(eligible, cap, goal), base, eligible.length)
}
export function dependencyCSV(
  base: AnnualPlan,
  rows: Outcome[],
  cap: number,
  goal: Objective,
  target: number | null,
  budget: number,
) {
  return [
    'scenario,objective,limit_inr,study_budget_inr,target_hours,eligible_layouts,trees,canopies,extra_person_hours,change_in_hours,installation_inr,annual_care_inr,ten_year_inr,meets_study_budget_and_target',
    ...[
      { id: 'base', plan: base, count: '', change: 0 },
      ...rows.map((r) => ({ ...r, id: r.scenario.id })),
    ].map(({ id, plan: p, count, change }) =>
      [
        id,
        goal,
        cap,
        budget,
        target ?? '',
        count,
        p.cost.trees,
        p.cost.roofs,
        p.annual.toFixed(4),
        change.toFixed(4),
        p.cost.upfront,
        p.cost.annual,
        p.cost.ten,
        target === null ? '' : Number(p.annual >= target && p.cost.upfront <= budget),
      ].join(','),
    ),
  ].join('\n')
}
