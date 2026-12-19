import { useState, useEffect, useRef, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Layers,
  MapPin,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Moon,
  Sun,
  Navigation,
  Play,
  X,
  ShieldCheck,
  SunMoon,
} from 'lucide-react'
import {
  demo,
  locations,
  createItem,
  fit,
  limit,
  names,
  type Kind,
  type Item,
  type Site,
} from './model/site.ts'
import { sunAt } from './model/solar.ts'
import { measure, shadow, status } from './model/geometry.ts'
import { suggest, type Suggestion } from './model/placement.ts'
import { SiteMap } from './Map.tsx'
import { Modal, Settings, Editor, ObjectList, Help, symbols } from './Dialogs.tsx'
import { Timeline, localTime, offsetText } from './Timeline.tsx'
import '@fontsource-variable/dm-sans'
import './style.css'

const start = demo()
type Panel =
  'settings' | 'help' | 'objects' | 'add' | 'edit' | 'reset' | 'save' | 'guide' | 'change' | null
const percent = (n: number) => (n * 100).toFixed(1) + '%'
const areaText = (n: number) => Math.round(n).toLocaleString('en-US') + ' m²'
const labelDate = (date: string) =>
  new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
function Logo() {
  return (
    <div className="brand">
      <svg viewBox="0 0 40 40" width="39" height="39" aria-hidden="true">
        <circle cx="25.5" cy="13.5" r="10.5" fill="#f6b341" />
        <path d="M2 11C18 10 29 17 28 37C13 37 1 29 2 11Z" fill="#185745" />
        <path d="M11 18Q21 23 28 37Q20 26 11 18" fill="white" stroke="white" strokeWidth="1.45" />
        <path d="M28 35Q26 24 38 21Q38 32 28 35" fill="#70a36a" />
      </svg>
      ShadeWise
    </div>
  )
}
function Popup({
  label,
  content,
  children,
}: {
  label: string
  content: ReactNode
  children: (close: () => void) => ReactNode
}) {
  const [shown, toggle] = useState(false)
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!shown) return
    const outside = (e: PointerEvent) => {
      if (!el.current?.contains(e.target as Node)) toggle(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        toggle(false)
        el.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', esc)
    }
  }, [shown])
  return (
    <div
      ref={el}
      className="popup"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
      }}
    >
      <button
        className="location"
        aria-label={label}
        aria-expanded={shown}
        onClick={() => toggle(!shown)}
      >
        {content}
        <ChevronDown />
      </button>
      {shown && <div className="dropdown">{children(() => toggle(false))}</div>}
    </div>
  )
}
function Direction({ site }: { site: Site }) {
  const sun = sunAt(site)
  if (!sun.light) return null
  const degrees = (sun.azimuth + 180) % 360
  const direction = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(degrees / 45) % 8]
  const length = Math.hypot(sun.east, sun.north) / sun.up
  return (
    <div className="direction">
      <Navigation style={{ transform: 'rotate(' + (degrees - 45) + 'deg)' }} />
      <span>
        {length < 0.05
          ? 'Sun directly overhead'
          : sun.elevation < 3
            ? 'Low sun · long shadows'
            : 'Shadows point ' + direction + ' · ' + length.toFixed(1) + ' m per metre of height'}
      </span>
    </div>
  )
}
function Insights({
  current,
  base,
  proposed,
  site,
  editable,
  light,
  offer,
  search,
  accept,
  cancel,
  message,
  count,
}: {
  current: ReturnType<typeof measure>
  base: number
  proposed: number
  site: Site
  editable: boolean
  light: boolean
  offer: Suggestion | null
  search: () => void
  accept: () => void
  cancel: () => void
  message: string
  count: number
}) {
  const diff = (proposed - base) * site.width * site.depth
  const full = site.width * site.depth
  return (
    <aside className="insights card" aria-label="Shade insights">
      <div className="insightTop">
        <h2>Shade overview</h2>
        <span className="subtle">{localTime(site.minute)}</span>
      </div>
      <div className="metric">
        <div>
          <strong data-testid="coverage">{light ? percent(current.fraction) : 'Night'}</strong>
          <p>
            {light
              ? areaText(current.fraction * full) + ' of ' + areaText(full) + ' shaded'
              : 'No direct sunlight'}
          </p>
        </div>
        <svg viewBox="0 0 100 100" className="ring" aria-hidden="true">
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke={light ? '#fbe1a2' : '#d0d9e5'}
            fill="none"
            strokeWidth="11"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            pathLength="100"
            stroke="#217359"
            strokeWidth="11"
            fill="none"
            strokeDasharray={current.fraction * 100 + ' 100'}
            transform="rotate(-90 50 50)"
          />
          {light ? (
            <Sun x="35" y="35" width="30" height="30" color="#ad7422" strokeWidth={1.55} />
          ) : (
            <Moon x="35" y="35" width="30" height="30" color="#4e6881" />
          )}
        </svg>
      </div>
      <div className="legend" hidden={!light}>
        <span>
          <i />
          Shade
        </span>
        <span>
          <i />
          Sunlight
        </span>
      </div>
      <div className="compare">
        <div>
          <span>Baseline</span>
          <b>{light ? percent(base) : '—'}</b>
        </div>
        <ArrowRight />
        <div>
          <span>Proposed</span>
          <b>{light ? percent(proposed) : '—'}</b>
        </div>
        <strong className={diff < 0 ? 'less' : ''}>
          {light ? (diff > 0 ? '+' : '') + areaText(diff) : '—'}
        </strong>
      </div>
      <div className="zones">
        <h2>Activity zones</h2>
        {current.zones.map((z, i) => (
          <div key={z.name} className="zone">
            <div className="row">
              <span>
                <i className={'marker m' + i} />
                {z.name}
              </span>
              <b>{light ? percent(z.fraction) : '—'}</b>
            </div>
            <div className="bar">
              <div style={{ width: z.fraction * 100 + '%' }} />
            </div>
            <p>{light ? status(z.fraction) : 'After dark'}</p>
          </div>
        ))}
      </div>
      <Direction site={site} />
      <div className="suggest">
        {offer ? (
          <div role="status">
            <h3>
              <Sparkles />
              Canopy preview
            </h3>
            <p>
              Best of {offer.tested} clear positions tested. This 6 × 4 m canopy adds{' '}
              <b>{(offer.gain * 100).toFixed(1)} percentage points</b> to average zone shade at{' '}
              {localTime(site.minute)}. The map previews the change. Figures update when applied.
            </p>
            <div className="row">
              <button className="secondary" onClick={cancel}>
                Cancel
              </button>
              <button className="primary" onClick={accept}>
                <Check />
                Apply
              </button>
            </div>
          </div>
        ) : (
          <>
            <button className="primary wide" onClick={search} disabled={!light || count >= limit}>
              <Sparkles />
              Suggest placement
              <ArrowRight />
            </button>
            <p role="status">
              {!light
                ? 'Choose daylight to test a canopy.'
                : count >= limit
                  ? 'Remove an object to test a new canopy.'
                  : message ||
                    (!editable
                      ? 'Tests a canopy in the proposed plan.'
                      : 'Find a spot for a canopy over the activity zones.')}
            </p>
          </>
        )}
      </div>
    </aside>
  )
}
function App() {
  const [site, setSite] = useState(start.site)
  const [baseline, setBase] = useState(start.baseline)
  const [proposal, setPlan] = useState(start.proposal)
  const [editable, setEditable] = useState(true)
  const [panel, setPanel] = useState<Panel>(null)
  const [draft, setDraft] = useState<Item | null>(null)
  const [playing, play] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [offer, setOffer] = useState<Suggestion | null>(null)
  const [message, setMessage] = useState('')
  const [step, guide] = useState(0)
  const [location, setLocation] = useState(0)
  const [pending, pick] = useState(0)
  const next = useRef(9)
  const sun = sunAt(site)
  const proposed = measure(proposal, sun, site),
    base = measure(baseline, sun, site)
  const current = editable ? proposed : base
  const items = editable ? proposal : baseline
  const custom = site.lat !== locations[location].lat || site.lon !== locations[location].lon
  const locationName = custom ? 'Custom site' : locations[location].name
  function clear() {
    setOffer(null)
    setMessage('')
  }
  function show(p: Panel) {
    play(false)
    clear()
    setPanel(p)
  }
  function close() {
    setPanel(null)
  }
  function view(v: boolean) {
    setEditable(v)
    clear()
  }
  function reset(i: number, guided = false) {
    const data = demo(i)
    setLocation(i)
    setSite(data.site)
    setPlan(data.proposal)
    setBase(data.baseline)
    next.current = 9
    play(false)
    guide(guided ? 1 : 0)
    view(!guided)
    setExpanded(false)
    close()
  }
  function settings(s: Site) {
    setSite(s)
    setPlan(proposal.map((a) => fit(a, s)))
    setBase(baseline.map((a) => fit(a, s)))
    guide(0)
    close()
  }
  function update(a: Item) {
    clear()
    setPlan((prev) => prev.map((o) => (o.id === a.id ? a : o)))
  }
  function edit(a: Item) {
    setDraft(a)
    show('edit')
  }
  function add(a: Item) {
    setPlan([...proposal, a])
    next.current++
    view(true)
    close()
  }
  function find() {
    play(false)
    view(true)
    setExpanded(false)
    const result = suggest(proposal, sun, site, next.current)
    if (result) setOffer(result)
    else
      setMessage(
        'No clear tested position improves average zone shade. Try another time or move an object.',
      )
  }
  function jump(minute: number) {
    setSite((prev) => ({ ...prev, minute }))
    clear()
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape' && !panel) setExpanded(false)
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [panel])
  const isNew = draft?.id === next.current
  const titles = {
    help: 'How it works',
    objects: 'Proposed objects',
    settings: 'Site settings',
    add: 'Add an object',
    edit: (isNew ? 'Add ' : 'Edit ') + (draft ? names[draft.kind].toLowerCase() : ''),
    reset: 'Reset this demo?',
    save: 'Replace the baseline?',
    guide: 'Start the guided demo?',
    change: 'Open another demo?',
  }
  return (
    <>
      <header>
        <div className="wrap nav">
          <Logo />
          <nav aria-label="Planner tools">
            <button onClick={() => show('help')}>
              <CircleHelp />
              <span>How it works</span>
            </button>
            <button onClick={() => show('reset')}>
              <RotateCcw />
              <span>Reset</span>
            </button>
            <button className="guideBtn" onClick={() => show('guide')}>
              <Play />
              Guided demo
            </button>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <h1 className="sr">ShadeWise outdoor shade planner</h1>
        <section className="siteRow" aria-label="Site controls">
          <div className="siteTitle">
            <Popup
              label={'Choose location, ' + locationName}
              content={
                <>
                  <MapPin className="pin" />
                  <span>{locationName}</span>
                </>
              }
            >
              {(hide) => (
                <>
                  {locations.map((l, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        hide()
                        if (i !== location || custom) {
                          pick(i)
                          show('change')
                        }
                      }}
                    >
                      {l.name}
                      {!custom && i === location && <Check />}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      hide()
                      show('settings')
                    }}
                  >
                    <MapPin />
                    Custom coordinates
                  </button>
                </>
              )}
            </Popup>
            <span className="badge">Synthetic demo</span>
          </div>
          <div className="siteTools">
            <button className="date secondary" onClick={() => show('settings')}>
              <CalendarDays />
              {labelDate(site.date)}
              <span>{offsetText(site.offset)}</span>
            </button>
            <button className="secondary" onClick={() => show('settings')}>
              <SlidersHorizontal />
              Site settings
            </button>
          </div>
        </section>
        {step > 0 && (
          <section className="guide" aria-label="Guided demo">
            <div>
              <b>Step {step} of 3</b>
              <p>
                {
                  [
                    'Check the baseline at 3:30 PM. The schoolyard has trees and a building.',
                    'The proposal adds a canopy. Compare the picnic lawn with the baseline, then try a new time.',
                    'Try another canopy. Inspect the preview, then apply or cancel the suggestion.',
                  ][step - 1]
                }
              </p>
            </div>
            <button
              className="primary"
              onClick={() => {
                if (step === 1) {
                  view(true)
                  guide(2)
                } else if (step === 2) {
                  find()
                  guide(3)
                } else guide(0)
              }}
            >
              {['Show proposal', 'Test placement', 'Finish'][step - 1]}
              <ArrowRight />
            </button>
            <button aria-label="Exit guide" onClick={() => guide(0)}>
              <X />
            </button>
          </section>
        )}
        <div className={'workspace' + (expanded ? ' expanded' : '')}>
          <section className="card canvas" aria-label="Interactive site">
            <div className="toolbar">
              <div className="tabs" role="group" aria-label="View plan">
                {['Baseline', 'Proposed'].map((name, i) => (
                  <button key={i} aria-pressed={editable === !!i} onClick={() => view(!!i)}>
                    {name}
                  </button>
                ))}
              </div>
              <div className="tools">
                <button
                  onClick={() => {
                    view(true)
                    show('objects')
                  }}
                  aria-label={'Objects, ' + proposal.length + ' proposed'}
                >
                  <Layers />
                  <span>Objects</span>
                  <b>{proposal.length}</b>
                </button>
                <button
                  className="primary"
                  onClick={() => show('add')}
                  disabled={proposal.length >= limit}
                >
                  <Plus />
                  Add object
                </button>
              </div>
            </div>
            <SiteMap
              site={site}
              items={items}
              polygons={offer ? [...current.shapes, shadow(offer.item, sun, site)] : current.shapes}
              editable={editable}
              move={update}
              edit={(id) => edit(proposal.find((a) => a.id === id)!)}
              light={sun.light}
              preview={offer?.item}
              expand={() => setExpanded(!expanded)}
              expanded={expanded}
            />
            <Timeline site={site} sun={sun} playing={playing} play={play} jump={jump} />
          </section>
          <Insights
            current={current}
            base={base.fraction}
            proposed={proposed.fraction}
            site={site}
            editable={editable}
            light={sun.light}
            offer={offer}
            search={find}
            cancel={clear}
            accept={() => {
              if (offer) add(offer.item)
            }}
            message={message}
            count={proposal.length}
          />
        </div>
        <footer>
          <span>
            <ShieldCheck />
            Private by design · Edits stay in this tab
          </span>
          <span>
            <SunMoon />
            Illustrative shade estimates · {site.width} × {site.depth} m site
          </span>
        </footer>
      </main>
      {panel && (
        <Modal key={panel} title={titles[panel]} close={close}>
          {panel === 'help' ? (
            <Help />
          ) : panel === 'settings' ? (
            <Settings site={site} save={settings} />
          ) : panel === 'objects' ? (
            <ObjectList items={proposal} edit={edit} baseline={() => show('save')} />
          ) : panel === 'add' ? (
            <>
              <p>Add to the proposed plan. Choose a type, then set its size and position.</p>
              <div className="list">
                {(Object.keys(names) as Kind[]).map((k) => {
                  const Icon = symbols[k]
                  return (
                    <button key={k} onClick={() => edit(createItem(k, next.current, site))}>
                      <Icon />
                      {names[k]}
                      <ArrowUpRight />
                    </button>
                  )
                })}
              </div>
            </>
          ) : panel === 'edit' && draft ? (
            <Editor
              item={draft}
              isNew={isNew}
              site={site}
              save={(a) => {
                if (isNew) add(a)
                else update(a)
                close()
              }}
              remove={() => {
                setPlan(proposal.filter((a) => a.id !== draft.id))
                close()
              }}
            />
          ) : (
            <>
              <p>
                {panel === 'save'
                  ? 'This copies the proposal into the baseline. The previous reference will be replaced.'
                  : panel === 'guide'
                    ? 'Explore the Bengaluru schoolyard in three steps. Starting over will replace edits to both plans.'
                    : 'Both plans, the time and site settings will return to the ' +
                      locations[panel === 'change' ? pending : location].name +
                      ' example. Unsaved edits will be lost.'}
              </p>
              <div className="actions">
                <button className="secondary" onClick={close}>
                  Cancel
                </button>
                <button
                  className="primary"
                  onClick={() => {
                    if (panel === 'save') {
                      setBase([...proposal])
                      close()
                    } else
                      reset(
                        panel === 'guide' ? 0 : panel === 'change' ? pending : location,
                        panel === 'guide',
                      )
                  }}
                >
                  {panel === 'guide'
                    ? 'Start demo'
                    : panel === 'save'
                      ? 'Replace baseline'
                      : panel === 'change'
                        ? 'Open demo'
                        : 'Reset demo'}
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
