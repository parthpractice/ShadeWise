import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  school,
  defaults,
  checkInputs,
  parseStudy,
  stringifyStudy,
  mature,
  finance,
  overlaps,
  species,
} from '../src/model/impactConfig.ts'
import { optimise, asProject, sensitivity, keyOf } from '../src/model/impact.ts'
import { plaza, parseProject, serializeProject } from '../src/model/project.ts'
import { validItem } from '../src/model/site.ts'
import { fieldCheck, observationCSV } from '../src/model/field.ts'
import { horizonCosts, reportCSV } from '../src/model/finance.ts'
import { sunAt } from '../src/model/solar.ts'
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6)
test('Bengaluru case round-trips as a normal editable project and an Impact file', () => {
  const study = school()
  assert.deepEqual(parseStudy(stringifyStudy(study)), study)
  assert.equal(study.project.site.offset, 5.5)
  const run = optimise(study)
  const a = run.plans[0]
  assert.equal(run.slots, 54)
  assert.ok(run.tested > 10)
  assert.ok(a.cost.trees > 0 && a.cost.roofs > 0)
  assert.ok(a.result.people > 0)
  for (const age of [0, 5, 10, 15]) {
    const project = asProject(study, run.at(a.items, age), 777)
    assert.deepEqual(parseProject(serializeProject(project)), project)
    assert.equal(project.site.minute, 777)
    assert.ok(project.proposal.every((item) => validItem(item, project.site)))
  }
})
test('Equal zone and people-first scores expose a trade-off across zones', () => {
  const study = school()
  study.project.site.date = '2026-01-15'
  study.settings.budget = 14500
  const [p, e] = optimise(study).plans
  assert.ok(p.result.byZone[0].after > e.result.byZone[0].after)
  assert.ok(p.result.byZone[1].after < e.result.byZone[1].after)
  study.settings.focus = 1
  const lunch = optimise(study).plans[0]
  assert.ok(lunch.result.byZone[1].after > p.result.byZone[1].after)
  assert.notEqual(keyOf(lunch.items), keyOf(p.items))
})
test('Priority changes scores, never raw exposure, and new shadow is counted once', () => {
  const s = school(),
    first = optimise(s),
    items = first.plans[0].items
  const x = first.at(items, 5)
  const total = x.readings.reduce(
    (n, r) => n + (r.added * s.settings.uses[r.zone].people * 5) / 60,
    0,
  )
  close(total, x.people)
  close(first.at([...items, ...items], 5).people, total)
  const change = structuredClone(s)
  change.settings.focus = 2
  change.settings.uses[1].weight = 3
  close(optimise(change).at(items, 5).people, total)
  s.settings.uses.forEach((u) => (u.people *= 2))
  close(optimise(s).at(items, 5).people, 2 * total)
})
test('Limits and ties are deterministic, affordable and collision-free at maturity', () => {
  const s = school()
  for (const budget of [0, 14499, 14500, 112000, 200000, 1000000]) {
    s.settings.budget = budget
    const run = optimise(s)
    assert.deepEqual(run.plans, optimise(s).plans)
    for (const q of run.plans) {
      assert.ok(q.cost.upfront <= budget)
      assert.ok(q.items.length <= 8)
      assert.equal(q.cost.upfront + q.cost.balance, budget)
      if (budget < s.settings.tree) assert.equal(q.items.length, 0)
      const all = q.items.map((v) => mature(v, s.settings, 30))
      for (const [i, v] of all.entries()) {
        assert.ok(!s.project.proposal.some((a) => overlaps(a, v)))
        assert.ok(!all.slice(i + 1).some((a) => overlaps(a, v)))
      }
    }
  }
})
test('No night benefit and no candidates on an entirely occupied site', () => {
  const s = school()
  for (const u of s.settings.uses) {
    u.start = 0
    u.end = 60
  }
  const run = optimise(s)
  assert.equal(run.slots, 0)
  assert.equal(run.plans[0].result.people, 0)
  const full = school()
  full.project.proposal = [{ id: 1, kind: 'building', w: 84, d: 54, h: 12, x: 42, y: 27 }]
  const blocked = optimise(full)
  assert.equal(blocked.slots, 0)
  assert.equal(blocked.tested, 0)
  assert.equal(blocked.plans[0].items.length, 0)
})
test('Study importer rejects invalid prices, schedules, attendance, species, coordinates and malformed files', () => {
  for (const patch of [
    { budget: -1 },
    { days: 366 },
    { kind: '__proto__' },
    { rate: 0 },
    { spread: 51 },
    { tree: 0 },
    { goal: 0 },
    { focus: 5 },
    { uses: [] },
    { uses: [{}] },
    { uses: null },
  ]) {
    const s = school()
    assert.throws(() => checkInputs(s.project, Object.assign(s.settings, patch)))
  }
  const s = school()
  s.settings.uses[0].end = s.settings.uses[0].start
  assert.throws(() => stringifyStudy(s))
  const good = school()
  good.project.site.lat = 91
  assert.throws(() => parseStudy(stringifyStudy(good)))
  assert.throws(() => parseStudy('{}'))
  assert.throws(() => parseStudy('not JSON'))
  const zero = school()
  zero.settings.uses.forEach((u) => (u.people = 0))
  assert.throws(() => stringifyStudy(zero))
})
test('Species profiles are bounded and do not age established assets or canopies', () => {
  const s = school(),
    a = optimise(s).plans[0].items
  const tree = a.find((v) => v.kind === 'tree')!,
    roof = a.find((v) => v.kind === 'canopy')!
  for (const kind of ['neem', 'pongamia', 'compact'] as const) {
    s.settings.kind = kind
    assert.deepEqual(mature(tree, s.settings, 0), tree)
    assert.equal(mature(tree, s.settings, 30).w, species[kind].crown)
    assert.ok(mature(tree, s.settings, 3).w < mature(tree, s.settings, 6).w)
    assert.equal(mature(roof, s.settings, 15), roof)
  }
})
test('Whole-life projections use annual care and changing exposure, avoiding division by zero', () => {
  const s = school(),
    run = optimise(s),
    p = run.plans[0],
    c = s.settings
  const { periods, profiles } = horizonCosts(p, c, run.at)
  assert.equal(profiles.length, 16)
  assert.equal(periods[0].total, p.cost.upfront + 5 * p.cost.annual)
  assert.equal(periods[1].total, p.cost.upfront + 10 * p.cost.annual)
  close(
    periods[0].personHours,
    profiles.slice(0, 5).reduce((n, v) => n + v.people * c.days, 0),
  )
  assert.equal(p.cost.upfront, p.cost.trees * c.tree + p.cost.roofs * c.roof)
  assert.ok(periods[1].perMetre! > 0)
  const empty = { ...p, items: [], cost: finance([], c) }
  assert.equal(horizonCosts(empty, c, run.at).periods[0].perPerson, null)
  const csv = reportCSV(p, c, s.project.site.date, p.result)
  assert.equal(csv.split('\n').length, 1 + run.slots)
  assert.ok(!csv.includes('NaN'))
})
test('Height scenarios compare fixed and recomputed locations and preserve the input', () => {
  const s = school(),
    before = stringifyStudy(s),
    p = optimise(s).plans[0],
    r = sensitivity(s, p)
  assert.deepEqual(
    r.map((v) => v.factor),
    [0.8, 1, 1.2],
  )
  close(r[1].fixed, p.result.people)
  assert.equal(r[1].changed, false)
  assert.ok(r.every((row) => Number.isFinite(row.fixed)))
  const winter = school()
  winter.project.site.date = '2026-01-15'
  const alt = sensitivity(winter, optimise(winter).plans[0])
  assert.notEqual(alt[0].fixed, alt[2].fixed)
  assert.equal(before, stringifyStudy(s))
  const atlas = plaza()
  assert.ok(optimise({ project: atlas, settings: defaults(atlas) }).plans.length === 4)
})
test('Field check predicts length and compass direction, validates inputs and handles night', () => {
  const site = school().project.site
  const sun = sunAt(site)
  const input = {
    date: site.date,
    minute: site.minute,
    height: 2,
    length: 2 / Math.tan((sun.elevation * Math.PI) / 180),
    bearing: (sun.azimuth + 180) % 360,
  }
  const r = fieldCheck(site, input)
  close(r.error, 0)
  close(r.angleError, 0)
  const measured = fieldCheck(site, {
    ...input,
    bearing: (input.bearing + 355) % 360,
    length: input.length + 0.2,
  })
  close(measured.angleError, 5)
  close(measured.error, 0.2)
  assert.ok(observationCSV([measured], site).includes('0.200'))
  assert.throws(() => fieldCheck(site, { ...input, minute: 0 }))
  assert.throws(() => fieldCheck(site, { ...input, length: -5 }))
  assert.throws(() => fieldCheck(site, { ...input, bearing: 361 }))
})
