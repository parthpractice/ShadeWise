import { useState } from 'react'
import { Download, ArrowRight, Landmark, RotateCcw } from 'lucide-react'
import {
  allocate,
  district,
  optionsFor,
  portfolioCSV,
  type Basis,
  type Policy,
  type Campus,
  type Option,
} from './model/portfolio.ts'
import { type StudyFile, mature, parseStudy } from './model/impactConfig.ts'
import { analyseYear } from './model/annual.ts'
import { inr } from './ImpactDetails.tsx'
import { ImpactMap } from './ImpactMap.tsx'
import { download } from './Files.tsx'
import { assets, fmt } from './Investment.tsx'
import raw from './data/district.json?raw'

const access = (p: number | null) => (p === null ? 'No sample' : (p * 100).toFixed(2) + '%')
const examples = () => {
  const options: Option[][] = JSON.parse(raw)
  return district().map((study, i) => ({ study, options: options[i], sample: true }))
}
type Entry = Campus & { sample: boolean }
export function Portfolio({
  active,
  current,
  home,
}: {
  active: boolean
  current: StudyFile
  home: () => void
}) {
  const [list, set] = useState<Entry[]>(examples)
  const [selected, select] = useState(0)
  const [budget, limit] = useState('1000000')
  const [policy, prefer] = useState<Policy>('hours')
  const [basis, term] = useState<Basis>('upfront')
  const [busy, calculate] = useState<number | null>(null)
  const [error, fail] = useState('')
  const [exclude, restrict] = useState(false)
  if (!active) return null
  const cap = Number(budget)
  const valid = /^\d{1,10}$/.test(budget) && cap <= 1000000000
  const groups = list.map((e) =>
    e.options.filter((o) => !exclude || !o.plan.items.some((i) => i.mount)),
  )
  const total = valid ? allocate(groups, cap, basis, 'hours') : null
  const fair = valid ? allocate(groups, cap, basis, 'access') : null
  const result = policy === 'hours' ? total : fair
  const source = list[selected],
    s = source.study,
    c = s.settings
  const chosen = result?.choices[selected]
  const count = list.filter((r) => r.sample).length
  async function replace(file?: File, add = false) {
    fail('')
    calculate(0)
    try {
      if (file && file.size > 12500000) throw Error()
      const study = file ? parseStudy(await file.text()) : current
      const key = (v: StudyFile) => JSON.stringify([v.project.site.lat, v.project.site.lon])
      if (list.some((r, i) => (add || i !== selected) && key(r.study) === key(study))) {
        fail('This location is already included. Select its row to replace it.')
        return
      }
      const data = await analyseYear(study, async (n) => {
        calculate(n)
        await new Promise((resolve) => setTimeout(resolve, 0))
      })
      const item = { study, options: optionsFor({ study, data }), sample: false }
      if (add) {
        set([...list, item])
        select(list.length)
      } else set(list.map((r, i) => (i === selected ? item : r)))
    } catch {
      fail('Unable to load this study. Choose a valid ShadeWise study of up to 12.5 MB.')
    } finally {
      calculate(null)
    }
  }
  return (
    <section className="decision ePortfolio">
      <div className="dTop">
        <div>
          <p className="iEyebrow">
            <Landmark />{' '}
            {count === list.length
              ? 'Fictional school network'
              : count
                ? count + ' sample sites mixed with local studies'
                : 'Local studies'}{' '}
            · {list.length} sites
          </p>
          <h1>School portfolio</h1>
        </div>
        <div className="iActions">
          <button className="iOutline" onClick={home}>
            Back to my study <ArrowRight />
          </button>
          <button
            disabled={busy !== null}
            className="iOutline"
            onClick={() => {
              set(examples())
              select(0)
              limit('1000000')
              term('upfront')
              prefer('hours')
              restrict(false)
              fail('')
            }}
          >
            <RotateCcw />
            Reset sample network
          </button>
        </div>
      </div>
      <div className="dControls">
        <label>
          Shared budget (₹)
          <input
            type="number"
            min="0"
            max="1000000000"
            step="1"
            required
            value={budget}
            aria-invalid={!valid}
            onChange={(e) => limit(e.target.value)}
          />
        </label>
        <label>
          Limit applies to
          <select value={basis} onChange={(e) => term(e.target.value as Basis)}>
            <option value="upfront">Installation only</option>
            <option value="ten">Installation + 10 years of care</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={exclude} onChange={(e) => restrict(e.target.checked)} />
          Exclude cantilever layouts
        </label>
      </div>
      {!valid && (
        <p role="alert" className="iNotice">
          Enter a whole budget from ₹0 to ₹1,00,00,00,000.
        </p>
      )}
      {total && fair && result && (
        <>
          <div className="ePolicies">
            {(
              [
                ['hours', 'Most total hours', total],
                ['access', 'Lift the lowest coverage', fair],
              ] as const
            ).map(([key, title, a]) => (
              <button key={key} aria-pressed={policy === key} onClick={() => prefer(key)}>
                <span>{title}</span>
                <strong>+{fmt(a.hours)} hours</strong>
                <span>
                  {access(a.floor)} lowest coverage · {inr(a[basis])} committed
                </span>
              </button>
            ))}
          </div>
          <p className="pCheck">
            {total.floor !== null && fair.floor !== null && fair.floor > total.floor
              ? 'Prioritising access raises the lowest coverage by ' +
                ((fair.floor - total.floor) * 100).toFixed(2) +
                ' percentage points and gives up ' +
                fmt(total.hours - fair.hours) +
                ' extra hours a year.'
              : 'Both strategies reach the same lowest sampled coverage.'}{' '}
            {result.choices.filter((o) => o.plan.items.length).length} of {list.length} sites
            receive funding.{' '}
            {result.choices.filter((o) => o.plan.items.some((i) => i.mount)).length} require
            cantilever review.
          </p>
          <div className="ePair eDistrict">
            <section className="dBox">
              <div className="iPair">
                <h2>Funding allocation</h2>
                <button
                  className="iOutline"
                  disabled={busy !== null}
                  onClick={() =>
                    download(
                      'ShadeWise-portfolio.csv',
                      portfolioCSV(result, list, cap, basis, policy),
                      'text/csv',
                    )
                  }
                >
                  <Download />
                  Portfolio CSV
                </button>
              </div>
              <div className="eNumbers">
                <span>
                  Installation<b>{inr(result.upfront)}</b>
                </span>
                <span>
                  Care / year<b>{inr(result.care)}</b>
                </span>
                <span>
                  Ten years<b>{inr(result.ten)}</b>
                </span>
                <span>
                  Unallocated<b>{inr(cap - result[basis])}</b>
                </span>
              </div>
              <p>
                Ordered by lowest proposed coverage. Select a row to inspect its layout. Site
                numbers match the anonymous CSV.
              </p>
              {result.choices
                .map((o, i) => ({ o, i }))
                .sort((a, b) => (a.o.coverage ?? 2) - (b.o.coverage ?? 2))
                .map(({ o, i }) => (
                  <button
                    key={i}
                    className="eResult"
                    aria-pressed={selected === i}
                    disabled={busy !== null}
                    onClick={() => {
                      select(i)
                      fail('')
                    }}
                  >
                    <span>
                      <b>
                        {i + 1} · {list[i].study.project.title}
                      </b>
                      <strong>{inr(o.plan.cost[basis])}</strong>
                    </span>
                    <span className="eTrack">
                      <i style={{ width: (o.coverage ?? 0) * 100 + '%' }} />
                    </span>
                    <span>
                      <small>
                        {access(o.before)} → {access(o.coverage)}{' '}
                        {o.coverage !== null && o.coverage === result.floor ? '· Least served' : ''}
                      </small>
                      <small>
                        {o.plan.items.length ? '+' + fmt(o.plan.annual) + ' hours' : 'Unfunded'}
                      </small>
                    </span>
                  </button>
                ))}
            </section>
            {chosen && (
              <section className="dBox">
                <div className="eLabel">
                  Site {selected + 1} · {source.sample ? 'Fictional campus' : 'Local study'}
                </div>
                <h2>{s.project.title}</h2>
                <p>
                  {s.project.place} · {s.project.site.date} · design age {c.horizon}
                </p>
                <div className="eMap">
                  <ImpactMap
                    study={s}
                    grown={chosen.plan.items.map((v) => mature(v, c, c.horizon))}
                    minute={s.project.site.minute}
                    clearances
                  />
                </div>
                <h3>{assets(chosen.plan)}</h3>
                <p>
                  {inr(chosen.plan.cost.upfront)} installed of {inr(c.budget)} site limit ·{' '}
                  {inr(chosen.plan.cost.annual)} annual care · {c.days} use days.{' '}
                  {chosen.plan.items.some((i) => i.mount) ? 'Requires cantilever review.' : ''}
                </p>
                <p>
                  {c.uses.map((u) => u.people).join(' / ')} people by zone ·{' '}
                  {groups[selected].length} eligible options. Installation prices per tree and
                  canopy are {inr(c.tree)} and {inr(c.roof)}.
                </p>
              </section>
            )}
          </div>
        </>
      )}
      <section className="dBox eImport">
        <h2>
          Manage site {selected + 1} · {s.project.title}
        </h2>
        <p>
          Replace this site with a snapshot of your open study or a saved study file. Changes stay
          on this device until you refresh. Your open study is unchanged.
        </p>
        <div className="iActions">
          <button className="iOutline" disabled={busy !== null} onClick={() => void replace()}>
            Use my open study
          </button>
          <label>
            Replace from file
            <input
              type="file"
              disabled={busy !== null}
              accept=".json,application/json"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) void replace(file)
              }}
            />
          </label>
          {list.length > 1 && (
            <button
              className="iOutline"
              disabled={busy !== null}
              onClick={() => {
                set(list.filter((_, i) => i !== selected))
                select(0)
                fail('')
              }}
            >
              Remove site
            </button>
          )}
          {list.length < 5 && (
            <label>
              Add another study
              <input
                type="file"
                disabled={busy !== null}
                accept=".json,application/json"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (file) void replace(file, true)
                }}
              />
            </label>
          )}
        </div>
        {busy !== null && (
          <p role="status">
            Searching new layouts · {busy}% · existing allocation shown until ready
          </p>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
      <details className="dBox">
        <summary>How do the two strategies work?</summary>
        <p>
          Hours are additional shaded person-hours per year at each design age. Coverage is the
          share of attended daylight already shaded or shaded by the funded plan. Sites without
          daylight samples are omitted from the minimum. Access first maximises the lowest coverage,
          then hours. Zero investment is always available.
        </p>
        <p>
          We compare combinations of the tested options, subject to each site's installation limit.
          Excluding cantilevers filters those options. Use Dependencies for a fresh site search.
          Cost uses constant prices without reserves, escalation or replacements. Compare consistent
          study years and populations before aggregating. The five samples share a fictional campus
          template with different attendance, tree inventories, prices and coordinates. They are not
          surveyed schools.
        </p>
      </details>
    </section>
  )
}
