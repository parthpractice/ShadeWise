import { useEffect, useState, useRef } from 'react'
import {
  ArrowRight,
  ChartNoAxesCombined,
  CalendarDays,
  Download,
  Scale,
  IndianRupee,
  Printer,
  Map as MapIcon,
} from 'lucide-react'
import { Decision, type DecisionNav } from './Decision.tsx'
import { Modal } from './Dialogs.tsx'
import { download } from './Files.tsx'
import { inr, pct } from './ImpactDetails.tsx'
import { ImpactMap } from './ImpactMap.tsx'
import {
  analyseYear,
  annualCSV,
  best,
  curveCSV,
  leastCost,
  months,
  monthStudy,
  objectives,
  type Analysis,
  type Objective,
} from './model/annual.ts'
import { asProject, evaluate, frames } from './model/impact.ts'
import { verifyDates, dateCSV, type Replay } from './model/calendar.ts'
import { mature, type StudyFile, type AnnualView } from './model/impactConfig.ts'
import { clock } from './model/brief.ts'
import type { Project } from './model/project.ts'

const fmt = (n: number) => Math.round(n).toLocaleString('en-IN')
const score = (n: number | null) => (n === null ? 'N/A' : n.toFixed(1))
const signed = (n: number) => (n > 0 ? '+' : '') + fmt(n)
const monthName = (date: string) => months[Number(date.slice(5, 7)) - 1]
type Props = DecisionNav & {
  initial?: AnnualView
  remember: (a: AnnualView) => void
  study: StudyFile
  send: (project: Project) => void
  brief: boolean
  close: () => void
  apply: (study: StudyFile) => void
}
import { isExample, schoolAnalysis } from './samples.ts'
const cache = new WeakMap<StudyFile, Analysis>()
export function Annual(props: Props) {
  const { study } = props
  const [data, loaded] = useState(
    () => cache.get(study) ?? (isExample(study) ? schoolAnalysis() : undefined),
  )
  const [progress, report] = useState(0)
  const [failed, fail] = useState(false)
  useEffect(() => {
    if (data) return
    let cancelled = false
    analyseYear(study, async (p) => {
      if (cancelled) throw Error('Cancelled')
      report(p)
      await new Promise((resolve) => setTimeout(resolve, 0))
      if (cancelled) throw Error('Cancelled')
    })
      .then((result) => {
        if (!cancelled) {
          cache.set(study, result)
          loaded(result)
        }
      })
      .catch(() => {
        if (!cancelled) fail(true)
      })
    return () => {
      cancelled = true
    }
  }, [study, data])
  if (failed)
    return (
      <p className="iNotice" role="alert">
        Could not calculate this calendar. Check the zone, dates and site settings.
      </p>
    )
  if (!data && props.screen === 'overview') {
    const site = study.project.site
    return (
      <div className="decision dStart">
        <div className="dTop">
          <div>
            <p className="iEyebrow">
              {study.project.title} · {study.project.place}
            </p>
            <h1>Where should we invest {inr(study.settings.budget)}?</h1>
          </div>
        </div>
        <div className="dHero">
          <section className="dScene">
            <div className="dSceneHead">
              <h2>Existing site</h2>
              <small>
                {site.date} · {clock(site.minute)} local · North up
              </small>
            </div>
            <div className="dCampus">
              <ImpactMap study={study} minute={site.minute} grown={[]} />
            </div>
            <p className="dCaption">
              Existing buildings and trees · {site.width} × {site.depth} m
            </p>
          </section>
          <section className="dDecision" role="status">
            <p className="dFlag">ANNUAL INVESTMENT REVIEW</p>
            <h2>Comparing fixed layouts</h2>
            <p>Testing shade during occupied hours over twelve months.</p>
            <progress max={100} value={progress} aria-label="Annual calculation" />
            <p>{progress}% · Calculating on this device</p>
            <dl>
              <div>
                <dt>Installation budget</dt>
                <dd>{inr(study.settings.budget)}</dd>
              </div>
              <div>
                <dt>Use days per year</dt>
                <dd>{study.settings.days}</dd>
              </div>
              <div>
                <dt>Shade goal</dt>
                <dd>{study.settings.goal}%</dd>
              </div>
            </dl>
            <button className="dSecondary" onClick={props.settings}>
              Edit assumptions
            </button>
          </section>
        </div>
      </div>
    )
  }
  if (!data)
    return (
      <section className="yLoading iStage" role="status">
        <h2>Comparing fixed layouts across twelve months</h2>
        <progress max={100} value={progress} aria-label="Annual calculation" />
        <p>Testing shade, cost and zone targets on this device · {progress}%</p>
      </section>
    )
  return <Dashboard {...props} data={data} />
}
function Dashboard({
  screen,
  go,
  checks,
  settings,
  explore,
  example,
  study,
  send,
  brief,
  close,
  apply,
  data,
  initial,
  remember,
}: Props & { data: Analysis }) {
  const { project: p, settings: c } = study
  const [goal, prioritise] = useState<Objective>(initial?.goal ?? 'volume')
  const [cap, setCap] = useState(initial?.cap ?? c.budget)
  const [month, selectMonth] = useState(() => initial?.month ?? Number(p.site.date.slice(5, 7)) - 1)
  const [minute, changeTime] = useState(initial?.minute ?? p.site.minute)
  const [target, setTarget] = useState(() =>
    String(
      initial?.target ??
        (p.place === 'Bengaluru, India · Synthetic campus'
          ? 25000
          : Math.max(1, Math.floor(best(data.plans, c.budget, 'volume').annual / 1000) * 1000)),
    ),
  )
  const [confirm, transfer] = useState(false)
  const plan = best(data.plans, cap, goal),
    { cost, monthly, zones } = plan,
    ref = data.reference
  const selected = monthly[month],
    sample = monthStudy(study, month),
    grown = plan.items.map((i) => mature(i, c, c.horizon))
  const weakest = zones.filter((z) => z.after !== null).sort((a, b) => a.after! - b.after!)[0]
  const active = monthly.filter((m) => m.open).length
  const maximum = Math.max(1, ...monthly.map((m) => m.people), ...ref.monthly.map((m) => m.people))
  const valid = /^\d{1,10}$/.test(target) && Number(target) > 0
  const assetCount = (trees: number, roofs: number, newWork = false) => {
    const prefix = newWork ? ' new ' : ' '
    return (
      trees +
      prefix +
      (trees === 1 ? 'tree' : 'trees') +
      ' and ' +
      roofs +
      prefix +
      (roofs === 1 ? 'canopy' : 'canopies')
    )
  }
  useEffect(() => {
    remember({ goal, cap, month, minute, target: valid ? Number(target) : 1 })
  }, [goal, cap, month, minute, target, valid, remember])
  const [checked, showCheck] = useState<{ key: string; run: Replay } | null>(null)
  const replay = checked?.key === plan.key ? checked.run : null
  const cheapest = valid ? leastCost(data.plans, Number(target)) : null
  const exportPlan = () => download('ShadeWise-year.csv', annualCSV(plan, study, cap), 'text/csv')
  const preview = (n: number) => {
    setCap(n)
    prioritise('volume')
    document.querySelector('.yBar')?.scrollIntoView({ block: 'start' })
    document.querySelector<HTMLButtonElement>('.yBar button')?.focus({ preventScroll: true })
  }
  const equityRows = (
    <div className="yZones">
      {zones.map((z, i) => (
        <div key={i}>
          <div className="iPair">
            <strong>{z.name}</strong>
            <b>{z.after === null ? 'No sample' : pct(z.before!) + ' → ' + pct(z.after)}</b>
          </div>
          <svg viewBox="0 0 300 8" preserveAspectRatio="none" aria-hidden="true">
            <rect width="300" height="8" rx="3" fill="#e9efed" />
            <rect width={300 * (z.after ?? 0)} height="8" rx="3" fill="#117a69" />
            <rect width={300 * (z.before ?? 0)} height="8" rx="3" fill="#89b2ac" />
            <path d={'M' + 3 * c.goal + ' 0v8'} stroke="#7b4905" strokeWidth={2} />
          </svg>
          <div className="iPair">
            <small>
              {c.uses[i].people} people · {z.count} samples
            </small>
            <small>
              {z.after === null
                ? 'Excluded'
                : z.after * 100 >= c.goal
                  ? 'Target met'
                  : (c.goal - z.after * 100).toFixed(1) + ' pp short'}
            </small>
          </div>
        </div>
      ))}
    </div>
  )
  const header = (
    <div className="iKpis yMetrics" aria-live="polite">
      <div>
        <small>
          <ChartNoAxesCombined />
          Extra shaded hours
        </small>
        <strong>+{fmt(plan.annual)}</strong>
        <span>Person-hours · {c.days} use days</span>
      </div>
      <div>
        <small>
          <CalendarDays />
          Weakest month
        </small>
        <strong>
          {monthName(plan.weakest.date)} <em>+{plan.weakest.people.toFixed(1)} / day</em>
        </strong>
        <span>Mean gain +{plan.daily.toFixed(1)} per day</span>
      </div>
      <div>
        <small>
          <Scale />
          Shade Equity Index
        </small>
        <strong>
          {score(plan.equity)} <em>/ 100</em>
        </strong>
        <span>
          Existing site {score(plan.before)} · {c.goal}% goal
        </span>
      </div>
      <div>
        <small>
          <IndianRupee />
          Installation
        </small>
        <strong>{inr(cost.upfront)}</strong>
        <span>
          {inr(cap - cost.upfront)} left · {inr(cost.annual)}/yr care
        </span>
      </div>
    </div>
  )
  const scope = (
    <p>
      One layout · {active} active {active === 1 ? 'month' : 'months'} · {c.days}{' '}
      {c.days === 1 ? 'day' : 'days'} shared equally · 15th of each month in{' '}
      {p.site.date.slice(0, 4)} · tree age {c.horizon}. The search tested {data.plans.length}{' '}
      layouts, including lower-cost subsets. Results are estimates.
    </p>
  )
  const summary = (
    <p className="ySummary">
      <strong>{signed(plan.annual - ref.annual)} person-hours/year</strong> versus keeping the{' '}
      {p.site.date} People first layout ({fmt(ref.annual)} hours at {inr(ref.cost.upfront)}).{' '}
      {weakest
        ? 'Lowest coverage is in ' + weakest.name + ' at ' + pct(weakest.after!) + '.'
        : 'No occupied daylight samples on usable ground.'}
    </p>
  )
  if (screen)
    return (
      <Decision
        {...{
          screen,
          go,
          checks,
          settings,
          explore,
          example,
          study,
          plan,
          data,
          cap,
          goal,
          month,
          minute,
          changeTime,
          selectMonth,
          prioritise,
          setCap,
          target,
          setTarget,
          valid,
          cheapest,
          replay,
        }}
      />
    )
  return (
    <div className="annual">
      <div className="yBar">
        <div className="iSwitch" role="group" aria-label="Annual objective">
          {(Object.keys(objectives) as Objective[]).map((k) => (
            <button key={k} aria-pressed={goal === k} onClick={() => prioritise(k)}>
              {objectives[k]}
            </button>
          ))}
        </div>
        <div className="iActions">
          <label>
            Spending limit{' '}
            <select
              aria-label="Spending limit"
              value={cap}
              onChange={(e) => setCap(Number(e.target.value))}
            >
              {[...new Set([...data.caps, cap])]
                .sort((a, b) => a - b)
                .map((n) => (
                  <option value={n} key={n}>
                    {inr(n)}
                    {n === c.budget ? ' · budget' : ''}
                  </option>
                ))}
            </select>
          </label>
          <button className="iOutline" onClick={exportPlan}>
            <Download />
            Annual CSV
          </button>
        </div>
      </div>
      {cap !== c.budget && (
        <div className="iNotice iPair">
          <span>
            Previewing {inr(cap)}. Your saved budget is {inr(c.budget)}.
          </span>
          <div className="iActions">
            <button className="iOutline" onClick={() => setCap(c.budget)}>
              Restore budget
            </button>
            <button
              className="iPrimary"
              onClick={() =>
                apply({
                  ...study,
                  annualView: { goal, cap, month, minute, target: valid ? Number(target) : 1 },
                  settings: { ...c, budget: cap },
                })
              }
            >
              Use this budget
            </button>
          </div>
        </div>
      )}
      {header}
      {plan.equity === null ? (
        <p role="status" className="iNotice">
          No occupied daylight on usable ground in active months. The index is unavailable.
        </p>
      ) : (
        !plan.items.length && (
          <p role="status" className="iNotice">
            No beneficial addition fits this spending limit and site. The map shows the existing
            layout.
          </p>
        )
      )}
      <div className="yGrid">
        <section className="iStage yChart">
          <div className="iPair">
            <div>
              <h2>Year in shade</h2>
              <p>Extra shaded person-hours per use day</p>
            </div>
            <small>{data.plans.length} layouts tested</small>
          </div>
          <div className="yLegend">
            <span>Selected layout</span>
            <span>Study-day layout</span>
            <small>Select a month to inspect it</small>
          </div>
          <div className="yMonths">
            {monthly.map((m, i) => {
              const value = (m.people / maximum) * 100,
                base = (ref.monthly[i].people / maximum) * 100
              return (
                <button
                  key={m.date}
                  aria-pressed={month === i}
                  title={
                    months[i] + ' · ' + (m.open ? m.people.toFixed(1) + ' extra hours' : 'closed')
                  }
                  onClick={() => selectMonth(i)}
                >
                  <b>{m.open ? fmt(m.people) : 'Off'}</b>
                  <svg viewBox="0 0 36 104" preserveAspectRatio="none" aria-hidden="true">
                    {[2, 27, 52, 77, 102].map((y) => (
                      <path key={y} d={'M0 ' + y + 'h36'} stroke="#dce5e2" strokeDasharray="2 2" />
                    ))}
                    {m.open && (
                      <>
                        <rect
                          x="6"
                          width="24"
                          rx="2"
                          y={102 - value}
                          height={value}
                          fill={month === i ? '#075448' : '#258578'}
                        />
                        <rect
                          x="2"
                          width="32"
                          y={100 - base}
                          height="3"
                          rx="1"
                          fill="#ad5b07"
                          stroke="white"
                          strokeWidth=".65"
                        />
                      </>
                    )}
                  </svg>
                  {months[i]}
                </button>
              )
            })}
          </div>
          <div className="yReadout">
            <strong>{months[month]} 15</strong>
            <span>
              {selected.open
                ? selected.people.toFixed(1) +
                  ' selected · ' +
                  ref.monthly[month].people.toFixed(1) +
                  ' study-day'
                : 'Closed · excluded'}
            </span>
            <button
              onClick={() =>
                document.querySelector<HTMLSelectElement>('.yInspection select')?.focus()
              }
            >
              Inspect map <ArrowRight />
            </button>
          </div>
          {summary}
          {scope}
          <details>
            <summary>How the annual search works</summary>
            <p>
              Most hours maximises attendance-based gains. Shade equity prioritises the index.
              Weakest month maximises the lowest active monthly gain. Priority hours uses the
              attendance weights and triples the focus zone. Displayed person-hours always use
              actual entered attendance without weights.
            </p>
            <p>
              The 40 × 28 grid per zone counts overlapping shadows once. We check occupied
              five-minute midpoints in daylight, use local monthly offsets where available and give
              a dark month zero gain. Existing trees stay fixed. This bounded search can miss better
              placements. Change months in Plan settings.
            </p>
          </details>
        </section>
        <section className="iStage yEquity">
          <div className="iPair">
            <h2>Shade Equity Index</h2>
            <span className="yChip">
              {score(plan.before)} → {score(plan.equity)}
            </span>
          </div>
          <p>Existing → proposed coverage · marker at {c.goal}%</p>
          {equityRows}
          <details>
            <summary>How the index works</summary>
            <p>
              Each eligible zone gets one vote. Divide its mean occupied daylight shade by the goal
              and cap at 100%. Average the zone scores, then give that average and the lowest score
              equal weight. Zones without observations are excluded. A score of 100 means every
              eligible zone reaches the goal on average.
            </p>
            <p>
              This is a ShadeWise planning measure. It does not measure demographic equity, personal
              exposure or health outcomes. “pp” means percentage points.
            </p>
          </details>
        </section>
      </div>
      <DateCheck
        key={plan.key}
        study={study}
        plan={plan}
        reference={ref}
        replay={replay}
        finish={(run) => showCheck({ key: plan.key, run })}
      />
      <section className="iStage yBudget">
        <div className="iPair">
          <div>
            <h2>Budget intelligence</h2>
            <p>Highest annual hours at each limit · same calendar and prices</p>
          </div>
          <button
            className="iOutline"
            onClick={() => download('ShadeWise-budgets.csv', curveCSV(data), 'text/csv')}
          >
            <Download />
            Budget CSV
          </button>
        </div>
        <div className="yTarget">
          <label>
            Annual extra person-hour target
            <input
              type="number"
              min="1"
              max="9999999999"
              step="1"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              aria-invalid={!valid}
            />
          </label>
          <div role="status">
            {!valid ? (
              <p>Enter a whole number from 1 to 9,999,999,999.</p>
            ) : cheapest ? (
              <>
                <strong>
                  {inr(cheapest.cost.upfront)} · lowest tested spend to reach this target
                </strong>
                <p>
                  {fmt(cheapest.annual)} hours ·{' '}
                  {assetCount(cheapest.cost.trees, cheapest.cost.roofs)} ·{' '}
                  {inr(Math.abs(c.budget - cheapest.cost.upfront))}{' '}
                  {cheapest.cost.upfront > c.budget ? 'above' : 'below'} the study budget
                </p>
              </>
            ) : (
              <p>
                No tested layout reaches this target. Highest estimate is{' '}
                {fmt(data.curve.at(-1)!.plan.annual)} hours.
              </p>
            )}
          </div>
          {cheapest && (
            <button className="iPrimary" onClick={() => preview(cheapest.cost.upfront)}>
              Preview lowest cost <ArrowRight />
            </button>
          )}
        </div>
        <div className="iScroll" tabIndex={0} role="region" aria-label="Budget comparisons">
          <table>
            <thead>
              <tr>
                <th>Preview limit</th>
                <th>Installation</th>
                <th>Trees / roofs</th>
                <th>Annual hours</th>
                <th>Equity</th>
                <th>Care / yr</th>
                <th>5-year cost</th>
                <th>Extra ₹ / hour</th>
              </tr>
            </thead>
            <tbody>
              {data.curve.map(({ cap: n, plan: r, marginal }) => (
                <tr key={n} className={n === cap && goal === 'volume' ? 'yCurrent' : ''}>
                  <td>
                    <button onClick={() => preview(n)} aria-label={'Preview ' + inr(n)}>
                      {inr(n)} <ArrowRight />
                    </button>
                  </td>
                  <td>{inr(r.cost.upfront)}</td>
                  <td>
                    {r.cost.trees} / {r.cost.roofs}
                  </td>
                  <td>
                    <b>{fmt(r.annual)}</b>
                  </td>
                  <td>{score(r.equity)}</td>
                  <td>{inr(r.cost.annual)}</td>
                  <td>{inr(r.cost.five)}</td>
                  <td>{marginal === null ? '—' : inr(marginal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Extra ₹ / hour divides the added installation spend by the additional annual hours versus
          the previous row. A dash means no extra gain. Each row can change the layout. Five-year
          costs include five years of care. Prices are illustrative.
        </p>
      </section>
      <section className="iStage yInspection">
        <div className="iPair">
          <div>
            <h2>Inspect the fixed layout</h2>
            <p>
              {selected.date} · UTC {selected.offset >= 0 ? '+' : ''}
              {selected.offset} · {assetCount(cost.trees, cost.roofs)} outlined in gold
            </p>
          </div>
          <label>
            Inspect month{' '}
            <select value={month} onChange={(e) => selectMonth(Number(e.target.value))}>
              {months.map((m, i) => (
                <option key={m} value={i}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="yGrid">
          <div>
            <ImpactMap study={sample} grown={grown} minute={minute} />
            <label className="yTime">
              Local time · {clock(minute)}
              <input
                aria-label="Annual preview time"
                type="range"
                min="0"
                max="1439"
                value={minute}
                onChange={(e) => changeTime(Number(e.target.value))}
              />
            </label>
          </div>
          <div>
            <h3>
              {months[month]} ·{' '}
              {selected.open
                ? '+' + selected.people.toFixed(1) + ' person-hours/day'
                : 'Closed month'}
            </h3>
            <p>
              {selected.open
                ? 'Select a zone to see its starting time. Coverage uses the full occupied daylight window.'
                : 'Shown for inspection only. Excluded from the annual results.'}
            </p>
            {selected.zones.map((z, i) => (
              <button key={i} className="iPair yJump" onClick={() => changeTime(c.uses[i].start)}>
                <span>
                  {zones[i].name} · {clock(c.uses[i].start)}
                </span>
                <strong>{z.count ? pct(z.before) + ' → ' + pct(z.after) : 'No sample'}</strong>
              </button>
            ))}
            <p>
              The time slider changes the shadow preview. Annual scores stay fixed. Check site
              clearances before building.
            </p>
            <button className="iPrimary iWide" onClick={() => transfer(true)}>
              <MapIcon />
              Open annual layout in 3D editor <ArrowRight />
            </button>
          </div>
        </div>
      </section>
      <footer className="iPair">
        <span>ShadeWise Intelligence · Local estimates · Illustrative costs and growth</span>
        <button onClick={exportPlan}>
          <Download />
          Download annual samples
        </button>
      </footer>
      {confirm && (
        <Modal title="Send annual layout to Atlas?" close={() => transfer(false)}>
          <div className="iLib">
            <p>
              Replace the active Atlas scene with the existing site and{' '}
              {assetCount(cost.trees, cost.roofs, true)} at age {c.horizon}. Atlas can undo this
              change. The preview date is {selected.date} at {clock(minute)}.
            </p>
            <button
              className="iPrimary"
              onClick={() => {
                transfer(false)
                send(asProject(sample, evaluate(frames(sample), c, plan.items, c.horizon), minute))
              }}
            >
              Send to Atlas
            </button>
          </div>
        </Modal>
      )}
      {brief && (
        <Modal title="Annual brief" close={close}>
          <article className="iReport report">
            <div className="iReportTitle">
              <span>SHADEWISE / ANNUAL STRATEGY</span>
              <h2>{p.title}</h2>
              <p>
                {p.place} · {objectives[goal]} · Limit {inr(cap)} · Study budget {inr(c.budget)}
              </p>
            </div>
            {header}
            {summary}
            <div className="iReportMiddle">
              <div>
                <ImpactMap study={sample} grown={grown} minute={minute} />
                <p>
                  North up · {selected.date} · {clock(minute)} local ·{' '}
                  {assetCount(cost.trees, cost.roofs)}
                </p>
              </div>
              <div>
                <h3>Occupied shade by zone</h3>
                {equityRows}
              </div>
            </div>
            <h3>Monthly gains in person-hours per day</h3>
            <div className="yPrintMonths">
              {monthly.map((m, i) => (
                <div key={i}>
                  {months[i]} <b>{m.open ? m.people.toFixed(1) : 'Off'}</b>
                </div>
              ))}
            </div>
            <p>
              Installation {inr(cost.upfront)} · annual care {inr(cost.annual)} · five years{' '}
              {inr(cost.five)} · ten years {inr(cost.ten)}. Illustrative prices and growth. Verify
              clearances, occupancy and quotes on site.
            </p>
            {scope}
            {replay && (
              <p>
                Daily cross-check · {replay.rows.length} dates. Selected layout{' '}
                {fmt(replay.selectedHours)} annual extra person-hours, study-day layout{' '}
                {fmt(replay.referenceHours)}.
              </p>
            )}
            <p>
              Five-minute daylight samples on level ground. Index = 50% mean + 50% minimum of
              eligible zones’ annual shade relative to goal, capped per zone at 100%. This project
              metric does not predict health outcomes.
            </p>
            <div className="reportActions">
              <button className="iPrimary" onClick={() => window.print()}>
                <Printer />
                Print / Save PDF
              </button>
              <button className="iOutline" onClick={exportPlan}>
                <Download />
                Annual samples
              </button>
            </div>
          </article>
        </Modal>
      )}
    </div>
  )
}

function DateCheck({
  study,
  plan,
  reference,
  replay,
  finish,
}: {
  study: StudyFile
  plan: Analysis['reference']
  reference: Analysis['reference']
  replay: Replay | null
  finish: (run: Replay) => void
}) {
  const [running, progress] = useState<number | null>(null)
  const [error, fail] = useState(false)
  const generation = useRef(0)
  useEffect(
    () => () => {
      generation.current++
    },
    [],
  )
  async function start() {
    const token = ++generation.current
    progress(0)
    fail(false)
    try {
      const result = await verifyDates(study, plan, reference, async (n) => {
        progress(n)
        await new Promise((resolve) => setTimeout(resolve, 0))
        if (token !== generation.current) throw Error('Cancelled')
      })
      if (token === generation.current) finish(result)
    } catch {
      if (token === generation.current) fail(true)
    } finally {
      if (token === generation.current) progress(null)
    }
  }
  return (
    <section className="iStage yCheck iPair">
      <div>
        <h2>Daily cross-check</h2>
        {replay ? (
          <div role="status">
            <p>
              <strong>{fmt(replay.selectedHours)} extra person-hours/year</strong> across{' '}
              {replay.rows.length} dates · {signed(replay.delta)} versus the monthly estimate.
              Study-day layout {fmt(replay.referenceHours)}.
            </p>
            <p>
              Each active month has equal weight. This checks the two fixed layouts against daily
              sun angles. It leaves the search rankings unchanged.
            </p>
          </div>
        ) : (
          <p role="status">
            {running === null
              ? 'Compare both layouts on every date in the active months, including weekends.'
              : running + ' dates checked on this device…'}
          </p>
        )}
        {error && <p role="alert">Check the study date and time zone, then try again.</p>}
      </div>
      {replay ? (
        <button
          className="iOutline"
          onClick={() => download('ShadeWise-daily.csv', dateCSV(replay), 'text/csv')}
        >
          <Download />
          Daily CSV
        </button>
      ) : running !== null ? (
        <button
          className="iOutline"
          onClick={() => {
            generation.current++
            progress(null)
          }}
        >
          Cancel check
        </button>
      ) : (
        <button className="iOutline" onClick={start}>
          <CalendarDays />
          Check every date
        </button>
      )}
    </section>
  )
}
