import { origin } from './model/heights.ts'
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  FileDown,
  Globe,
  Plus,
  Printer,
  Sparkles,
} from 'lucide-react'
import { type Project, summary, csv, geojson, type Sample } from './model/project.ts'
import { measure, status } from './model/geometry.ts'
import { names, zones, type Item, type Site, limit } from './model/site.ts'
import type { Suggestion } from './model/placement.ts'
import { symbols } from './Dialogs.tsx'
import { localTime, offsetText } from './Timeline.tsx'
import { download } from './Files.tsx'

export type Results = ReturnType<typeof measure>
export const pct = (n: number) => (n * 100).toFixed(1) + '%'
export const area = (n: number) => Math.round(n).toLocaleString('en-US') + ' m²'
export const delta = (n: number) => (n > 0 ? '+' : '') + area(n)
const points = (n: number) => (n > 0 ? '+' : '') + (n * 100).toFixed(1) + ' pp'
export function Chart({
  rows,
  minute,
  jump,
}: {
  rows: Sample[]
  minute: number
  jump?: (m: number) => void
}) {
  const [hover, set] = useState<number | null>(null)
  const selected = rows[Math.min(47, Math.max(0, Math.floor((hover ?? minute) / 30)))]
  const y = (n: number | null) => 82 - (n ?? 0) * 77
  const x = (m: number) => (m / 1440) * 300
  const line = (key: 'plan' | 'base') => rows.map((r) => x(r.minute) + ',' + y(r[key])).join(' ')
  return (
    <div className="dayChart" onPointerLeave={() => set(null)}>
      <svg
        viewBox="0 0 300 88"
        preserveAspectRatio="none"
        aria-label="Half-hourly site shade profile, 0 to 100 percent"
        role="img"
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          set(Math.floor(((e.clientX - box.left) / box.width) * 48) * 30 + 15)
        }}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          jump?.(
            Math.max(0, Math.min(47, Math.floor(((e.clientX - box.left) / box.width) * 48))) * 30 +
              15,
          )
        }}
      >
        <defs>
          <linearGradient id={'trend' + (jump ? 'screen' : 'print')} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#107667" stopOpacity=".30" />
            <stop offset="1" stopColor="#107667" stopOpacity=".025" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((v) => (
          <line
            key={v}
            x1="0"
            x2="300"
            y1={y(v)}
            y2={y(v)}
            stroke="#dfe4e5"
            strokeDasharray={v ? '3 3' : undefined}
          />
        ))}
        {rows.map((r) =>
          r.plan === null ? (
            <rect key={r.minute} x={x(r.minute)} y="5" width="6.3" height="77" fill="#eef0f2" />
          ) : null,
        )}
        <polygon
          fill={'url(#trend' + (jump ? 'screen' : 'print') + ')'}
          points={'0,82 ' + line('plan') + ' 300,82'}
        />
        <polyline
          points={line('plan')}
          fill="none"
          stroke="#087866"
          strokeLinejoin="round"
          strokeWidth="2.2"
        />
        <polyline
          points={line('base')}
          fill="none"
          stroke="#6f7a87"
          strokeWidth="1.55"
          strokeDasharray="4 3"
        />
        <line
          x1={x(selected.minute)}
          x2={x(selected.minute)}
          y1="1"
          y2="83"
          stroke="#ae6504"
          strokeWidth="1.45"
        />
        <circle
          cx={x(selected.minute)}
          cy={y(selected.plan)}
          r="3.7"
          fill="#f4b549"
          stroke="#704c16"
        />
      </svg>
      <div className="tickLabels">
        {['00', '06', '12', '18', '24'].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      {hover !== null && (
        <span className="hoverTime">
          {localTime(selected.minute)} ·{' '}
          {selected.plan === null ? 'Night' : pct(selected.plan) + ' proposed'}
        </span>
      )}
    </div>
  )
}
type Props = {
  p: Project
  current: Results
  base: Results
  plan: Results
  light: boolean
  rows: Sample[]
  editable: boolean
  offer: Suggestion | null
  message: string
  search: (window?: boolean) => void
  accept: () => void
  cancel: () => void
  jump: (m: number) => void
  zone: (i: number) => void
  edit: (a: Item) => void
  add: () => void
  copy: () => void
  settings: () => void
}
export function Analysis({
  p,
  current,
  base,
  plan,
  light,
  rows,
  editable,
  offer,
  message,
  search,
  accept,
  cancel,
  jump,
  zone,
  edit,
  add,
  copy,
  settings,
}: Props) {
  const [tab, switchTo] = useState('Analysis')
  useEffect(() => {
    if (!editable) switchTo('Analysis')
  }, [editable])
  const s = p.site,
    size = s.width * s.depth,
    gain = plan.fraction - base.fraction,
    mean = summary(rows)
  return (
    <aside className="side" aria-label="Project analysis">
      <div className="tabs">
        {['Analysis', 'Objects', 'Site'].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => switchTo(t)}>
            {t}
            {t === 'Objects' && <small>{p.proposal.length}</small>}
          </button>
        ))}
      </div>
      <div className="sideScroll">
        {tab === 'Objects' ? (
          <div className="objectList section">
            <div className="row">
              <h2>Proposed objects</h2>
              <button className="secondary" onClick={add} disabled={p.proposal.length >= limit}>
                <Plus />
                Add
              </button>
            </div>
            <p>
              Select a model to change its dimensions or position. Map context is shared by both
              plans.
            </p>
            {p.proposal.map((a) => {
              const Icon = symbols[a.kind]
              return (
                <button className="asset" onClick={() => edit(a)} key={a.id}>
                  <Icon />
                  <span>
                    {names[a.kind]} {a.id}
                    <small>
                      {a.w} × {a.d} m · {a.h} m high
                    </small>
                  </span>
                  <ChevronRight />
                </button>
              )
            })}
            <button className="secondary wide gap" onClick={copy}>
              Save proposal as baseline
            </button>
          </div>
        ) : tab === 'Site' ? (
          <div className="section siteFacts">
            <h2>{p.title}</h2>
            <p>{p.place}</p>
            <dl>
              {[
                ['Latitude', s.lat.toFixed(6) + '°'],
                ['Longitude', s.lon.toFixed(6) + '°'],
                ['Time zone', s.zoneId || 'Manual'],
                ['Offset', offsetText(s.offset)],
                ['Dimensions', s.width + ' × ' + s.depth + ' m'],
                ['Study area', area(size)],
                ['Mapped footprints', String(s.blocks?.length ?? 0)],
                [
                  'Published heights',
                  String(s.blocks?.filter((b) => origin(b) === 'published').length ?? 0),
                ],
                [
                  'OSM height tags',
                  String(s.blocks?.filter((b) => origin(b) === 'osm').length ?? 0),
                ],
                [
                  'Satellite estimates · 2023',
                  String(s.blocks?.filter((b) => origin(b) === 'temporal').length ?? 0),
                ],
                [
                  'Entered heights',
                  String(s.blocks?.filter((b) => origin(b) === 'entered').length ?? 0),
                ],
                [
                  'Source',
                  {
                    boston: 'MassGIS · 2025',
                    photo: 'Local aerial',
                    world: p.satellite ? 'Esri + OpenFreeMap' : 'OpenFreeMap',
                    grid: 'Survey grid',
                  }[p.source],
                ],
              ].map(([k, v]) => (
                <div className="row" key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <button className="secondary wide" onClick={settings}>
              Edit site settings
            </button>
            <h3>Interpretation</h3>
            <p>
              {p.source === 'world'
                ? 'Select a building to inspect its height. Published landmark heights and individual OSM height tags are shown separately. Other heights are estimated. Verify with on-site measurements.'
                : p.source === 'boston'
                  ? 'This aerial is real. Heights, activity zones, trees and proposed infrastructure are illustrative.'
                  : 'Calibrate the reference against known ground dimensions before relying on it.'}
            </p>
            <p>
              All dimensions are in metres. Verify the time zone, building heights and field
              measurements before design approval.
            </p>
          </div>
        ) : (
          <>
            <section className="section topMetric">
              <div className="row">
                <h2>Shade coverage</h2>
                <span className="modeName">{editable ? 'Proposed' : 'Baseline'}</span>
              </div>
              <div className="figure">
                <strong data-testid="coverage">{light ? pct(current.fraction) : 'Night'}</strong>
                {light && (
                  <span className={gain < 0 ? 'badge negative' : 'badge'}>{points(gain)}</span>
                )}
              </div>
              <p>
                {light ? (
                  <>
                    {area(current.fraction * size)} shaded <span>of {area(size)}</span>
                  </>
                ) : (
                  'No direct sunlight at this time'
                )}
              </p>
              <div className="comparison">
                {(
                  [
                    ['Baseline', base.fraction],
                    ['Proposed', plan.fraction],
                  ] as const
                ).map(([name, n]) => (
                  <div key={name}>
                    <span>{name}</span>
                    <div className="bar">
                      <i style={{ width: 100 * n + '%' }} />
                    </div>
                    <b>{light ? pct(n) : '—'}</b>
                  </div>
                ))}
              </div>
              <div className="gain">
                {light ? delta(gain * size) + ' shaded in proposal' : 'Try a daylight time'}
                {light && <span>vs baseline</span>}
              </div>
            </section>
            <section className="section zoneList">
              <div className="row">
                <h2>Activity zones</h2>
                <button
                  className="smallbtn"
                  onClick={() => zone(current.zones.length)}
                  disabled={current.zones.length >= 8}
                  aria-label="Add activity zone"
                >
                  <Plus />
                </button>
              </div>
              {current.zones.map((z, i) => (
                <button key={i} className="zoneRow" onClick={() => zone(i)}>
                  <span className="zoneIndex">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    {z.name}
                    <small>{light ? status(z.fraction) : 'After dark'}</small>
                  </span>
                  <b>{light ? pct(z.fraction) : '—'}</b>
                  <ChevronRight />
                </button>
              ))}
            </section>
            <section className="section graph">
              <div className="row">
                <h2>Daily profile</h2>
                <span className="graphUnit">Shade %</span>
              </div>
              <Chart rows={rows} minute={s.minute} jump={jump} />
              <div className="chartKey">
                <span>Proposed</span>
                <span>Baseline</span>
              </div>
              <p>
                {mean ? (
                  <>
                    09–17 daylight mean <b>{pct(mean.plan)}</b> · {points(mean.plan - mean.base)}
                  </>
                ) : (
                  'No daylight in the 09–17 window.'
                )}
              </p>
            </section>
          </>
        )}
      </div>
      <div className="recommend">
        {offer ? (
          <>
            <h3>Canopy preview</h3>
            <div className="choice">
              <button aria-pressed={!offer.window} onClick={() => search(false)}>
                Selected time
              </button>
              <button aria-pressed={offer.window} onClick={() => search(true)}>
                09–17 average
              </button>
            </div>
            <p>
              Best of {offer.tested} clear candidates. A 6 × 4 m roof adds{' '}
              <b>{points(offer.gain)}</b> to mean zone shade{' '}
              {offer.window
                ? 'across ' + offer.samples + ' daylight samples'
                : 'at ' + localTime(s.minute)}
              . Apply to update the figures.
            </p>
            <div className="duo">
              <button className="secondary" onClick={cancel}>
                Cancel
              </button>
              <button className="primary" onClick={accept}>
                <Check />
                Apply
              </button>
            </div>
          </>
        ) : (
          <>
            <button
              className="primary wide"
              disabled={!light || p.proposal.length >= limit}
              onClick={() => search()}
            >
              <Sparkles />
              Suggest placement
              <ArrowRight />
            </button>
            <p role="status">
              {!light
                ? 'Choose daylight to run placement.'
                : p.proposal.length >= limit
                  ? '64 objects reached. Remove one to add another.'
                  : message || 'Tests canopy positions for the selected time.'}
            </p>
            {message.startsWith('No clear') && (
              <button className="secondary wide gap" onClick={() => search(true)}>
                Try 09–17 average
              </button>
            )}
          </>
        )}
      </div>
    </aside>
  )
}
export function Report({
  p,
  base,
  plan,
  rows,
  light,
  image,
  contextOn,
}: {
  p: Project
  base: Results
  plan: Results
  rows: Sample[]
  light: boolean
  image: string
  contextOn: boolean
}) {
  const s: Site = p.site,
    total = s.width * s.depth,
    mean = summary(rows)
  const [error, setError] = useState('')
  function gis() {
    try {
      download('ShadeWise-layout.geojson', JSON.stringify(geojson(p)), 'application/geo+json')
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <div className="report">
      <div className="reportActions">
        <button className="primary" onClick={() => window.print()}>
          <Printer />
          Print / PDF
        </button>
        <button
          className="secondary"
          onClick={() => download('ShadeWise-day.csv', csv(rows, p), 'text/csv')}
        >
          <FileDown />
          CSV
        </button>
        <button className="secondary" onClick={gis}>
          <Globe />
          GeoJSON
          <ArrowUpRight />
        </button>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="reportHead">SHADEWISE / SOLAR ACCESS STUDY</div>
      <h2>{p.title}</h2>
      <p>
        {p.place} · {s.lat.toFixed(6)}, {s.lon.toFixed(6)}
        <br />
        {s.date} · {localTime(s.minute)} · {offsetText(s.offset)} · {s.width} × {s.depth} m
      </p>
      {s.blocks?.length ? (
        <p>
          Building heights · {s.blocks.filter((b) => origin(b) === 'published').length} published ·{' '}
          {s.blocks.filter((b) => origin(b) === 'osm').length} OSM tags via Overture ·{' '}
          {s.blocks.filter((b) => origin(b) === 'temporal').length} Google Open Buildings estimates
          (2023, CC BY 4.0) · {s.blocks.filter((b) => origin(b) === 'entered').length} entered ·
          remaining heights estimated.{' '}
          {s.blocks
            .filter((b) => b.landmark)
            .map((b) => b.label + ' ' + b.h + ' m.')
            .join(', ')}{' '}
          Building details are approximate.
        </p>
      ) : null}
      {p.satellite && (
        <p>
          Satellite imagery is view-only and excluded from this report. Building geometry from
          OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors · Overture Maps Foundation.
        </p>
      )}
      {image && (
        <figure>
          <img src={image} alt="Proposed three-dimensional model" />
          <figcaption>
            Proposed geometry · {contextOn ? 'Context enabled' : 'Context excluded'} ·{' '}
            {p.source === 'boston'
              ? 'MassGIS 2025 aerial, Commonwealth of Massachusetts · illustrative objects and heights'
              : p.source === 'world'
                ? 'OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors'
                : p.source === 'photo'
                  ? 'User-supplied aerial'
                  : 'Coordinate grid'}
          </figcaption>
        </figure>
      )}
      <table>
        <thead>
          <tr>
            <th>Shade</th>
            <th>Baseline</th>
            <th>Proposed</th>
            <th>Change</th>
          </tr>
        </thead>
        <tbody>
          {[
            ...zones(s).map((z, i) => ({
              name: z.name,
              b: base.zones[i].fraction,
              a: plan.zones[i].fraction,
            })),
            { name: 'Whole site', b: base.fraction, a: plan.fraction },
          ].map(({ name, b, a }, i) => (
            <tr key={i}>
              <td>{name}</td>
              <td>{light ? pct(b) : '—'}</td>
              <td>{light ? pct(a) : '—'}</td>
              <td>{light ? points(a - b) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {light
          ? 'Change in shade at selected time · ' + delta((plan.fraction - base.fraction) * total)
          : 'No direct sunlight at this time.'}
      </p>
      <h3>Half-hourly shade profile</h3>
      <Chart rows={rows} minute={s.minute} />
      <div className="chartKey">
        <span>Proposed</span>
        <span>Baseline</span>
      </div>
      <p>
        {mean
          ? '09–17 mean of ' +
            mean.count +
            ' daylight samples · ' +
            pct(mean.base) +
            ' baseline / ' +
            pct(mean.plan) +
            ' proposed'
          : 'No daylight during the study window.'}
      </p>
      <p>
        Approximate NOAA sun angles, fixed UTC offset, flat terrain and sampled shade including
        footprints. Trees use opaque discs. Check height sources before use. Values marked pp are
        percentage point changes. Verify on site before construction.
      </p>
      <h3>Proposed asset schedule</h3>
      <table>
        <thead>
          <tr>
            <th>Object</th>
            <th>Width × depth</th>
            <th>Height</th>
            <th>West / north</th>
          </tr>
        </thead>
        <tbody>
          {p.proposal.map((a) => (
            <tr key={a.id}>
              <td>
                {names[a.kind]} {a.id}
              </td>
              <td>
                {a.w} × {a.d} m
              </td>
              <td>{a.h} m</td>
              <td>
                {a.x.toFixed(2)}, {a.y.toFixed(2)} m
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Place catalogue © GeoNames CC BY 4.0.{' '}
        {p.source === 'boston'
          ? 'Aerial imagery from the Bureau of Geographic Information (MassGIS), Commonwealth of Massachusetts, Executive Office of Technology and Security Services.'
          : ''}
      </p>
    </div>
  )
}
