import { useState, type FormEvent } from 'react'
import { ArrowRight, Download, Trash2, FolderOpen, Save } from 'lucide-react'
import { zones } from './model/site.ts'
import { clock } from './model/brief.ts'
import {
  type StudyFile,
  type Inputs,
  type Species,
  checkInputs,
  species,
  parseStudy,
  stringifyStudy,
} from './model/impactConfig.ts'
import { months } from './model/annual.ts'
import { offsetOn } from './model/project.ts'
import { validDate } from './model/solar.ts'
import { download } from './Files.tsx'
import { useEffect } from 'react'

export function ImpactSettings({
  study,
  apply,
}: {
  study: StudyFile
  apply: (next: StudyFile) => void
}) {
  const c = study.settings,
    p = study.project,
    areas = zones(p.site)
  const [error, setError] = useState('')
  const [limits, setLimits] = useState(() => p.site.protectedAreas ?? [])
  const locked =
    p.place === 'Bengaluru, India · Synthetic campus' && p.site.width === 84 && p.site.depth === 54
      ? 7
      : 0
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const num = (key: string) => Number(form.get(key))
    const next: Inputs = {
      openMonths: months.map((_, i) => form.has('month' + i)),
      budget: num('budget'),
      tree: num('tree'),
      roof: num('roof'),
      treeCare: num('treeCare'),
      roofCare: num('roofCare'),
      days: num('days'),
      goal: num('goal'),
      focus: num('focus'),
      horizon: num('horizon'),
      rate: num('rate'),
      kind: String(form.get('kind')) as Species,
      spread: num('spread'),
      clear: form.has('clear'),
      cantilever: form.has('cantilever'),
      uses: areas.map((_, i) => ({
        people: num('people' + i),
        start: num('start' + i),
        end: num('end' + i),
        weight: num('weight' + i),
      })),
    }
    const date = String(form.get('date'))
    const title = String(form.get('title')).trim()
    try {
      if (!title || !validDate(date)) throw Error('Enter a project name and valid study date.')
      if (!next.openMonths?.some(Boolean)) throw Error('Choose at least one active month.')
      const protectedAreas = limits.map((z, i) =>
        i < locked
          ? z
          : {
              name: String(form.get('limitName' + i)).trim(),
              x: num('x' + i),
              y: num('y' + i),
              w: num('w' + i),
              d: num('d' + i),
            },
      )
      checkInputs({ ...p, site: { ...p.site, date, protectedAreas } }, next)
      const offset = p.site.zoneId
        ? (offsetOn(date, p.site.zoneId) ?? p.site.offset)
        : p.site.offset
      apply({
        project: { ...p, title, site: { ...p.site, date, offset, protectedAreas } },
        settings: next,
      })
    } catch (err) {
      setError((err as Error).message)
    }
  }
  const money = (key: 'tree' | 'roof' | 'treeCare' | 'roofCare', text: string) => (
    <label>
      {text}
      <input
        type="number"
        required
        name={key}
        min={key.endsWith('Care') ? 0 : 1}
        max={key.endsWith('Care') ? 1000000 : 10000000}
        defaultValue={c[key]}
      />
    </label>
  )
  return (
    <form onSubmit={submit} className="iForm">
      <div className="iCols">
        <label>
          Study name
          <input required name="title" maxLength={80} defaultValue={p.title} />
        </label>
        <label>
          Local study date
          <input
            required
            type="date"
            name="date"
            min="2000-01-01"
            max="2099-12-31"
            defaultValue={p.site.date}
          />
        </label>
        <label>
          Installation budget (₹)
          <input
            required
            name="budget"
            defaultValue={c.budget}
            type="number"
            min={0}
            max={100000000}
          />
        </label>
        <label>
          Optimise for tree age (years)
          <input name="horizon" defaultValue={c.horizon} type="number" min={0} max={15} required />
        </label>
        <label>
          Minimum shade target (%)
          <input required name="goal" type="number" min={1} max={100} defaultValue={c.goal} />
        </label>
        <label>
          Priority zone
          <select name="focus" defaultValue={c.focus}>
            <option value={-1}>Use attendance and weights</option>
            {areas.map((z, i) => (
              <option key={i} value={i}>
                {z.name} · 3×
              </option>
            ))}
          </select>
        </label>
      </div>
      <h3>Who uses each space?</h3>
      <p>
        Enter the average number present throughout each window. Keep simultaneous groups distinct.
        The weight lets you prioritise children or older visitors without changing the count.
      </p>
      {c.uses.map((u, i) => (
        <fieldset key={i}>
          <legend>
            {i + 1} · {areas[i].name}
          </legend>
          <div className="iUse">
            <label>
              People
              <input
                required
                type="number"
                min={0}
                max={10000}
                name={'people' + i}
                defaultValue={u.people}
                aria-label={areas[i].name + ' attendance'}
              />
            </label>
            {(['start', 'end'] as const).map((k) => (
              <label key={k}>
                {k === 'start' ? 'From' : 'Until'}
                <select name={k + i} aria-label={areas[i].name + ' ' + k} defaultValue={u[k]}>
                  {Array.from({ length: 48 }, (_, j) => 30 * (j + Number(k === 'end'))).map((m) => (
                    <option value={m} key={m}>
                      {clock(m)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <label>
              Weight
              <select
                name={'weight' + i}
                defaultValue={u.weight}
                aria-label={areas[i].name + ' weight'}
              >
                {[1, 1.5, 2, 3].map((w) => (
                  <option key={w} value={w}>
                    {w}×
                  </option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>
      ))}
      <fieldset className="yCalendar">
        <legend>Annual strategy calendar</legend>
        <p>Select active months. Use days are shared equally across these months.</p>
        <div>
          {months.map((name, i) => (
            <label key={name}>
              <input
                type="checkbox"
                name={'month' + i}
                defaultChecked={c.openMonths?.[i] ?? true}
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
      <h3>Costs and growth assumptions</h3>
      <p>
        Illustrative rupees. Replace with local quotes including tax, labour and irrigation. Only
        the initial installation must fit the budget.
      </p>
      <div className="iCols">
        {money('roof', '12 × 8 m canopy (₹)')}
        {money('roofCare', 'Annual care per canopy (₹)')}
        {money('tree', 'Planting per tree (₹)')}
        {money('treeCare', 'Annual care per tree (₹)')}
        <label>
          Tree profile
          <select name="kind" defaultValue={c.kind}>
            {Object.entries(species).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Growth rate (% of profile)
          <input type="number" required min={50} max={150} name="rate" defaultValue={c.rate} />
        </label>
        <label>
          Use days per year
          <input type="number" required min={1} max={365} name="days" defaultValue={c.days} />
        </label>
        <label>
          Height variation (±%)
          <input type="number" required min={0} max={50} name="spread" defaultValue={c.spread} />
        </label>
      </div>
      <label className="iCheck">
        <input type="checkbox" name="clear" defaultChecked={c.clear} />
        Increase trunk setback from 1 m to 1.5 m around all activities and exclusions
      </label>
      <label className="iCheck">
        <input type="checkbox" name="cantilever" defaultChecked={c.cantilever ?? false} />
        Allow conceptual cantilevers on two posts along one long edge. Verify structural feasibility
        and replace the illustrative canopy price.
      </label>
      <h3>Protected ground · {limits.length} areas</h3>
      <p>
        All activity zones exclude planting pits and post pads. Reserve paths, courts and utilities
        here to also prevent roof overhangs. Use centre coordinates in metres east and south from
        the north-west corner of the {p.site.width} × {p.site.depth} m site.
      </p>
      {locked > 0 && (
        <p>
          School exclusions ·{' '}
          {limits
            .slice(0, locked)
            .map((z) => z.name)
            .join(' · ')}
        </p>
      )}
      {limits.map((z, i) =>
        i < locked ? null : (
          <fieldset key={i} className="iCols">
            <legend>Exclusion {i + 1}</legend>
            <label>
              Area name
              <input name={'limitName' + i} maxLength={42} required defaultValue={z.name} />
            </label>
            {(['x', 'y', 'w', 'd'] as const).map((k, j) => (
              <label key={k}>
                {['East', 'South', 'Width', 'Depth'][j]} (m)
                <input
                  type="number"
                  name={k + i}
                  required
                  min={j < 2 ? 0 : 0.1}
                  max={j % 2 ? p.site.depth : p.site.width}
                  step="any"
                  defaultValue={z[k]}
                />
              </label>
            ))}
          </fieldset>
        ),
      )}
      <button
        type="button"
        className="iOutline"
        disabled={limits.length >= 24}
        onClick={() =>
          setLimits([
            ...limits,
            {
              name: 'Pedestrian route',
              x: p.site.width / 2,
              y: p.site.depth / 2,
              w: 2,
              d: p.site.depth,
            },
          ])
        }
      >
        Add protected area
      </button>
      {limits.length > locked && (
        <button type="button" className="iOutline" onClick={() => setLimits(limits.slice(0, -1))}>
          Remove last area
        </button>
      )}
      <div className="iSubmit">
        {error && <p role="alert">{error}</p>}
        <button className="iPrimary">
          Recalculate plans <ArrowRight />
        </button>
      </div>
    </form>
  )
}
type Revision = { id: number; title: string; content: string }
async function revisions<T>(action: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await new Promise<IDBDatabase>((ok, fail) => {
    const req = indexedDB.open('shadewise-impact', 1)
    req.onupgradeneeded = () =>
      req.result.createObjectStore('cases', { autoIncrement: true, keyPath: 'id' })
    req.onsuccess = () => ok(req.result)
    req.onerror = () => fail(Error())
  })
  try {
    return await new Promise<T>((ok, fail) => {
      const tx = db.transaction('cases', 'readwrite'),
        req = action(tx.objectStore('cases'))
      tx.oncomplete = () => ok(req.result)
      tx.onabort = tx.onerror = () => fail(Error())
    })
  } finally {
    db.close()
  }
}
export function StudyLibrary({
  study,
  load,
  school,
  atlas,
}: {
  study: StudyFile
  load: (s: StudyFile) => void
  school: () => void
  atlas: () => void
}) {
  const [list, setList] = useState<Revision[]>([]),
    [message, notify] = useState(''),
    [remove, confirm] = useState<number>()
  const refresh = async () => {
    try {
      setList((await revisions<Revision[]>((s) => s.getAll())).reverse())
    } catch {
      notify('Browser storage unavailable. Download a study instead.')
    }
  }
  useEffect(() => {
    void refresh()
  }, [])
  function open(text: string) {
    try {
      load(parseStudy(text))
    } catch {
      notify('Invalid study. Choose a valid Impact JSON file.')
    }
  }
  return (
    <div className="iLib">
      <p>
        Opening a study replaces the active Impact workspace. Save first to keep your settings. Your
        Atlas editor stays separate until you send it a plan.
      </p>
      <div className="iCols">
        <button
          className="iPrimary"
          onClick={async () => {
            try {
              await revisions((s) =>
                s.add({ title: study.project.title, content: stringifyStudy(study) }),
              )
              await refresh()
              notify('Saved in this browser.')
            } catch {
              notify('Save failed. Download the JSON file instead.')
            }
          }}
        >
          <Save /> Save study locally
        </button>
        <button
          onClick={() =>
            download('ShadeWise-impact.json', stringifyStudy(study), 'application/json')
          }
        >
          <Download /> Download study
        </button>
        <label className="upload">
          <FolderOpen /> Import study
          <input
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              try {
                if (file.size > 12500000) throw Error()
                open(await file.text())
              } catch {
                notify('Unable to read study. Maximum 12.5 MB.')
              }
            }}
          />
        </label>
        <button onClick={school}>Reset Bengaluru school</button>
        <button onClick={atlas}>Use current Atlas site</button>
      </div>
      <p>
        Atlas starts from the current proposed objects. Context, geometry and local photos may be
        included in files. Online imagery is excluded. Keep private locations off public
        repositories.
      </p>
      <p role="status">{message}</p>
      <h3>Local studies</h3>
      {!list.length && <p>No saved studies on this browser and origin.</p>}
      {list.map((r) => (
        <div key={r.id} className="iRev">
          <button onClick={() => open(r.content)}>
            {r.title} · #{r.id}
          </button>
          <button
            aria-label={remove === r.id ? 'Confirm removal' : 'Remove study ' + r.id}
            onClick={async () => {
              if (remove !== r.id) {
                confirm(r.id)
                return
              }
              try {
                await revisions((s) => s.delete(r.id))
                await refresh()
                confirm(undefined)
              } catch {
                notify('Could not delete study.')
              }
            }}
          >
            {remove === r.id ? 'Confirm removal' : <Trash2 />}
          </button>
        </div>
      ))}
    </div>
  )
}
