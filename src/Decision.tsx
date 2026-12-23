import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  ChartNoAxesCombined,
  Compass,
  Download,
  FileText,
  MapPin,
  Pause,
  Play,
  Printer,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
} from 'lucide-react'
import {
  type AnnualPlan,
  type Analysis,
  type Objective,
  best,
  months,
  monthStudy,
  objectives,
  leastCost,
} from './model/annual.ts'
import { mature, species, type StudyFile } from './model/impactConfig.ts'
import {
  assess,
  cases,
  stressTest,
  type Exposure,
  riskCSV,
  countDays,
  quantities,
  scheduleCSV,
  fieldSummary,
} from './model/risk.ts'
import type { Checked } from './model/field.ts'
import type { Replay } from './model/calendar.ts'
import { inr, pct } from './ImpactDetails.tsx'
import { clock } from './model/brief.ts'
import { ImpactMap } from './ImpactMap.tsx'
import { download } from './Files.tsx'
import { conflicts } from './model/clearance.ts'
import { delhi, referenceScenes } from './model/showcase.ts'
import type { Project } from './model/project.ts'
import aerial from './data/boston.jpg?inline'
import { sunAt } from './model/solar.ts'
import { alternative, ReviewCards, Dependencies, useDependencies } from './Investment.tsx'
import { Tour } from './Tour.tsx'
export type DecisionNav = {
  screen?: 'overview' | 'risk' | 'proposal' | 'dependencies'
  go: (
    v: 'overview' | 'risk' | 'proposal' | 'annual' | 'field' | 'dependencies' | 'portfolio',
  ) => void
  settings: () => void
  explore: () => void
  example: (project: Project) => void
  checks: Checked[]
}
type Props = DecisionNav & {
  study: StudyFile
  plan: AnnualPlan
  data: Analysis
  cap: number
  goal: Objective
  month: number
  minute: number
  changeTime: (t: number) => void
  selectMonth: (n: number) => void
  prioritise: (v: Objective) => void
  setCap: (n: number) => void
  target: string
  setTarget: (s: string) => void
  valid: boolean
  cheapest: AnnualPlan | null
  replay: Replay | null
}
const fmt = (n: number) => Math.round(n).toLocaleString('en-IN')
const delta = (n: number) => (n > 0 ? '+' : '') + fmt(n)
const index = (v: number | null) => (v === null ? 'No sample' : v.toFixed(1))
const assets = (p: AnnualPlan) =>
  [
    p.cost.trees ? p.cost.trees + ' ' + (p.cost.trees === 1 ? 'tree' : 'trees') : '',
    p.cost.roofs ? p.cost.roofs + ' ' + (p.cost.roofs === 1 ? 'canopy' : 'canopies') : '',
  ]
    .filter(Boolean)
    .join(' + ') || 'Existing site'
