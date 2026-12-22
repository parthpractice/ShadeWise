import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  analyseYear,
  annualCSV,
  best,
  budgetLevels,
  curveCSV,
  equityIndex,
  leastCost,
  monthStudy,
  objectives,
} from '../src/model/annual.ts'
import {
  school,
  parseStudy,
  stringifyStudy,
  checkInputs,
  overlaps,
  species,
} from '../src/model/impactConfig.ts'
import { keyOf, optimise } from '../src/model/impact.ts'
import { parseProject, serializeProject } from '../src/model/project.ts'

const s = school(),
  cap = s.settings.budget,
  data = await analyseYear(s)
const main = best(data.plans, cap, 'volume'),
  fair = best(data.plans, cap, 'equity')
function close(a: number, b: number) {
  assert.ok(Math.abs(a - b) < 1e-7, a + ' vs ' + b)
}
test('equity splits the score between equal zone attainment and its minimum', () => {
  assert.equal(equityIndex([null, null], 0.4), null)
  assert.equal(equityIndex([0, 0], 0.4), 0)
  assert.equal(equityIndex([0.4, 0.4, 1, null], 0.4), 100)
  assert.equal(equityIndex([0.2, 0.2], 0.4), 50)
  assert.equal(equityIndex([0.4, 0], 0.4), 25)
  close(equityIndex([0.4, 0.1, 0.4], 0.4)!, 50)
  for (const bad of [NaN, -1, 1.001, Infinity]) assert.throws(() => equityIndex([bad], 0.4))
  assert.throws(() => equityIndex([1], 0))
})
test('annual search replays the same fixed assets in every month on a fresh daily grid', () => {
  assert.ok(data.plans.length === 41)
  assert.equal(data.plans.length, new Set(data.plans.map((p) => p.key)).size)
  assert.deepEqual(s, school())
  assert.equal(data.reference.key, keyOf(optimise(s).plans[0].items))
  let hours = 0
  for (const [i, r] of main.monthly.entries()) {
    const day = monthStudy(s, i),
      evaluated = optimise(day).at(main.items, s.settings.horizon)
    assert.equal(r.date, day.project.site.date)
    assert.equal(r.offset, 5.5)
    assert.equal(r.samples, 54)
    close(r.people, evaluated.people)
    evaluated.byZone.forEach((z, j) => {
      close(r.zones[j].after, z.after)
      close(r.zones[j].before, z.before)
    })
    hours += evaluated.people
  }
  close(hours / 12, main.daily)
  close((hours * 200) / 12, main.annual)
  close(main.weakest.people, Math.min(...main.monthly.map((m) => m.people)))
  assert.equal(Math.round(main.annual), 15601)
  assert.equal(Math.round(data.reference.annual), 15350)
  assert.equal(main.cost.upfront, 155500)
  assert.ok(fair.equity! > main.equity! && fair.annual < main.annual)
  assert.ok(best(data.plans, cap, 'floor').weakest.people > main.weakest.people)
  assert.equal(best(data.plans, cap, 'floor').key, data.reference.key)
  assert.equal(
    best(data.plans, cap, 'priority').priority,
    Math.max(...data.plans.filter((q) => q.cost.upfront <= cap).map((q) => q.priority)),
  )
})
test('scenario layouts respect capital, capacity, uniqueness and mature spacing', () => {
  for (const p of data.plans) {
    assert.ok(p.items.length <= 8)
    assert.ok(p.cost.upfront <= cap * 2)
    assert.equal(p.items.length, new Set(p.items.map((i) => i.id)).size)
    const spaces = p.items.map((i) =>
      i.kind === 'tree' ? { ...i, w: species.neem.crown, d: species.neem.crown } : i,
    )
    spaces.forEach((item, i) =>
      assert.ok(![...s.project.proposal, ...spaces.slice(0, i)].some((a) => overlaps(item, a))),
    )
    assert.ok(p.equity! >= p.before! && p.equity! <= 100)
  }
  for (const k of Object.keys(objectives) as (keyof typeof objectives)[]) {
    assert.equal(best([...data.plans].reverse(), cap, k).key, best(data.plans, cap, k).key)
  }
  const clone = { ...main, key: 'A', cost: { ...main.cost, upfront: 1 } }
  assert.equal(best([main, clone], cap, 'volume'), clone)
  assert.equal(best([clone, { ...clone, key: 'B' }], cap, 'volume'), clone)
})
test('budget intelligence uses real incremental cost and finds the cheapest tested qualifying layout', () => {
  assert.deepEqual(data.caps, [0, 50000, 100000, 150000, 200000, 250000, 300000, 400000])
  assert.equal(data.curve[0].plan.annual, 0)
  assert.equal(data.curve[0].marginal, null)
  for (const [i, r] of data.curve.entries()) {
    assert.ok(r.plan.cost.upfront <= r.cap)
    if (i) {
      const prev = data.curve[i - 1].plan
      assert.ok(r.plan.annual >= prev.annual)
      if (r.extra === 0) assert.equal(r.marginal, null)
      else
        close(
          r.marginal!,
          (r.plan.cost.upfront - prev.cost.upfront) / (r.plan.annual - prev.annual),
        )
    }
  }
  assert.equal(leastCost(data.plans, 0)?.cost.upfront, 0)
  assert.equal(leastCost(data.plans, 1e8), null)
  assert.equal(leastCost(data.plans, 25000), null)
  const p = leastCost(data.plans, 15000)!
  assert.equal(p.cost.upfront, 126500)
  assert.ok(p.annual >= 15000)
  const replay = Array.from(
    { length: 12 },
    (_, i) => optimise(monthStudy(s, i)).at(p.items, 5).people,
  )
  close((replay.reduce((a, b) => a + b, 0) * 200) / 12, p.annual)
  assert.ok(!data.plans.some((q) => q.cost.upfront < p.cost.upfront && q.annual >= 15000))
  for (const invalid of [-1, NaN, Infinity]) {
    assert.throws(() => leastCost(data.plans, invalid))
    assert.throws(() => budgetLevels(invalid))
  }
  assert.equal(budgetLevels(100000000).at(-1), 100000000)
})
test('an edited calendar survives a local study round trip and excludes closed months', async () => {
  const next = school()
  next.settings.openMonths = Array.from({ length: 12 }, (_, i) => i === 3)
  next.settings.days = 15
  const restored = parseStudy(stringifyStudy(next))
  assert.deepEqual(restored.settings.openMonths, next.settings.openMonths)
  const single = await analyseYear(restored)
  const p = best(single.plans, cap, 'volume')
  close(p.annual, p.monthly[3].people * 15)
  assert.equal(p.weakest.date, '2026-04-15')
  assert.equal(p.monthly.filter((m) => m.open).length, 1)
  for (const v of [
    [],
    Array(12).fill(false),
    Array(12).fill(1),
    Array(13).fill(true),
    Array(11).fill(true),
  ]) {
    next.settings.openMonths = v
    assert.throws(() => checkInputs(next.project, next.settings))
  }
})
test('local offsets follow the month, fixed offsets remain fixed and leap-day input is valid', () => {
  const next = school()
  next.project.site.date = '2028-02-29'
  next.project.site.zoneId = 'America/New_York'
  assert.equal(monthStudy(next, 0).project.site.offset, -5)
  assert.equal(monthStudy(next, 6).project.site.offset, -4)
  delete next.project.site.zoneId
  assert.equal(monthStudy(next, 6).project.site.offset, 5.5)
  assert.throws(() => monthStudy(next, 12))
  assert.equal(monthStudy(next, 1).project.site.date, '2028-02-15')
  assert.equal(parseProject(serializeProject(monthStudy(next, 1).project)).site.date, '2028-02-15')
})
test('polar darkness, zero budgets, excluded zones and cancellation have explicit results', async () => {
  const next = school()
  Object.assign(next.project.site, { lat: 89.8, lon: 0, zoneId: 'UTC', offset: 0 })
  next.settings.openMonths = Array.from({ length: 12 }, (_, i) => i === 0)
  next.settings.days = 20
  next.settings.budget = 0
  next.settings.uses[1].people = 0
  const dark = await analyseYear(next)
  const p = best(dark.plans, 0, 'equity')
  assert.equal(p.annual, 0)
  assert.equal(p.equity, null)
  assert.equal(p.weakest.samples, 0)
  assert.equal(p.zones[1].after, null)
  assert.ok(dark.curve.every((r) => r.marginal === null))
  await assert.rejects(
    analyseYear(s, async (progress) => {
      if (progress >= 4) throw Error('cancelled')
    }),
    /cancelled/,
  )
})
test('CSV has twelve monthly sets, cost steps and no user-entered strings', () => {
  const local = school()
  local.project.title = '=PRIVATE()'
  const lines = annualCSV(main, local, cap).split('\n')
  assert.equal(lines.length, 37)
  assert.ok(lines.every((l) => l.split(',').length === 19 && !l.includes('PRIVATE')))
  const rows = curveCSV(data).split('\n')
  assert.equal(rows.length, 9)
  assert.ok(rows.every((l) => l.split(',').length === 13))
})

