import { useEffect, useMemo, useRef, useState, type PointerEvent, type RefObject } from 'react'
import {
  Box,
  Building2,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  Compass,
  Focus,
  Hand,
  Layers3,
  MapPin,
  Minus,
  MousePointer2,
  Orbit,
  Plus,
  Ruler,
  ScanLine,
  Sun,
  TentTree,
  TreeDeciduous,
  X,
} from 'lucide-react'
import { HeightInspector } from './HeightInspector.tsx'
import { buildingCentre, origin } from './model/heights.ts'
import { monuments } from './model/landmarks.ts'
import { clamp, fit, limit, round, zones, type Block, type Item, type Kind } from './model/site.ts'
import { sunAt, type Sun as Solar } from './model/solar.ts'
import { corners, type Polygon, type Point } from './model/geometry.ts'
import { exposure, type Project } from './model/project.ts'
import {
  Viewport,
  frame,
  home,
  screen,
  fromScreen,
  groundFor,
  type Frame,
  type View,
} from './scene.ts'

type Tool = 'select' | 'orbit' | 'pan' | 'measure' | Kind
type Props = {
  project: Project
  items: Item[]
  shapes: Polygon[]
  sun: Solar
  preview?: Item
  editable: boolean
  viewPlan: (v: boolean) => void
  changeLocation: () => void
  edit: (a: Item) => void
  move: (a: Item) => void
  place: (kind: Kind, p: Point) => void
  zone: (i: number) => void
  canvas: RefObject<HTMLCanvasElement | null>
  stop: () => void
  setHeight: (index: number, value?: number) => void
  setContext: (v: boolean) => void
  contextOn: boolean
}
const modes = [
  ['select', MousePointer2, 'Select and edit'],
  ['pan', Hand, 'Pan map'],
  ['orbit', Orbit, 'Rotate and tilt'],
  ['tree', TreeDeciduous, 'Place a tree'],
  ['building', Building2, 'Place a building'],
  ['canopy', TentTree, 'Place a canopy'],
  ['measure', Ruler, 'Measure distance'],
] as const
const coords = (p: Point) => p.x + ',' + p.y
// A footprint at maximum height would float above domes and tapered towers.
// Project both ends of a vertical dimension through the same camera as the model.
function HeightMark({ block, f }: { block: Block; f: Frame }) {
  if (f.tilt === 0 || (!block.landmark && f.scale * block.h * Math.sin(f.tilt) < 18))
    return (
      <polygon
        fill="#f5bd4130"
        stroke="#ffcc60"
        strokeWidth="2"
        points={block.points.map((pt) => coords(screen(f, pt.x, pt.y, block.h))).join(' ')}
      />
    )
  const centre = buildingCentre(block)
  const base = screen(f, centre.x, centre.y)
  const tip = screen(f, centre.x, centre.y, block.h)
  const right = Math.max(...block.points.map((pt) => screen(f, pt.x, pt.y).x))
  const x = right + 44
  const y = (tip.y + base.y) / 2
  if (base.y - tip.y < 18) return null
  return (
    <g data-testid="building-dimension">
      {!block.landmark && (
        <polygon
          fill="#f5bd4124"
          stroke="#ffcc60"
          strokeWidth="1.7"
          points={block.points.map((pt) => coords(screen(f, pt.x, pt.y, block.h))).join(' ')}
        />
      )}
      <g fill="none" stroke="#ffe09a" strokeWidth="1.5">
        <path
          strokeDasharray="4 4"
          d={`M${tip.x + 5} ${tip.y} H${x} M${right + 5} ${base.y} H${x}`}
        />
        <path d={`M${x} ${tip.y} V${base.y} M${x - 5} ${tip.y} h10 M${x - 5} ${base.y} h10`} />
      </g>
      <rect x={x - 34} y={y - 12} width="68" height="24" rx="6" fill="#17252c" stroke="#ffe09a" />
      <text x={x} y={y + 4} fontSize="12" fontWeight="700" fill="#ffce66" textAnchor="middle">
        {block.h} m
      </text>
    </g>
  )
}

