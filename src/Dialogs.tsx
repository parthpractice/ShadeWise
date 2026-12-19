import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react'
import { Building2, Check, ChevronRight, TentTree, Trash2, TreeDeciduous, X } from 'lucide-react'
import { names, validItem, validSite, numeric, round, type Item, type Site } from './model/site.ts'
export const symbols = { tree: TreeDeciduous, building: Building2, canopy: TentTree }
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modalBody">
        <div className="row modalTop">
          <h2 id="modal-title">{title}</h2>
          <button className="iconButton" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function Field({
  label,
  name,
  value,
  hint,
}: {
  label: string
  name: string
  value: number
  hint?: string
}) {
  return (
    <label>
      {label}
      <input
        type="text"
        inputMode="decimal"
        name={name}
        defaultValue={value}
        maxLength={15}
        required
      />
      {hint && <small>{hint}</small>}
    </label>
  )
}
const read = (f: FormData, key: string) => numeric(String(f.get(key) ?? ''))
export function Settings({ site, save }: { site: Site; save: (s: Site) => void }) {
  const [error, setError] = useState('')
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const s = {
      ...site,
      date: String(f.get('date')),
      width: read(f, 'width'),
      depth: read(f, 'depth'),
      lat: read(f, 'lat'),
      lon: read(f, 'lon'),
      offset: read(f, 'offset'),
    }
    if (!validSite(s)) {
      setError(
        'Check the ranges below. Use decimal numbers, a valid date and a UTC offset in quarter hours.',
      )
      return
    }
    if ([s.width, s.depth].some((v) => round(v) !== v)) {
      setError('Use at most two decimal places for site dimensions.')
      return
    }
    save(s)
  }
  return (
    <form onSubmit={submit}>
      <p>
        Coordinates set the sun position. The drawing stays illustrative. Use the offset in effect
        on your chosen date, including daylight saving.
      </p>
      <div className="fields">
        <Field label="Latitude" name="lat" value={site.lat} hint="−90 to 90 · north positive" />
        <Field label="Longitude" name="lon" value={site.lon} hint="−180 to 180 · east positive" />
        <label>
          Local date
          <input
            name="date"
            type="date"
            min="2000-01-01"
            max="2099-12-31"
            required
            defaultValue={site.date}
          />
        </label>
        <Field
          label="UTC offset (hours)"
          name="offset"
          value={site.offset}
          hint="−12 to +14 · e.g. 5.5"
        />
        <Field label="Width (m)" name="width" value={site.width} hint="16 to 120" />
        <Field label="Depth (m)" name="depth" value={site.depth} hint="12 to 100" />
      </div>
      <p className="note">
        Resizing fits objects inside both plans and rescales activity zones. Check for overlaps
        after shrinking.
      </p>
      {error && (
        <p className="error" role="alert">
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
export function Editor({
  item,
  site,
  isNew,
  save,
  remove,
}: {
  item: Item
  site: Site
  isNew: boolean
  save: (a: Item) => void
  remove: () => void
}) {
  const [error, setError] = useState('')
  const tree = item.kind === 'tree'
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const a = {
      ...item,
      w: read(f, 'w'),
      d: read(f, tree ? 'w' : 'd'),
      h: read(f, 'h'),
      x: read(f, 'x'),
      y: read(f, 'y'),
    }
    if (!validItem(a, site)) {
      setError(
        'Use a height of 0.5–40 m and sizes of at least 1 m. Keep the entire object within the ' +
          site.width +
          ' × ' +
          site.depth +
          ' m site.',
      )
      return
    }
    save(a)
  }
  return (
    <form onSubmit={submit}>
      <p>
        Dimensions are in metres. Position the centre from the west and north edges. Check for
        overlaps before using a plan.
      </p>
      <div className="fields">
        <Field label={tree ? 'Crown diameter (m)' : 'Width (m)'} name="w" value={item.w} />
        {!tree && <Field label="Depth (m)" name="d" value={item.d} />}
        <Field label="Height (m)" name="h" value={item.h} />
        <Field label="From west (m)" name="x" value={item.x} />
        <Field label="From north (m)" name="y" value={item.y} />
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        {!isNew && (
          <button type="button" className="danger" onClick={remove}>
            <Trash2 />
            Remove
          </button>
        )}
        <button className="primary">
          <Check />
          {isNew ? 'Add ' + names[item.kind].toLowerCase() : 'Save changes'}
        </button>
      </div>
    </form>
  )
}
export function ObjectList({
  items,
  edit,
  baseline,
}: {
  items: Item[]
  edit: (a: Item) => void
  baseline: () => void
}) {
  return (
    <>
      <p>
        Open an object to change its dimensions, position or height. On the map, arrow keys move a
        focused object by 0.5 m.
      </p>
      <div className="list">
        {items.map((a) => {
          const Icon = symbols[a.kind]
          return (
            <button key={a.id} onClick={() => edit(a)}>
              <Icon />
              {names[a.kind]} {a.id}
              <small>
                {a.w} × {a.d} m · {a.h} m high
              </small>
              <ChevronRight />
            </button>
          )
        })}
      </div>
      {!items.length && <p>No objects yet. Add one to see its shadow.</p>}
      <button className="secondary wide" onClick={baseline}>
        Save proposal as baseline
      </button>
    </>
  )
}
export function Help() {
  return (
    <div className="help">
      <h3>Read the plan</h3>
      <p>
        North is up. Blue-grey patches show projected shade. The dashed court and lawn are activity
        zones. Move along the timeline or press play. Select any proposed object to edit, drag to
        move, or use the arrow keys.
      </p>
      <h3>Compare under the same sun</h3>
      <p>
        Baseline is a saved reference. Proposed starts with an extra canopy. Both use the same site,
        time and date. To set your own reference, choose Objects → Save proposal as baseline.
      </p>
      <h3>How shade is estimated</h3>
      <p>
        A NOAA solar approximation uses your coordinates and fixed UTC offset. Update the offset for
        daylight saving. Buildings cast solid shadows including their footprints. Trees are opaque
        discs at 75% height. Canopies are flat roofs. Decorative planting and furniture cast no
        shade.
      </p>
      <p>
        Coverage counts each shaded sample once on a 384 × 240 grid and 96 × 64 per zone. Half or
        more means mostly shaded. Very low sun and small features are less reliable. Night has no
        direct sun to measure.
      </p>
      <h3>Where to add a canopy</h3>
      <p>
        We try a 9 × 7 grid and both zone centres, avoiding existing object bounds. We rank a 6 × 4
        m canopy by the average increase across the two zones at this time. First place wins ties.
        Other positions may work better.
      </p>
      <h3>Private and illustrative</h3>
      <p>
        Everything stays in this tab. Reloading clears edits. These fictional plans ignore terrain,
        weather, seasons of foliage and construction rules. Use a real site assessment before
        building.
      </p>
    </div>
  )
}
