import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Compass,
  Focus,
  Globe2,
  Minus,
  Plus,
  ExternalLink,
  Sun,
  MapPin,
  ShieldCheck,
} from 'lucide-react'
import { lookupAddress } from './atlas.ts'
import type { Address } from './model/atlas.ts'
import { nearest } from './model/catalogue.ts'
import type { Project } from './model/project.ts'
import { offsetOn } from './model/project.ts'
import { sunAt } from './model/solar.ts'
import { googleScene, type ViewAction } from './googleScene.ts'
import logo from './data/google-maps.png'
const coverage = 'https://developers.google.com/maps/documentation/javascript/3d/coverage'
const cities = [
  { label: 'Koramangala · Bengaluru', lat: 12.929, lon: 77.6259 },
  { label: 'Kailash Colony · New Delhi', lat: 28.556, lon: 77.243 },
  { label: 'KPHB Colony · Hyderabad', lat: 17.487, lon: 78.388 },
  { label: 'Lokhandwala · Mumbai', lat: 19.142, lon: 72.825 },
]
const buttons = [
  ['home', 'Recenter', Focus],
  ['overhead', 'Look down', Compass],
  ['closer', 'Zoom in', Plus],
  ['back', 'Zoom out', Minus],
  ['west', 'Orbit left', ChevronLeft],
  ['east', 'Orbit right', ChevronRight],
  ['rise', 'Tilt up', ArrowUp],
  ['tilt', 'Tilt down', ArrowDown],
] as const
export function PhotoView({ project }: { project: Project }) {
  const s = project.site
  const [query, typeQuery] = useState(''),
    [search, toggleSearch] = useState(false)
  const [hits, setHits] = useState<Address[]>([]),
    [point, choose] = useState<Pick<Address, 'lat' | 'lon' | 'label'>>()
  const [busy, wait] = useState(false),
    [problem, warn] = useState('')
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])
  function cancelSearch() {
    pending.current?.abort()
    wait(false)
    warn('')
    setHits([])
  }
  function selectAddress(address: Pick<Address, 'lat' | 'lon' | 'label'>) {
    cancelSearch()
    choose(address)
    pick(cities.length + 2)
    toggleSearch(false)
  }
  async function find() {
    cancelSearch()
    if (/^[+\d.,\s-]+$/.test(query) && query.includes(',')) {
      const pair = query.split(',').map((v) => v.trim())
      const [lat, lon] = pair.map(Number)
      if (
        pair.length !== 2 ||
        !pair.every((v) => /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v)) ||
        Math.abs(lat) > 90 ||
        Math.abs(lon) > 180
      ) {
        warn('Enter latitude from −90 to 90 and longitude from −180 to 180.')
        return
      }
      selectAddress({ lat, lon, label: 'Coordinates · ' + lat.toFixed(5) + ', ' + lon.toFixed(5) })
      return
    }
    const controller = new AbortController()
    pending.current = controller
    wait(true)
    try {
      const matches = await lookupAddress(
        query,
        AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
      )
      if (controller.signal.aborted) return
      setHits(matches)
      if (!matches.length) warn('No matches. Add a city and country or use coordinates.')
    } catch {
      if (!controller.signal.aborted) warn('Search unavailable. Try again or enter coordinates.')
    } finally {
      if (!controller.signal.aborted) wait(false)
    }
  }
  const zone = point ? nearest(point.lat, point.lon, s.date) : null
  const targets = [
    { label: project.place, lat: s.lat, lon: s.lon, zone: s.zoneId, offset: s.offset },
    ...cities.map((c) => ({ ...c, zone: 'Asia/Kolkata', offset: 5.5 })),
    {
      label: 'San Francisco · coverage example',
      lat: 37.7936,
      lon: -122.3958,
      zone: 'America/Los_Angeles',
      offset: -8,
    },
    ...(point && zone ? [{ ...point, zone: zone.zoneId, offset: zone.offset }] : []),
  ]
  const [index, pick] = useState(0),
    [mode, setMode] = useState<'checking' | 'off' | 'ready' | 'open'>('checking')
  const [message, notify] = useState(''),
    [credits, credit] = useState(''),
    [seen, visible] = useState(false)
  const [minute, setMinute] = useState(s.minute),
    [date, setDate] = useState(s.date),
    [lit, simulate] = useState(false),
    [run, play] = useState(false)
  const target = targets[index],
    offset = target.zone ? (offsetOn(date, target.zone) ?? target.offset) : target.offset
  const sun = sunAt({ ...target, date, minute, offset })
  const canvas = useRef<HTMLCanvasElement>(null),
    engine = useRef<ReturnType<typeof googleScene> | null>(null)
  useEffect(() => {
    if (location.hostname !== '127.0.0.1' || location.protocol !== 'http:') {
      setMode('off')
      return
    }
    const abort = new AbortController()
    // A busy device can delay the local service during 3D startup. Retry only
    // this read-only loopback status request. Tile sessions still require a click.
    async function checkService() {
      for (let i = 0; i < 2 && !abort.signal.aborted; i++) {
        try {
          const r = await fetch('/atlas-api/status', {
            headers: { 'X-Atlas-View': '1' },
            credentials: 'omit',
            redirect: 'error',
            signal: AbortSignal.any([abort.signal, AbortSignal.timeout(7500)]),
          })
          const info =
            r.ok && r.headers.get('content-type')?.includes('application/json')
              ? await r.json()
              : null
          if (!abort.signal.aborted) setMode(info?.enabled === true ? 'ready' : 'off')
          return
        } catch {
          if (i === 1 && !abort.signal.aborted) setMode('off')
        }
      }
    }
    void checkService()
    return () => abort.abort()
  }, [])
  useEffect(() => {
    if (mode !== 'open' || !canvas.current) return
    try {
      engine.current = googleScene(canvas.current, target.lat, target.lon, {
        status: notify,
        credits: credit,
        visible: () => visible(true),
      })
    } catch {
      notify('The 3D viewer could not start. Check hardware acceleration and WebGL 2.')
    }
    return () => {
      engine.current?.dispose()
      engine.current = null
    }
  }, [mode, target.lat, target.lon])
  useEffect(() => {
    engine.current?.update(sun, lit)
  }, [sun, lit])
  useEffect(() => {
    if (!run) return
    const id = window.setInterval(() => setMinute((m) => (m + 10) % 1440), 240)
    return () => clearInterval(id)
  }, [run])
  const checked = cities.some(
    (c) => Math.abs(c.lat - target.lat) < 0.16 && Math.abs(c.lon - target.lon) < 0.16,
  )
  const act = (v: ViewAction) => engine.current?.action(v)
  if (mode !== 'open')
    return (
      <div className="launchPanel">
        <div className="photoIntro">
          <Globe2 size={34} />
          <div>
            <strong>Photorealistic 3D Tiles</strong>
            <span>Google Maps Platform · Optional online viewer</span>
          </div>
        </div>
        <div className="locationPick">
          <label>
            Site to view
            <select
              aria-label="Site to view"
              value={index}
              onChange={(e) => pick(Number(e.target.value))}
            >
              {targets.map((c, i) => (
                <option key={i} value={i}>
                  {i === 0 ? 'Current site · ' : ''}
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <button
            className="secondary"
            aria-expanded={search}
            onClick={() => {
              cancelSearch()
              toggleSearch(!search)
            }}
          >
            <MapPin />
            {search ? 'Cancel search' : 'Find another address'}
          </button>
        </div>
        {search && (
          <form
            className="viewerSearch"
            onSubmit={(e) => {
              e.preventDefault()
              void find()
            }}
          >
            <label>
              Address or coordinates
              <input
                aria-label="Viewer address"
                type="search"
                minLength={3}
                maxLength={180}
                required
                autoComplete="off"
                value={query}
                onChange={(e) => {
                  cancelSearch()
                  typeQuery(e.target.value)
                }}
                placeholder="Street, city, country or 12.929, 77.6259"
              />
            </label>
            <button className="primary" disabled={busy || query.trim().length < 3}>
              {busy ? 'Searching…' : 'Find location'}
            </button>
            <small>
              Submitted text goes to Photon (© OpenStreetMap contributors). Coordinate pairs stay
              local until you start a session.
            </small>
            {problem && <span role="status">{problem}</span>}
            {hits.map((h, i) => (
              <button key={i} type="button" className="viewerHit" onClick={() => selectAddress(h)}>
                {h.label}
                <small>
                  {h.lat.toFixed(5)}, {h.lon.toFixed(5)}
                </small>
              </button>
            ))}
          </form>
        )}
        <p className="viewerCoords">
          {target.lat.toFixed(5)}, {target.lon.toFixed(5)} · {target.zone || 'UTC ' + offset}
          {index > cities.length + 1 ? ' (nearest city, verify locally)' : ''}
        </p>
        <div className="providerNote" role="status">
          <strong>
            {checked ? 'Building mesh coverage unconfirmed here' : 'Check surface coverage first'}
          </strong>
          <p>
            {checked
              ? 'The public coverage map showed no blue surface area around this district during our India checks. You may see terrain alone.'
              : 'Google supplies detailed buildings only within supported areas. Areas outside the blue coverage may show terrain alone.'}
          </p>
          <a href={coverage} target="_blank" rel="noreferrer">
            Check Google’s coverage map <ExternalLink size={13} />
          </a>
        </div>
        <p>
          This view shows Google tiles only. Optional sunlight changes the display. Shade metrics
          and exports use the separate planning model. Starting the viewer shares map requests with
          Google and can incur a charge.
        </p>
        <div className="viewerLegal">
          <a href="https://www.google.com/help/terms_maps/" target="_blank" rel="noreferrer">
            Google Maps terms
          </a>{' '}
          ·{' '}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
            Google privacy
          </a>
        </div>
        {mode === 'ready' ? (
          <button
            className="primary wide"
            disabled={search}
            onClick={() => {
              notify('Connecting to Google Maps…')
              setMode('open')
            }}
          >
            Start Google 3D session
          </button>
        ) : mode === 'checking' ? (
          <p>Checking local service…</p>
        ) : (
          <div className="proSetup">
            <strong>
              <ShieldCheck size={17} /> Local setup required
            </strong>
            <ol>
              <li>
                Enable Map Tiles API and billing in your Google Cloud project. Restrict the key to
                Map Tiles API.
              </li>
              <li>
                Open <b>Start Atlas Pro.cmd</b> in the Atlas Pro folder. Enter the key in its
                private terminal prompt.
              </li>
              <li>Use the local browser window it opens, then select Google 3D.</li>
            </ol>
            <a
              href="https://developers.google.com/maps/documentation/tile/3d-tiles"
              target="_blank"
              rel="noreferrer"
            >
              Google setup guide
            </a>
          </div>
        )}
      </div>
    )
  return (
    <div className="photoViewer">
      <div className="photoTarget">
        <strong>{target.label}</strong>
        <span>{seen ? 'Tiles visible · Surface detail varies' : 'Waiting for visible tiles'}</span>
      </div>
      <div className="photoScene">
        <canvas
          ref={canvas}
          aria-label="Google 3D viewport. Arrow keys orbit or tilt. Plus and minus zoom. Home recentres."
          tabIndex={0}
          onKeyDown={(e) => {
            const k: Record<string, ViewAction> = {
              ArrowLeft: 'west',
              ArrowRight: 'east',
              ArrowUp: 'rise',
              ArrowDown: 'tilt',
              '+': 'closer',
              '=': 'closer',
              '-': 'back',
              Home: 'home',
            }
            if (Object.hasOwn(k, e.key)) {
              e.preventDefault()
              act(k[e.key])
            }
          }}
        />
        {message && (
          <div className="photoMsg" role="status">
            {message}
          </div>
        )}
        <div className="photoTools">
          {buttons.map(([action, label, Icon]) => (
            <button
              type="button"
              key={action}
              title={label}
              aria-label={label}
              onClick={() => act(action)}
            >
              <Icon size={17} />
            </button>
          ))}
        </div>
        <div className="photoCredits">
          <img src={logo} height="17" alt="Google Maps" />
          <span>{credits}</span>
        </div>
      </div>
      <div className="photoBar">
        <button
          aria-pressed={lit}
          className={lit ? 'primary' : 'secondary'}
          onClick={() => {
            simulate(!lit)
            play(false)
          }}
        >
          <Sun size={16} />
          {lit ? 'Simulated light' : 'Simulate sunlight'}
        </button>
        <input
          type="date"
          aria-label="Viewer date"
          value={date}
          min="2000-01-01"
          max="2099-12-31"
          onChange={(e) => {
            if (e.target.value && e.target.validity.valid) setDate(e.target.value)
          }}
        />
        <button disabled={!lit} className="secondary" onClick={() => play(!run)}>
          {run ? 'Pause' : 'Play sunlight'}
        </button>
        <input
          type="range"
          aria-label="Viewer local time"
          min="0"
          max="1439"
          value={minute}
          disabled={!lit}
          onChange={(e) => {
            play(false)
            setMinute(Number(e.target.value))
          }}
        />
        <strong>
          {String(Math.floor(minute / 60)).padStart(2, '0')}:{String(minute % 60).padStart(2, '0')}{' '}
          · {sun.light ? sun.elevation.toFixed(1) + '°' : 'Night'}
        </strong>
      </div>
      <small>
        Drag to orbit, right-drag to pan, scroll to zoom. Captured shadows remain in imagery.
        Simulated lighting is for visual review only.
      </small>
    </div>
  )
}
