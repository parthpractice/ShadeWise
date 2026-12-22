import { useEffect, useState } from 'react'
import { Printer, Download, ArrowUpRight } from 'lucide-react'
import { type Project } from './model/project.ts'
import { zones } from './model/site.ts'
import { origin } from './model/heights.ts'
import { reviewDates, studyDay, studyCsv, clock, type Study } from './model/brief.ts'
import { download } from './Files.tsx'
const pct = (n: number) => (100 * n).toFixed(1) + '%'
const windows = [
  [9, 17],
  [8, 15],
  [11, 15],
  [15, 19],
]
export function DecisionBrief({
  project: p,
  jump,
}: {
  project: Project
  jump: (date: string, minute: number, offset: number) => void
}) {
  const [period, setPeriod] = useState(0),
    [threshold, goal] = useState(50),
    [list, add] = useState<Study[]>([]),
    [area, choose] = useState(0),
    [outdoor, exclude] = useState(true)
  const names = ['Whole site', ...zones(p.site).map((z) => z.name)]
  const dates = reviewDates(p.site.date),
    [start, end] = windows[period]
  useEffect(() => {
    let i = 0
    add([])
    const compute = () => {
      const d = studyDay(p, dates[i++], start, end, outdoor)
      add((a) => [...a, d])
      if (i < dates.length) id = window.setTimeout(compute, 30)
    }
    let id = window.setTimeout(compute, 20)
    return () => clearTimeout(id)
  }, [p, period, outdoor])
  const ready = list.length === dates.length
  const first = list[0],
    row = first?.rows[area],
    valid = Boolean(first?.samples.length)
  const pass = first?.samples.filter((s) => 100 * s.plan[area] >= threshold).length
  const blocks = p.site.blocks ?? [],
    tags = blocks.filter((b) => origin(b) === 'osm' || origin(b) === 'published').length
  const scores = first?.rows
    .slice(1)
    .map((q, i) => ({ ...q, i: i + 1 }))
    .filter((q) => q.available > 0)
    .sort((a, b) => a.plan - b.plan)
  return (
    <section className="brief report">
      <div className="briefHead">
        <div>
          <small>SHADE PERFORMANCE · {p.site.date}</small>
          <h2>{p.title}</h2>
          <p>{p.place}</p>
        </div>
        <div>
          <small>DAYLIGHT WINDOW</small>
          <b>
            {clock(start * 60)} – {clock(end * 60)}
          </b>
          <span>Target {threshold}% shade</span>
        </div>
      </div>
      <div className="briefOptions">
        <label>
          Review area
          <select value={area} onChange={(e) => choose(Number(e.target.value))}>
            {names.map((n, i) => (
              <option key={i} value={i}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Occupied hours
          <select value={period} onChange={(e) => setPeriod(Number(e.target.value))}>
            {windows.map(([a, b], i) => (
              <option key={i} value={i}>
                {clock(a * 60)} – {clock(b * 60)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Shade target · {threshold}%
          <input
            aria-label="Shade target"
            type="range"
            min="10"
            max="90"
            step="5"
            value={threshold}
            onChange={(e) => goal(Number(e.target.value))}
          />
        </label>
      </div>
      <label className="groundMode">
        <input type="checkbox" checked={outdoor} onChange={(e) => exclude(e.target.checked)} />
        Compare outdoor ground only
      </label>
      {!ready && (
        <p role="status">
          Calculating {list.length} of {dates.length} dates…
        </p>
      )}
      {first && (
        <>
          <h3>
            {names[area]} · {first.date} · {Math.round(row.available).toLocaleString('en-US')} m²{' '}
            {outdoor ? 'outdoors' : 'total'}
          </h3>
          {!row.available ? (
            <p>
              No open ground in this area. Review a different zone or include building footprints.
            </p>
          ) : valid ? (
            <>
              <div className="briefKpis">
                <div>
                  Mean shade<b>{pct(row.plan)}</b>
                  <small>Baseline {pct(row.base)}</small>
                </div>
                <div>
                  Net shade change
                  <b>
                    {row.added > 0 ? '+' : ''}
                    {row.added.toFixed(0)} m²·h
                  </b>
                  <small>Across occupied daylight</small>
                </div>
                <div>
                  Meets target
                  <b>
                    {pass} / {first.samples.length}
                  </b>
                  <small>Half-hour samples</small>
                </div>
              </div>
              {scores?.length > 0 && (
                <p className="priority">
                  <strong>Priority for review · {names[scores[0].i]}</strong> has the lowest mean
                  proposal shade at {pct(scores[0].plan)}. Its lowest half-hour reading is{' '}
                  {pct(scores[0].worst!)} at {clock(scores[0].minute!)}.
                </p>
              )}
            </>
          ) : (
            <p>No daylight samples in this window. Try a different date or time window.</p>
          )}
          <h3>Seasonal comparison · {names[area]}</h3>
          <div className="tableScroll">
            <table>
              <thead>
                <tr>
                  <th>Local date</th>
                  <th>Baseline</th>
                  <th>Proposal</th>
                  <th>Lowest shade</th>
                  <th>Inspect</th>
                </tr>
              </thead>
              <tbody>
                {list.map((d) => {
                  const v = d.rows[area]
                  return (
                    <tr key={d.date}>
                      <td>{d.date}</td>
                      {v.minute === undefined ? (
                        <td colSpan={4}>{v.available ? 'No daylight' : 'No open ground'}</td>
                      ) : (
                        <>
                          <td>{pct(v.base)}</td>
                          <td>
                            <strong>{pct(v.plan)}</strong>
                          </td>
                          <td>{pct(v.worst!)}</td>
                          <td>
                            <button
                              className="inspectSlot"
                              aria-label={'Inspect ' + d.date + ' at ' + clock(v.minute)}
                              onClick={() => jump(d.date, v.minute!, d.offset)}
                            >
                              {clock(v.minute)}
                              <ArrowUpRight size={13} />
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {valid && (
            <>
              <h3>Activity zones · {first.date}</h3>
              <div className="zoneMatrix">
                {first.rows.slice(1).map((v, i) =>
                  !v.available ? (
                    <div key={i}>{names[i + 1]} · No open ground</div>
                  ) : (
                    <div key={i}>
                      <span>{names[i + 1]}</span>
                      <div className="sampleStrip">
                        {first.samples.map((r) => (
                          <i
                            key={r.minute}
                            data-level={
                              r.plan[i + 1] * 100 >= threshold
                                ? 'good'
                                : r.plan[i + 1] * 100 >= threshold / 2
                                  ? 'mid'
                                  : 'low'
                            }
                            title={clock(r.minute) + ' · ' + pct(r.plan[i + 1])}
                          />
                        ))}
                      </div>
                      <b>{pct(v.plan)}</b>
                    </div>
                  ),
                )}
              </div>
              <small>
                Each bar is one daylight sample, earliest first. Green meets target. Amber reaches
                half the target. Rust falls below half. Percentages are means.
              </small>
            </>
          )}
          <div className="briefNotes">
            <strong>Data quality</strong> · {blocks.length} mapped outlines · {tags} published or
            tagged · {blocks.filter((b) => origin(b) === 'entered').length} entered ·{' '}
            {blocks.filter((b) => origin(b) === 'temporal').length} satellite estimates.{' '}
            {p.context === false ? 'Building context is off. ' : ''}Confirm heights and roof shapes
            on site.
            <p>
              Planning model only. Each half-hour is sampled at its midpoint in daylight. One extra
              square metre shaded for one hour adds 1 m²·h. Seasonal dates are examples.{' '}
              {outdoor
                ? 'Both plans exclude permanent building bases from either scenario.'
                : 'Includes ground beneath buildings.'}{' '}
              No Google Maps tiles enter these calculations.
            </p>
            {p.source === 'world' && (
              <small>
                OpenStreetMap contributors · Overture Maps · Adapted Google Research Open Buildings
                2023, CC BY 4.0, where available.
              </small>
            )}
          </div>
          <div className="reportActions">
            <button className="primary" disabled={!ready} onClick={() => window.print()}>
              <Printer />
              Print brief / PDF
            </button>
            <button
              className="secondary"
              disabled={!ready}
              onClick={() =>
                download('ShadeWise-review.csv', studyCsv(list, threshold), 'text/csv')
              }
            >
              <Download />
              Review CSV
            </button>
          </div>
        </>
      )}
    </section>
  )
}
