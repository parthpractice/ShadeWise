import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Check, Globe2, ImagePlus, MapPin, Search } from 'lucide-react'
import { catalogue, findCities, nearest } from './model/catalogue.ts'
import { offsetOn, translate, resize, validZone, type Project } from './model/project.ts'
import { numeric, round, validSite, zones, type Site, type Zone } from './model/site.ts'
import { ids, monuments, withLandmarks } from './model/landmarks.ts'
import { origin } from './model/heights.ts'
import { decodePhoto, loadWorld } from './world.ts'
import { imagery, lookupAddress } from './atlas.ts'
import { matchNotice, type Address, type Imagery } from './model/atlas.ts'

const neighbourhoods = [
  { name: 'Koramangala', city: 'Bengaluru', lat: 12.929, lon: 77.6259 },
  { name: 'Kailash Colony', city: 'New Delhi', lat: 28.556, lon: 77.243 },
  { name: 'KPHB Colony', city: 'Hyderabad', lat: 17.487, lon: 78.388 },
  { name: 'Lokhandwala', city: 'Mumbai', lat: 19.142, lon: 72.825 },
]
type Layer = 'satellite' | 'world' | 'grid' | 'photo'
const coordinatePair = /^\s*[-+]?\d+(\.\d+)?\s*,\s*[-+]?\d+(\.\d+)?\s*$/
export function Location({ project: p, save }: { project: Project; save: (p: Project) => void }) {
  const [query, search] = useState('')
  const matches = useMemo(() => findCities(query), [query])
  const [lat, setLat] = useState(String(p.site.lat)),
    [lon, setLon] = useState(String(p.site.lon)),
    [place, setPlace] = useState(p.place)
  const [zone, zoneId] = useState(p.site.zoneId ?? ''),
    [offset, setOffset] = useState(String(p.site.offset))
  const [busy, wait] = useState(false),
    [error, fail] = useState('')
  const [map, preview] = useState<Awaited<ReturnType<typeof loadWorld>> & { satellite?: Imagery }>()
  const [kind, source] = useState<Layer>('satellite')
  const [width, setWidth] = useState('200'),
    [photo, file] = useState<File>()
  const [keep, copy] = useState(p.source === 'world')
  const controller = useRef<AbortController | null>(null)
  const [remote, results] = useState<Address[]>()
  const [looking, look] = useState(false)
  const [notice, message] = useState('')
  const [warning, warn] = useState('')
  const [precision, describe] = useState('')
  const geocoder = useRef<AbortController | null>(null)
  const lastSearch = useRef(0)
  useEffect(
    () => () => {
      geocoder.current?.abort()
      controller.current?.abort()
    },
    [],
  )
  const mapped = kind === 'world' || kind === 'satellite'
  const studyWidth = !keep && kind === 'satellite' ? 176 : p.site.width
  const studyDepth = !keep && kind === 'satellite' ? 132 : p.site.depth
  const coords = { lat: numeric(lat), lon: numeric(lon) }
  const valid = Math.abs(coords.lat) <= 90 && Math.abs(coords.lon) <= 180
  function reset() {
    controller.current?.abort()
    controller.current = null
    wait(false)
    warn('')
    describe('')
    preview(undefined)
    fail('')
  }
  function clearSearch() {
    geocoder.current?.abort()
    geocoder.current = null
    results(undefined)
    message('')
    look(false)
  }
  function setPoint(n: number, e: number, label = 'Custom site', timezone?: string) {
    reset()
    clearSearch()
    if (!Number.isFinite(n) || !Number.isFinite(e) || Math.abs(n) > 90 || Math.abs(e) > 180) {
      fail('Coordinates are outside the valid range.')
      return
    }
    const tz = timezone ?? nearest(n, e, p.site.date).zoneId
    setLat(n.toFixed(6))
    setLon(e.toFixed(6))
    setPlace(label)
    zoneId(tz)
    setOffset(String(offsetOn(p.site.date, tz) ?? 0))
    search('')
  }
  async function find() {
    const term = query.trim()
    if (looking || !term) return
    if (coordinatePair.test(term)) {
      const [lat, lon] = term.split(',').map(Number)
      setPoint(lat, lon)
      return
    }
    if (term.length < 3) {
      message('Enter at least three characters.')
      return
    }
    if (Date.now() - lastSearch.current < 1100) {
      message('Wait a moment before searching again.')
      return
    }
    lastSearch.current = Date.now()
    clearSearch()
    look(true)
    const c = new AbortController()
    geocoder.current = c
    const timer = setTimeout(() => c.abort(), 14000)
    try {
      const items = await lookupAddress(term, c.signal)
      if (geocoder.current !== c) return
      results(items)
      if (!items.length)
        message(
          'No address match. Add a city and country, try a nearby landmark or enter coordinates.',
        )
    } catch {
      if (geocoder.current === c)
        message('Address search is unavailable. Retry or choose an offline city or coordinates.')
    } finally {
      clearTimeout(timer)
      if (geocoder.current === c) look(false)
    }
  }
  async function load(n = coords.lat, e = coords.lon, layer: Layer = kind) {
    if (!Number.isFinite(n) || !Number.isFinite(e) || Math.abs(e) > 180 || Math.abs(n) > 85) {
      fail(
        'Online maps require latitude within ±85° and longitude within ±180°. The survey grid accepts the poles.',
      )
      return
    }
    reset()
    wait(true)
    const c = new AbortController()
    controller.current = c
    const timer = setTimeout(() => c.abort(), 25000)
    try {
      const [streets, photo] = await Promise.allSettled([
        loadWorld(n, e, c.signal),
        layer === 'satellite' ? imagery(n, e, c.signal) : Promise.resolve(undefined),
      ])
      if (controller.current !== c) return
      if (streets.status === 'rejected') {
        fail(
          'Map unavailable. Building data could not load. Check the connection and retry, or select Survey grid.',
        )
        return
      }
      if (photo.status === 'rejected') {
        warn(
          'Satellite imagery is unavailable at this point. Showing streets instead. Retry Satellite or open the street view.',
        )
        source('world')
      }
      preview({
        ...streets.value,
        satellite: photo.status === 'fulfilled' ? photo.value : undefined,
      })
    } finally {
      clearTimeout(timer)
      if (controller.current === c) wait(false)
    }
  }
  const display = map?.satellite ?? map?.surface
  async function apply() {
    const s: Site = {
      ...p.site,
      ...coords,
      width: studyWidth,
      depth: studyDepth,
      offset: numeric(offset),
      zoneId: zone || undefined,
      blocks: kind === 'grid' ? withLandmarks([], coords.lat, coords.lon) : [],
    }
    if (!valid || !validSite(s)) {
      fail('Check latitude (±90), longitude (±180) and UTC offset (−12 to +14 in quarter hours).')
      return
    }
    if (!keep)
      s.regions = [
        {
          name: 'Zone A',
          x: s.width * 0.28,
          y: s.depth * 0.4,
          w: s.width * 0.32,
          d: s.depth * 0.38,
        },
        {
          name: 'Zone B',
          x: s.width * 0.72,
          y: s.depth * 0.6,
          w: s.width * 0.32,
          d: s.depth * 0.38,
        },
      ]
    let surface
    if (kind === 'photo') {
      const span = numeric(width)
      if (!photo || !(span >= 1 && span <= 10000)) {
        fail('Choose a north-up photo and enter its ground width between 1 and 10,000 m.')
        return
      }
      try {
        surface = await decodePhoto(photo, span)
      } catch {
        fail('Cannot open the image. Choose a valid JPEG, WebP or PNG up to 15 MB.')
        return
      }
    }
    if (mapped) {
      if (!map) {
        fail('Load the map first or choose the offline survey grid.')
        return
      }
      // Reopening imagery for the same saved study preserves its exact height assumptions.
      const reload =
        keep &&
        p.source === 'world' &&
        Math.abs(p.site.lat - s.lat) < 0.000001 &&
        Math.abs(p.site.lon - s.lon) < 0.000001
      s.blocks = reload && p.site.blocks?.length ? p.site.blocks : map.blocks
      surface = map.surface
    }
    save({
      version: 2,
      title: keep ? p.title : place.split(',')[0].slice(0, 60) + ' study',
      site: s,
      place,
      source: kind === 'satellite' ? 'world' : kind,
      satellite: mapped ? map?.satellite : undefined,
      surface,
      proposal: keep ? p.proposal : [],
      baseline: keep ? p.baseline : [],
    })
  }
  return (
    <div className="locationForm">
      <form
        className="addressLine"
        onSubmit={(e) => {
          e.preventDefault()
          void find()
        }}
      >
        <div className="searchBox">
          <Search />
          <input
            type="search"
            placeholder="Address, landmark, city or coordinates"
            aria-label="Search address, city or coordinates"
            value={query}
            onChange={(e) => {
              clearSearch()
              search(e.target.value)
            }}
            maxLength={180}
          />
        </div>
        <button className="primary" disabled={looking || !query.trim()} type="submit">
          {looking ? 'Searching…' : 'Search'}
        </button>
      </form>
      <small>Search sends your query to Photon (OpenStreetMap). Typing stays on this device.</small>
      {!query && !map && !busy && (
        <>
          <div className="monumentHeading">
            Residential areas <small>Live map data · India</small>
          </div>
          <div className="monumentGrid residential">
            {neighbourhoods.map(({ name, city, lat, lon }) => (
              <button
                type="button"
                key={name}
                aria-label={'Explore ' + name}
                onClick={() => {
                  setPoint(lat, lon, name + ', ' + city + ', India', 'Asia/Kolkata')
                  copy(false)
                  source('satellite')
                  void load(lat, lon, 'satellite')
                }}
              >
                <strong>{name}</strong>
                <span>{city}</span>
              </button>
            ))}
          </div>
          <small>
            Opening an area contacts Esri, OpenFreeMap, Overture and Google Cloud. Heights from
            satellite observations are estimates.
          </small>
          <div className="monumentHeading">
            India · 3D landmarks <small>Published overall heights</small>
          </div>
          <div className="monumentGrid">
            {ids.map((id) => {
              const m = monuments[id]
              return (
                <button
                  type="button"
                  key={id}
                  aria-label={'View ' + m.name}
                  onClick={() => {
                    setPoint(m.lat, m.lon, m.name + ', ' + m.city + ', India', 'Asia/Kolkata')
                    copy(false)
                    source('satellite')
                    void load(m.lat, m.lon, 'satellite')
                  }}
                >
                  <strong>{m.name}</strong>
                  <span>
                    {m.city} · {m.h} m
                  </span>
                </button>
              )
            })}
          </div>
          <small>
            Choose a landmark to load Esri imagery, OpenFreeMap geometry and Overture building
            records. Survey grid keeps the landmark available offline.
          </small>
        </>
      )}
      {!query && !map && !busy && (
        <div className="quickCities">
          {[
            'Mahatma Gandhi Road, Bengaluru',
            'Gateway of India, Mumbai',
            'Connaught Place, New Delhi',
          ].map((n) => (
            <button key={n} onClick={() => search(n + ', India')}>
              {n.split(',')[0]}
            </button>
          ))}
        </div>
      )}
      {notice && (
        <p role="status" className="lookupNote">
          {notice}
        </p>
      )}
      {!!remote?.length && (
        <>
          <p className="resultHint">
            Select a match to load Esri imagery, OpenFreeMap buildings and Overture height data.
          </p>
          <div className="matches addressHits" aria-label="Address matches">
            {remote.map((a, i) => (
              <button
                key={i}
                onClick={() => {
                  setPoint(a.lat, a.lon, a.label)
                  copy(false)
                  source('satellite')
                  void load(a.lat, a.lon, 'satellite')
                  describe(matchNotice(a, query))
                }}
              >
                <MapPin />
                <span>
                  <strong>{a.name}</strong>
                  {a.type && <em>{a.streetOnly ? 'Street match' : a.type}</em>}
                  <small>
                    {a.detail} · {a.lat.toFixed(5)}, {a.lon.toFixed(5)}
                  </small>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {query && !remote?.length && !looking && (
        <div className="matches">
          {coordinatePair.test(query) ? (
            <button
              onClick={() => setPoint(Number(query.split(',')[0]), Number(query.split(',')[1]))}
            >
              Use {query}
            </button>
          ) : (
            matches.map((c, i) => (
              <button
                key={i}
                onClick={() => {
                  setPoint(c.lat, c.lon, c.name + ', ' + c.country, c.zoneId)
                  copy(false)
                }}
              >
                <MapPin />
                {c.name} · {c.country}
                <small>Offline city</small>
              </button>
            ))
          )}
        </div>
      )}
      <div className="selectedPlace">
        <MapPin />
        <span>{place}</span>
      </div>
      <div className="choice">
        {(
          [
            ['satellite', 'Satellite'],
            ['world', 'Streets'],
            ['photo', 'Local aerial'],
            ['grid', 'Survey grid'],
          ] as const
        ).map(([key, name]) => (
          <button
            key={key}
            aria-pressed={kind === key}
            onClick={() => {
              if (key !== kind) {
                reset()
                source(key)
              }
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {mapped && (
        <>
          {!map && (
            <button disabled={busy} className="secondary wide" onClick={() => load()}>
              <Globe2 />
              {busy
                ? 'Loading neighbourhood…'
                : kind === 'satellite'
                  ? 'Load satellite + 3D'
                  : 'Load map'}
            </button>
          )}
          {precision && (
            <p role="status" className="lookupNote">
              {precision}
            </p>
          )}
          {warning && (
            <p className="lookupNote" role="status">
              {warning}
            </p>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {map && display && (
            <>
              <button
                disabled={busy}
                className="locator atlasLocator"
                title="Select a new study centre"
                aria-label="Recenter map"
                onClick={(e) => {
                  if (e.detail === 0) return
                  const box = e.currentTarget.getBoundingClientRect()
                  const { lat, lon } = translate(
                    coords.lat,
                    coords.lon,
                    ((e.clientX - box.left) / box.width - 0.5) * display.span,
                    ((e.clientY - box.top) / box.height - 0.5) * display.depth,
                  )
                  setPoint(lat, lon, place, zone || undefined)
                  void load(lat, lon)
                }}
              >
                <img
                  src={display.image}
                  alt={
                    map.satellite
                      ? 'Satellite preview with study centre'
                      : 'Street map with study centre'
                  }
                />
                <span
                  style={{
                    width: (studyWidth / display.span) * 100 + '%',
                    height: (studyDepth / display.depth) * 100 + '%',
                  }}
                />
              </button>
              <div className="mapResult" role="status">
                <b>{map.blocks.length} mapped footprints</b> · {studyWidth} × {studyDepth} m · Click
                to recenter
              </div>
              <small>
                {map.satellite && <>Powered by Esri · {map.satellite.credit} · </>}OpenFreeMap · ©
                OpenMapTiles · © OpenStreetMap contributors
              </small>
              <div className="evidenceCount">
                {map.blocks.filter((b) => origin(b) === 'published').length} published ·{' '}
                {map.blocks.filter((b) => origin(b) === 'osm').length} with OSM height tags ·{' '}
                {map.blocks.filter((b) => origin(b) === 'temporal').length} satellite estimates ·{' '}
                Remaining heights estimated
                {map.blocks.some((b) => origin(b) === 'temporal') && (
                  <small>
                    Adapted from Google Open Buildings 2023 · CC BY 4.0. Verify heights before
                    design.
                  </small>
                )}
              </div>
              {!map.blocks.length && (
                <p className="lookupNote">
                  No mapped buildings found. Only objects you add will cast shadows.
                </p>
              )}
            </>
          )}
          <small className="networkNote">
            Map requests reveal the nearby area to OpenFreeMap, Overture on AWS, Google Cloud
            {kind === 'satellite' ? ' and Esri' : ''}. Heights use published or tagged values where
            available and estimates elsewhere.{' '}
            {kind === 'satellite' && (
              <>
                Satellite or aerial imagery is for on-screen viewing.{' '}
                <a
                  target="_blank"
                  rel="noreferrer"
                  href="https://www.esri.com/en-us/legal/terms/web-site-service"
                >
                  Esri terms
                </a>
              </>
            )}
          </small>
        </>
      )}
      <small>
        Offline search · {catalogue.length.toLocaleString('en-US')} places · WGS84 coordinates
      </small>
      <div className="fields">
        <label>
          Latitude
          <input
            value={lat}
            maxLength={16}
            onChange={(e) => {
              reset()
              setLat(e.target.value)
              setPlace('Custom site')
              zoneId('')
            }}
          />
        </label>
        <label>
          Longitude
          <input
            value={lon}
            maxLength={16}
            onChange={(e) => {
              reset()
              setLon(e.target.value)
              setPlace('Custom site')
              zoneId('')
            }}
          />
        </label>
        <label>
          UTC offset (hours)
          <input
            value={offset}
            maxLength={6}
            onChange={(e) => {
              setOffset(e.target.value)
              zoneId('')
            }}
          />
        </label>
        <label>
          Time zone
          <button
            className="secondary"
            disabled={!valid}
            onClick={() => setPoint(coords.lat, coords.lon, place)}
          >
            Use nearest city
          </button>
        </label>
      </div>
      <small>{zone || 'Manual offset'} · Verify the local time zone before analysis.</small>
      {!mapped &&
        (kind === 'photo' ? (
          <>
            <p>
              Use a north-up orthophoto you have permission to use. Its centre will align with the
              coordinates. Measure the full image width on the ground.
            </p>
            <label className="upload">
              <ImagePlus />
              Choose aerial image
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => file(e.target.files?.[0])}
              />
            </label>
            <label>
              Image width (m)
              <input value={width} onChange={(e) => setWidth(e.target.value)} />
            </label>
          </>
        ) : (
          <p>
            Start with a georeferenced, metre-scaled grid. Solar calculations and editing work fully
            offline at all valid coordinates.
          </p>
        ))}
      <label className="check">
        <input type="checkbox" checked={keep} onChange={(e) => copy(e.target.checked)} />
        Keep current zones and objects, including saved heights at the same site
      </label>
      <small>Opening a site replaces the current workspace. Save any changes first.</small>
      {!mapped && error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button
        className="primary wide gap"
        disabled={busy || looking || (mapped && !!query.trim())}
        onClick={apply}
      >
        Open site
        <ArrowRight />
      </button>
    </div>
  )
}
export function Settings({ project: p, save }: { project: Project; save: (p: Project) => void }) {
  const s = p.site,
    [error, fail] = useState('')
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const read = (key: string) => String(data.get(key) ?? '').trim()
    const title = read('title'),
      width = numeric(read('width')),
      depth = numeric(read('depth')),
      date = read('date')
    const zoneId = data.has('auto') ? s.zoneId : undefined
    const offset = zoneId ? (offsetOn(date, zoneId) ?? NaN) : numeric(read('offset'))
    const site = { ...s, width, depth, date, zoneId, offset }
    if (!title || !validSite(site) || round(width) !== width || round(depth) !== depth) {
      fail(
        'Use a name, dimensions within range (two decimals max), and a valid UTC offset in quarter hours.',
      )
      return
    }
    const result = resize({ ...p, title }, site)
    if (!zones(result.site).every((z) => validZone(z, result.site))) {
      fail('One or more zones would be too small. Enlarge them first.')
      return
    }
    save(result)
  }
  return (
    <form onSubmit={submit}>
      <label>
        Project name
        <input name="title" maxLength={80} defaultValue={p.title} required />
      </label>
      <div className="fields">
        <label>
          Width (m)
          <input name="width" defaultValue={s.width} required />
          <small>16–300 m</small>
        </label>
        <label>
          Depth (m)
          <input name="depth" defaultValue={s.depth} required />
          <small>12–300 m</small>
        </label>
        <label>
          Local date
          <input
            type="date"
            name="date"
            defaultValue={s.date}
            min="2000-01-01"
            max="2099-12-31"
            required
          />
        </label>
        <label>
          UTC offset (hours)
          <input name="offset" defaultValue={s.offset} required />
        </label>
      </div>
      {s.zoneId && (
        <label className="check">
          <input type="checkbox" name="auto" defaultChecked />
          Use {s.zoneId} for the selected date
        </label>
      )}
      <p>
        Resizing moves objects and scales zones in both plans. The geographic centre stays fixed.
        Verify the layout afterwards.
      </p>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="primary wide">
        <Check />
        Apply settings
      </button>
    </form>
  )
}
export function ZoneEditor({
  site,
  index,
  save,
}: {
  site: Site
  index: number
  save: (regions: Zone[]) => void
}) {
  const list = zones(site),
    z = list[index] ?? {
      name: 'Zone ' + (index + 1),
      x: site.width / 2,
      y: site.depth / 2,
      w: site.width * 0.25,
      d: site.depth * 0.25,
    }
  const [error, fail] = useState('')
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const n = (k: string) => numeric(String(f.get(k)))
    const next = { name: String(f.get('name')).trim(), x: n('x'), y: n('y'), w: n('w'), d: n('d') }
    if (!validZone(next, site)) {
      fail('Name the zone and fit its full width and depth inside the site.')
      return
    }
    const out = [...list]
    out[index] = next
    save(out)
  }
  return (
    <form onSubmit={submit}>
      <label>
        Zone name
        <input name="name" maxLength={42} defaultValue={z.name} required />
      </label>
      <div className="fields">
        {(['w', 'd', 'x', 'y'] as const).map((key, i) => (
          <label key={key}>
            {['Width (m)', 'Depth (m)', 'From west (m)', 'From north (m)'][i]}
            <input name={key} defaultValue={round(z[key])} required />
          </label>
        ))}
      </div>
      <p>
        Use centre coordinates. All zones are shared across plans and receive equal weight in
        placement scoring.
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        {list[index] && list.length > 1 && (
          <button
            className="danger"
            type="button"
            onClick={() => save(list.filter((_, i) => i !== index))}
          >
            Remove zone
          </button>
        )}
        <button className="primary">Save zone</button>
      </div>
    </form>
  )
}
