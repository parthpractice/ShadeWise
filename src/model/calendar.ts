import { checkInputs, type StudyFile } from './impactConfig.ts'
import { evaluate, frames } from './impact.ts'
import { offsetOn } from './project.ts'
import type { AnnualPlan } from './annual.ts'

// Independent replay of a chosen layout, with no search or cached candidate grids.
// Weight months equally, as in the fast search. Dates within each month share its weight.
export async function verifyDates(
  study: StudyFile,
  plan: AnnualPlan,
  reference: AnnualPlan,
  yieldToUI: (done: number) => Promise<void> = async () => {},
) {
  const { settings: c, project: p } = study
  checkInputs(p, c)
  const year = Number(p.site.date.slice(0, 4))
  const active = plan.monthly.filter((m) => m.open).length
  const rows: {
    date: string
    offset: number
    selected: number
    reference: number
    samples: number
  }[] = []
  let selectedHours = 0,
    referenceHours = 0
  for (let m = 0; m < 12; m++) {
    if (c.openMonths?.[m] === false) continue
    const count = new Date(Date.UTC(year, m + 1, 0)).getUTCDate()
    for (let day = 1; day <= count; day++) {
      if (rows.length % 4 === 0) await yieldToUI(rows.length)
      const date = new Date(Date.UTC(year, m, day)).toISOString().slice(0, 10)
      const offset = p.site.zoneId ? offsetOn(date, p.site.zoneId) : p.site.offset
      if (offset === undefined) throw Error('Invalid local time zone.')
      const grid = frames({ ...study, project: { ...p, site: { ...p.site, date, offset } } })
      const selected = evaluate(grid, c, plan.items, c.horizon).people
      const previous = evaluate(grid, c, reference.items, c.horizon).people
      const weight = c.days / (active * count)
      selectedHours += selected * weight
      referenceHours += previous * weight
      rows.push({ date, offset, selected, reference: previous, samples: grid.slots.length })
    }
  }
  return { rows, selectedHours, referenceHours, delta: selectedHours - plan.annual }
}
export type Replay = Awaited<ReturnType<typeof verifyDates>>
export function dateCSV(replay: Replay) {
  return [
    'date,utc_offset,zone_5min_intervals,selected_extra_person_hours,study_day_plan_extra_person_hours',
    ...replay.rows.map((r) =>
      [r.date, r.offset, r.samples, r.selected.toFixed(4), r.reference.toFixed(4)].join(','),
    ),
  ].join('\n')
}
