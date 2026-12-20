import { useState } from 'react'
import { X } from 'lucide-react'
import { numeric, type Block } from './model/site.ts'
import { origin, sources, buildingCentre } from './model/heights.ts'
import { monuments } from './model/landmarks.ts'
import type { Sun } from './model/solar.ts'
export function HeightInspector({
  blocks,
  index,
  sun,
  choose,
  close,
  focus,
  change,
}: {
  blocks: Block[]
  index: number
  sun: Sun
  choose: (i: number) => void
  close: () => void
  focus: () => void
  change: (v?: number) => void
}) {
  const b = blocks[index],
    source = origin(b)
  const m = b.landmark ? monuments[b.landmark] : undefined
  const [compact, collapse] = useState(false)
  const [height, edit] = useState(String(b.h))
  const n = numeric(height),
    valid = n >= 1 && n <= 900 && n > (b.base ?? 0)
  if (compact)
    return (
      <div className="landmarkLaunch glass compactHeight">
        <button aria-label="Edit building height" onClick={() => collapse(false)}>
          <strong>{b.h} m</strong> · Edit height
        </button>
        <button aria-label="Close building heights" onClick={close}>
          <X />
        </button>
      </div>
    )
  return (
    <section
      className="heightInspector glass"
      aria-label="Building heights"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
    >
      <div className="row">
        <strong>Building heights</strong>
        <button aria-label="Close building heights" onClick={close}>
          <X />
        </button>
      </div>
      <select
        aria-label="Choose building"
        value={index}
        onChange={(e) => choose(Number(e.target.value))}
      >
        {blocks.map((v, i) => {
          const c = buildingCentre(v)
          return (
            <option key={i} value={i}>
              {v.label || 'Building ' + (i + 1)} · {v.h} m · {Math.round(Math.hypot(c.x, c.y))} m
              away
            </option>
          )
        })}
      </select>
      <button
        className="focusBuilding"
        onClick={() => {
          focus()
          if (window.matchMedia('(max-width: 710px)').matches) collapse(true)
        }}
        type="button"
      >
        Focus on building
      </button>
      <div className="heightLine">
        <b>{b.h} m</b>
        <span>{sources[source]}</span>
      </div>
      {m ? (
        <small>
          <a href={m.url} referrerPolicy="no-referrer" target="_blank" rel="noreferrer">
            {m.credit} · {m.h} m
          </a>
          <br />
          Overall height published. Architectural details approximated.
        </small>
      ) : (
        <small>
          {source === 'temporal' ? (
            <>
              <a
                href="https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1"
                target="_blank"
                rel="noreferrer"
              >
                Google Open Buildings · 2023
              </a>
              <br />
              Median satellite estimate inside this footprint. Nearby roofs and newer floors can
              affect accuracy.
            </>
          ) : source === 'osm' ? (
            'OSM height via Overture. Field verification recommended.'
          ) : source === 'entered' ? (
            'Local override for this study.'
          ) : (
            'Estimated from available data. Enter a known height to refine it.'
          )}
        </small>
      )}
      <div className="sunLength">
        {sun.light
          ? 'Top projects ' +
            ((b.h * Math.hypot(sun.east, sun.north)) / sun.up).toFixed(1) +
            ' m · ' +
            (Math.round((sun.azimuth + 180) % 360) % 360) +
            '°'
          : 'Sun below horizon'}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) change(n)
        }}
      >
        <label>
          Height above ground (m)
          <input
            aria-label="Building height above ground"
            value={height}
            inputMode="decimal"
            maxLength={9}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <button className="accent" disabled={!valid || n === b.h}>
          Apply
        </button>
      </form>
      {!valid && <small role="alert">Use 1–900 m, above the base of {b.base ?? 0} m.</small>}
      {b.originalH !== undefined && (
        <button className="restoreHeight" onClick={() => change()}>
          Restore {b.originalH} m
        </button>
      )}
    </section>
  )
}