export function SiteMap({
  project: original,
  items,
  shapes,
  sun,
  preview,
  editable,
  viewPlan,
  changeLocation,
  edit,
  move,
  place,
  zone,
  canvas,
  stop,
  contextOn,
  setContext,
  setHeight,
}: Props) {
  const [streets, displayStreets] = useState<Project['satellite']>()
  const p = useMemo(
    () =>
      original.satellite && streets === original.satellite
        ? { ...original, satellite: undefined }
        : original,
    [original, streets],
  )
  const container = useRef<HTMLDivElement>(null)
  const engine = useRef<Viewport | null>(null)
  const [fallback, setFallback] = useState(false)
  const [dims, resize] = useState({ w: 900, h: 600 })
  const [camera, set] = useState<View>(home)
  const [inspected, inspect] = useState<number>()
  const [layers, toggle] = useState(false)
  const [labels, mark] = useState(true)
  const [path, pathOn] = useState(true)
  const [duration, hours] = useState(false)
  const [shadows, showShade] = useState(true)
  const [mode, tool] = useState<Tool>('select')
  const [ruler, measure] = useState<Point[]>([])
  const [dragged, dragging] = useState<Item | null>(null)
  const start = useRef<{
    x: number
    y: number
    f: Frame
    obj?: Item
    moved: boolean
    mode: Tool
  } | null>(null)
  const s = p.site,
    { width: w, depth: d } = s
  const blocks = s.blocks ?? []
  const hero = blocks.find((b) => b.landmark)
  const nearby =
    hero && Math.hypot(buildingCentre(hero).x, buildingCentre(hero).y) < 44 ? hero : undefined
  function firstView(): View {
    if (!nearby?.landmark)
      return p.source === 'world' && blocks.length > 0
        ? { ...home, yaw: -0.68, tilt: 1.01, zoom: 1.68, y: -9 }
        : home
    const yaw = 0.42 - monuments[nearby.landmark].yaw
    const tilt = 0.935,
      zoom = nearby.h > 62 ? 1.52 : nearby.h > 40 ? 1.7 : 2.15
    const c = buildingCentre(nearby),
      offset = -nearby.h * 0.43 * Math.tan(tilt)
    return { yaw, tilt, zoom, x: c.x + Math.sin(yaw) * offset, y: c.y + Math.cos(yaw) * offset }
  }
  const heatKey = [s.date, s.lat, s.lon, s.width, s.depth, s.offset].join('/')
  const heat = useMemo(
    () =>
      duration && !fallback
        ? exposure(items, contextOn ? s : { ...s, blocks: undefined })
        : undefined,
    [items, contextOn, s.blocks, heatKey, duration, fallback],
  )
  useEffect(() => {
    if (preview) {
      hours(false)
      showShade(true)
    }
  }, [preview])
  const flat = camera.tilt === 0 || fallback
  const f = useMemo(
    () => frame(fallback ? { ...camera, tilt: 0 } : camera, s, dims.w, dims.h),
    [camera, s, dims, fallback],
  )
  const displayed = useMemo(
    () => (dragged ? items.map((a) => (a.id === dragged.id ? dragged : a)) : items),
    [items, dragged],
  )
  useEffect(() => {
    const el = container.current!
    const observer = new ResizeObserver(() => resize({ w: el.clientWidth, h: el.clientHeight }))
    observer.observe(el)
    try {
      engine.current = new Viewport(canvas.current!)
    } catch {
      setFallback(true)
    }
    return () => {
      observer.disconnect()
      engine.current?.dispose()
      engine.current = null
    }
  }, [canvas])
  useEffect(() => {
    set(firstView())
    inspect(undefined)
    mark(!nearby && p.source !== 'world')
    pathOn(!nearby && p.source !== 'world')
    showShade(true)
    hours(false)
    measure([])
    tool('select')
  }, [s.lat, s.lon, p.surface])
  useEffect(() => {
    if (!engine.current) return
    engine.current.update(
      p,
      displayed,
      shadows ? shapes : [],
      sun,
      preview,
      flat,
      contextOn,
      shadows,
      heat,
    )
    if (engine.current.lastFrame) engine.current.draw(engine.current.lastFrame)
  }, [p, displayed, shapes, shadows, sun, preview, flat, contextOn, heat])
  useEffect(() => {
    engine.current?.draw(f)
  }, [f])
  function point(x: number, y: number, height = 0) {
    return screen(f, x - w / 2, y - d / 2, height)
  }
  function rect(r: { x: number; y: number; w: number; d: number }) {
    return corners(r)
      .map((p) => coords(point(p.x, p.y)))
      .join(' ')
  }
  function choose(t: Tool) {
    toggle(false)
    measure([])
    tool(t)
    if (['tree', 'canopy', 'building'].includes(t)) viewPlan(true)
  }
  function press(e: PointerEvent<HTMLDivElement>) {
    if ((e.button !== 0 && e.button !== 2) || !e.isPrimary) return
    toggle(false)
    stop()
    const pos = container.current!.getBoundingClientRect(),
      x = e.clientX - pos.x,
      y = e.clientY - pos.y
    const action = (e.button === 2 || e.shiftKey) && !fallback ? 'orbit' : mode
    const hit = engine.current?.hit(x, y, f)
    const local = fromScreen(f, x, y)
    const obj =
      editable && action === 'select'
        ? items.find((a) =>
            fallback
              ? Math.abs(local.x + w / 2 - a.x) <= a.w / 2 &&
                Math.abs(local.y + d / 2 - a.y) <= a.d / 2
              : a.id === hit,
          )
        : undefined
    start.current = { x, y, f, obj, moved: false, mode: action }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function motion(e: PointerEvent<HTMLDivElement>) {
    const a = start.current
    if (!a || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const box = container.current!.getBoundingClientRect(),
      x = e.clientX - box.x,
      y = e.clientY - box.y
    const dx = x - a.x,
      dy = y - a.y
    if (!a.moved && Math.hypot(dx, dy) < 4) return
    a.moved = true
    const origin = fromScreen(a.f, a.x, a.y),
      current = fromScreen(a.f, x, y)
    if (a.obj) {
      dragging(
        fit(
          {
            ...a.obj,
            x: round(a.obj.x + current.x - origin.x),
            y: round(a.obj.y + current.y - origin.y),
          },
          s,
        ),
      )
    } else if (a.mode === 'orbit') {
      set({ ...camera, yaw: a.f.yaw - dx * 0.008, tilt: clamp(a.f.tilt + dy * 0.006, 0, 1.13) })
    } else set({ ...camera, x: a.f.x + origin.x - current.x, y: a.f.y + origin.y - current.y })
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const a = start.current
    if (!a || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    start.current = null
    e.currentTarget.releasePointerCapture(e.pointerId)
    const xy = fromScreen(a.f, a.x, a.y)
    if (a.moved) {
      if (dragged) move(dragged)
      dragging(null)
      return
    }
    if (a.obj) {
      edit(a.obj)
      return
    }
    if (a.mode === 'select' && contextOn) {
      const index = engine.current?.buildingAt(a.x, a.y, a.f)
      inspect(index)
    }
    if (a.mode === 'measure') {
      measure(ruler.length === 1 ? [ruler[0], xy] : [xy])
      return
    }
    if (a.mode === 'tree' || a.mode === 'building' || a.mode === 'canopy') {
      place(a.mode, { x: round(xy.x + w / 2), y: round(xy.y + d / 2) })
      choose('select')
    }
  }
  const radius = Math.max(w, d) * 0.54
  function sunPoint(v: Solar) {
    return screen(f, v.east * radius, -v.north * radius, v.up * radius)
  }
  const day = useMemo(
    () => Array.from({ length: 144 }, (_, i) => sunAt({ ...s, minute: i * 10 })),
    [heatKey],
  )
  const pos = sunPoint(sun)
  const length =
    ruler.length === 2 ? Math.hypot(ruler[0].x - ruler[1].x, ruler[0].y - ruler[1].y) : 0
  const bar =
    [0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].filter((n) => n * f.scale < 92).at(-1) ?? 0.25
  const zoom = (k: number) => set((v) => ({ ...v, zoom: clamp(v.zoom * k, 0.29, 7) }))
  const background = groundFor(p)
  const ground = background ? screen(f, background.x, background.y) : null
  const source =
    p.source === 'boston'
      ? 'Aerial © MassGIS 2025'
      : p.source === 'world'
        ? (p.satellite ? 'Powered by Esri · ' + p.satellite.credit + ' · ' : '') +
          'OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors · Overture Maps' +
          (blocks.some((b) => b.origin === 'temporal')
            ? ' · Heights adapted from Google Open Buildings 2023 · CC BY 4.0'
            : '')
        : p.source === 'photo'
          ? 'Local orthophoto'
          : 'Survey grid · no imagery'
  const prompt =
    mode === 'measure'
      ? ruler.length === 0
        ? 'Choose the first point'
        : ruler.length === 1
          ? 'Choose the second point'
          : length.toFixed(2) + ' m · Click to measure again'
      : mode === 'orbit'
        ? 'Drag to rotate and tilt'
        : mode === 'pan'
          ? 'Drag to move the map'
          : 'Click the site to position a ' + mode
  return (
    <div className={'stage' + (!sun.light ? ' darkSky' : '')} ref={container}>
      <div
        className={'viewport ' + mode}
        onPointerDown={press}
        onPointerMove={motion}
        onPointerUp={release}
        onPointerCancel={() => {
          dragging(null)
          start.current = null
        }}
        onContextMenu={(e) => e.preventDefault()}
        tabIndex={0}
        role="application"
        aria-label="Site viewport. Arrows pan, Shift with arrows rotates, plus and minus zoom. Use the Objects tab for numeric editing."
        onWheel={(e) => zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            choose('select')
            inspect(undefined)
            set(firstView())
          }
          if (e.key === '+' || e.key === '=') zoom(1.2)
          if (e.key === '-') zoom(1 / 1.2)
          const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft'),
            dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
          if (dx || dy) {
            e.preventDefault()
            if (e.shiftKey && !fallback)
              set({
                ...camera,
                yaw: camera.yaw + dx * 0.13,
                tilt: clamp(camera.tilt + dy * 0.13, 0, 1.13),
              })
            else set({ ...camera, ...fromScreen(f, f.w / 2 + dx * 30, f.h / 2 + dy * 30) })
          }
        }}
      >
        <canvas className="renderer" ref={canvas} data-testid="scene" />
        <svg className="overlay" aria-hidden="true" width="100%" height="100%">
          {fallback && (
            <>
              <rect width="100%" height="100%" fill="#465658" />
              {background && ground && (
                <image
                  href={background.image}
                  x={(-background.span * f.scale) / 2}
                  y={(-background.depth * f.scale) / 2}
                  width={background.span * f.scale}
                  height={background.depth * f.scale}
                  transform={
                    'translate(' +
                    ground.x +
                    ' ' +
                    ground.y +
                    ') rotate(' +
                    (camera.yaw * 180) / Math.PI +
                    ')'
                  }
                />
              )}
              {contextOn &&
                s.blocks?.map((b, i) => (
                  <polygon
                    key={i}
                    fill="#d2d7d7"
                    points={b.points.map((a) => coords(screen(f, a.x, a.y))).join(' ')}
                  />
                ))}
              {shadows && (
                <g opacity=".64">
                  {shapes.map((a, i) => (
                    <polygon
                      key={i}
                      fill="#0a2232"
                      points={a.map((pt) => coords(point(pt.x, pt.y))).join(' ')}
                    />
                  ))}
                </g>
              )}
              {[...displayed, ...(preview ? [preview] : [])].map((a) =>
                a.kind === 'tree' ? (
                  <circle
                    key={a.id}
                    cx={point(a.x, a.y).x}
                    cy={point(a.x, a.y).y}
                    r={(a.w * f.scale) / 2}
                    fill="#465f3d"
                  />
                ) : (
                  <polygon
                    key={a.id}
                    points={rect(a)}
                    fill={a.kind === 'building' ? '#b4b5af' : '#f9e8bf'}
                    stroke="#fff"
                  />
                ),
              )}
            </>
          )}
          <polygon
            points={rect({ x: w / 2, y: d / 2, w, d })}
            stroke="#f5ffff"
            strokeDasharray="7 5"
            strokeWidth="1.6"
            fill="#51bfb8"
            fillOpacity=".045"
            className="lot"
          />
          {corners({ x: w / 2, y: d / 2, w, d }).map((p, i) => (
            <circle
              key={i}
              cx={point(p.x, p.y).x}
              cy={point(p.x, p.y).y}
              r="3.3"
              fill="#fff"
              stroke="#33413d"
            />
          ))}
          {labels &&
            zones(s).map((z, i) => (
              <polygon
                key={i}
                points={rect(z)}
                fill="#84ead9"
                fillOpacity=".16"
                stroke="#86ffeb"
                strokeWidth="1.6"
              />
            ))}
          {preview && (
            <polygon
              points={rect(preview)}
              stroke="#ffc043"
              strokeWidth="3"
              strokeDasharray="6 3"
              fill="none"
            />
          )}
          {inspected !== undefined && contextOn && blocks[inspected] && (
            <HeightMark block={blocks[inspected]} f={f} />
          )}
          {path && (
            <g className="orbitPath">
              {day.map((v, i) => {
                const next = day[(i + 1) % day.length]
                if (!v.light || !next.light) return null
                const a = sunPoint(v),
                  b = sunPoint(next)
                return (
                  <g key={i}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="#ffcf68"
                      strokeWidth="1.65"
                      strokeDasharray={i * 10 > s.minute ? '4 3' : undefined}
                    />
                    {i % 6 === 0 && (
                      <circle
                        cx={a.x}
                        cy={a.y}
                        r="2.6"
                        fill="#fcd47f"
                        stroke="#6a512f"
                        strokeWidth=".75"
                      />
                    )}
                  </g>
                )
              })}
              {sun.light && (
                <g transform={'translate(' + coords(pos) + ')'}>
                  <circle r="23" fill="#ffb53b" opacity=".22" />
                  <circle r="14" fill="#ffca54" stroke="#fff1c8" strokeWidth="2" />
                  <Sun x="-9" y="-9" width="18" height="18" stroke="#573910" />
                </g>
              )}
            </g>
          )}
          {ruler.length === 2 && (
            <polyline
              fill="none"
              stroke="white"
              strokeWidth="2"
              points={ruler.map((pt) => coords(screen(f, pt.x, pt.y))).join(' ')}
            />
          )}
          {ruler.map((pt, i) => (
            <circle
              key={i}
              r="5"
              cx={screen(f, pt.x, pt.y).x}
              cy={screen(f, pt.x, pt.y).y}
              fill="#ffc454"
              stroke="#1b292e"
            />
          ))}
        </svg>
      </div>
      {labels &&
        zones(s).map((z, i) => {
          const a = point(z.x, z.y)
          return (
            <button
              key={i}
              className="zoneTag"
              style={{ left: a.x, top: a.y }}
              onClick={() => zone(i)}
              title="Edit activity zone"
            >
              <i />
              {z.name}
            </button>
          )
        })}
      <div className="mapTop">
        <button className="glass place" title={p.place} onClick={changeLocation}>
          <MapPin />
          <span>{p.place}</span>
          <ChevronDown />
        </button>
        <div className="glass switcher">
          <button aria-pressed={!editable} onClick={() => viewPlan(false)}>
            Baseline
          </button>
          <button aria-pressed={editable} onClick={() => viewPlan(true)}>
            Proposed
          </button>
        </div>
      </div>
      {p.source === 'boston' ? (
        <button className="landmarkLaunch glass" onClick={changeLocation}>
          <Building2 />
          Explore India in 3D
        </button>
      ) : (
        blocks.length > 0 &&
        contextOn &&
        (inspected === undefined || !blocks[inspected] ? (
          <button
            className="landmarkLaunch glass"
            aria-label="Inspect building heights"
            onClick={() => {
              stop()
              inspect(0)
            }}
          >
            <Building2 />
            <span>
              {nearby ? nearby.label + ' · ' + nearby.h + ' m' : 'Inspect heights'}
              <small>
                {nearby
                  ? origin(nearby) === 'published'
                    ? 'Published height'
                    : 'Entered height'
                  : blocks.some((b) => origin(b) === 'temporal')
                    ? blocks.filter((b) => origin(b) === 'temporal').length + ' satellite estimates'
                    : blocks.filter((b) => origin(b) === 'osm').length + ' OSM tags'}
              </small>
            </span>
          </button>
        ) : (
          <HeightInspector
            key={inspected + '-' + blocks[inspected].h}
            blocks={blocks}
            index={inspected}
            sun={sun}
            choose={(i) => {
              inspect(i)
              const c = buildingCentre(blocks[i])
              set((v) => ({
                ...v,
                x: c.x - Math.sin(v.yaw) * blocks[i].h * 0.4 * Math.tan(v.tilt),
                y: c.y - Math.cos(v.yaw) * blocks[i].h * 0.4 * Math.tan(v.tilt),
              }))
            }}
            focus={() => {
              const b = blocks[inspected],
                c = buildingCentre(b)
              const scale = frame({ ...camera, zoom: 1 }, s, dims.w, dims.h).scale
              const radius = Math.max(...b.points.map((pt) => Math.hypot(pt.x - c.x, pt.y - c.y)))
              const zoom = clamp(
                Math.min((dims.h * 0.53) / (b.h + radius), (dims.w * 0.24) / radius) / scale,
                0.3,
                7,
              )
              const tilt = 1.04,
                offset = -b.h * 0.44 * Math.tan(tilt)
              set({
                ...camera,
                zoom,
                tilt,
                x: c.x + Math.sin(camera.yaw) * offset,
                y: c.y + Math.cos(camera.yaw) * offset,
              })
            }}
            close={() => inspect(undefined)}
            change={(h) => setHeight(inspected, h)}
          />
        ))
      )}
      <div className="rail glass" role="toolbar" aria-label="Map tools">
        {modes.map(([id, Icon, title], i) => (
          <button
            key={id}
            className={i === 3 || i === 6 ? 'divider' : ''}
            aria-pressed={mode === id}
            disabled={
              (id === 'orbit' && fallback) || (i >= 3 && i <= 5 && p.proposal.length >= limit)
            }
            aria-label={title}
            title={title}
            onClick={() => choose(mode === id ? 'select' : id)}
          >
            <Icon />
          </button>
        ))}
      </div>
      <div className="mapRight">
        <button
          className="glass heading"
          onClick={() => set({ ...camera, yaw: 0 })}
          aria-label="Face north"
          title="Face north"
        >
          <span style={{ transform: 'rotate(' + camera.yaw + 'rad)' }}>
            <b>N</b>
            <Compass />
          </span>
        </button>
        <button
          className="glass"
          onClick={() => set({ ...camera, tilt: flat ? home.tilt : 0 })}
          disabled={fallback}
          aria-label={flat ? 'Switch to 3D' : 'Switch to 2D overhead plan'}
          title={flat ? 'Switch to 3D' : 'Switch to 2D overhead plan'}
        >
          {flat ? <Box /> : <ScanLine />}
          {flat ? '3D' : '2D'}
        </button>
        <button
          className="glass"
          onClick={() => toggle(!layers)}
          title="Map layers"
          aria-expanded={layers}
          aria-label="Map layers"
        >
          <Layers3 />
        </button>
        <div className="glass stack">
          <button title="Zoom in" aria-label="Zoom in" onClick={() => zoom(1.25)}>
            <Plus />
          </button>
          <button title="Zoom out" aria-label="Zoom out" onClick={() => zoom(0.8)}>
            <Minus />
          </button>
          <button title="Fit site" aria-label="Fit site" onClick={() => set(home)}>
            <Focus />
          </button>
        </div>
      </div>
      {layers && (
        <div className="layerMenu glass">
          <h3>Map layers</h3>
          {original.satellite && (
            <button
              aria-pressed={!!p.satellite}
              onClick={() => displayStreets(p.satellite ? original.satellite : undefined)}
            >
              Satellite imagery {p.satellite && <Check />}
            </button>
          )}
          {[
            ['Sun path', path, pathOn],
            ['Projected shade', shadows, showShade],
            ['Activity zones', labels, mark],
            ['Building context', contextOn, setContext],
          ].map(([name, on, change]) => (
            <button
              key={String(name)}
              aria-pressed={!!on}
              onClick={() => (change as (v: boolean) => void)(!on)}
            >
              {String(name)}
              {on && <Check />}
            </button>
          ))}
          <small>Building context also affects the analysis.</small>
        </div>
      )}
      {mode !== 'select' && (
        <button className="glass toolPrompt" onClick={() => choose('select')}>
          {prompt}
          <X />
        </button>
      )}
      {!sun.light && <span className="glass night">Sun below horizon</span>}
      {!fallback && mode === 'select' && (
        <button
          aria-label="Shade hours"
          className="glass heatToggle"
          title="Map shade hours from 09:00 to 17:00"
          aria-pressed={duration}
          onClick={() => hours(!duration)}
        >
          <ChartNoAxesCombined />
          <span>Shade hours</span>
        </button>
      )}
      {heat && mode === 'select' && (
        <div className="glass heatLegend">
          {heat.samples ? (
            <>
              <b>09–17 · Estimated shade</b>
              <i />
              <div className="row">
                <span>0 h</span>
                <span>{heat.samples / 2} h</span>
              </div>
            </>
          ) : (
            'No daylight from 09–17'
          )}
        </div>
      )}
      <div className={'mapFoot' + (p.satellite ? ' atlasFoot' : '')}>
        <span className="scale" style={{ width: bar * f.scale }}>
          {bar} m
        </span>
        <small>
          {fallback ? 'Plan fallback · ' : ''}
          {source}
        </small>
      </div>
    </div>
  )
}
