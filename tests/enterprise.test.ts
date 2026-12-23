import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { analyseYear, best } from '../src/model/annual.ts'
import { school } from '../src/model/impactConfig.ts'
import {
  valueOption,
  scenarios,
  outcome,
  recalculate,
  dependencyCSV,
} from '../src/model/investment.ts'
import {
  allocate,
  district,
  coverage,
  portfolioCSV,
  optionsFor,
  type Option,
} from '../src/model/portfolio.ts'
const study = school(),
  data = await analyseYear(study)
const base = best(data.plans, 200000, 'volume')
test('value screen compares unrounded benefit, respects a reachable target and reports real deltas', () => {
  const v = valueOption(data.plans, base, 25000, 200000)!
  assert.deepEqual(
    [v.upfront, v.care, v.ten, v.option.cost.ten, v.meets],
    [29000, 2500, 54000, 175000, false],
  )
  assert.equal(Math.round(v.retained * 10000), 9917)
  assert.equal(valueOption(data.plans, base, 15600, 200000), null)
  assert.equal(valueOption(data.plans, base, null, 200000), null)
  assert.equal(valueOption(data.plans, base, 25000, 0), null)
  assert.equal(valueOption(data.plans, best(data.plans, 0, 'volume'), 10, 0), null)
  const near = { ...v.option, annual: base.annual * 0.95 - 0.001 }
  assert.equal(valueOption([base, near], base, 25000, 200000), null)
})
test('counterfactual searches rebuild feasible layouts and preserve inputs', async () => {
  const original = JSON.stringify(study),
    rows = []
  for (const s of scenarios(study)) {
    const model = await recalculate(study, s, async () => {})
    const r = outcome(s, model, base, 200000, 'volume')!
    assert.ok(r.plan.cost.upfront <= 200000)
    if (s.id === 'structure') {
      assert.equal(Math.round(r.plan.annual), 2166)
      assert.equal(
        r.plan.items.some((i) => i.mount),
        false,
      )
      assert.equal(Math.round(-10000 * r.fraction!), 8612)
    } else if (s.id === 'quote') assert.equal(r.plan.cost.upfront, 197000)
    else if (s.id === 'attendance') assert.equal(Math.round(r.plan.annual), 12463)
    else if (s.id === 'growth') assert.ok(r.plan.annual < base.annual)
    else {
      assert.equal(r.change, 0)
      assert.equal(r.plan.cost.annual, 11025)
      assert.equal(r.plan.cost.ten, 265750)
    }
    rows.push(r)
  }
  assert.equal(JSON.stringify(study), original)
  const csv = dependencyCSV(base, rows, 200000, 'volume', 25000, 200000)
  assert.equal(csv.split('\n').length, 7)
  assert.doesNotMatch(csv, /Nila|77\.5946/)
})
test('unsupported bounds and already excluded scenarios are explicit', () => {
  const s = school()
  Object.assign(s.settings, { cantilever: false, roof: 10000000, roofCare: 1000000, rate: 50 })
  s.settings.uses.forEach((u) => (u.people = 1))
  assert.ok(scenarios(s).every((v) => v.settings === null))
  assert.equal(coverage(study, { ...base, zones: [] }), null)
  const z = best(data.plans, 0, 'volume')
  assert.equal(outcome(scenarios(study)[4], null, z, 0, 'volume')?.fraction, null)
})
const groups: Option[][] = JSON.parse(readFileSync('src/data/district.json', 'utf8'))
test('first school matches a fresh annual run, portfolio sums correctly and CSV stays anonymous', () => {
  const sites = district().map((study, i) => ({ study, options: groups[i] }))
  assert.deepEqual(groups[0], optionsFor({ study, data }))
  const a = allocate(groups, 1000000, 'upfront', 'hours')
  assert.deepEqual([a.upfront, a.care, a.ten, Math.round(a.hours)], [987000, 28000, 1267000, 99605])
  assert.deepEqual(
    a.choices.map((o) => o.plan.cost.upfront),
    [126500, 233000, 192500, 179000, 256000],
  )
  const b = allocate(groups, 1000000, 'upfront', 'access')
  assert.ok(b.floor! > a.floor! && b.hours < a.hours)
  const csv = portfolioCSV(a, sites, 1000000, 'upfront', 'hours')
  assert.equal(csv.split('\n').length, 6)
  assert.doesNotMatch(csv, /Nila|Bengaluru/)
  assert.equal(allocate(groups, 0, 'ten', 'access').hours, 0)
  for (const cap of [-1, NaN, 1.1, 1e10])
    assert.throws(() => allocate(groups, cap, 'upfront', 'hours'))
  assert.throws(() => allocate([], 0, 'upfront', 'hours'))
})
test('both allocation objectives and budgets agree with exhaustive enumeration, including ties', () => {
  const small = groups
    .slice(0, 3)
    .map((g) => [
      g.find((o) => !o.plan.cost.upfront)!,
      ...g.filter((o) => o.plan.cost.upfront).slice(0, 7),
    ])
  const combinations = small[0].flatMap((a) =>
    small[1].flatMap((b) => small[2].map((c) => [a, b, c])),
  )
  for (const basis of ['upfront', 'ten'] as const)
    for (const policy of ['hours', 'access'] as const)
      for (const cap of [1, 125000, 190000, 325000, 500000, 900000]) {
        const candidates = combinations
          .map((g) => ({
            spend: g.reduce((a, o) => a + o.plan.cost[basis], 0),
            floor: Math.min(...g.map((o) => o.coverage!)),
            hours: g.reduce((a, o) => a + o.plan.annual, 0),
          }))
          .filter((g) => g.spend <= cap)
        const winner = candidates.sort(
          (a, b) =>
            (policy === 'access' ? b.floor - a.floor : 0) || b.hours - a.hours || a.spend - b.spend,
        )[0]
        const a = allocate(small, cap, basis, policy)
        assert.equal(a.hours, winner.hours)
        assert.equal(a[basis], winner.spend)
        if (policy === 'access') assert.equal(a.floor, winner.floor)
        assert.deepEqual(
          allocate(
            small.map((g) => [...g].reverse()),
            cap,
            basis,
            policy,
          ),
          a,
        )
      }
})
