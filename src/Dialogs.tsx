import { conflicts } from './model/clearance.ts'
import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react'
import { Building2, Check, TentTree, Trash2, TreeDeciduous, X } from 'lucide-react'
import { names, validItem, numeric, type Item, type Site } from './model/site.ts'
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
      className={
        title === 'Export report' ||
        title === 'Decision brief' ||
        title === 'Executive brief' ||
        title === 'Annual brief'
          ? 'reportDialog'
          : ''
      }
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
  const [error, setError] = useState(() =>
    item.kind !== 'building' && conflicts(item, site).length
      ? 'Choose a position outside ' + conflicts(item, site).join(', ') + '.'
      : '',
  )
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
        'Use a height of 0.5–250 m and sizes of at least 1 m. Keep the entire object within the ' +
          site.width +
          ' × ' +
          site.depth +
          ' m site.',
      )
      return
    }
    if (a.kind !== 'building') {
      const blocked = conflicts(a, site)
      if (blocked.length) {
        setError(
          'Keep the planting pit or canopy supports clear of ' +
            blocked.join(', ') +
            '. Move the centre or revise the site boundaries.',
        )
        return
      }
    }
    save(a)
  }
  return (
    <form onSubmit={submit}>
      <p>
        Dimensions are in metres. Position the centre from the west and north edges. Check for
        overlaps before using a plan.{' '}
        {item.mount &&
          'Cantilever supports are on the ' +
            item.mount +
            ' edge. Confirm engineering and footing clearance.'}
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

export function Help() {
  return (
    <div className="help">
      <h3>Explore a site</h3>
      <p>
        Drag the ground to pan, scroll to zoom and Shift-drag to orbit. Switch to 2D for precise
        placement. The ruler measures ground distance. In Proposed, select a model to edit, or drag
        to move. Every object can also be edited numerically from Objects.
      </p>
      <h3>What is measured</h3>
      <p>
        White dashes bound the study site. Turquoise areas are editable activity zones. Dark blue
        shows the calculated shade. A photograph may already contain shadows from its capture date.
        Only model geometry contributes to the numbers.
      </p>
      <p>
        The Boston aerial is real. The planting, structures, activity boundaries and building
        heights are a design exercise. Global context uses OpenStreetMap footprints where available,
        with provider heights or an 8 m fallback. Review the context and verify clearances before
        making design decisions.
      </p>
      <h3>Shade hours</h3>
      <p>
        Switch on Shade hours for a ground heatmap of cumulative shade between 09:00 and 17:00. Each
        daylight sample counts as half an hour. The colour legend runs from no shade to all daylight
        samples. The side panel still shows the selected instant. A plain overhead fallback is
        available when WebGL 2 is unavailable.
      </p>
      <h3>Compare under the same sun</h3>
      <p>
        The baseline stores existing objects. Make changes in Proposed. Use Objects to set a new
        baseline. Both share location, date, site, zones and context. Coverage counts shaded cell
        centres once on a 384 × 240 grid and 96 × 64 per zone. The profile samples every 30 minutes
        at lower resolution.
      </p>
      <h3>Sun and geometry</h3>
      <p>
        NOAA’s approximate solar method uses the selected date and one UTC offset per study day. For
        coordinates, check the nearby city’s time zone. A day with a clock change needs special
        care. Buildings include their footprint. Mapped shadows follow the outer building outline.
        Inner courtyards may be missed. Trees use an opaque crown at 75% height and canopies use a
        thin roof. No terrain, weather, foliage transmission or reflected radiation is modelled.
      </p>
      <h3>Placement and privacy</h3>
      <p>
        We compare a 6 × 4 m canopy on a 9 × 7 grid plus zone centres and edges. Choose one time or
        the 09–17 daylight average. We skip object bounds and conflicting pads and select the first
        highest mean zone gain. You may find better positions elsewhere. Submitting a search sends
        the query to Photon. Opening a result or loading a map reveals nearby tile indices to
        OpenFreeMap and, for satellite views, Esri. These providers receive your network address. No
        drawing is uploaded. Local files, saved revisions and exports can include sensitive
        coordinates. Save before reloading.
      </p>
      <h3>Sources</h3>
      <p>
        Aerial imagery from the Bureau of Geographic Information (MassGIS), Commonwealth of
        Massachusetts, Executive Office of Technology and Security Services, 2025. Place index from
        GeoNames under CC BY 4.0. OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors, ODbL.
        Map loads also request building height data from Overture Maps on AWS. Select a mapped
        building to see its source or enter a known height. Address search by Photon. Satellite and
        aerial mosaic imagery from Esri World Imagery and contributors. Photographed shadows stay
        fixed. Only the simulated layer changes with time. Details and licences in the project
        documentation.
      </p>
    </div>
  )
}
