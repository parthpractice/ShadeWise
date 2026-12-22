import { supports } from './model/clearance.ts'
import { useId } from 'react'
import { corners, contextShadows, shadow, type Polygon } from './model/geometry.ts'
import { zones, type Item, type Rect } from './model/site.ts'
import type { StudyFile } from './model/impactConfig.ts'
import { scaled } from './model/impact.ts'
import { sunAt } from './model/solar.ts'
const points = (ring: Polygon) => ring.map((p) => p.x + ',' + p.y).join(' ')
const box = (r: Rect) => ({ x: r.x - r.w / 2, y: r.y - r.d / 2, width: r.w, height: r.d })
const green = ['#34765b', '#488359', '#658f46', '#497f49', '#689351']

function ObjectPlan({ item: a, newWork = false }: { item: Item; newWork?: boolean }) {
  if (a.kind === 'tree')
    return (
      <g transform={`translate(${a.x} ${a.y}) scale(${a.w / 2})`}>
        <circle
          r="1"
          fill="#225d45"
          stroke={newWork ? '#ffcf65' : '#315f40'}
          strokeWidth={newWork ? 0.12 : 0.025}
        />
        {Array.from({ length: 12 }, (_, i) => (
          <circle
            key={i}
            cx={Math.cos(i * 1.9) * 0.55}
            cy={Math.sin(i * 1.9) * 0.55}
            r={0.38 + (i % 3) * 0.026}
            fill={green[(i + a.id) % 5]}
          />
        ))}
        <circle r=".56" fill="#79a94f" />
        <circle r=".38" cx="-.16" cy="-.23" fill="#9dbe66" />
        {newWork && <circle r=".16" fill="#ffe9a9" />}
      </g>
    )
  const { x, y, width: w, height: h } = box(a)
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      {a.kind === 'canopy' ? (
        <>
          <rect
            width={w}
            height={h}
            fill={newWork ? '#f9c258' : '#e8e0bd'}
            stroke="#805b30"
            strokeWidth=".16"
          />
          <path d={`M0 0L${w / 2} ${h / 2}L${w} 0Z`} fill="#fff1ba" />
          <path d={`M0 ${h}L${w / 2} ${h / 2}L${w} ${h}Z`} fill="#d79638" />
          <path d={`M0 0L${w} ${h}M${w} 0L0 ${h}`} stroke="#fff5cd" strokeWidth=".14" />
        </>
      ) : (
        <>
          <rect width={w} height={h} fill="#a29b89" stroke="#767b71" strokeWidth=".25" />
          <rect
            x=".24"
            y=".24"
            width={Math.max(0, w - 0.48)}
            height={Math.max(0, h - 0.48)}
            fill="#e6dfce"
          />
          {w > 4 && h > 3 && (
            <>
              <rect
                x=".77"
                y=".77"
                width={w - 1.54}
                height={h - 1.54}
                fill="#cccbc0"
                stroke="#b7b8ad"
                strokeWidth=".12"
              />
              {Array.from({ length: Math.min(11, Math.floor((w - 1) / 2.55)) }, (_, i) => (
                <g key={i} transform={`translate(${1.1 + i * 2.55} 1.2)`}>
                  <rect width="2.3" height="1.5" fill="#526877" />
                  <path d="M.75 0V1.5M1.5 0V1.5M0 .75H2.3" stroke="#91a4b2" strokeWidth=".08" />
                </g>
              ))}
              {h > 5 && (
                <rect
                  x={w - 3.1}
                  y={h - 2.7}
                  width="1.73"
                  height="1.5"
                  fill="#ecebe0"
                  stroke="#9d9f99"
                  strokeWidth=".12"
                />
              )}
            </>
          )}
        </>
      )}
    </g>
  )
}
function Campus() {
  return (
    <>
      <path d="M9 0H76V44H62V54H9Z" fill="#dfd6ba" />
      <path
        d="M10 13H75M20 13V46H63M47 13V46M63 30V54"
        fill="none"
        stroke="#f5edda"
        strokeWidth="2.1"
      />
      <rect x="21" y="14" width="26" height="22" fill="#bd8666" rx=".4" />
      <g fill="none" stroke="#f5dfc3" strokeWidth=".15">
        <rect x="22.5" y="15.5" width="23" height="19" />
        <path d="M34 15.5V34.5 M22.5 21H27V29H22.5 M45.5 21H41V29H45.5" />
        <circle cx="34" cy="25" r="2.6" />
        <circle cx="26" cy="25" r="1.35" />
        <circle cx="42" cy="25" r="1.35" />
      </g>
      <rect x="49" y="14" width="24" height="16" rx="1" fill="#c9b998" />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} stroke="#ac9270" strokeWidth=".42">
          <path d={`M${51 + i * 3.25} 17v9`} strokeWidth="1.1" />
          <path d={`M${50 + i * 3.25} 17v9 M${52 + i * 3.25} 17v9`} />
        </g>
      ))}
      <path d="M0 51H84" stroke="#7d8883" strokeWidth="5" />
      <path d="M0 51H84" stroke="#eeeacb" strokeWidth=".18" strokeDasharray="2.5 1.7" />
      <path d="M47 49.5H62" stroke="#fff8df" strokeDasharray=".52 .45" strokeWidth="1.5" />
    </>
  )
}
export function ImpactMap({
  study,
  grown,
  minute,
  cut = 0,
  showNames = true,
  numbered = false,
  clearances = false,
}: {
  study: StudyFile
  grown: Item[]
  minute: number
  cut?: number
  showNames?: boolean
  numbered?: boolean
  clearances?: boolean
}) {
  const id = 'i' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const { items, site: s } = scaled(study)
  const sun = sunAt({ ...s, minute })
  const w = s.width,
    h = s.depth,
    u = w / 84
  const campus =
    study.project.source === 'grid' &&
    study.project.place === 'Bengaluru, India · Synthetic campus' &&
    w === 84 &&
    h === 54
  const paint = (add: boolean) => {
    const all = add ? [...items, ...grown] : items
    const polygons = [...contextShadows(s, sun), ...all.map((a) => shadow(a, sun, s))]
    return (
      <g>
        <rect width={w} height={h} fill={campus ? '#a7be87' : '#d6d8c6'} />
        {campus && <Campus />}
        <rect width={w} height={h} fill={`url(#${id}grid)`} />
        {s.blocks?.map((b, i) => (
          <polygon
            key={i}
            points={points(b.points.map((p) => ({ x: p.x + w / 2, y: p.y + h / 2 })))}
            fill="#b5b5aa"
            stroke="#f9f5e9"
            strokeWidth={u * 0.13}
          />
        ))}
        {items.map((a) => (
          <ObjectPlan key={a.id} item={a} />
        ))}
        <g fill="#102c40" opacity=".53">
          {polygons.map((ring, i) => (
            <polygon key={i} points={points(ring)} />
          ))}
        </g>
        {items
          .filter((a) => a.kind === 'building')
          .map((a) => (
            <ObjectPlan key={a.id} item={a} />
          ))}
        {campus && (
          <g
            pointerEvents="none"
            fontSize="1.15"
            fontWeight="700"
            letterSpacing=".13"
            textAnchor="middle"
            fill="#465759"
          >
            <text x="29" y="8.1">
              CLASSROOMS
            </text>
            <text transform="translate(14 30) rotate(-90)">LIBRARY</text>
            <text x="60" y="8.4">
              OFFICE
            </text>
            <text x="70" y="38.6">
              HALL
            </text>
          </g>
        )}
        {add && grown.map((a) => <ObjectPlan key={a.id} item={a} newWork />)}
        {clearances && (
          <g data-testid="protected-ground">
            {s.protectedAreas?.map((z, i) => (
              <rect
                key={i}
                {...box(z)}
                fill="#bb4930"
                fillOpacity=".22"
                stroke="#9f281a"
                strokeWidth={0.2 * u}
                strokeDasharray={u * 0.65}
              />
            ))}
          </g>
        )}
        {add &&
          (clearances || numbered) &&
          grown.flatMap((a) =>
            supports(a, study.settings.clear).map((pad, i) => (
              <rect
                key={a.id + 'pad' + i}
                {...box(pad)}
                stroke="white"
                strokeWidth={0.18 * u}
                fill="#07383a"
              />
            )),
          )}
        {!sun.light && <rect width={w} height={h} fill="#061b32" opacity=".68" />}
      </g>
    )
  }
  return (
    <svg
      className="iPlot"
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`North-up site plan. ${sun.light ? 'Sun ' + sun.elevation.toFixed(1) + ' degrees above horizon' : 'Night'}. ${grown.length} proposed additions.`}
    >
      <defs>
        <pattern id={id + 'grid'} patternUnits="userSpaceOnUse" width={u * 2} height={u * 2}>
          <path
            d={`M0 0H${u * 2}V${u * 2}`}
            fill="none"
            stroke="#344430"
            strokeWidth={u * 0.05}
            opacity=".26"
          />
        </pattern>
        <clipPath id={id + 'after'}>
          <rect x={(w * cut) / 100} width={w} height={h} />
        </clipPath>
      </defs>
      {cut > 0 && paint(false)}
      {cut < 100 && <g clipPath={`url(#${id}after)`}>{paint(true)}</g>}
      {zones(s).map((z, i) => (
        <g key={i}>
          <polygon
            points={points(corners(z))}
            fill="none"
            stroke="#fffde4"
            strokeWidth={0.24 * u}
            strokeDasharray={`${0.7 * u} ${u * 0.35}`}
          />
          {showNames && (
            <g transform={`translate(${z.x} ${Math.max(u * 1.55, z.y - z.d / 2)}) scale(${u})`}>
              <rect
                x={-Math.min(18, z.name.length * 0.72 + 4.5) / 2}
                y="-1.35"
                width={Math.min(18, z.name.length * 0.72 + 4.5)}
                height="2.7"
                rx=".65"
                fill="#123738"
              />
              <text fill="#fff" textAnchor="middle" y=".48" fontWeight="650" fontSize="1.31">
                {i + 1} · {z.name.slice(0, 16)}
              </text>
            </g>
          )}
        </g>
      ))}
      {numbered &&
        grown.map((a, i) => (
          <g key={a.id} transform={`translate(${a.x} ${a.y}) scale(${Math.min(w, h * 1.55) / 84})`}>
            <circle r="1.65" fill="#132f32" stroke="#ffdc81" strokeWidth=".26" />
            <text fill="white" dy=".56" textAnchor="middle" fontWeight="700" fontSize="1.65">
              {i + 1}
            </text>
          </g>
        ))}
      {cut > 0 && cut < 100 && (
        <path stroke="white" strokeWidth={0.42 * u} d={`M${(w * cut) / 100} 0V${h}`} />
      )}
    </svg>
  )
}
