import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Download, Landmark, ShieldAlert, Wallet } from 'lucide-react'
import { type Analysis, type Objective, type AnnualPlan, objectives } from './model/annual.ts'
import { type StudyFile, mature } from './model/impactConfig.ts'
import {
  scenarios,
  outcome,
  recalculate,
  valueOption,
  dependencyCSV,
  type Outcome,
} from './model/investment.ts'
import { ImpactMap } from './ImpactMap.tsx'
import { download } from './Files.tsx'
import { inr } from './ImpactDetails.tsx'

export const fmt = (n: number) => Math.round(n).toLocaleString('en-IN')
export const assets = (p: Pick<AnnualPlan, 'cost'>) =>
  [
    p.cost.trees ? p.cost.trees + (p.cost.trees === 1 ? ' tree' : ' trees') : '',
    p.cost.roofs ? p.cost.roofs + (p.cost.roofs === 1 ? ' canopy' : ' canopies') : '',
  ]
    .filter(Boolean)
    .join(' + ') || 'Existing site'
import { exampleChecks } from './samples.ts'
const results = new WeakMap<StudyFile, Map<string, Analysis>>()
export type InvestmentProps = {
  study: StudyFile
  data: Analysis
  plan: AnnualPlan
  goal: Objective
  cap: number
  valid: boolean
  target: string
  minute: number
  setCap: (n: number) => void
  prioritise: (v: Objective) => void
  go: (where: 'overview' | 'dependencies' | 'portfolio' | 'proposal' | 'risk') => void
}
export const alternative = (p: InvestmentProps) =>
  valueOption(
    p.data.plans,
    p.plan,
    p.valid ? Number(p.target) : null,
    Math.min(p.cap, p.study.settings.budget),
  )
const loss = (r: Outcome) =>
  r.fraction === null
    ? 'No base gain'
    : Math.abs(r.fraction * 100).toFixed(1) +
      '% ' +
      (r.change > 0 ? 'more' : r.change < 0 ? 'less' : 'change')
