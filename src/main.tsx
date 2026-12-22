import { conflicts } from './model/clearance.ts'
import { useState, useMemo, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  Globe2,
  Users,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  CircleHelp,
  Download,
  FolderOpen,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Settings2,
  Search,
  Undo2,
  X,
} from 'lucide-react'
import { createItem, fit, limit, names, type Item, type Kind } from './model/site.ts'
import { changeHeight } from './model/heights.ts'
import { sunAt } from './model/solar.ts'
import { measure, shadow, type Point } from './model/geometry.ts'
import { suggest, type Suggestion } from './model/placement.ts'
import { dayProfile, plaza, type Project } from './model/project.ts'
import { SiteMap } from './Map.tsx'
import { Modal, Editor, Help, symbols } from './Dialogs.tsx'
import { Location, Settings, ZoneEditor } from './Location.tsx'
import { Files } from './Files.tsx'
import { Timeline } from './Timeline.tsx'
import { Analysis, Report } from './Analysis.tsx'
import '@fontsource-variable/dm-sans'
import { PhotoView } from './PhotoView.tsx'
import { DecisionBrief } from './DecisionBrief.tsx'
import './style.css'
import './pro.css'
import { Impact } from './Impact.tsx'

const titles = {
  photo: 'Google 3D viewer',
  brief: 'Decision brief',
  settings: 'Site settings',
  help: 'How it works',
  location: 'Find an address',
  files: 'Project library',
  report: 'Export report',
  add: 'Add object',
  edit: 'Edit object',
  zone: 'Activity zone',
  reset: 'Restore the Boston study?',
  save: 'Replace baseline?',
  guide: 'Start guided study?',
  menu: 'Workspace',
}
type Panel = keyof typeof titles
function App() {
  const [workspace, switchTo] = useState<'atlas' | 'impact' | 'return'>(() =>
    window.location.hash === '#decision' ||
    (!window.location.hash &&
      (document.documentElement.hasAttribute('data-decision') || import.meta.env.DEV)) ||
    window.location.hash === '#intelligence' ||
    window.location.hash === '#impact' ||
    document.documentElement.hasAttribute('data-impact')
      ? 'impact'
      : 'atlas',
  )
  const impact = workspace === 'impact'
  const [homeRequest, requestHome] = useState(0)
  function home() {
    requestHome((n) => n + 1)
    switchView(true)
  }
  function switchView(active: boolean) {
    switchTo(active ? 'impact' : 'return')
    window.scrollTo(0, 0)
    show(null)
  }
  const [p, set] = useState<Project>(plaza)
  const [past, back] = useState<Project[]>([]),
    [future, ahead] = useState<Project[]>([])
  const [panel, open] = useState<Panel | null>(() =>
    window.location.hash === '#google' ? 'photo' : null,
  )
  const [editable, view] = useState(true),
    [playing, play] = useState(false)
  const [draft, draftItem] = useState<Item>()
  const [zone, selectZone] = useState(0)
  const contextOn = p.context !== false
  const [offer, preview] = useState<Suggestion | null>(null),
    [message, say] = useState('')
  const [step, guide] = useState(0),
    [image, snapshot] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const model = useMemo(
    () => (contextOn ? p : { ...p, site: { ...p.site, blocks: undefined } }),
    [p, contextOn],
  )
  const s = model.site,
    sun = useMemo(() => sunAt(s), [s])
  const baseline = useMemo(() => measure(p.baseline, sun, s), [p.baseline, sun, s])
  const proposal = useMemo(() => measure(p.proposal, sun, s), [p.proposal, sun, s])
  const current = editable ? proposal : baseline
  const shapes = useMemo(
    () => (offer ? [...current.shapes, shadow(offer.item, sun, s)] : current.shapes),
    [offer, current, sun, s],
  )
  const profileId = [s.date, s.offset, s.width, s.depth, s.lat, s.lon].join('/')
  const rows = useMemo(() => dayProfile(model), [profileId, s.blocks, p.baseline, p.proposal])
  const next = Math.max(0, ...p.proposal.map((a) => a.id), ...p.baseline.map((a) => a.id)) + 1
  const isNew = draft?.id === next
  function clear() {
    preview(null)
    say('')
  }
  function show(q: Panel | null) {
    play(false)
    clear()
    open(q)
  }
  function commit(q: Project) {
    back((prev) => [...prev.slice(-24), p])
    ahead([])
    set(q)
    show(null)
  }
  function load(q: Project) {
    commit(q)
    view(true)
    guide(0)
  }
  function undo() {
    if (!past.length) return
    ahead([p, ...future])
    set(past[past.length - 1])
    back(past.slice(0, -1))
    show(null)
    guide(0)
  }
  function redo() {
    if (!future.length) return
    back([...past, p])
    set(future[0])
    ahead(future.slice(1))
    show(null)
    guide(0)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (impact || panel || e.target instanceof HTMLInputElement) return
      if (e.key === 'Escape') clear()
      if ((e.ctrlKey || e.metaKey) && ['s', 'z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault()
        if (e.key === 's') show('files')
        else if (e.shiftKey || e.key === 'y') redo()
        else undo()
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  })
  function edit(a: Item) {
    view(true)
    draftItem(a)
    show('edit')
  }
  function place(kind: Kind, position?: Point) {
    if (p.proposal.length >= limit) return
    const item = createItem(kind, next, s)
    edit(fit({ ...item, ...position }, s))
  }
  function change(a: Item) {
    if (panel !== 'edit' && a.kind !== 'building') {
      const blocked = conflicts(a, s)
      if (blocked.length) {
        edit(a)
        return
      }
    }
    const items = p.proposal.some((i) => i.id === a.id)
      ? p.proposal.map((i) => (i.id === a.id ? a : i))
      : [...p.proposal, a]
    commit({ ...p, proposal: items })
    view(true)
  }
  function jump(minute: number) {
    clear()
    set((prev) => ({ ...prev, site: { ...prev.site, minute } }))
    if (!playing) play(false)
  }
  function search(window = false) {
    view(true)
    play(false)
    clear()
    const result = suggest(p.proposal, sun, s, next, window)
    if (result) preview(result)
    else
      say('No clear tested position improved the average. Try another time or adjust the layout.')
  }
  function exportReport() {
    view(true)
    play(false)
    clear()
    snapshot('')
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const c = canvas.current
        if (!p.satellite && c && c.width && c.height && c.getContext('webgl2'))
          snapshot(c.toDataURL('image/jpeg', 0.91))
        show('report')
      }),
    )
  }
  function zoneAt(i: number) {
    selectZone(i)
    show('zone')
  }
  const title =
    panel === 'edit' && draft
      ? (isNew ? 'Add ' : 'Edit ') + names[draft.kind].toLowerCase()
      : panel
        ? titles[panel]
        : ''
  return (
    <>
      {workspace !== 'atlas' && (
        <div hidden={!impact}>
          <Impact
            atlas={p}
            homeRequest={homeRequest}
            example={(project) => {
              load(project)
              switchView(false)
            }}
            leave={(find) => {
              switchView(false)
              if (find) show('location')
            }}
            send={(project) => {
              load(project)
              switchView(false)
            }}
          />
        </div>
      )}
      {!impact && (
        <>
          <header className="appHeader">
            <button
              type="button"
              aria-label="ShadeWise home"
              title="Home"
              className="brand"
              onClick={home}
            >
              <svg viewBox="0 0 38 38" width="34" height="34" aria-hidden="true">
                <circle cx="19" cy="19" r="16" fill="#f9bd55" />
                <path d="M1 16H37M1 21H37M1 26H37M1 31H37" stroke="#182228" strokeWidth="2.5" />
                <path d="M1 36 26 12 37 23V36Z" fill="#182228" />
                <path d="m8 34 18-17 9 9" stroke="#f9bd55" fill="none" strokeWidth="3" />
              </svg>
              ShadeWise
            </button>
            <button
              title="Workspace"
              aria-label={'Workspace · ' + p.title}
              className="projectName"
              onClick={() => show('menu')}
            >
              <FolderOpen />
              <span>{p.title}</span>
              <ChevronDown />
            </button>
            <div className="nav">
              <button
                className="proAction impactAction"
                aria-label="Impact studio"
                title="Impact studio · Bengaluru school"
                onClick={() => switchView(true)}
              >
                <Users />
                <span>Impact</span>
              </button>
              <button
                className="findAddress"
                aria-label="Search address"
                title="Search address"
                onClick={() => show('location')}
              >
                <Search />
                <span>Search address</span>
              </button>
              <button
                className="proAction"
                aria-label="Google 3D"
                title="Google 3D"
                onClick={() => show('photo')}
              >
                <Globe2 />
                <span>Google 3D</span>
              </button>
              <button
                className="proAction briefAction"
                aria-label="Decision brief"
                title="Decision brief"
                onClick={() => show('brief')}
              >
                <ChartNoAxesCombined />
                <span>Decision brief</span>
              </button>
              <button
                className="undo"
                title="Undo (Ctrl+Z)"
                aria-label="Undo"
                disabled={!past.length}
                onClick={undo}
              >
                <Undo2 />
              </button>
              <button
                className="undo"
                title="Redo (Ctrl+Y)"
                aria-label="Redo"
                disabled={!future.length}
                onClick={redo}
              >
                <Redo2 />
              </button>
              <button
                className="helpBtn"
                title="How it works"
                aria-label="How it works"
                onClick={() => show('help')}
              >
                <CircleHelp />
              </button>
              <button
                className="saveBtn"
                title="Save or open project"
                aria-label="Save project"
                onClick={() => show('files')}
              >
                <Save />
                <span>Save project</span>
              </button>
              <button className="accent" aria-label="Export report" onClick={exportReport}>
                <Download />
                <span>Export report</span>
              </button>
            </div>
          </header>
          <main>
            <h1 className="sr">ShadeWise Atlas Pro solar planning studio</h1>
            <div className="workspace">
              <section className="viewArea" aria-label="Three-dimensional site model">
                <SiteMap
                  project={p}
                  items={editable ? p.proposal : p.baseline}
                  shapes={shapes}
                  sun={sun}
                  editable={editable}
                  preview={offer?.item}
                  viewPlan={(v) => {
                    view(v)
                    clear()
                  }}
                  edit={edit}
                  place={place}
                  move={change}
                  zone={zoneAt}
                  changeLocation={() => show('location')}
                  canvas={canvas}
                  stop={() => play(false)}
                  contextOn={contextOn}
                  setHeight={(i, h) =>
                    commit({
                      ...p,
                      site: {
                        ...p.site,
                        blocks: p.site.blocks?.map((b, j) => (i === j ? changeHeight(b, h) : b)),
                      },
                    })
                  }
                  setContext={(v) => {
                    commit({ ...p, context: v })
                  }}
                />
                {step > 0 && (
                  <div className="guide glass">
                    <div>
                      <b>Guided study · {step} / 3</b>
                      <p>
                        {
                          [
                            'Review the baseline. The photograph is real, with illustrative planning objects.',
                            'Compare the proposed canopies, then drag the timeline to examine afternoon shade.',
                            'Inspect the suggested canopy. Apply it or cancel in the analysis panel.',
                          ][step - 1]
                        }
                      </p>
                    </div>
                    <button
                      className="accent"
                      onClick={() => {
                        if (step === 1) {
                          view(true)
                          guide(2)
                        } else if (step === 2) {
                          search()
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
                  </div>
                )}
                <Timeline
                  site={s}
                  sun={sun}
                  playing={playing}
                  play={play}
                  jump={jump}
                  settings={() => show('settings')}
                />
              </section>
              <Analysis
                p={model}
                current={current}
                base={baseline}
                plan={proposal}
                light={sun.light}
                rows={rows}
                editable={editable}
                offer={offer}
                search={search}
                accept={() => {
                  if (offer) change(offer.item)
                }}
                cancel={clear}
                message={message}
                jump={(m) => {
                  play(false)
                  jump(m)
                }}
                zone={zoneAt}
                edit={edit}
                add={() => show('add')}
                copy={() => show('save')}
                settings={() => show('settings')}
              />
            </div>
            <footer>
              <span>
                <i />
                Local workspace
              </span>
              <span>
                {p.source === 'boston'
                  ? 'MassGIS aerial · Illustrative design'
                  : p.source === 'world'
                    ? (p.satellite ? 'Satellite' : 'Streets') +
                      ' · ' +
                      (s.blocks?.length ?? 0) +
                      ' mapped footprints · Inspect height sources'
                    : p.source === 'photo'
                      ? 'Local aerial · Verify scale'
                      : 'Survey grid · Offline'}
              </span>
              <span>
                {s.width} × {s.depth} m
              </span>
              <span>
                {s.lat.toFixed(5)}°, {s.lon.toFixed(5)}°
              </span>
              <button onClick={() => show('guide')}>
                <Play />
                Guided study
              </button>
            </footer>
          </main>
          {panel && (
            <Modal title={title} key={panel} close={() => open(null)}>
              {panel === 'photo' ? (
                <PhotoView project={p} />
              ) : panel === 'brief' ? (
                <DecisionBrief
                  project={model}
                  jump={(date, minute, offset) => {
                    commit({ ...p, site: { ...p.site, date, minute, offset } })
                  }}
                />
              ) : panel === 'menu' ? (
                <div className="list">
                  <button onClick={() => show('files')}>
                    <FolderOpen />
                    Project library
                  </button>
                  <button onClick={() => show('location')}>
                    <Plus />
                    New location
                  </button>
                  <button onClick={() => show('settings')}>
                    <Settings2 />
                    Site settings
                  </button>
                  <button onClick={() => show('add')} disabled={p.proposal.length >= limit}>
                    <Plus />
                    Add object
                  </button>
                  <button onClick={() => show('help')}>
                    <CircleHelp />
                    How it works
                  </button>
                  <button onClick={() => show('guide')}>
                    <Play />
                    Guided study
                  </button>
                  <button onClick={() => show('reset')}>
                    <RotateCcw />
                    Restore Boston study
                  </button>
                  <div className="duo">
                    <button onClick={undo} disabled={!past.length}>
                      <Undo2 />
                      Undo
                    </button>
                    <button onClick={redo} disabled={!future.length}>
                      <Redo2 />
                      Redo
                    </button>
                  </div>
                </div>
              ) : panel === 'help' ? (
                <Help />
              ) : panel === 'location' ? (
                <Location project={p} save={load} />
              ) : panel === 'settings' ? (
                <Settings project={p} save={commit} />
              ) : panel === 'zone' ? (
                <ZoneEditor
                  index={zone}
                  site={s}
                  save={(regions) => commit({ ...p, site: { ...p.site, regions } })}
                />
              ) : panel === 'files' ? (
                <Files project={p} load={load} afterSave={() => say('Revision saved locally.')} />
              ) : panel === 'report' ? (
                <Report
                  p={model}
                  base={baseline}
                  plan={proposal}
                  rows={rows}
                  light={sun.light}
                  image={image}
                  contextOn={contextOn}
                />
              ) : panel === 'add' ? (
                <div className="list">
                  {(Object.keys(names) as Kind[]).map((k) => {
                    const Icon = symbols[k]
                    return (
                      <button key={k} onClick={() => place(k)}>
                        <Icon />
                        {names[k]}
                        <ArrowRight />
                      </button>
                    )
                  })}
                </div>
              ) : panel === 'edit' && draft ? (
                <Editor
                  item={draft}
                  isNew={isNew}
                  site={s}
                  save={change}
                  remove={() =>
                    commit({ ...p, proposal: p.proposal.filter((a) => a.id !== draft.id) })
                  }
                />
              ) : (
                <>
                  <p>
                    {panel === 'save'
                      ? 'Use the proposed objects as the new reference plan. Both layouts can be recovered with Undo.'
                      : 'This loads the illustrative Boston City Hall Plaza study. Save the current workspace if you need a permanent copy.'}
                  </p>
                  <div className="actions">
                    <button className="secondary" onClick={() => open(null)}>
                      Cancel
                    </button>
                    <button
                      className="primary"
                      onClick={() => {
                        if (panel === 'save') {
                          commit({ ...p, baseline: [...p.proposal] })
                          return
                        }
                        load(plaza())
                        if (panel === 'guide') {
                          guide(1)
                          view(false)
                        }
                      }}
                    >
                      <Check />
                      {panel === 'save'
                        ? 'Replace baseline'
                        : panel === 'guide'
                          ? 'Start guide'
                          : 'Restore study'}
                    </button>
                  </div>
                </>
              )}
            </Modal>
          )}
        </>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
