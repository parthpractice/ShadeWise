import { test } from 'node:test'
import assert from 'node:assert/strict'
import { school, parseStudy, stringifyStudy } from '../src/model/impactConfig.ts'
import { intervalSun, sunAt } from '../src/model/solar.ts'
import { type Item, zones } from '../src/model/site.ts'
import { parseProject, serializeProject, resize } from '../src/model/project.ts'
import { analyseYear, best, monthStudy, leastCost } from '../src/model/annual.ts'
import { assess, stressTest } from '../src/model/risk.ts'
import { frames, evaluate, optimise } from '../src/model/impact.ts'
import { permitted, conflicts, supports, overlaps } from '../src/model/clearance.ts'
import { referenceScenes, delhi } from '../src/model/showcase.ts'
const study = school(),
  site = study.project.site,
  c = study.settings
const data = await analyseYear(study)
const winner = best(data.plans, c.budget, 'volume')
test('clocks stay on whole minutes while interval centres use the full timestamp', () => {
  const last = { ...site, minute: 1435 }
  assert.ok(Number.isFinite(intervalSun(last, 5).elevation))
  assert.throws(() => intervalSun(last, 6))
  assert.throws(() => intervalSun(last, 0))
  assert.throws(() => sunAt({ ...last, minute: 1437.5 }))
  assert.deepEqual(intervalSun(site, 30), sunAt({ ...site, minute: site.minute + 15 }))
  const mid = intervalSun(site, 5).elevation
  assert.ok(
    mid > sunAt({ ...site, minute: 512 }).elevation &&
      mid < sunAt({ ...site, minute: 513 }).elevation,
  )
})
test('one-minute replay separates numerical variation from actual site accuracy', async () => {
  const [run] = await stressTest(study, [winner])
  assert.equal(Math.round(winner.annual), 15601)
  assert.equal(Math.round(run.refinedHours), 15605)
  assert.ok(Math.abs(run.refinedHours - winner.annual) / winner.annual < 0.001)
  assert.equal(assess(run, c.budget, 25000).flips, false)
  assert.equal(assess(run, c.budget, 15604).flips, true)
  assert.equal(assess(run, c.budget, 15604).sensitive, true)
  assert.equal(leastCost(data.plans, 25000), null)
  assert.equal(leastCost(data.plans, winner.annual * 0.95)?.cost.upfront, 126500)
})
test('previous seven-asset proposal fails both fine integration and new circulation rules', () => {
  const legacy: Item[] = [
    [51.33, 22.5],
    [51.33, 31.5],
    [70, 22.5],
    [54, 46.94],
    [34, 33.4],
    [34, 16.6],
    [60.67, 31.5],
  ].map(([x, y], i) => ({
    x,
    y,
    w: i ? 2 : 12,
    d: i ? 2 : 8,
    h: i ? 2.5 : 4,
    id: i + 20,
    kind: i ? 'tree' : 'canopy',
  }))
  const sums = [0, 0]
  for (let m = 0; m < 12; m++)
    for (const [idx, step] of ([5, 1] as const).entries()) {
      const g = frames(monthStudy(study, m), 1, step)
      assert.equal(g.slots.length, 270 / step)
      sums[idx] += (evaluate(g, c, legacy, 5).people * 200) / 12
    }
  assert.ok(sums.every((v) => v > 24000 && v < 25000))
  assert.ok(Math.abs(sums[0] - sums[1]) < 35)
  assert.ok(legacy.filter((a) => !permitted(a, site, true)).length >= 5)
})
test('each scored layout keeps every footing outside occupied and protected space', () => {
  for (const plan of data.plans)
    for (const a of plan.items) {
      assert.deepEqual(conflicts(a, site, true), [])
      for (const pad of supports(a, true))
        for (const z of [...zones(site), ...site.protectedAreas!]) assert.ok(!overlaps(pad, z))
      if (a.kind === 'canopy') for (const z of site.protectedAreas!) assert.ok(!overlaps(a, z))
    }
  assert.equal(winner.items[0].mount, 'south')
  assert.equal(supports(winner.items[0]).length, 2)
  assert.equal(permitted({ ...winner.items[0], mount: undefined }, site), false)
  const regular = school()
  regular.settings.cantilever = false
  assert.ok(optimise(regular).plans.every((p) => p.items.every((a) => !a.mount)))
})
test('boundaries, path clipping and whole-site exclusion cannot be bypassed by settings', () => {
  const tree: Item = { kind: 'tree', id: 25, h: 3, w: 2, d: 2, x: 50, y: 30 }
  const generic = { ...site, protectedAreas: [] }
  assert.equal(permitted(tree, generic), true)
  assert.equal(permitted(tree, generic, true), false)
  assert.equal(permitted({ ...tree, y: 29.99 }, generic), false)
  const full = school()
  full.project.site.protectedAreas!.push({ name: 'Works', x: 42, y: 27, w: 84, d: 54 })
  full.settings.clear = false
  assert.ok(optimise(full).plans.every((p) => p.items.length === 0))
  const copy = parseStudy(stringifyStudy(full))
  assert.equal(copy.project.site.protectedAreas?.length, 8)
  const smaller = resize(copy.project, { ...site, width: 42, depth: 27 })
  assert.equal(smaller.site.protectedAreas?.at(-1)?.w, 42)
  const raw = JSON.parse(stringifyStudy(copy))
  raw.project.site.protectedAreas = []
  assert.equal(parseStudy(JSON.stringify(raw)).project.site.protectedAreas?.length, 7)
  for (const bad of [{ x: -1 }, { w: 0 }, { d: 9999 }, { name: '' }]) {
    raw.project.site.protectedAreas = [{ ...site.protectedAreas![0], ...bad }]
    assert.throws(() => parseStudy(JSON.stringify(raw)))
  }
  const q = JSON.parse(serializeProject(study.project))
  q.proposal[0].mount = 'south'
  assert.throws(() => parseProject(JSON.stringify(q)))
})
test('public examples are reproducible without a map request', () => {
  const r = referenceScenes()
  assert.equal((r.base.fraction * 100).toFixed(1), '16.8')
  assert.equal((r.plan.fraction * 100).toFixed(1), '28.4')
  assert.ok(r.lengths[0]! > r.lengths[1]! && r.lengths[2]! > r.lengths[1]!)
  assert.equal(parseProject(serializeProject(delhi())).site.blocks![0].h, 72.5)
})