export function useDependencies(
  study: StudyFile,
  plan: AnnualPlan,
  cap: number,
  goal: Objective,
  mode: 'all' | 'structure' | 'none',
) {
  const cases = useMemo(() => scenarios(study), [study])
  const [progress, report] = useState(0),
    [error, fail] = useState(false)
  const [cache] = useState(() => results.get(study) ?? exampleChecks(study))
  useEffect(() => {
    if (mode === 'none') return
    results.set(study, cache)
    let stopped = false
    const queue = cases.filter(
      (r) =>
        r.settings &&
        r.id !== 'care' &&
        (mode === 'all' || r.id === 'structure') &&
        !cache.has(r.id),
    )
    async function run() {
      for (const [i, s] of queue.entries()) {
        const data = await recalculate(study, s, async (n) => {
          if (stopped) throw Error()
          report(Math.min(99, Math.floor((i * 100 + n) / queue.length)))
          await new Promise((resolve) => setTimeout(resolve, 0))
          if (stopped) throw Error()
        })
        if (stopped) return
        if (data) cache.set(s.id, data)
      }
      if (!stopped) report(100)
    }
    const timer = setTimeout(
      () => {
        fail(false)
        report(0)
        run().catch(() => {
          if (!stopped) fail(true)
        })
      },
      mode === 'all' ? 0 : 240,
    )
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [cases, study, mode, cache])
  const rows = cases
    .map((r) => outcome(r, cache.get(r.id) ?? null, plan, cap, goal))
    .filter((r): r is Outcome => !!r)
  return {
    rows,
    structure: rows.find((r) => r.scenario.id === 'structure'),
    missing: cases.filter((r) => !r.settings),
    ready: rows.length === cases.filter((r) => r.settings).length,
    progress,
    error,
  }
}
type Checks = ReturnType<typeof useDependencies>
export function ReviewCards({ p, checks }: { p: InvestmentProps; checks: Checks }) {
  const a = alternative(p),
    r = checks.structure
  return (
    <section className="eCards" aria-label="Decision priorities">
      <article>
        <div className="eLabel">
          <Wallet />
          Financial recommendation
        </div>
        {a ? (
          <>
            <h2>
              {a.ten > 0
                ? 'Save ' + inr(a.ten) + ' over ten years'
                : 'Compare a lower upfront cost'}
            </h2>
            <p>
              {assets(a.option)} retains {(100 * a.retained).toFixed(2)}% of the gain (
              {fmt(a.option.annual)} hours).{' '}
              {a.meets ? 'It meets the hours target.' : 'It still misses the hours target.'}
            </p>
            <dl>
              {[
                ['Install', a.option.cost.upfront, a.upfront],
                ['Care / year', a.option.cost.annual, a.care],
                ['Ten years', a.option.cost.ten, a.ten],
              ].map(([name, v, d]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{inr(Number(v))}</dd>
                  <dt>
                    {inr(Math.abs(Number(d)))} {Number(d) < 0 ? 'more' : 'less'}
                  </dt>
                </div>
              ))}
            </dl>
            <button
              className="iOutline"
              onClick={() => {
                p.setCap(a.option.cost.upfront)
                p.prioritise('volume')
                window.scrollTo(0, 0)
              }}
            >
              Preview lower-cost layout <ArrowRight />
            </button>
          </>
        ) : (
          <>
            <h2>{p.valid ? 'No qualifying cheaper layout' : 'Check the annual target'}</h2>
            <p>
              Selected ten-year cost {inr(p.plan.cost.ten)}. We look for a lower installation cost
              that retains 95% of the hours and preserves any achieved hours target.
            </p>
            <button className="iOutline" onClick={() => p.go('risk')}>
              Review assumptions <ArrowRight />
            </button>
          </>
        )}
        <small>
          Constant prices · installation plus ten years of care. Compare zone coverage before
          switching.
        </small>
      </article>
      <article>
        <div className="eLabel">
          <ShieldAlert />
          Structural dependency
        </div>
        <h2>
          {r
            ? loss(r) + ' shade gain without cantilevers'
            : p.study.settings.cantilever
              ? 'Check the roof supports'
              : 'Cantilevers excluded'}
        </h2>
        <p>
          {r
            ? 'A fresh search at ' +
              inr(p.cap) +
              ' selects ' +
              assets(r.plan) +
              ' for ' +
              inr(r.plan.cost.upfront) +
              '. Annual gain changes from ' +
              fmt(p.plan.annual) +
              ' to ' +
              fmt(r.plan.annual) +
              ' hours.'
            : checks.error
              ? 'Unable to calculate the fallback. Check the study settings.'
              : p.study.settings.cantilever
                ? 'Testing the available layouts without cantilever supports…'
                : 'Only conventional canopies and trees are eligible.'}
        </p>
        {p.plan.items.some((i) => i.mount) && (
          <p className="eWarn">
            Before approval, verify foundations, loads and clearances with a structural engineer.
          </p>
        )}
        <button className="iOutline" onClick={() => p.go('dependencies')}>
          Inspect dependencies <ArrowRight />
        </button>
      </article>
      <article>
        <div className="eLabel">
          <Landmark />
          Portfolio planning
        </div>
        <h2>Which schools should receive funding first?</h2>
        <p>
          Compare total hours with access for the least-served school. Test a shared ₹10 lakh budget
          on five fictional campuses, or use local studies.
        </p>
        <button className="iOutline" onClick={() => p.go('portfolio')}>
          Plan a portfolio <ArrowRight />
        </button>
      </article>
    </section>
  )
}
export function Dependencies({ p, checks }: { p: InvestmentProps; checks: Checks }) {
  const { rows, missing, ready, error, progress } = checks
  const [inspect, select] = useState('structure')
  const chosen = rows.find((o) => o.scenario.id === inspect) ?? rows[0]
  const max = Math.max(1, p.plan.annual, ...rows.map((r) => r.plan.annual))
  const c = p.study.settings
  return (
    <div className="eDepend">
      <div className="dControls">
        <div>
          <b>Re-plan after an assumption changes</b>
          <p>
            Each search keeps the {inr(p.cap)} limit and “{objectives[p.goal]}” objective. The risk
            screen holds positions fixed. Care changes costs only.
          </p>
        </div>
        <button
          className="iOutline"
          disabled={!ready}
          onClick={() =>
            download(
              'ShadeWise-dependencies.csv',
              dependencyCSV(
                p.plan,
                rows,
                p.cap,
                p.goal,
                p.valid ? Number(p.target) : null,
                c.budget,
              ),
              'text/csv',
            )
          }
        >
          <Download />
          Dependency CSV
        </button>
      </div>
      {error ? (
        <p role="alert">Unable to complete the search. Check the site settings.</p>
      ) : (
        !ready && <p role="status">Comparing alternatives on this device · {progress}%</p>
      )}
      <div className="ePair">
        <section className="dBox">
          <div className="eLabel">Extra shaded person-hours / year</div>
          <h2>Selected plan · {fmt(p.plan.annual)}</h2>
          <p>
            {assets(p.plan)} · {inr(p.plan.cost.upfront)} installed · {inr(p.plan.cost.ten)} over
            ten years
          </p>
          {rows.map((r) => (
            <button
              key={r.scenario.id}
              className="eResult"
              aria-pressed={chosen === r}
              onClick={() => select(r.scenario.id)}
            >
              <span>
                <b>{r.scenario.name}</b>
                <strong>{fmt(r.plan.annual)}</strong>
              </span>
              <span className="eTrack">
                <i style={{ width: (100 * r.plan.annual) / max + '%' }} />
              </span>
              <span>
                <small>{assets(r.plan)}</small>
                <small>{loss(r)}</small>
              </span>
            </button>
          ))}
          {missing.map((r) => (
            <p key={r.id}>
              {r.name} skipped. {r.change}
            </p>
          ))}
        </section>
        {chosen && (
          <section className="dBox">
            <div className="eLabel">
              {chosen.scenario.id === 'care'
                ? 'Fixed layout · care only'
                : chosen.count + ' affordable layouts'}
            </div>
            <h2>{chosen.scenario.name}</h2>
            <p>{chosen.scenario.change}</p>
            <div className="eMap">
              <ImpactMap
                study={p.study}
                grown={chosen.plan.items.map((i) =>
                  mature(i, chosen.scenario.settings!, c.horizon),
                )}
                minute={p.minute}
                clearances
              />
            </div>
            <div className="eNumbers">
              <span>
                Installation<b>{inr(chosen.plan.cost.upfront)}</b>
              </span>
              <span>
                Annual care<b>{inr(chosen.plan.cost.annual)}</b>
              </span>
              <span>
                Ten years<b>{inr(chosen.plan.cost.ten)}</b>
              </span>
            </div>
            <p>
              {p.valid
                ? (chosen.plan.annual >= Number(p.target) ? 'Meets' : 'Misses') +
                  ' the ' +
                  fmt(Number(p.target)) +
                  ' hour target.'
                : 'Correct the annual target in Risk.'}{' '}
              {chosen.plan.cost.upfront > c.budget ? 'Over study budget.' : 'Within study budget.'}{' '}
              {chosen.plan.items.some((i) => i.mount)
                ? 'Requires structural review of the cantilever.'
                : 'Verify all supports on site.'}
            </p>
            <small>
              Preview on {p.study.project.site.date} · red outlines mark exclusions. Estimates use
              the same annual sampling rules.
            </small>
          </section>
        )}
      </div>
      <p>
        One change at a time. The search uses a bounded set of layouts. The results describe
        possible redesigns, not likelihoods. Confirm local prices and attendance before a funding
        decision.
      </p>
    </div>
  )
}
