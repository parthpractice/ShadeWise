import { stepMinutes, type Portfolio, type ImpactResult } from './impact.ts'
import type { Inputs } from './impactConfig.ts'
import { clock } from './brief.ts'

export function horizonCosts(
  plan: Portfolio,
  c: Inputs,
  at: (items: Portfolio['items'], year: number) => ImpactResult,
) {
  const profiles = Array.from({ length: 16 }, (_, year) => at(plan.items, year))
  return {
    profiles,
    periods: [5, 10].map((years) => {
      const total = plan.cost.upfront + years * plan.cost.annual
      const personHours = profiles.slice(0, years).reduce((n, r) => n + r.people * c.days, 0)
      const metreHours = profiles.slice(0, years).reduce((n, r) => n + r.area * c.days, 0)
      return {
        years,
        total,
        personHours,
        metreHours,
        perPerson: personHours > 0 ? total / personHours : null,
        perMetre: metreHours > 0 ? total / metreHours : null,
      }
    }),
  }
}
export function reportCSV(plan: Portfolio, c: Inputs, date: string, display: ImpactResult) {
  return [
    'mode,date,tree_age_years,zone_1_based,interval_start_local,interval_minutes,attendance,priority_weight,extra_focus_factor,target_pct,before_pct,after_pct,extra_person_hours,extra_zone_m2_hours,installation_inr,annual_care_inr,5_year_inr,10_year_inr',
    ...display.readings.map((r) =>
      [
        plan.mode,
        date,
        display.year,
        r.zone + 1,
        clock(r.minute),
        stepMinutes,
        c.uses[r.zone].people,
        c.uses[r.zone].weight,
        c.focus === r.zone ? 3 : 1,
        c.goal,
        (100 * r.before).toFixed(2),
        (100 * r.after).toFixed(2),
        ((r.added * c.uses[r.zone].people * stepMinutes) / 60).toFixed(3),
        ((r.area * stepMinutes) / 60).toFixed(3),
        plan.cost.upfront,
        plan.cost.annual,
        plan.cost.five,
        plan.cost.ten,
      ].join(','),
    ),
  ].join('\n')
}
