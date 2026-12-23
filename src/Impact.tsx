import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  ChartColumn,
  ChevronDown,
  Download,
  FolderOpen,
  IndianRupee,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Printer,
  School,
  SlidersHorizontal,
  Sun,
  Users,
  TreeDeciduous,
  MoveHorizontal,
  Compass,
  Map as MapIcon,
} from 'lucide-react'
import { Modal } from './Dialogs.tsx'
import { download } from './Files.tsx'
import { type Project } from './model/project.ts'
import { clock } from './model/brief.ts'
import { sunAt } from './model/solar.ts'
import { type StudyFile, school, defaults, species } from './model/impactConfig.ts'
import { asProject, labels, optimise, type Mode } from './model/impact.ts'
import type { Checked } from './model/field.ts'
import { reportCSV } from './model/finance.ts'
import { ImpactMap } from './ImpactMap.tsx'
import { ImpactSettings, StudyLibrary } from './ImpactSettings.tsx'
import { Costs, Confidence, FieldLog, inr, pct } from './ImpactDetails.tsx'

import { Annual } from './Annual.tsx'
import './impact.css'
import './annual.css'
import './decision.css'
import { Portfolio } from './Portfolio.tsx'
import './enterprise.css'
const tabs = [
  'Site comparison',
  'Costs & growth',
  'Confidence',
  'Field checks',
  'Annual strategy',
  'Overview',
  'Risk & resilience',
  'Investment proposal',
  'Dependencies',
  'Portfolio',
] as const
const compare = ['Proposed', 'Swipe', 'Side by side'] as const
type Overlay = 'Plan settings' | 'Study library' | 'Send layout to Atlas?' | 'Executive brief'
export function Impact({
  atlas,
  example,
  homeRequest,
  leave,
  send,
}: {
  atlas: Project
  homeRequest: number
  example: (p: Project) => void
  leave: (search?: boolean) => void
  send: (p: Project) => void
}) {
  const [study, setStudy] = useState(school)
  const [page, tab] = useState<(typeof tabs)[number]>(
      location.hash === '#decision' ||
        ((document.documentElement.hasAttribute('data-decision') || import.meta.env.DEV) &&
          !location.hash)
        ? tabs[5]
        : document.documentElement.hasAttribute('data-intelligence') ||
            location.hash === '#intelligence'
          ? tabs[4]
          : tabs[0],
    ),
    [view, compareAs] = useState<(typeof compare)[number]>(compare[0])
  const [mode, choose] = useState<Mode>('people'),
    [age, ageAt] = useState(study.settings.horizon)
  const [minute, setMinute] = useState(study.project.site.minute),
    [running, runClock] = useState<'time' | 'years' | null>(null)
  const [cut, slide] = useState(45),
    [modal, open] = useState<Overlay | null>(null),
    [present, showcase] = useState(false)
  const decision =
    page === tabs[5]
      ? 'overview'
      : page === tabs[6]
        ? 'risk'
        : page === tabs[7]
          ? 'proposal'
          : page === tabs[8]
            ? 'dependencies'
            : undefined
  const portfolio = page === tabs[9]
  const annual = page === tabs[4] || !!decision || portfolio
  const go = (
    where: 'overview' | 'risk' | 'proposal' | 'annual' | 'field' | 'dependencies' | 'portfolio',
  ) => {
    runClock(null)
    showBrief(false)
    tab(
      {
        overview: tabs[5],
        risk: tabs[6],
        proposal: tabs[7],
        annual: tabs[4],
        field: tabs[3],
        dependencies: tabs[8],
        portfolio: tabs[9],
      }[where],
    )
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (homeRequest > 0) {
      tab(tabs[5])
      runClock(null)
      open(null)
      showBrief(false)
      showcase(false)
      window.scrollTo(0, 0)
    }
  }, [homeRequest])
  const [revision, refresh] = useState(0)
  const [annualView, remember] = useState<StudyFile['annualView']>()
  const [brief, showBrief] = useState(false)
  const [checks, observations] = useState<Checked[]>([])
  const { project: p, settings: c } = study,
    s = p.site
  const review = useMemo(() => optimise(study), [study])
  const plan = review.plans.find((item) => item.mode === mode)!
  const display = useMemo(() => review.at(plan.items, age), [review, plan, age])
  const { cost } = plan
  const sun = sunAt({ ...s, minute }),
    year = Number(s.date.slice(0, 4))
  const priority = display.byZone
    .map((r, i) => ({ ...r, i }))
    .filter((r) => r.count)
    .sort((a, b) => a.after - b.after)[0]
  const load = (next: StudyFile) => {
    setStudy(next)
    remember(next.annualView)
    refresh((n) => n + 1)
    showBrief(false)
    ageAt(next.preview?.age ?? next.settings.horizon)
    setMinute(next.preview?.minute ?? next.project.site.minute)
    choose(next.preview?.mode ?? 'people')
    if (!annual) tab(tabs[0])
    compareAs('Proposed')
    open(null)
    runClock(null)
    observations([])
  }
  function dialog(name: Overlay | null) {
    runClock(null)
    open(name)
  }
  function time(v: number) {
    setMinute(v)
    runClock(null)
  }
  function changeAge(v: number) {
    ageAt(v)
    runClock(null)
  }
  useEffect(() => {
    if (!running) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const id = window.setInterval(
      () => {
        if (running === 'years') ageAt((n) => (n + 1) % 16)
        else setMinute((t) => (t + 15) % 1440)
      },
      reduced ? 1500 : running === 'years' ? 850 : 280,
    )
    return () => clearInterval(id)
  }, [running])
  useEffect(() => {
    const cancel = () => {
      if (!document.fullscreenElement) showcase(false)
    }
    document.addEventListener('fullscreenchange', cancel)
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !modal) showcase(false)
    }
    window.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('fullscreenchange', cancel)
      window.removeEventListener('keydown', escape)
    }
  }, [modal])
  async function fullscreen() {
    const on = !present
    tab(tabs[0])
    showcase(on)
    try {
      if (on) await document.documentElement.requestFullscreen?.()
      else if (document.fullscreenElement) await document.exitFullscreen()
    } catch {
      /* In-page presentation remains usable. */
    }
  }
  const resultLine = (
    <div className="iZoneList">
      {display.byZone.map((r, i) => {
        const u = c.uses[i],
          base = review.plans[1].result.byZone[i]
        return (
          <button
            key={i}
            className="iZone"
            onClick={() => {
              time(u.start)
              tab(tabs[0])
            }}
            title={'Inspect ' + r.name + ' at ' + clock(u.start)}
          >
            <div className="iPair">
              <strong>
                {i + 1} · {r.name}
                {c.focus === i && <span className="iFocus">Priority</span>}
              </strong>
              <span>{r.count ? pct(r.before) + ' → ' + pct(r.after) : 'No sample'}</span>
            </div>
            <svg viewBox="0 0 300 6" preserveAspectRatio="none" aria-hidden="true">
              <rect width="300" height="6" rx="3" fill="#e9eeeb" />
              <rect width={r.after * 300} height="6" rx="3" fill="#1a8275" />
              <rect width={r.before * 300} height="6" rx="3" fill="#90afa9" />
              <path d={`M${3 * c.goal} 0v6`} stroke="#8b4d05" strokeWidth="1.8" />
            </svg>
            <div className="iPair">
              <small>
                {u.people} people · {clock(u.start)}–{clock(u.end)}
              </small>
              <small>
                {r.meets}/{r.count} at target
              </small>
            </div>
            {mode !== 'equal' &&
              age === c.horizon &&
              r.count > 0 &&
              Math.abs(r.after - base.after) > 0.0005 && (
                <small className="iDelta">
                  {r.after > base.after ? '+' : ''}
                  {((r.after - base.after) * 100).toFixed(1)} pp vs equal zones
                </small>
              )}
          </button>
        )
      })}
    </div>
  )
  const kpis = (
    <div className="iKpis">
      <div>
        <small>
          <Users /> Extra person-hours
        </small>
        <strong>+{display.people.toFixed(1)}</strong>
        <span>Shaded per study day</span>
      </div>
      <div>
        <small>
          <IndianRupee /> Installation
        </small>
        <strong>{inr(cost.upfront)}</strong>
        <span>
          {inr(cost.balance)} left of {inr(c.budget)}
        </span>
      </div>
      <div>
        <small>
          <Sun /> Added shade
        </small>
        <strong>
          +{Math.round(display.area).toLocaleString('en-IN')} <em>m²·h</em>
        </strong>
        <span>During occupied zone hours</span>
      </div>
      <div>
        <small>
          <TreeDeciduous /> New assets
        </small>
        <strong>
          {cost.trees} {cost.trees === 1 ? 'tree' : 'trees'} <em>·</em> {cost.roofs}{' '}
          {cost.roofs === 1 ? 'roof' : 'roofs'}
        </strong>
        <span>
          {species[c.kind].label} · {inr(cost.annual)} annual care
        </span>
      </div>
    </div>
  )
  const exportData = () =>
    download('ShadeWise-impact.csv', reportCSV(plan, c, s.date, display), 'text/csv')
  return (
    <div className={'impact' + (present ? ' presenting' : '')}>
      <header className="iHeader">
        <div className="iWrap">
          <button
            type="button"
            aria-label={`ShadeWise ${decision || portfolio ? 'Enterprise' : annual ? 'Intelligence' : 'Impact'} home`}
            title="Home"
            className={decision || portfolio ? 'iMark dBrand' : 'iMark'}
            onClick={() => {
              if (present) void fullscreen()
              go('overview')
            }}
          >
            <span className="iSymbol">
              <Sun />
            </span>
            ShadeWise{' '}
            <b>{decision || portfolio ? 'Enterprise' : annual ? 'Intelligence' : 'Impact'}</b>
          </button>
          <div className="iActions">
            {!present && !portfolio && (
              <>
                <button
                  aria-label="Atlas editor"
                  onClick={() => {
                    runClock(null)
                    leave()
                  }}
                  title="Return to Atlas editor"
                >
                  <ArrowLeft />
                  <span>Atlas editor</span>
                </button>
                <button onClick={() => dialog('Study library')} aria-label="Study library">
                  <FolderOpen />
                  <span>Study library</span>
                </button>
              </>
            )}
            {!annual && (
              <button onClick={fullscreen} aria-label={present ? 'Exit presentation' : 'Present'}>
                {present ? <Minimize2 /> : <Maximize2 />}
                <span>{present ? 'Exit' : 'Present'}</span>
              </button>
            )}
            {portfolio ? (
              <button
                className="iGold"
                aria-label="Return to overview"
                onClick={() => go('overview')}
              >
                <ArrowLeft />
                <span>Overview</span>
              </button>
            ) : (
              <button
                className="iGold"
                onClick={() =>
                  decision
                    ? go(decision === 'proposal' ? 'overview' : 'proposal')
                    : annual
                      ? showBrief(true)
                      : dialog('Executive brief')
                }
                aria-label={
                  decision
                    ? decision === 'proposal'
                      ? 'Back to overview'
                      : 'View proposal'
                    : annual
                      ? 'Annual brief'
                      : 'Executive brief'
                }
              >
                <ChartColumn />
                <span>
                  {decision
                    ? decision === 'proposal'
                      ? 'Back to overview'
                      : 'View proposal'
                    : annual
                      ? 'Annual brief'
                      : 'Executive brief'}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>
      <div className="iWrap iDeck">
        {!present && (
          <nav aria-label="Impact views" className="iTabs">
            {[
              tabs[5],
              tabs[4],
              tabs[8],
              tabs[9],
              tabs[6],
              tabs[7],
              tabs[0],
              tabs[1],
              tabs[2],
              tabs[3],
            ].map((t) => (
              <button
                key={t}
                aria-pressed={t === page}
                onClick={() => {
                  showBrief(false)
                  tab(t)
                  window.scrollTo(0, 0)
                  runClock(null)
                }}
              >
                {t}
              </button>
            ))}
          </nav>
        )}
        <Portfolio active={portfolio} current={study} home={() => go('overview')} />
        {!decision && !portfolio && (
          <div className="iTitle">
            <div>
              <p className="iEyebrow">
                <School />
                {p.place}
              </p>
              <h1>{p.title}</h1>
              <p>
                {annual ? year + ' solar calendar' : s.date} · {s.zoneId || 'UTC ' + s.offset} ·{' '}
                {s.width} × {s.depth} m · {c.goal}% shade target · Design year {year + c.horizon}
              </p>
            </div>
            <div className="iActions">
              <button className="iOutline" onClick={() => dialog('Study library')}>
                <FolderOpen /> Change site <ChevronDown />
              </button>
              <button className="iPrimary" onClick={() => dialog('Plan settings')}>
                <SlidersHorizontal /> Plan settings
              </button>
            </div>
          </div>
        )}
        {portfolio ? null : annual ? (
          <Annual
            screen={decision}
            go={go}
            checks={checks}
            settings={() => dialog('Plan settings')}
            explore={() => leave(true)}
            example={example}
            key={revision}
            initial={annualView}
            remember={remember}
            study={study}
            send={send}
            brief={brief}
            close={() => showBrief(false)}
            apply={load}
          />
        ) : (
          <>
            {kpis}
            {!plan.items.length && (
              <p className="iNotice" role="status">
                {!review.slots
                  ? 'No occupied daylight on usable ground. Check study date, zones and attendance.'
                  : c.budget < Math.min(c.roof, c.tree)
                    ? 'No new asset fits the budget. Increase it or adjust the unit prices.'
                    : 'No clear, beneficial addition fits this plan. Try another option or revise the layout.'}
              </p>
            )}
            {page === tabs[0] ? (
              <>
                <div className="iMain">
                  <div className="iStage">
                    <div className="iPair iStageHead">
                      <div>
                        <h2>{labels[mode]}</h2>
                        <small>
                          Preview · {year + age} · Year {age}
                        </small>
                      </div>
                      <div className="iSwitch">
                        {compare.map((type) => (
                          <button
                            key={type}
                            aria-pressed={type === view}
                            onClick={() => compareAs(type)}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className={'iMapFrame' + (view === 'Side by side' ? ' split' : '')}>
                      {view === 'Side by side' && (
                        <div className="iMapLayer">
                          <ImpactMap study={study} minute={minute} grown={[]} cut={100} />
                          <b>Before</b>
                        </div>
                      )}
                      <div className="iMapLayer">
                        <ImpactMap
                          study={study}
                          minute={minute}
                          grown={display.grown}
                          cut={view === 'Swipe' ? cut : 0}
                        />
                        {view !== 'Proposed' && (
                          <b>{view === 'Swipe' ? 'Before  /  After' : 'After'}</b>
                        )}
                        <span className="iNorth">
                          <Compass /> N ↑
                        </span>
                      </div>
                      {view === 'Swipe' && (
                        <label className="iSwipe">
                          <MoveHorizontal />
                          <input
                            type="range"
                            aria-label="Before and after split"
                            min="0"
                            max="100"
                            value={cut}
                            onChange={(e) => slide(+e.target.value)}
                          />
                        </label>
                      )}
                    </div>
                    <div className="iLegend">
                      <span>Predicted shade</span>
                      <span>New canopy</span>
                      <span>New tree</span>
                      <small>
                        {sun.light
                          ? sun.elevation.toFixed(1) + '° sun elevation'
                          : 'Night · no direct sun'}
                      </small>
                    </div>
                    <div className="iTimes">
                      <div>
                        <button
                          title="Play or pause local time"
                          aria-label={running === 'time' ? 'Pause local time' : 'Play local time'}
                          onClick={() => runClock(running === 'time' ? null : 'time')}
                        >
                          {running === 'time' ? <Pause /> : <Play />}
                        </button>
                        <label>
                          Local time<b>{clock(minute)}</b>
                        </label>
                        <input
                          type="range"
                          aria-label="Impact local time"
                          min={0}
                          max={1439}
                          value={minute}
                          onChange={(e) => time(+e.target.value)}
                        />
                        <small>23:59</small>
                      </div>
                      <div>
                        <button
                          aria-label={
                            running === 'years' ? 'Pause tree growth' : 'Play tree growth'
                          }
                          title="Simulate tree growth"
                          onClick={() => runClock(running === 'years' ? null : 'years')}
                        >
                          {running === 'years' ? <Pause /> : <Play />}
                        </button>
                        <label>
                          Tree growth
                          <b>
                            {year + age} · +{age}y
                          </b>
                        </label>
                        <input
                          type="range"
                          aria-label="Tree age"
                          min={0}
                          max={15}
                          value={age}
                          onChange={(e) => changeAge(+e.target.value)}
                        />
                        <small>{year + 15}</small>
                      </div>
                    </div>
                  </div>
                  <aside className="iSide">
                    <div className="iPair">
                      <h2>Where shade goes</h2>
                      <b className="iPill">{c.goal}% target</b>
                    </div>
                    <p>Mean outdoor shade during use. Select a zone to inspect its start time.</p>
                    {resultLine}
                    {priority && (
                      <p className="iNotice">
                        <b>{priority.name}</b> has the least shade at {pct(priority.after)}.{' '}
                        {priority.after < c.goal
                          ? 'Try prioritising this zone in Plan settings.'
                          : 'Review the individual time samples before deciding.'}
                      </p>
                    )}
                    <button
                      className="iPrimary iWide"
                      onClick={() => dialog('Send layout to Atlas?')}
                    >
                      <MapIcon /> Open in 3D editor <ArrowRight />
                    </button>
                    <p>
                      Growth changes the preview. Plans are scored at year {c.horizon}. The clock
                      moves the shadows only.
                    </p>
                  </aside>
                </div>
              </>
            ) : page === tabs[1] ? (
              <Costs study={study} plan={plan} at={review.at} age={age} change={changeAge} />
            ) : page === tabs[2] ? (
              <Confidence study={study} plan={plan} />
            ) : (
              <FieldLog study={study} rows={checks} setRows={observations} />
            )}
            {page !== tabs[3] && (
              <section className="iChoices">
                <div className="iPair">
                  <h2>Compare investments</h2>
                  <small>
                    {review.tested} eligible placements · Year {c.horizon} · {review.slots} occupied
                    zone samples
                  </small>
                </div>
                <div className="iOptions">
                  {review.plans.map((q) => (
                    <button
                      key={q.mode}
                      aria-pressed={q.mode === mode}
                      onClick={() => {
                        choose(q.mode)
                        changeAge(c.horizon)
                      }}
                    >
                      <strong>
                        {labels[q.mode]} <span>{q.mode === mode ? '●' : '○'}</span>
                      </strong>
                      <b>
                        +{q.result.people.toFixed(1)} <em>person-hours</em>
                      </b>
                      <small>
                        {inr(q.cost.upfront)} · {q.cost.trees}{' '}
                        {q.cost.trees === 1 ? 'tree' : 'trees'} · {q.cost.roofs}{' '}
                        {q.cost.roofs === 1 ? 'roof' : 'roofs'}
                      </small>
                    </button>
                  ))}
                </div>
                <p>
                  People first uses attendance, priority and target shortfalls. Other plans can
                  produce the same layout. The search tests a limited set of positions. Figures are
                  estimates for planning, not medical or safety claims.
                </p>
              </section>
            )}
            <footer className="iPair">
              <span>ShadeWise Impact · Local study · Illustrative prices and growth</span>
              <button onClick={exportData}>
                <Download /> Download samples
              </button>
            </footer>
          </>
        )}
      </div>
      {modal && (
        <Modal title={modal} close={() => dialog(null)}>
          {modal === 'Plan settings' ? (
            <ImpactSettings study={study} apply={load} />
          ) : modal === 'Study library' ? (
            <StudyLibrary
              study={{ ...study, annualView, preview: { mode, age, minute } }}
              load={load}
              school={() => load(school())}
              atlas={() => load({ project: atlas, settings: defaults(atlas) })}
            />
          ) : modal === 'Send layout to Atlas?' ? (
            <div className="iLib">
              <p>
                Open year {age} as editable geometry. The reference contains the original objects.
                The proposal adds {cost.trees} trees and {cost.roofs} canopies. This replaces the
                active Atlas scene and can be undone in Atlas. Save your Impact study first to keep
                financial inputs across reloads.
              </p>
              <button
                className="iPrimary"
                onClick={() => {
                  dialog(null)
                  if (present) void fullscreen()
                  send(asProject(study, display, minute))
                }}
              >
                Send to Atlas
              </button>
            </div>
          ) : (
            <article className="iReport report">
              <div className="iReportTitle">
                <span>SHADEWISE / IMPACT</span>
                <h2>{p.title}</h2>
                <p>
                  {p.place} · {s.date} · {s.zoneId || 'UTC ' + s.offset} · {labels[mode]} · Tree age{' '}
                  {age}
                </p>
              </div>
              {kpis}
              <div className="iReportMiddle">
                <div>
                  <ImpactMap study={study} grown={display.grown} minute={minute} />
                  <p>
                    North up · {clock(minute)} local · Modelled plan · Study day {s.date}
                  </p>
                </div>
                <div>
                  <h3>Investment decision</h3>
                  <p>
                    Spend {inr(cost.upfront)} of {inr(c.budget)}. Upkeep {inr(cost.annual)} per
                    year. Five years {inr(cost.five)}. Ten years {inr(cost.ten)}.
                  </p>
                  <p>
                    {species[c.kind].label} · Growth {c.rate}% · Installation per tree {inr(c.tree)}
                    , per canopy {inr(c.roof)}. Care per year {inr(c.treeCare)} and{' '}
                    {inr(c.roofCare)} respectively.
                  </p>
                  <p>
                    Design age {c.horizon}. Target {c.goal}%. {review.tested} eligible positions.{' '}
                    {c.focus >= 0
                      ? 'Priority ×3 · ' + display.byZone[c.focus].name
                      : 'Standard attendance weights.'}
                  </p>
                </div>
              </div>
              <div className="iScroll">
                <table>
                  <thead>
                    <tr>
                      <th>Activity</th>
                      <th>Local hours</th>
                      <th>People · weight</th>
                      <th>Before</th>
                      <th>After</th>
                      <th>Target met</th>
                    </tr>
                  </thead>
                  <tbody>
                    {display.byZone.map((r, i) => (
                      <tr key={i}>
                        <td>
                          {i + 1}. {r.name}
                        </td>
                        <td>
                          {clock(c.uses[i].start)}–{clock(c.uses[i].end)}
                        </td>
                        <td>
                          {c.uses[i].people} · {c.uses[i].weight}×
                        </td>
                        <td>{r.count ? pct(r.before) : '—'}</td>
                        <td>{r.count ? pct(r.after) : '—'}</td>
                        <td>
                          {r.meets}/{r.count}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                Outdoor zone means use five-minute daylight intervals, illustrative costs and
                uniform occupancy. Exposure is measured in person-hours, not unique visitors.
                Overlapping groups must be entered only once. The bounded search does not guarantee
                an optimum. Confirm dimensions, heights, costs and safety in the field. No Google
                tiles are included.
              </p>
              <div className="reportActions">
                <button className="iPrimary" onClick={() => window.print()}>
                  <Printer />
                  Print / Save PDF
                </button>
                <button className="iOutline" onClick={exportData}>
                  <Download />
                  Sample CSV
                </button>
              </div>
            </article>
          )}
        </Modal>
      )}
    </div>
  )
}