test('annual view settings round-trip, reject bad choices and constrain calendar capacity', () => {
  const plan = school()
  plan.annualView = { goal: 'equity', month: 8, cap: 300000, target: 20000, minute: 420 }
  assert.deepEqual(parseStudy(stringifyStudy(plan)).annualView, plan.annualView)
  for (const v of [
    { goal: 'unknown' },
    { month: -1 },
    { minute: 1440 },
    { cap: 1e9 },
    { target: 0 },
  ]) {
    const candidate = JSON.parse(stringifyStudy(plan))
    Object.assign(candidate.annualView, v)
    assert.throws(() => parseStudy(JSON.stringify(candidate)), /annual view/)
  }
  plan.settings.openMonths = Array.from({ length: 12 }, (_, i) => i === 1)
  plan.settings.days = 29
  assert.throws(() => checkInputs(plan.project, plan.settings), /28/)
  plan.project.site.date = '2028-02-29'
  assert.doesNotThrow(() => checkInputs(plan.project, plan.settings))
})
test('calendar replay uses all 365 dates and reproduces every mid-month measurement', async () => {
  const { verifyDates, dateCSV } = await import('../src/model/calendar.ts')
  const run = await verifyDates(s, main, data.reference)
  assert.equal(run.rows.length, 365)
  assert.equal(dateCSV(run).split('\n').length, 366)
  assert.equal(run.rows.at(-1)?.date, '2026-12-31')
  for (const m of main.monthly) close(run.rows.find((r) => r.date === m.date)!.selected, m.people)
  assert.ok(run.selectedHours > run.referenceHours)
  close(run.delta, run.selectedHours - main.annual)
  const feb = school()
  feb.project.site.date = '2028-02-29'
  feb.settings.openMonths = Array.from({ length: 12 }, (_, i) => i === 1)
  feb.settings.days = 19
  const one = await analyseYear(feb)
  const leap = await verifyDates(feb, one.reference, one.reference)
  assert.equal(leap.rows.length, 29)
  assert.equal(leap.rows.at(-1)?.date, '2028-02-29')
  close(leap.selectedHours, leap.referenceHours)
  close(leap.selectedHours, (leap.rows.reduce((t, r) => t + r.selected, 0) * 19) / 29)
})
