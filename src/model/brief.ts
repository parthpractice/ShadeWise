import type { Project } from './project.ts'
import { offsetOn } from './project.ts'
import { intervalSun } from './solar.ts'
import { bounds, zones, type Item } from './site.ts'
import { solids } from './landmarks.ts'
import { contextShadows, coverage, shadow, corners, type Polygon } from './geometry.ts'

export function reviewDates(date: string) {
  return [
    ...new Set([
      date,
      ...['03-20', '06-21', '09-22', '12-21'].map((d) => date.slice(0, 4) + '-' + d),
    ]),
  ]
}
export function studyDay(p: Project, date: string, start: number, end: number, outdoor = true) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= end || end > 24)
    throw Error('Check review hours.')
  const site = p.site,
    offset = site.zoneId ? (offsetOn(date, site.zoneId) ?? site.offset) : site.offset
  const s = { ...site, date, offset }
  const rects = [bounds(s), ...zones(s)]
  // Compare identical ground in both scenarios. Use the union of all permanent
  // building bases, leaving raised sections, canopies and arches accessible.
  const mask: Polygon[] = []
  if (outdoor) {
    for (const b of s.blocks ?? []) {
      if (b.base) continue
      const rings = b.landmark
        ? solids(b)
            .filter((part) => part.low === 0)
            .map((part) => part.bottom)
        : [b.points]
      for (const ring of rings)
        mask.push(ring.map((pt) => ({ x: pt.x + s.width / 2, y: pt.y + s.depth / 2 })))
    }
    for (const item of [...p.baseline, ...p.proposal])
      if (item.kind === 'building') mask.push(corners(item))
  }
  const covered = (polys: Polygon[], i: number) =>
    coverage(polys, rects[i], i ? 88 : 144, i ? 60 : 96)
  const blocked = rects.map((_, i) => (mask.length ? covered(mask, i) : 0))
  const samples: { minute: number; base: number[]; plan: number[] }[] = []
  for (let minute = start * 60; minute < end * 60; minute += 30) {
    const sun = intervalSun({ ...s, minute }, 30)
    if (!sun.light) continue
    const buildings = contextShadows(s, sun)
    const evaluate = (items: Item[]) => {
      const polys = [...buildings, ...items.map((item) => shadow(item, sun, s))]
      const union = mask.length ? [...polys, ...mask] : polys
      return rects.map((_, i) =>
        blocked[i] === 1 ? 0 : Math.max(0, (covered(union, i) - blocked[i]) / (1 - blocked[i])),
      )
    }
    const base = evaluate(p.baseline),
      plan = evaluate(p.proposal)
    samples.push({ minute: minute + 15, base, plan })
  }
  const rows = rects.map((r, i) => {
    const sum = (key: 'base' | 'plan') => samples.reduce((a, v) => a + v[key][i], 0)
    const base = sum('base'),
      plan = sum('plan')
    const lowest = samples.reduce(
      (a, v) => (!a || v.plan[i] < a.plan[i] ? v : a),
      undefined as (typeof samples)[number] | undefined,
    )
    return {
      base: base / (samples.length || 1),
      plan: plan / (samples.length || 1),
      available: r.w * r.d * (1 - blocked[i]),
      added: (plan - base) * 0.5 * r.w * r.d * (1 - blocked[i]),
      worst: lowest?.plan[i],
      minute: blocked[i] === 1 ? undefined : lowest?.minute,
    }
  })
  return { date, offset, rows, samples, outdoor }
}
export type Study = ReturnType<typeof studyDay>
export function studyCsv(days: Study[], threshold: number) {
  const lines = [
    'date,local_time,utc_offset_hours,area_index_0_is_site,area_mode,eligible_m2,baseline_pct,proposal_pct,change_pp,meets_target,target_pct',
  ]
  for (const day of days)
    for (const row of day.samples)
      row.plan.forEach((f, i) => {
        if (!day.rows[i].available) return
        lines.push(
          [
            day.date,
            clock(row.minute),
            day.offset,
            i,
            day.outdoor ? 'outdoor' : 'whole',
            day.rows[i].available.toFixed(1),
            (100 * row.base[i]).toFixed(2),
            (100 * f).toFixed(2),
            ((f - row.base[i]) * 100).toFixed(2),
            f * 100 >= threshold ? 1 : 0,
            threshold,
          ].join(','),
        )
      })
  return lines.join('\n')
}
export const clock = (m: number) =>
  String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
