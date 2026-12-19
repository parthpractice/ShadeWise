import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Check, Globe2, ImagePlus, MapPin, Search } from 'lucide-react'
import { catalogue, findCities, nearest } from './model/catalogue.ts'
import { offsetOn, translate, resize, validZone, type Project } from './model/project.ts'
import { numeric, round, validSite, zones, type Site, type Zone } from './model/site.ts'
import { decodePhoto, loadWorld } from './world.ts'

export function Location({ project: p, save }: { project: Project; save: (p: Project) => void }) {
  const [query, search] = useState('')
  const matches = useMemo(() => findCities(query), [query])
  const [lat, setLat] = useState(String(p.site.lat)),
    [lon, setLon] = useState(String(p.site.lon)),
    [place, setPlace] = useState(p.place)
  const [zone, zoneId] = useState(p.site.zoneId ?? '')
  const [offset, setOffset] = useState(String(p.site.offset))
  const [busy, wait] = useState(false),
    [error, fail] = useState('')
  const [map, preview] = useState<Awaited<ReturnType<typeof loadWorld>>>()
  const [kind, source] = useState<'world' | 'photo' | 'grid'>('world')
  const [width, setWidth] = useState('200'),
    [photo, file] = useState<File>()
  const [keep, copy] = useState(false)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  const coords = { lat: numeric(lat), lon: numeric(lon) }
  const valid =
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lon) &&
    Math.abs(coords.lat) <= 90 &&
    Math.abs(coords.lon) <= 180
  function reset() {
    preview(undefined)
    fail('')
    controller.current?.abort()
  }
  function setPoint(n: number, e: number, label = 'Custom site', timezone?: string) {
    reset()
    const tz = timezone ?? nearest(n, e, p.site.date).zoneId
    setLat(n.toFixed(6))
    setLon(e.toFixed(6))
    setPlace(label)
    zoneId(tz)
    setOffset(String(offsetOn(p.site.date, tz) ?? 0))
    search('')
  }
  async function load(n = coords.lat, e = coords.lon) {
    if (!valid || Math.abs(n) > 85) {
      fail(
        'Use coordinates between 85° south and 85° north for vector maps. Photo and grid studies accept the poles.',
      )
      return
    }
    wait(true)
    fail('')
    const c = new AbortController()
    controller.current = c
    const timer = setTimeout(() => c.abort(), 18000)
    try {
      const result = await loadWorld(n, e, c.signal)
      if (!c.signal.aborted) preview(result)
    } catch {
      fail('Map unavailable. Check your connection or choose a local aerial image or survey grid.')
    } finally {
      clearTimeout(timer)
      wait(false)
    }
  }
  async function apply() {
    const s: Site = {
      ...p.site,
      ...coords,
      offset: numeric(offset),
      zoneId: zone || undefined,
      blocks: [],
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
    if (kind === 'world') {
      if (!map) {
        fail('Load the map first or choose the offline survey grid.')
        return
      }
      s.blocks = map.blocks
      surface = map.surface
    }
    save({
      version: 2,
      title: keep ? p.title : place.split(',')[0].slice(0, 60) + ' study',
      site: s,
      place,
      source: kind,
      surface,
      proposal: keep ? p.proposal : [],
      baseline: keep ? p.baseline : [],
    })
  }
  return (
    <div className="locationForm">
      <div className="searchBox">
        <Search />
        <input
          type="search"
          placeholder="Search a city or paste latitude, longitude"
          aria-label="Search cities or coordinates"
          value={query}
          onChange={(e) => search(e.target.value)}
          maxLength={90}
        />
      </div>
      {!query && (
        <div className="quickCities">
          {['Bengaluru', 'London', 'Sydney'].map((n) => (
            <button
              key={n}
              onClick={() => {
                const c = catalogue.find((v) => v.name === n)!
                setPoint(c.lat, c.lon, c.name + ', ' + c.country, c.zoneId)
              }}
            >
              {n}
            </button>
          ))}
        </div>
      )}
      {query && (
        <div className="matches">
          {/^\s*[-+]?\d+(\.\d+)?\s*,\s*[-+]?\d+(\.\d+)?\s*$/.test(query) ? (
            <button
              onClick={() => setPoint(Number(query.split(',')[0]), Number(query.split(',')[1]))}
            >
              Use {query}
            </button>
          ) : matches.length ? (
            matches.map((c, i) => (
              <button
                key={i}
                onClick={() => setPoint(c.lat, c.lon, c.name + ', ' + c.country, c.zoneId)}
              >
                <MapPin />
                {c.name} · {c.country}
                <small>
                  {c.lat.toFixed(3)}, {c.lon.toFixed(3)}
                </small>
              </button>
            ))
          ) : (
            <p>No city found. Enter coordinates below.</p>
          )}
        </div>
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
      <div className="choice">
        {(
          [
            ['world', 'World map'],
            ['photo', 'Local aerial'],
            ['grid', 'Survey grid'],
          ] as const
        ).map(([key, name]) => (
          <button
            key={key}
            aria-pressed={kind === key}
            onClick={() => {
              source(key)
              fail('')
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {kind === 'world' ? (
        <>
          <p>
            Load real streets and 3D building footprints where mapped. Only nearby tile requests go
            to OpenFreeMap. Drawings stay local.
          </p>
          {!map ? (
            <button disabled={busy} className="secondary wide" onClick={() => load()}>
              <Globe2 />
              {busy ? 'Loading neighbourhood…' : 'Load map'}
            </button>
          ) : (
            <>
              <button
                disabled={busy}
                className="locator"
                title="Select a new study centre"
                aria-label="Recenter map"
                onClick={(e) => {
                  const box = e.currentTarget.getBoundingClientRect()
                  const { lat, lon } = translate(
                    coords.lat,
                    coords.lon,
                    ((e.clientX - box.left) / box.width - 0.5) * map.surface.span,
                    ((e.clientY - box.top) / box.height - 0.5) * map.surface.span,
                  )
                  if (e.detail === 0) return
                  setPoint(lat, lon, place, zone || undefined)
                  void load(lat, lon)
                }}
              >
                <img src={map.surface.image} alt="Street map with study centre" />
                <span
                  style={{
                    width: (p.site.width / map.surface.span) * 100 + '%',
                    height: (p.site.depth / map.surface.span) * 100 + '%',
                  }}
                />
              </button>
              <small>
                Click to recenter · {map.blocks.length} nearby masses · OpenFreeMap · © OpenMapTiles
                · © OpenStreetMap contributors
              </small>
            </>
          )}
        </>
      ) : kind === 'photo' ? (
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
      )}
      <label className="check">
        <input type="checkbox" checked={keep} onChange={(e) => copy(e.target.checked)} />
        Copy current zones and planning objects
      </label>
      <small>Opening a site replaces the current workspace. Save any changes first.</small>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary wide gap" disabled={busy} onClick={apply}>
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