const params = (p: Props) => ({
  c: p.study.settings,
  site: p.study.project.site,
  sample: monthStudy(p.study, p.month),
  grown: p.plan.items.map((a) => mature(a, p.study.settings, p.study.settings.horizon)),
})
function Objective({ p }: { p: Props }) {
  return (
    <label>
      Plan objective
      <select value={p.goal} onChange={(e) => p.prioritise(e.target.value as Objective)}>
        {(Object.keys(objectives) as Objective[]).map((k) => (
          <option key={k} value={k}>
            {objectives[k]}
          </option>
        ))}
      </select>
    </label>
  )
}
function Header({ p, title, tour }: { p: Props; title: string; tour?: () => void }) {
  const c = p.study.settings
  return (
    <div className="dTop">
      <div>
        <p className="iEyebrow">
          <MapPin />
          {p.study.project.title} · {p.study.project.place}
        </p>
        <h1>{title}</h1>
      </div>
      <div className="iActions">
        {tour && (
          <button className="iPrimary eStart" onClick={tour}>
            <Play />
            Start 90-second demo
          </button>
        )}
        {p.screen !== 'proposal' && <Objective p={p} />}
        <button className="iOutline" onClick={p.settings}>
          <SlidersHorizontal />
          Plan settings
        </button>
      </div>
      {p.cap !== c.budget && (
        <div className="dWarn iPair">
          <span>
            Preview limit {inr(p.cap)} · approved study budget {inr(c.budget)}. Cost checks use the
            study budget.
          </span>
          <button onClick={() => p.setCap(c.budget)}>Restore study budget</button>
        </div>
      )}
    </div>
  )
}
function PublicSites({ open }: { open: (project: Project) => void }) {
  const { reference, base, plan, lengths } = useMemo(referenceScenes, [])
  return (
    <section className="pSites" aria-label="Real locations">
      <article>
        <img src={aerial} alt="Boston City Hall Plaza aerial from MassGIS" />
        <div>
          <small>REAL AERIAL · MASSGIS 2025</small>
          <h3>Boston City Hall Plaza</h3>
          <p>
            {pct(base.fraction)} → {pct(plan.fraction)} modelled shade at 16:30. Compare the
            illustrative design with the baseline over an actual aerial.
          </p>
          <button className="iOutline" onClick={() => open(reference)}>
            Compare Boston in 3D <ArrowRight />
          </button>
        </div>
      </article>
      <article>
        <div>
          <small>NEW DELHI · 72.5 M PUBLISHED HEIGHT</small>
          <h3>Qutb Minar</h3>
          <p>
            15 April · level ground, simplified monument. Projected tip distance from the centre at
            three local times.
          </p>
          <dl>
            {lengths.map((v, i) => (
              <div key={i}>
                <dt>{['09:00', '12:30', '16:00'][i]}</dt>
                <dd>{v?.toFixed(1)} m</dd>
              </div>
            ))}
          </dl>
          <button className="iOutline" onClick={() => open(delhi())}>
            Explore Delhi in 3D <ArrowRight />
          </button>
        </div>
      </article>
      <p>
        Examples open in Atlas. Undo restores the previous Atlas scene. Your planning study stays
        open. Both examples work offline.
      </p>
    </section>
  )
}
type Checks = ReturnType<typeof useDependencies>
function Overview({ p, checks }: { p: Props; checks: Checks }) {
  const [tour, show] = useState(false)
  const { c, sample, grown } = params(p),
    { plan, data } = p
  const [playing, play] = useState(false),
    [before, compare] = useState(false),
    [limits, toggleLimits] = useState(false)
  const sun = sunAt({ ...sample.project.site, minute: p.minute })
  const set = p.changeTime
  const minute = p.minute
  useEffect(() => {
    if (!playing) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const id = setTimeout(() => set(minute >= 1080 ? 360 : minute + 15), reduced ? 1200 : 300)
    return () => clearTimeout(id)
  }, [minute, playing, set])
  const cheaper = alternative(p)
  const diff = plan.annual - data.reference.annual
  const selected = plan.monthly[p.month]
  const campus = p.study.project.place === 'Bengaluru, India · Synthetic campus'
  const gap = plan.zones.filter((z) => z.after !== null && z.after * 100 < c.goal).length
  return (
    <div className="dHome">
      {tour && <Tour p={p} exit={() => show(false)} />}
      <Header
        tour={() => {
          play(false)
          show(true)
        }}
        p={p}
        title={
          campus ? 'Where should we invest ' + inr(c.budget) + '?' : 'Where will shade help most?'
        }
      />
      <div className="dHero">
        <section className="dScene">
          <div className="iPair dSceneHead">
            <div>
              <h2>{campus ? 'Campus shadow study' : 'Site shadow study'}</h2>
              <small>
                {selected.date} · {clock(minute)} local ·{' '}
                {sun.light ? 'Sun ' + sun.elevation.toFixed(0) + '°' : 'No direct sun'}
              </small>
            </div>
            <div className="iSwitch">
              <button aria-pressed={before} onClick={() => compare(true)}>
                Existing
              </button>
              <button aria-pressed={limits} onClick={() => toggleLimits(!limits)}>
                Clearances
              </button>
              <button aria-pressed={!before} onClick={() => compare(false)}>
                Proposed
              </button>
            </div>
          </div>
          <div className="dCampus">
            <ImpactMap
              study={sample}
              grown={before ? [] : grown}
              minute={minute}
              clearances={limits}
            />
            <span className="dNorth">
              <Compass />N
            </span>
          </div>
          {limits && (
            <p className="pKey">
              Red outlines mark protected ground. Dark squares show pits and post pads. Only
              proposed work is screened.
            </p>
          )}
          <div className="dTimeline">
            <button
              className="dPlay"
              aria-label={playing ? 'Pause shadows' : 'Play shadows'}
              onClick={() => play((v) => !v)}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <div>
              <input
                aria-label="Overview shadow time"
                type="range"
                min={0}
                max={1439}
                value={minute}
                aria-valuetext={clock(minute)}
                onChange={(e) => {
                  play(false)
                  set(Number(e.target.value))
                }}
              />
              <div className="iPair">
                <small>00:00</small>
                <small>12:00</small>
                <small>23:59</small>
              </div>
            </div>
            <select
              aria-label="Overview month"
              value={p.month}
              onChange={(e) => p.selectMonth(Number(e.target.value))}
            >
              {months.map((name, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <p className="dCaption">
            {before
              ? 'Existing site, before new work.'
              : 'Gold outlines show additions at design age ' + c.horizon + '.'}{' '}
            {selected.open
              ? 'Time changes the preview only.'
              : 'Closed month, excluded from totals.'}{' '}
            North up · illustrative plan.
          </p>
        </section>
        <section className="dDecision">
          <p className="dFlag">
            <Sun /> YEAR {c.horizon} · {objectives[p.goal].toUpperCase()}
          </p>
          <h2>{assets(plan)}</h2>
          <div className="dFigure">+{fmt(plan.annual)}</div>
          <p>shaded person-hours across {c.days} use days</p>
          <div className="dChange">
            {p.valid && (
              <strong className="pVerdict">
                {plan.annual < Number(p.target)
                  ? fmt(Number(p.target) - plan.annual) +
                    ' hours short of ' +
                    fmt(Number(p.target)) +
                    ' · revise the brief'
                  : 'Estimated gain meets the hours target'}
              </strong>
            )}
            {delta(diff)} hours versus the study-day layout.{' '}
            {plan.equity === null
              ? 'No eligible daylight samples.'
              : gap
                ? gap +
                  ' of ' +
                  plan.zones.filter((z) => z.after !== null).length +
                  ' eligible zones remain below the ' +
                  c.goal +
                  '% goal.'
                : 'All eligible zones meet the mean shade goal.'}
          </div>
          <dl>
            <div>
              <dt>Installation</dt>
              <dd>{inr(plan.cost.upfront)}</dd>
            </div>
            <div>
              <dt>Annual care</dt>
              <dd>{inr(plan.cost.annual)}</dd>
            </div>
            <div>
              <dt>Shade Equity Index</dt>
              <dd>
                {index(plan.before)} → {index(plan.equity)}
              </dd>
            </div>
          </dl>
          {cheaper && cheaper.ten > 0 && (
            <button
              className="eJump"
              onClick={() => document.querySelector<HTMLButtonElement>('.eCards button')?.focus()}
            >
              Compare a {inr(cheaper.ten)} ten-year saving <ArrowRight />
            </button>
          )}
          <button className="dCta" onClick={p.settings}>
            Optimise my campus <ArrowRight />
          </button>
          <button className="dSecondary" onClick={() => p.go('risk')}>
            <ShieldCheck />
            Stress-test this plan <ArrowRight />
          </button>
          <p className="dFine">
            {data.plans.length} layouts tested · 5-minute intervals · illustrative prices.
            {plan.items.some((a) => a.mount)
              ? ' Cantilever requires structural review.'
              : ' Verify clearances on site.'}
          </p>
        </section>
      </div>
      <ReviewCards p={p} checks={checks} />
      <div className="dRoutes">
        <button onClick={p.explore}>
          <MapPin />
          <span>
            <b>Explore a location</b>
            <small>Search an address in Atlas</small>
          </span>
          <ArrowRight />
        </button>
        <button onClick={() => p.go('annual')}>
          <ChartNoAxesCombined />
          <span>
            <b>Analyse a campus</b>
            <small>Compare months, goals and budgets</small>
          </span>
          <ArrowRight />
        </button>
        <button onClick={() => p.go('proposal')}>
          <FileText />
          <span>
            <b>Review an investment</b>
            <small>Inspect quantities, risks and costs</small>
          </span>
          <ArrowRight />
        </button>
      </div>
      <PublicSites open={p.example} />
      <div className="iPair dNote">
        <p>
          Based on the {p.study.project.site.date.slice(0, 4)} solar calendar. Results are estimates
          for the selected plan. {campus ? 'This school is fictional.' : ''}
        </p>
        <button onClick={() => p.go('field')}>
          Check a measured shadow <ArrowRight />
        </button>
      </div>
    </div>
  )
}
type Choice = { name: string; plan: AnnualPlan }
type Row = Choice & { run: Exposure }
const runs = new WeakMap<AnnualPlan, Exposure>()
export function Decision(p: Props) {
  const { data, study, goal, plan, cheapest, screen } = p
  const checks = useDependencies(
    study,
    plan,
    p.cap,
    goal,
    screen === 'dependencies' ? 'all' : screen === 'risk' ? 'none' : 'structure',
  )
  const choices = useMemo(() => {
    const list: Choice[] = [{ name: objectives[goal], plan }]
    const add = (name: string, q: AnnualPlan | null) => {
      if (q && !list.some((r) => r.plan.key === q.key)) list.push({ name, plan: q })
    }
    add('Lowest target cost', cheapest)
    const value = alternative(p)?.option
    if (value && value.cost.upfront < plan.cost.upfront)
      add('At least 95% of selected hours', value)
    add('Most hours · study budget', best(data.plans, study.settings.budget, 'volume'))
    add('Shade equity', best(data.plans, study.settings.budget, 'equity'))
    add('Study day', data.reference)
    return list
  }, [data, study, plan, goal, cheapest, p.cap, p.valid, p.target])
  if (screen === 'dependencies')
    return (
      <section className="decision">
        <Header p={p} title="Investment dependencies" />
        <Dependencies p={p} checks={checks} />
      </section>
    )
  if (screen === 'overview')
    return (
      <section className="decision">
        <Overview p={p} checks={checks} />
      </section>
    )
  return (
    <section className="decision">
      <Header p={p} title={screen === 'proposal' ? 'Investment proposal' : 'Risk & resilience'} />
      {screen === 'risk' && (
        <div className="dControls">
          <div>
            <b>Test the same assets under changing conditions</b>
            <p>
              Each case checks both annual extra person-hours and the {inr(study.settings.budget)}{' '}
              installation budget.
            </p>
          </div>
          <label>
            Annual target (person-hours)
            <input
              type="number"
              required
              min="1"
              max="9999999999"
              step="1"
              value={p.target}
              aria-invalid={!p.valid}
              onChange={(e) => p.setTarget(e.target.value)}
            />
          </label>
        </div>
      )}
      {!p.valid ? (
        <p className="iNotice" role="alert">
          Enter a whole target from 1 to 9,999,999,999.{' '}
          <button onClick={() => p.setTarget('25000')}>Use 25,000</button>
        </p>
      ) : (
        <StressResults p={p} choices={choices} checks={checks} />
      )}
    </section>
  )
}
function StressResults({ p, choices, checks }: { p: Props; choices: Choice[]; checks: Checks }) {
  const [progress, update] = useState(0),
    [failed, error] = useState(false)
  const [, refresh] = useState(0)
  const study = p.study
  useEffect(() => {
    const missing = choices.filter((r) => !runs.has(r.plan))
    if (!missing.length) return
    let cancelled = false
    stressTest(
      study,
      missing.map((r) => r.plan),
      async (n) => {
        if (cancelled) throw Error('Cancelled')
        update(Math.round(n * 100))
        await new Promise((resolve) => setTimeout(resolve, 0))
        if (cancelled) throw Error('Cancelled')
      },
    )
      .then((results) => {
        if (!cancelled) {
          missing.forEach((r, i) => runs.set(r.plan, results[i]))
          refresh((n) => n + 1)
        }
      })
      .catch(() => {
        if (!cancelled) error(true)
      })
    return () => {
      cancelled = true
    }
  }, [choices, study])
  if (failed)
    return (
      <p role="alert">
        Unable to run these conditions. Check the site, local time and use periods.
      </p>
    )
  if (choices.some((o) => !runs.has(o.plan)))
    return (
      <p className="iNotice" role="status">
        Replaying the selected layouts under stress · {progress}%
      </p>
    )
  const rows = choices.map((a) => ({ ...a, run: runs.get(a.plan)! }))
  return p.screen === 'proposal' ? (
    <Proposal p={p} entry={rows[0]} checks={checks} />
  ) : (
    <Resilience p={p} rows={rows} />
  )
}
function RiskTable({ run, p }: { run: Exposure; p: Props }) {
  const result = assess(run, p.study.settings.budget, Number(p.target))
  return (
    <div className="iScroll" role="region" aria-label="Stress test results" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th>Condition</th>
            <th>Extra hours / year</th>
            <th>vs target</th>
            <th>Install cost</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {result.rows.map((row) => (
            <tr key={row.id}>
              <td>
                <b>{cases[row.id]}</b>
                <small>{row.detail}</small>
              </td>
              <td>{fmt(row.hours)}</td>
              <td>
                {Math.abs(row.margin) < 1 && row.margin !== 0
                  ? row.margin > 0
                    ? '+<1'
                    : '−<1'
                  : delta(row.margin)}
              </td>
              <td>{inr(row.cost)}</td>
              <td>
                <span className={row.pass ? 'dGood' : 'dMiss'}>
                  {row.pass
                    ? 'Both met'
                    : row.balance < 0
                      ? row.margin < 0
                        ? 'Both missed'
                        : 'Over budget'
                      : 'Below target'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function Guidance({ run, p }: { run: Exposure; p: Props }) {
  const c = p.study.settings,
    v = assess(run, c.budget, Number(p.target))
  const safer = leastCost(p.data.plans, (Number(p.target) * c.days) / countDays(c.days))
  const base = v.rows[0]
  const value = alternative(p)?.option
  return (
    <div className="dGuidance">
      <h3>Before committing funds</h3>
      <ul>
        {value && value.cost.upfront < p.plan.cost.upfront && (
          <li>
            Save {inr(p.plan.cost.upfront - value.cost.upfront)} by choosing the{' '}
            {inr(value.cost.upfront)} layout. Its estimate is {fmt(value.annual)} extra hours, at
            least 95% of the selected gain.
          </li>
        )}
        <li>
          {v.sensitive ? 'Check the sampling difference before relying on this result. ' : ''}
          {base.pass
            ? 'The base plan meets both thresholds.'
            : 'The base plan misses at least one threshold.'}{' '}
          {v.gap
            ? 'Allow another ' +
              inr(v.gap) +
              ' above the study budget for the 15% price case, or secure fixed quotes.'
            : 'The study budget covers the 15% installation allowance.'}
        </li>
        <li>
          {safer
            ? 'For ' +
              countDays(c.days) +
              ' days, the lowest tested installation meeting the hours target costs ' +
              inr(safer.cost.upfront) +
              (safer.cost.upfront > c.budget
                ? ' · ' + inr(safer.cost.upfront - c.budget) + ' above budget.'
                : '.')
            : 'No tested layout reaches the hours target in the shorter calendar. Review the target or test additional sites and prices.'}
        </li>
        {v.rows.some((r) => r.id === 'first' && r.margin < 0) && (
          <li>
            Check temporary shade for the establishment years. Confirm growth, watering and
            replacement costs.
          </li>
        )}
        {v.rows.some((r) => r.id === 'late' && r.margin < 0) && (
          <li>
            Confirm actual assembly, lunch and pickup times before fixing the canopy location.
          </li>
        )}
      </ul>
    </div>
  )
}
function Reserve({ p }: { p: Props }) {
  const c = p.study.settings,
    limit = Math.floor((c.budget * 100) / 115)
  const safe = best(p.data.plans, limit, 'volume'),
    bill = quantities(p.study, safe)
  const margin = safe.annual - Number(p.target)
  return (
    <section className="dBox iPair dReserve">
      <div>
        <h2>Keep a 15% installation reserve</h2>
        <p>
          Best tested hours within the reserve · {assets(safe)} · {inr(safe.cost.upfront)} +{' '}
          {inr(bill.reserve)} reserve = <strong>{inr(bill.allowance)}</strong>
        </p>
        <p>
          {fmt(safe.annual)} extra hours · {fmt(Math.abs(margin))} {margin < 0 ? 'below' : 'above'}{' '}
          the target. Care adds {inr(safe.cost.annual)} a year.
        </p>
      </div>
      {p.cap === limit && p.goal === 'volume' ? (
        <button className="iOutline" onClick={() => p.setCap(c.budget)}>
          Exit reserve preview
        </button>
      ) : (
        <button
          className="iPrimary"
          onClick={() => {
            p.setCap(limit)
            p.prioritise('volume')
            window.scrollTo(0, 0)
          }}
        >
          Preview with reserve <ArrowRight />
        </button>
      )}
    </section>
  )
}
function PrecisionCheck({ p, run }: { p: Props; run: Exposure }) {
  const v = assess(run, p.study.settings.budget, Number(p.target))
  return (
    <p className="pCheck">
      <strong>
        Time-step check ·{' '}
        {v.flips
          ? 'Target result changes'
          : v.sensitive
            ? 'Review sensitivity'
            : 'Same target result'}
      </strong>{' '}
      {fmt(p.plan.annual)} hours at 5 min · {fmt(run.refinedHours)} at 1 min · difference{' '}
      {Math.abs(v.difference).toFixed(1)} hours. Same design and monthly dates. This measures
      sampling sensitivity only.{v.sensitive ? ' Withhold approval pending a closer check.' : ''}
    </p>
  )
}
function Resilience({ p, rows }: { p: Props; rows: Row[] }) {
  const c = p.study.settings,
    run = rows[0].run,
    v = assess(run, c.budget, Number(p.target))
  return (
    <div className="dRisk">
      <div className="iKpis">
        <div>
          <small>
            <ShieldCheck />
            Both thresholds met
          </small>
          <strong>
            {v.passed} / {v.total}
          </strong>
          <span>Tested conditions, including base</span>
        </div>
        <div>
          <small>
            <Scale />
            Lowest annual gain
          </small>
          <strong>{fmt(v.worst.hours)}</strong>
          <span>{cases[v.worst.id]}</span>
        </div>
        <div>
          <small>Budget gap at +15%</small>
          <strong>{inr(v.gap)}</strong>
          <span>Beyond the study limit</span>
        </div>
        <div>
          <small>Selected installation</small>
          <strong>{inr(p.plan.cost.upfront)}</strong>
          <span>{assets(p.plan)}</span>
        </div>
      </div>
      <PrecisionCheck p={p} run={run} />
      <div className="dBox">
        <div className="iPair">
          <h2>Compare fixed layouts</h2>
          <button className="iOutline" onClick={() => p.go('annual')}>
            Change budget or layout <ArrowRight />
          </button>
        </div>
        <p>
          Counts describe the tests below. They are not probabilities. Each layout keeps its
          original positions. Identical layouts appear once.
        </p>
        <div className="dCompare">
          {rows.map(({ name, plan, run: r }, i) => {
            const a = assess(r, c.budget, Number(p.target))
            return (
              <div key={plan.key}>
                <b>
                  {i === 0 ? 'Selected · ' : ''}
                  {name}
                </b>
                <strong>
                  {a.passed} of {a.total} met
                </strong>
                <small>
                  {inr(plan.cost.upfront)} · {fmt(plan.annual)} base hours
                </small>
                <small>
                  Lowest {fmt(a.worst.hours)} · {cases[a.worst.id]}
                </small>
                {i !== 0 && plan === best(p.data.plans, plan.cost.upfront, 'volume') && (
                  <button
                    onClick={() => {
                      p.setCap(plan.cost.upfront)
                      p.prioritise('volume')
                    }}
                  >
                    Inspect this cost <ArrowRight />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
      <Reserve p={p} />
      <div className="dRiskGrid">
        <section className="dBox">
          <div className="iPair">
            <h2>Scenario results</h2>
            <button
              className="iOutline"
              onClick={() =>
                download(
                  'ShadeWise-stress.csv',
                  riskCSV(run, c.budget, Number(p.target)),
                  'text/csv',
                )
              }
            >
              <Download />
              Risk CSV
            </button>
          </div>
          <RiskTable run={run} p={p} />
          <p>
            {run.exclusions.join(' ')} Threshold checks use unrounded values. Asset numbers match
            the proposal.
          </p>
        </section>
        <aside className="dBox">
          <Guidance run={run} p={p} />
          <button className="iPrimary iWide" onClick={() => p.go('proposal')}>
            <FileText />
            Prepare investment proposal
          </button>
          <h3>How to read this test</h3>
          <p>
            Monthly sun samples, equal weights for open months and uniform attendance. We vary one
            assumption at a time, then combine timing, growth, days and prices where applicable. The
            first-year case is separate. A lost tree stays lost for all months. No loss refund is
            assumed.
          </p>
          <p>
            Height cases change locally drawn buildings and inferred context. Published, entered and
            tagged context heights stay fixed. These scenarios do not measure safety or forecast
            weather.
          </p>
        </aside>
      </div>
    </div>
  )
}
function Proposal({ p, entry, checks }: { p: Props; entry: Row; checks: Checks }) {
  const a = alternative(p),
    r = checks.structure
  const { c, site, sample, grown } = params(p)
  const { plan: q, run } = entry,
    v = assess(run, c.budget, Number(p.target)),
    bill = quantities(p.study, q)
  const { cost } = q,
    study = p.study,
    field = fieldSummary(p.checks)
  const [include, permit] = useState(false)
  const flagged = q.items.filter((a) => conflicts(a, site, c.clear).length > 0)
  const title = (n: number, name: string) => (
    <div className="dReportHead">
      <small>SHADEWISE / ENTERPRISE · {n} / 3</small>
      <h2>{name}</h2>
      <p>
        {study.project.title} · {study.project.place} · {site.date.slice(0, 4)} solar calendar ·
        design age {c.horizon}
      </p>
    </div>
  )
  const now = q.zones.filter((z) => z.after !== null).sort((a, b) => a.after! - b.after!)[0]
  return (
    <>
      <div className="dTools iPair">
        <div>
          <b>Three-part investment proposal</b>
          <p>
            Planning estimate · confirm site access, quantities and local quotations before
            purchase.
          </p>
          {field && (
            <label>
              <input type="checkbox" checked={include} onChange={(e) => permit(e.target.checked)} />
              Include anonymous field error summary
            </label>
          )}
        </div>
        <div className="iActions">
          <button
            className="iOutline"
            onClick={() =>
              download('ShadeWise-quantities.csv', scheduleCSV(q.items, study), 'text/csv')
            }
          >
            <Download />
            Quantities CSV
          </button>
          <button
            className="iPrimary"
            disabled={!!c.cantilever && !r && !checks.error}
            onClick={() => window.print()}
          >
            <Printer />
            Print / Save PDF
          </button>
        </div>
      </div>
      <div className="dPaper">
        <article>
          {title(1, 'Investment decision')}
          <p className="dLead">
            <strong>
              {objectives[p.goal]} · {assets(q)} · {inr(cost.upfront)}
            </strong>
          </p>
          <p>
            {v.sensitive
              ? 'Hold for a sampling review.'
              : v.rows[0].pass
                ? 'Meets the base target and study budget.'
                : q.annual < Number(p.target)
                  ? 'Hold for review. Shortfall of ' + fmt(Number(p.target) - q.annual) + ' hours.'
                  : 'Installation exceeds the study budget.'}{' '}
            This fixed layout adds an estimated <b>{fmt(q.annual)} shaded person-hours</b> across{' '}
            {c.days} use days, {delta(q.annual - p.data.reference.annual)} versus the study-day
            layout. {v.passed} of {v.total} tested conditions meet both thresholds.
          </p>
          <p>
            Study budget {inr(c.budget)} · selected limit {inr(p.cap)} · target{' '}
            {fmt(Number(p.target))} extra hours · zone goal {c.goal}%.{' '}
            {now
              ? 'Lowest proposed mean is ' + pct(now.after!) + ' at ' + now.name + '.'
              : 'No eligible occupied daylight.'}
          </p>
          {a && (
            <p>
              <b>Value option</b> · {assets(a.option)} for {inr(a.option.cost.upfront)} retains{' '}
              {(a.retained * 100).toFixed(2)}% of the annual gain. Ten-year cost{' '}
              {inr(a.option.cost.ten)} versus {inr(q.cost.ten)}.{' '}
              {a.meets ? 'Meets the hours target.' : 'Still short of the hours target.'}
            </p>
          )}
          {c.cantilever && (
            <p>
              <b>Without cantilevers</b> ·{' '}
              {r
                ? assets(r.plan) +
                  ' at ' +
                  inr(r.plan.cost.upfront) +
                  ' adds ' +
                  fmt(r.plan.annual) +
                  ' hours after re-planning under the selected limit.'
                : checks.error
                  ? 'Fallback unavailable. Verify before spending.'
                  : 'Calculating fallback. Wait before printing.'}
            </p>
          )}
          <div className="dMapReport">
            <ImpactMap study={sample} minute={p.minute} grown={grown} numbered />
            <small>
              North up · {site.width} × {site.depth} m · {sample.project.site.date} at{' '}
              {clock(p.minute)} local · numbers match the asset schedule
            </small>
          </div>
          <h3>
            Occupied daylight coverage · Shade Equity Index {index(q.before)} → {index(q.equity)}
          </h3>
          <div className="iScroll">
            <table>
              <thead>
                <tr>
                  <th>Zone</th>
                  <th>People</th>
                  <th>Local time</th>
                  <th>Existing</th>
                  <th>Proposed</th>
                </tr>
              </thead>
              <tbody>
                {q.zones.map((z, i) => (
                  <tr key={i}>
                    <td>{z.name}</td>
                    <td>{c.uses[i].people}</td>
                    <td>
                      {clock(c.uses[i].start)}–{clock(c.uses[i].end)}
                    </td>
                    <td>{z.before === null ? '—' : pct(z.before)}</td>
                    <td>{z.after === null ? '—' : pct(z.after)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>Monthly gain · person-hours per use day</h3>
          <div className="yPrintMonths">
            {q.monthly.map((m, i) => (
              <div key={m.date}>
                {months[i]}
                <b>{m.open ? m.people.toFixed(1) : 'Closed'}</b>
              </div>
            ))}
          </div>
          {p.replay && (
            <p>
              Daily cross-check across {p.replay.rows.length} dates · {fmt(p.replay.selectedHours)}{' '}
              extra hours versus {fmt(p.replay.referenceHours)} for the study-day option.
            </p>
          )}
        </article>
        <article>
          {title(2, 'Quantities & implementation')}
          <h3>Bill of quantities · illustrative INR</h3>
          <div className="iScroll">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th>Installed</th>
                  <th>Care / year</th>
                </tr>
              </thead>
              <tbody>
                {bill.lines.map((r) => (
                  <tr key={r.name}>
                    <td>{r.name}</td>
                    <td>{r.count}</td>
                    <td>{inr(r.unit)}</td>
                    <td>{inr(r.count * r.unit)}</td>
                    <td>{inr(r.count * r.care)}</td>
                  </tr>
                ))}
                <tr>
                  <td>
                    <strong>Base total</strong>
                  </td>
                  <td>{q.items.length}</td>
                  <td>—</td>
                  <td>{inr(cost.upfront)}</td>
                  <td>{inr(cost.annual)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            15% installation contingency {inr(bill.reserve)} · total allowance{' '}
            <strong>{inr(bill.allowance)}</strong> · {inr(Math.abs(c.budget - bill.allowance))}{' '}
            {bill.allowance > c.budget ? 'over' : 'remaining in'} study budget. Secure quotes
            including labour, tax, foundations and irrigation.
          </p>
          <div className="iScroll">
            <table>
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Upkeep</th>
                  <th>Base + care</th>
                  <th>With reserve</th>
                </tr>
              </thead>
              <tbody>
                {bill.periods.map((r) => (
                  <tr key={r.years}>
                    <td>Year {r.years}</td>
                    <td>{inr(r.years * cost.annual)}</td>
                    <td>{inr(r.base)}</td>
                    <td>{inr(r.withReserve)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <small>
            Constant prices. Reserve applies once to installation. No discounting, replacement costs
            or changes to care rates.
          </small>
          <h3>Asset schedule · centres in metres from the north-west corner</h3>
          {!q.items.length ? (
            <p>No new assets selected.</p>
          ) : (
            <div className="iScroll">
              <table>
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Asset</th>
                    <th>East</th>
                    <th>South</th>
                    <th>Design width × depth</th>
                    <th>Height</th>
                  </tr>
                </thead>
                <tbody>
                  {grown.map((a, i) => (
                    <tr key={a.id}>
                      <td>{i + 1}</td>
                      <td>
                        {a.kind === 'tree'
                          ? species[c.kind].label
                          : a.mount
                            ? 'Cantilever · ' + a.mount
                            : 'Canopy'}
                      </td>
                      <td>{a.x}</td>
                      <td>{a.y}</td>
                      <td>
                        {a.w.toFixed(1)} × {a.d.toFixed(1)}
                      </td>
                      <td>{a.h.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="dClear">
            <strong>Clearance check</strong> · {flagged.length} new assets conflict with mapped
            exclusions or activities. {site.protectedAreas?.length ?? 0} protected areas.{' '}
            {q.items.some((a) => a.mount)
              ? 'Two post pads on the named long edge. Confirm cantilever loads, footing space and cost with an engineer.'
              : 'Verify pad placement and utilities on site.'}
          </p>
          <h3>Suggested delivery sequence</h3>
          <ol>
            <li>
              <strong>Before approval.</strong> Confirm ownership, underground services, measured
              dimensions, circulation and emergency access. Verify attendance with staff.
            </li>
            <li>
              <strong>Before installation.</strong> Review quotes and clearances. Obtain local
              approvals and structural advice. Plan any foundations before planting.
            </li>
            <li>
              <strong>Site works.</strong> Use a school closure for construction. Schedule planting
              for a suitable local season. Arrange watering and temporary shade as needed.
            </li>
            <li>
              <strong>After handover.</strong> Inspect at one month and every term. Record survival,
              shadow checks and maintenance spend, then revise the forecast.
            </li>
          </ol>
        </article>
        <article>
          {title(3, 'Risks & verification')}
          <p>
            Both thresholds must hold · {fmt(Number(p.target))} extra person-hours per year and
            installation within {inr(c.budget)}. Counts describe tested cases, not likelihoods.
          </p>
          <RiskTable p={p} run={run} />
          <small>
            {run.exclusions.join(' ')} Values are rounded for display. A failed tree stays lost for
            the full year with no installation refund.
          </small>
          <Guidance p={p} run={run} />
          <PrecisionCheck p={p} run={run} />
          <h3>Model and field evidence</h3>
          <p>
            {include && field
              ? field.count +
                ' user-entered observations, ' +
                field.distinct +
                ' distinct times. Mean absolute length error ' +
                field.length.toFixed(2) +
                ' m and bearing error ' +
                field.angle.toFixed(1) +
                '°. Pole checks address sun geometry only.'
              : 'No field observations included. Check a measured pole at several local times before relying on this estimate.'}
          </p>
          <p>
            Direct sun and level ground. Five-minute midpoints on the 15th. Active months have equal
            weight. Each zone uses a 40 × 28 grid and uniform attendance. The equity index equally
            weights mean and minimum zone attainment, capped per zone at 100%. It is a project
            measure.
          </p>
          <p>
            {p.data.plans.length} candidate layouts including subsets. Only new trees grow, at{' '}
            {c.rate}% of the selected profile. Height checks vary local buildings and inferred
            context. No guarantee of global optimality, actual cooling, structural safety or
            approval. Verify imagery and geometry independently.
          </p>
        </article>
      </div>
    </>
  )
}
