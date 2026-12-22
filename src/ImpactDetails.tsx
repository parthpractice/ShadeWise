import { useState, useMemo, type FormEvent } from 'react'
import { Download, Trash2 } from 'lucide-react'
import { clock } from './model/brief.ts'
import { Validation } from './Validation.tsx'
import { labels, sensitivity, type Portfolio, type ImpactResult } from './model/impact.ts'
import { type StudyFile, species, mature } from './model/impactConfig.ts'
import { fieldCheck, observationCSV, type Checked } from './model/field.ts'
import { horizonCosts } from './model/finance.ts'
import { download } from './Files.tsx'
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 1 })
export const pct = (n: number) => (100 * n).toFixed(1) + '%'
type Props = { study: StudyFile; plan: Portfolio }
export function Costs({
  study,
  plan,
  at,
  age,
  change,
}: {
  age: number
  change: (v: number) => void
  at: (items: Portfolio['items'], year: number) => ImpactResult
} & Props) {
  const c = study.settings,
    price = plan.cost
  const { profiles, periods } = useMemo(() => horizonCosts(plan, c, at), [plan, c, at])
  const profile = species[c.kind],
    sample = mature({ kind: 'tree', w: 2, h: 2.5, d: 2, x: 0, y: 0, id: 1 }, c, age)
  return (
    <div className="iDetails">
      <div className="iCostGrid">
        <section>
          <h2>Shade as trees mature</h2>
          <p>
            Additional shaded person-hours on the same study day. Choose a bar to preview that age
            on the map.
          </p>
          <div className="iBars">
            {profiles.map((p, i) => (
              <button
                key={i}
                title={p.people.toFixed(1) + ' person-hours'}
                aria-label={'Preview age ' + i}
                aria-pressed={i === age}
                onClick={() => change(i)}
              >
                <svg viewBox="0 0 20 108" preserveAspectRatio="none">
                  <rect
                    fill={i === age ? '#f2b74b' : '#338574'}
                    x="1"
                    y={106 - (p.people / Math.max(1, ...profiles.map((a) => a.people))) * 100}
                    width="18"
                    height={2 + (p.people / Math.max(1, ...profiles.map((a) => a.people))) * 100}
                    rx="2"
                  />
                </svg>
                <span>{i}</span>
              </button>
            ))}
          </div>
          <div className="iPair">
            <b>
              Year {age} · {profiles[age].people.toFixed(1)} person-hours
            </b>
            <span>{price.trees} new trees</span>
          </div>
          <p>
            {profile.label} assumption at year {age} · {sample.w.toFixed(1)} m crown,{' '}
            {sample.h.toFixed(1)} m height. Growth begins at 2 m crown and 2.5 m height, capped at{' '}
            {profile.crown} m and {profile.height} m. Rate {c.rate}% of the {profile.years}-year
            profile. {profile.care}
          </p>
          <p>
            Illustrative growth only. Existing trees stay fixed. Survival, weather, root space and
            pruning need local assessment.
          </p>
        </section>
        <section>
          <h2>Installation & upkeep</h2>
          <div className="iLine">
            <span>
              {price.roofs} canopy × {inr(c.roof)}
            </span>
            <b>{inr(price.roofs * c.roof)}</b>
          </div>
          <div className="iLine">
            <span>
              {price.trees} trees × {inr(c.tree)}
            </span>
            <b>{inr(price.trees * c.tree)}</b>
          </div>
          <div className="iLine">
            <span>Initial cost</span>
            <b>{inr(price.upfront)}</b>
          </div>
          <div className="iLine">
            <span>Unspent installation budget</span>
            <b>{inr(price.balance)}</b>
          </div>
          <div className="iLine">
            <span>Annual maintenance</span>
            <b>{inr(price.annual)}</b>
          </div>
          <p>
            Illustrative rates per unit. Annual care includes {inr(c.roofCare)} per canopy and{' '}
            {inr(c.treeCare)} per tree. Replace rates with written quotations before procurement.
          </p>
        </section>
      </div>
      <section>
        <h2>Cost per unit of added shade</h2>
        <div className="iScroll">
          <table>
            <thead>
              <tr>
                <th>Period</th>
                <th>Total cost</th>
                <th>Person-hours</th>
                <th>₹ / person-hour</th>
                <th>₹ / zone m²·h</th>
              </tr>
            </thead>
            <tbody>
              {periods.map((t) => (
                <tr key={t.years}>
                  <td>{t.years} years</td>
                  <td>{inr(t.total)}</td>
                  <td>{Math.round(t.personHours).toLocaleString('en-IN')}</td>
                  <td>{t.perPerson === null ? '—' : t.perPerson.toFixed(2)}</td>
                  <td>{t.perMetre === null ? '—' : t.perMetre.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Simple projection using {c.days} repeats of the selected day per year, including growth
          from year 0. Costs include installation and annual care. No inflation, financing,
          mortality, replacement or seasonal weather adjustment. Overlapping zone uses can share
          ground. Use this scenario for comparison only.
        </p>
      </section>
      <section>
        <div className="iPair">
          <h2>Placement schedule · Year {age}</h2>
          <button
            disabled={!plan.items.length}
            className="iOutline"
            onClick={() => {
              const csv = [
                'asset_id,design,x_east_m,y_south_m,width_m,depth_m,height_m,age_years,install_inr,annual_care_inr',
                ...profiles[age].grown.map((a) =>
                  [
                    a.id,
                    a.kind === 'tree' ? c.kind : 'canopy',
                    a.x,
                    a.y,
                    a.w.toFixed(2),
                    a.d.toFixed(2),
                    a.h.toFixed(2),
                    age,
                    a.kind === 'tree' ? c.tree : c.roof,
                    a.kind === 'tree' ? c.treeCare : c.roofCare,
                  ].join(','),
                ),
              ].join('\n')
              download('ShadeWise-placements.csv', csv, 'text/csv')
            }}
          >
            <Download />
            Placement CSV
          </button>
        </div>
        <p>
          Centres in metres from the north-west corner. Check these approximate set-outs against
          site access, play surfaces, root clearance and utilities.
        </p>
        <div className="iScroll">
          <table>
            <thead>
              <tr>
                <th>Asset</th>
                <th>East</th>
                <th>South</th>
                <th>Width × depth</th>
                <th>Height</th>
                <th>Installation</th>
              </tr>
            </thead>
            <tbody>
              {profiles[age].grown.map((a) => (
                <tr key={a.id}>
                  <td>
                    #{a.id} · {a.kind === 'tree' ? profile.label : 'Canopy'}
                  </td>
                  <td>{a.x.toFixed(2)} m</td>
                  <td>{a.y.toFixed(2)} m</td>
                  <td>
                    {a.w.toFixed(1)} × {a.d.toFixed(1)} m
                  </td>
                  <td>{a.h.toFixed(1)} m</td>
                  <td>{inr(a.kind === 'tree' ? c.tree : c.roof)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
export function Confidence({ study, plan }: Props) {
  const c = study.settings
  const findings = useMemo(() => sensitivity(study, plan), [study, plan])
  return (
    <div className="iDetails">
      <section>
        <h2>Does the location still make sense?</h2>
        <p>
          Keep the selected {labels[plan.mode].toLowerCase()} layout fixed, then rerun the search
          under each building height assumption at age {c.horizon}. Compare additional shaded
          person-hours per study day.
        </p>
        <div className="iScroll">
          <table>
            <thead>
              <tr>
                <th>Height scenario</th>
                <th>Fixed layout</th>
                <th>New search</th>
                <th>Placement</th>
              </tr>
            </thead>
            <tbody>
              {findings.map((v, i) => (
                <tr key={i}>
                  <td>
                    {['Lower', 'Reference', 'Higher'][i]} · {Math.round(100 * v.factor)}%
                  </td>
                  <td>{v.fixed.toFixed(1)}</td>
                  <td>{v.alternative.toFixed(1)}</td>
                  <td>{v.changed ? 'Changed' : 'Unchanged'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <strong className="iNotice">
          {!plan.items.length
            ? 'No selected additions to evaluate.'
            : findings.some((v) => v.changed)
              ? 'The selected locations change. Check building heights before committing funds.'
              : 'The same locations were selected across these three assumptions. This does not establish field accuracy.'}
        </strong>
        <p>
          Vary editable building objects and inferred map heights by ±{c.spread}%. Keep published,
          tagged and explicitly entered map heights fixed. This sensitivity check supplies
          scenarios, not a statistical confidence interval.
        </p>
      </section>
      <section>
        <h2>How the planner makes a choice</h2>
        <p>
          ShadeWise tests a regular grid and positions around activity zones. It excludes
          collisions, reserves mature crown space and checks the installation budget. Every five
          minutes it counts new shade on a 40 × 28 grid per zone, excluding ground-level buildings.
          Occupants are assumed uniformly distributed over outdoor ground during their stated hours.
        </p>
        <p>
          People first weights shade gains by attendance and the chosen priority. Shade up to each
          sample’s target receives double weight. A priority zone gets an additional 3×. Equal zones
          gives each occupied zone the same influence. Both absolute gain and gain per rupee are
          tried with up to eight additions. This bounded search does not prove an optimum.
        </p>
        <p>
          Scores use the design horizon. Reported person-hours ignore priority multipliers. One
          person shaded for 30 minutes counts as 0.5 person-hours. Avoid counting the same visitors
          in two zones at once. Review load, clearances, tree suitability and underground services
          before installation.
        </p>
      </section>
    </div>
  )
}
export function FieldLog({
  study,
  rows,
  setRows,
}: {
  study: StudyFile
  rows: Checked[]
  setRows: (rows: Checked[]) => void
}) {
  const [error, warn] = useState('')
  const site = study.project.site
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const [h, m] = String(data.get('time')).split(':').map(Number)
    try {
      const reading = fieldCheck(site, {
        date: String(data.get('date')),
        minute: h * 60 + m,
        height: Number(data.get('height')),
        length: Number(data.get('length')),
        bearing: Number(data.get('bearing')),
      })
      setRows([...rows, reading])
      warn('')
    } catch (e) {
      warn((e as Error).message)
    }
  }
  return (
    <div className="iDetails">
      <section>
        <h2>Check against a measured shadow</h2>
        <p>
          Use a vertical pole on level ground at {site.lat.toFixed(5)}, {site.lon.toFixed(5)} ·{' '}
          {site.zoneId || 'UTC ' + site.offset}. To test your own site, load its coordinates in
          Atlas first. Measure from the foot to the tip and record direction clockwise from true
          north. Use the local time of observation.
        </p>
        <form className="iForm iObservation" onSubmit={add}>
          <label>
            Date
            <input
              required
              name="date"
              type="date"
              defaultValue={site.date}
              min="2000-01-01"
              max="2099-12-31"
            />
          </label>
          <label>
            Local time
            <input required name="time" type="time" defaultValue={clock(site.minute)} />
          </label>
          <label>
            Pole height (m)
            <input required type="number" name="height" min="0.1" max="100" step="0.01" />
          </label>
          <label>
            Measured length (m)
            <input required name="length" type="number" min="0" max="10000" step="0.01" />
          </label>
          <label>
            Bearing (°)
            <input required name="bearing" type="number" min="0" max="360" step="0.1" />
          </label>
          <button className="iPrimary" disabled={rows.length >= 50}>
            Check reading
          </button>
        </form>
        {error && <p role="alert">{error}</p>}
        <p>
          Test more than one time of day. Record actual readings only. Results remain in this
          session until the study changes. Export before leaving. A pole test cannot validate
          neighbourhood heights.
        </p>
      </section>
      <section>
        <div className="iPair">
          <h2>Observations · {rows.length}</h2>
          <button
            className="iOutline"
            disabled={!rows.length}
            onClick={() => download('ShadeWise-field.csv', observationCSV(rows, site), 'text/csv')}
          >
            <Download />
            Field CSV
          </button>
        </div>
        {!rows.length ? (
          <p>No field measurements recorded.</p>
        ) : (
          <>
            <div className="iScroll">
              <table>
                <thead>
                  <tr>
                    <th>Local time</th>
                    <th>Observed</th>
                    <th>Predicted</th>
                    <th>Length error</th>
                    <th>Direction error</th>
                    <th>Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((v, i) => (
                    <tr key={i}>
                      <td>
                        {v.date} · {clock(v.minute)}
                      </td>
                      <td>
                        {v.length} m · {v.bearing}°
                      </td>
                      <td>
                        {v.predicted.toFixed(2)} m · {v.direction.toFixed(1)}°
                      </td>
                      <td>{v.error.toFixed(2)} m</td>
                      <td>{v.angleError.toFixed(1)}°</td>
                      <td>
                        <button
                          aria-label={'Remove observation ' + (i + 1)}
                          onClick={() => setRows(rows.filter((_, k) => i !== k))}
                        >
                          <Trash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Mean absolute length error{' '}
              {(rows.reduce((t, r) => t + r.error, 0) / rows.length).toFixed(2)} m across{' '}
              {rows.length} readings.
            </p>
          </>
        )}
      </section>
      <Validation rows={rows} />
    </div>
  )
}
