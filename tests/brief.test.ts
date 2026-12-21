import { test } from 'node:test'
import assert from 'node:assert/strict'
import { creditsFor } from '../src/model/credits.ts'
import { studyDay, studyCsv, reviewDates } from '../src/model/brief.ts'
import { plaza } from '../src/model/project.ts'
test('visible Google credits count each provider once per tile and sort by frequency', () => {
  assert.equal(creditsFor(['A; B; B', 'B;C', 'C;B', 'D; C', 'B']), 'B; C; A; D')
  assert.equal(creditsFor([]), '')
})
test('seasonal review dates are unique, daylight windows stay local across seasons', () => {
  assert.equal(reviewDates('2026-06-21').length, 4)
  assert.equal(reviewDates('2026-05-03').length, 5)
  const p = plaza()
  p.site.zoneId = 'America/New_York'
  const a = studyDay(p, '2026-03-20', 9, 17),
    b = studyDay(p, '2026-12-21', 9, 17)
  assert.equal(a.offset, -4)
  assert.equal(b.offset, -5)
  assert.equal(a.samples.length, 16)
  assert.ok(a.rows.every((r) => r.plan >= 0 && r.plan <= 1))
  assert.throws(() => studyDay(p, p.site.date, 15, 12))
})
test('outdoor basis removes overlapping footprints once and excludes either plan equally', () => {
  const p = plaza()
  p.site.width = 100
  p.site.depth = 80
  p.site.blocks = []
  p.site.regions = [{ x: 25, y: 40, w: 40, d: 40, name: 'Front court' }]
  p.baseline = []
  p.proposal = [{ id: 1, x: 25, y: 40, kind: 'building', h: 12, w: 50, d: 80 }]
  const a = studyDay(p, '2026-06-21', 8, 15),
    b = studyDay(p, '2026-06-21', 8, 15, false)
  assert.equal(a.rows[0].available, 4000)
  assert.equal(a.rows[1].available, 0)
  assert.equal(a.rows[1].minute, undefined)
  assert.equal(b.rows[0].available, 8000)
  assert.ok(b.rows[0].plan >= 0.5 && a.rows[0].plan < 0.5)
  assert.ok(!studyCsv([a], 60).includes(',1,outdoor,'))
  p.site.blocks = [
    {
      h: 12,
      points: [
        { x: -50, y: -40 },
        { x: 0, y: -40 },
        { x: 0, y: 40 },
        { x: -50, y: 40 },
      ],
    },
  ]
  const both = studyDay(p, '2026-06-21', 8, 15)
  assert.equal(both.rows[0].available, 4000)
  assert.ok(Math.abs(both.rows[0].added) < 0.001)
})
test('shade area-hours, weakest time, CSV threshold and no daylight stay consistent', () => {
  const p = plaza()
  const day = studyDay(p, '2026-06-21', 11, 15)
  const r = day.rows[0]
  assert.ok(Math.abs(r.added - (r.plan - r.base) * r.available * 4) < 1e-6)
  assert.equal(r.worst, Math.min(...day.samples.map((m) => m.plan[0])))
  const csv = studyCsv([day], 70)
  assert.ok(csv.includes('outdoor') && csv.includes('meets_target'))
  p.site.lat = 89
  const winter = studyDay(p, '2026-12-21', 9, 17)
  assert.equal(winter.samples.length, 0)
  assert.equal(winter.rows[0].minute, undefined)
  assert.equal(studyCsv([winter], 50).split('\n').length, 1)
})
