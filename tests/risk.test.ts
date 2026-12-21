import { test } from 'node:test'
import assert from 'node:assert/strict'
import { school } from '../src/model/impactConfig.ts'
import { analyseYear, best, leastCost, monthStudy } from '../src/model/annual.ts'
import { evaluate, frames } from '../src/model/impact.ts'
import {
  assess,
  contingency,
  fieldSummary,
  quantities,
  riskCSV,
  scheduleCSV,
  stressTest,
} from '../src/model/risk.ts'
import { fieldCheck } from '../src/model/field.ts'

const s = school(),
  d = await analyseYear(s),
  winner = best(d.plans, 200000, 'volume'),
  cheap = leastCost(d.plans, 25000)!
const [full, economy] = await stressTest(s, [winner, cheap])
const v = assess(full, 200000, 25000)
const row = (id: string) => v.rows.find((r) => r.id === id)!
test('stress cases use a fixed physical design and test capital separately from benefit', () => {
  assert.equal(v.total, 11)
  assert.equal(v.passed, 4)
  assert.equal(assess(economy, 200000, 25000).passed, 2)
  assert.equal(v.gap, 28850)
  assert.equal(assess(economy, 200000, 25000).gap, 12175)
  assert.equal(Math.round(row('nominal').hours), 25477)
  assert.equal(row('nominal').hours, row('inflation').hours)
  assert.equal(row('inflation').cost, 228850)
  assert.equal(row('inflation').pass, false)
  assert.equal(row('oneDay').hours, winner.daily * 199)
  assert.equal(row('short').hours, winner.daily * 190)
  assert.equal(Math.round(row('growth').hours), 23629)
  assert.equal(Math.round(row('first').hours), 18494)
  assert.equal(Math.round(row('combined').hours), 20584)
  assert.equal(v.worst.id, 'first')
  assert.equal(Math.round(row('low').hours), 25652)
  assert.equal(Math.round(row('high').hours), 25375)
  assert.deepEqual(s, school())
})
test('loss chooses a single worst tree across all twelve months with no refund', () => {
  const grids = winner.monthly.map((_, i) => frames(monthStudy(s, i)))
  const losses = winner.items.map((a, k) =>
    a.kind === 'tree'
      ? (grids.reduce(
          (n, g) =>
            n +
            evaluate(
              g,
              s.settings,
              winner.items.filter((_, i) => i !== k),
              5,
            ).people,
          0,
        ) *
          200) /
        12
      : Infinity,
  )
  assert.ok(Math.abs(Math.min(...losses) - row('failure').hours) < 1e-7)
  assert.equal(losses.indexOf(Math.min(...losses)) + 1, full.failedAsset)
  assert.equal(row('failure').cost, winner.cost.upfront)
})
test('later clock shifts active use windows and keeps the same number of use days', () => {
  const later = school()
  later.settings.uses.forEach((u) => {
    u.start += 30
    u.end += 30
  })
  const expected =
    (winner.monthly.reduce(
      (n, _, i) =>
        n + evaluate(frames(monthStudy(later, i)), later.settings, winner.items, 5).people,
      0,
    ) *
      200) /
    12
  assert.ok(Math.abs(expected - row('late').hours) < 1e-7)
  assert.equal(Math.round(expected), 23359)
})
test('one active month, midnight, zero spend and no trees have honest exclusions', async () => {
  const x = school()
  x.settings.openMonths = Array.from({ length: 12 }, (_, i) => i === 5)
  x.settings.days = 1
  x.settings.spread = 0
  x.settings.horizon = 0
  x.settings.budget = 0
  x.settings.uses.forEach((u) => {
    u.start = 1410
    u.end = 1440
  })
  const empty = best((await analyseYear(x)).plans, 0, 'volume')
  const [r] = await stressTest(x, [empty])
  assert.deepEqual(
    r.tested.map((t) => t.id),
    ['nominal'],
  )
  assert.equal(r.failedAsset, null)
  assert.equal(assess(r, 0, 1).passed, 0)
  assert.ok(r.exclusions.length >= 5)
  assert.deepEqual(quantities(x, empty).lines, [])
})
test('cancellation, invalid inputs and exact target boundaries', async () => {
  await assert.rejects(
    stressTest(s, [winner], async (p) => {
      if (p > 0) throw Error('cancelled')
    }),
    /cancelled/,
  )
  for (const target of [NaN, 0, -1, 1.1, 1e11]) assert.throws(() => assess(full, 200000, target))
  for (const cap of [NaN, -1, 1.1, 1e11]) assert.throws(() => assess(full, cap, 2))
  const testCase = { ...full, tested: [{ ...full.tested[0], hours: 25000 }] }
  assert.equal(assess(testCase, 199000, 25000).passed, 1)
  testCase.tested[0].hours -= 0.001
  assert.equal(assess(testCase, 199000, 25000).passed, 0)
})
test('budget reserve, recurring care and itemised exports reconcile', () => {
  const b = quantities(s, winner)
  assert.equal(b.allowance, 228850)
  assert.equal(contingency(1), 1)
  assert.equal(
    b.lines.reduce((x, r) => x + r.unit * r.count, 0),
    winner.cost.upfront,
  )
  assert.equal(
    b.lines.reduce((x, r) => x + r.care * r.count, 0),
    winner.cost.annual,
  )
  assert.deepEqual(
    b.periods.map((t) => t.base),
    [210100, 254500, 310000],
  )
  assert.equal(b.periods[2].withReserve, 339850)
  const sheet = scheduleCSV(winner.items, s).split('\n')
  assert.equal(sheet.length, 8)
  assert.ok(sheet.every((t) => t.split(',').length === 9))
  assert.equal(
    sheet.slice(1).reduce((n, r) => n + Number(r.split(',')[7]), 0),
    winner.cost.upfront,
  )
  const csv = riskCSV(full, 200000, 25000).split('\n')
  assert.equal(csv.length, 12)
  assert.ok(csv.every((t) => t.split(',').length === 9))
  assert.ok(csv.find((t) => t.startsWith('failure,'))!.endsWith(',2'))
})
test('field summary never fabricates observations and counts repeat times separately', () => {
  assert.equal(fieldSummary([]), null)
  const one = fieldCheck(s.project.site, {
    date: '2026-04-15',
    minute: 730,
    height: 2,
    length: 1,
    bearing: 100,
  })
  const r = fieldSummary([one, one, { ...one, minute: 825, error: 0, angleError: 0 }])!
  assert.equal(r.count, 3)
  assert.equal(r.distinct, 2)
  assert.equal(r.length, (one.error * 2) / 3)
  assert.equal(r.angle, (one.angleError * 2) / 3)
  assert.equal(r.worst, one.error)
})
