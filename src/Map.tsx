import { memo, useRef, type PointerEvent } from 'react'
import { MapPin, Moon, Move, Scan, Shrink } from 'lucide-react'
import { fit, names, round, zones, type Item, type Site } from './model/site.ts'
import type { Polygon } from './model/geometry.ts'

type Props = {
  site: Site
  items: Item[]
  polygons: Polygon[]
  editable: boolean
  light: boolean
  move: (a: Item) => void
  edit: (id: number) => void
  preview?: Item
  expand: () => void
  expanded: boolean
}
function Tree({ id }: { id: number }) {
  const palette = [
    ['#39744b', '#599450', '#76ad59', '#9ac66f', '#c8df89'],
    ['#32755a', '#498b5d', '#60a56a', '#8bbf76', '#beda88'],
    ['#457e45', '#679e50', '#88b454', '#a6cb6d', '#d1e98c'],
  ][id % 3]
  return (
    <g transform={'rotate(' + ((id * 131) % 360) + ')'}>
      <circle r=".98" fill={palette[0]} />
      {Array.from({ length: 11 }, (_, i) => {
        const t = (i * 2 * Math.PI) / 11
        const r = 0.34 + Math.sin(i * 38 + id) * 0.055
        return (
          <circle
            key={i}
            cx={0.67 * Math.cos(t)}
            cy={0.67 * Math.sin(t)}
            r={r}
            fill={palette[1]}
            stroke={palette[0]}
            strokeWidth=".035"
          />
        )
      })}
      <circle r=".89" fill={palette[1]} />
      {Array.from({ length: 9 }, (_, i) => {
        const t = (i * 2 * Math.PI) / 9
        return (
          <g
            key={i}
            transform={
              'translate(' + (0.52 * Math.cos(t) - 0.06) + ' ' + (0.52 * Math.sin(t) - 0.06) + ')'
            }
          >
            <circle r={0.35 + 0.06 * Math.cos(i * 11 + id)} fill={palette[2]} />
            <path d="M-.27 .02 Q-.21 -.32 .09 -.24 Q-.18 -.2 -.27 .02" fill={palette[3]} />
          </g>
        )
      })}
      <circle r=".51" fill={palette[2]} />
      <path
        d="M-.62 -.13Q-.65 -.43 -.35 -.44Q-.21 -.76 .1 -.52Q.42 -.55 .43 -.2Q.65 .01 .38 .13Q.24 .48 -.06 .32Q-.38 .5 -.49 .17Q-.73 .15 -.62 -.13"
        fill={palette[3]}
      />
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          transform={'rotate(' + i * 137 + ') translate(0 ' + (0.14 + (i % 6) * 0.112) + ')'}
          d="M-.05 .06Q-.09 -.04 .085 -.09Q.07 .06 -.05 .06"
          fill={i % 3 === 0 ? palette[1] : palette[4]}
          opacity=".72"
        />
      ))}
    </g>
  )
}
function Drawing({ a }: { a: Item }) {
  const { w, d } = a
  if (a.kind === 'tree')
    return (
      <g transform={'scale(' + w / 2 + ')'}>
        <Tree id={a.id} />
      </g>
    )
  const canopy = a.kind === 'canopy'
  return (
    <g transform={'translate(' + -w / 2 + ' ' + -d / 2 + ')'}>
      <rect
        width={w}
        height={d}
        rx=".15"
        fill={canopy ? '#479995' : '#b2815d'}
        stroke={canopy ? '#176c69' : '#976d4d'}
        strokeWidth=".11"
      />
      {canopy ? (
        <g>
          <path d={'M0 0H' + w + ' L' + w / 2 + ' ' + d / 2 + 'Z'} fill="#abded6" />
          <path d={'M0 0V' + d + ' L' + w / 2 + ' ' + d / 2 + 'Z'} fill="#70b6ae" />
          <path d={'M0 ' + d + 'H' + w + ' L' + w / 2 + ' ' + d / 2 + 'Z'} fill="#539e9d" />
          <path
            d={'M0 0L' + w + ' ' + d + 'M0 ' + d + 'L' + w + ' 0'}
            stroke="#e4f8ef"
            strokeWidth=".09"
          />
          {[0, w].map((x) =>
            [0, d].map((y) => (
              <circle
                key={x + '-' + y}
                cx={x}
                cy={y}
                r=".13"
                fill="#245450"
                stroke="white"
                strokeWidth=".055"
              />
            )),
          )}
        </g>
      ) : (
        <g>
          <rect x=".12" y=".12" width={w - 0.24} height={d - 0.24} rx=".13" fill="#dd995e" />
          <path
            d={'M.1 .1 H' + (w - 0.1) + 'L' + w * 0.76 + ' ' + d / 2 + 'H' + w * 0.24 + 'Z'}
            fill="#f1b87a"
          />
          <path
            d={
              'M.1 ' +
              (d - 0.1) +
              ' H' +
              (w - 0.1) +
              'L' +
              w * 0.76 +
              ' ' +
              d / 2 +
              'H' +
              w * 0.24 +
              'Z'
            }
            fill="#ce794d"
          />
          <path
            d={
              'M' +
              w * 0.24 +
              ' ' +
              d / 2 +
              'H' +
              w * 0.76 +
              'L' +
              (w - 0.1) +
              ' .1V' +
              (d - 0.1) +
              'L' +
              w * 0.76 +
              ' ' +
              d / 2 +
              ' M.1 .1L' +
              w * 0.24 +
              ' ' +
              d / 2 +
              'L.1 ' +
              (d - 0.1)
            }
            fill="#d28a51"
            stroke="#ae653d"
            strokeWidth=".105"
          />
          <rect width={w} height={d} fill="url(#tile)" rx=".15" />
          <path
            d={'M' + w * 0.24 + ' ' + d / 2 + 'H' + w * 0.76}
            stroke="#f6c48e"
            strokeWidth=".19"
            strokeLinecap="round"
          />
          {w > 7 &&
            d > 4 &&
            [0, 1].map((i) => (
              <g key={i} transform={'translate(' + (w * 0.25 + 1.7 * i) + ' ' + d * 0.19 + ')'}>
                <rect x=".12" y=".13" width="1.28" height=".86" rx=".08" fill="#ac6e45" />
                <rect
                  width="1.28"
                  height=".86"
                  rx=".08"
                  fill="#9ab4b4"
                  stroke="#fff1d9"
                  strokeWidth=".13"
                />
              </g>
            ))}
        </g>
      )}
    </g>
  )
}
function Bench({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ')'}
      fill="#bc8450"
      stroke="#996337"
      strokeWidth=".06"
    >
      <rect x="-1.3" y="-.55" width="2.6" height="1.1" rx=".13" fill="#e9b979" />
      <rect x="-1.12" y="-.98" width="2.24" height=".27" rx=".05" />
      <rect x="-1.12" y=".71" width="2.24" height=".27" rx=".05" />
    </g>
  )
}
const Ground = memo(function Ground({ width, depth }: { width: number; depth: number }) {
  return (
    <g transform={'scale(' + width / 48 + ' ' + depth / 30 + ')'}>
      <rect width="48" height="30" fill="#eae6cf" />
      <path
        d="M0 0H22.6V11.4Q22.6 14 20 14H0ZM24.1 0H48V18.8H34Q31.5 18.8 30.5 17.5H24.1ZM0 15.8H16Q18 15.8 19 17L21 18.2H28.6V30H0ZM30.4 20.4H48V30H30.4Z"
        fill="#d3e1ad"
      />
      <path d="M0 0H48V30H0Z" fill="url(#grass)" />
      <path
        d="M0 15H20Q23.4 15 23.4 11.2V0 M23.4 15Q23.4 19.65 28.5 19.65H48M29.45 19.65V30M9 14.5V11"
        stroke="#fcf4dd"
        fill="none"
        strokeWidth="1.45"
      />
      <path
        d="M2 13.35H15M17.15 1V9M1 17.15V28H6M32 1H42M46.75 10V18M31.3 28.85H42"
        fill="none"
        stroke="#a1bb78"
        strokeWidth=".62"
        strokeLinecap="round"
      />
      {[
        [3, 13.3],
        [4, 13.3],
        [5, 13.3],
        [6, 13.3],
        [12, 13.3],
        [13, 13.3],
        [14, 13.3],
        [1.15, 25],
        [1.15, 26],
        [1.15, 27],
        [1.15, 28],
        [2.15, 28.1],
        [3.15, 28.1],
        [4.15, 28.1],
        [39, 1.2],
        [38, 1.2],
        [37, 1.2],
        [36, 1.2],
        [46.6, 11],
        [46.6, 12],
        [46.6, 13],
        [46.6, 14],
        [46.6, 15],
        [46.6, 16],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r=".6" fill="#89a762" />
          <circle cx={x - 0.1} cy={y - 0.1} r=".48" fill={i % 3 ? '#abc978' : '#9bc064'} />
        </g>
      ))}
      <g transform="translate(31.68 10.65)">
        <rect x="-7.68" y="-6.9" width="15.36" height="13.8" rx=".43" fill="#e7b899" />
        <g stroke="#fff5d9" strokeWidth=".115" fill="none">
          <rect x="-7" y="-6.1" width="14" height="12.2" rx=".1" />
          <circle r="2.08" />
          <path d="M0 -6.1V6.1M-7 -2.3H-4V2.3H-7M7 -2.3H4V2.3H7M-7 -4.65A4.65 4.65 0 0 1 -7 4.65M7 -4.65A4.65 4.65 0 0 0 7 4.65" />
        </g>
      </g>
      <rect x="13.92" y="19.5" width="13.92" height="8.1" rx=".55" fill="#b9d58c" />
      <Bench x={17} y={25.7} />
      <Bench x={24.8} y={25.7} />
      <Bench x={24.8} y={21.35} />
      <g fill="#d6dcb0" stroke="#b6bf91" strokeWidth=".09">
        {Array.from({ length: 5 }, (_, i) => (
          <rect key={i} x={30.9 + i * 1.6} y="21.15" width="1.1" height=".7" rx=".08" />
        ))}
      </g>
    </g>
  )
})
export function SiteMap({
  site,
  items,
  polygons,
  editable,
  move,
  edit,
  light,
  preview,
  expand,
  expanded,
}: Props) {
  const ref = useRef<SVGSVGElement>(null)
  const drag = useRef<{ a: Item; x: number; y: number; moved: boolean } | null>(null)
  const { width: w, depth: d } = site
  const u = Math.max(w / 48, d / 30)
  const unit = Math.min(w / 48, d / 30)
  function point(e: PointerEvent) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(
      ref.current!.getScreenCTM()!.inverse(),
    )
  }
  const scale = w >= 40 ? 5 : w >= 24 ? 3 : 2
  return (
    <div className={'map ' + (!light ? 'night' : '')}>
      <svg
        className="plan"
        ref={ref}
        viewBox={[-3.8 * u, -2.15 * u, w + 7.6 * u, d + 4.3 * u].join(' ')}
        aria-label="Site plan, north up. Select an object to edit it."
        role="group"
      >
        <defs>
          <pattern id="tile" width=".42" height=".42" patternUnits="userSpaceOnUse">
            <path d="M0 0V.42" stroke="#8e4e33" opacity=".36" strokeWidth=".095" />
          </pattern>
          <pattern id="grass" width="2.9" height="2.7" patternUnits="userSpaceOnUse">
            <path
              d="M.5 .6l.12 .2 .14 -.25m1.1 1.1l.14 .2 .17 -.32"
              fill="none"
              stroke="#86a66c"
              opacity=".46"
              strokeWidth=".07"
            />
            <circle cx=".4" cy="2.15" r=".05" fill="#9db972" />
          </pattern>
          <clipPath id="lot">
            <rect width={w} height={d} rx={0.52 * unit} />
          </clipPath>
        </defs>
        <rect
          width={w}
          height={d}
          rx={0.52 * unit}
          fill="#fff"
          stroke="#fff"
          strokeWidth={0.5 * unit}
        />
        <g clipPath="url(#lot)">
          <Ground width={w} depth={d} />
          <g fill="#2b4353" opacity=".39" data-testid="shadows">
            {polygons.map((poly, i) => (
              <polygon key={i} points={poly.map((p) => p.x + ',' + p.y).join(' ')} />
            ))}
          </g>
          {zones(site).map((z) => (
            <rect
              key={z.name}
              x={z.x - z.w / 2}
              y={z.y - z.d / 2}
              width={z.w}
              height={z.d}
              fill="none"
              rx={unit * 0.45}
              stroke="#5d7152"
              strokeWidth={unit * 0.11}
              strokeDasharray={unit * 0.36 + ' ' + unit * 0.23}
            />
          ))}
        </g>
        <rect
          width={w}
          height={d}
          rx={0.52 * unit}
          stroke="#879c75"
          strokeWidth={0.1 * u}
          fill="none"
          pointerEvents="none"
        />
        {items.map((a) => (
          <g
            key={a.id}
            transform={'translate(' + a.x + ' ' + a.y + ')'}
            role={editable ? 'button' : 'img'}
            aria-label={names[a.kind] + ' ' + a.id}
            tabIndex={editable ? 0 : undefined}
            className={editable ? 'object' : ''}
            onPointerDown={(e) => {
              if (!editable || e.button !== 0) return
              const p = point(e)
              e.currentTarget.setPointerCapture(e.pointerId)
              drag.current = { a, x: p.x, y: p.y, moved: false }
            }}
            onPointerMove={(e) => {
              const start = drag.current
              if (!start || !e.currentTarget.hasPointerCapture(e.pointerId)) return
              const p = point(e),
                dx = p.x - start.x,
                dy = p.y - start.y
              if (!start.moved && Math.hypot(dx, dy) < 0.18 * u) return
              start.moved = true
              move(fit({ ...a, x: round(start.a.x + dx), y: round(start.a.y + dy) }, site))
            }}
            onPointerUp={(e) => {
              if (!editable || !drag.current) return
              if (!drag.current.moved) edit(a.id)
              e.currentTarget.releasePointerCapture(e.pointerId)
              drag.current = null
            }}
            onPointerCancel={() => {
              drag.current = null
            }}
            onKeyDown={(e) => {
              if (!editable) return
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                edit(a.id)
              }
              const offset: Record<string, number[]> = {
                ArrowLeft: [-1, 0],
                ArrowRight: [1, 0],
                ArrowUp: [0, -1],
                ArrowDown: [0, 1],
              }
              if (Object.hasOwn(offset, e.key)) {
                e.preventDefault()
                const [dx, dy] = offset[e.key]
                move(fit({ ...a, x: round(a.x + dx * 0.5), y: round(a.y + dy * 0.5) }, site))
              }
            }}
          >
            <title>{names[a.kind] + ' · ' + a.h + ' m high'}</title>
            <Drawing a={a} />
            <rect
              className="outline"
              x={-a.w / 2 - 0.22 * u}
              y={-a.d / 2 - 0.22 * u}
              width={a.w + 0.44 * u}
              height={a.d + 0.44 * u}
              rx={a.kind === 'tree' ? a.w : 0.32 * u}
              fill="transparent"
              strokeWidth={0.15 * u}
            />
          </g>
        ))}
        {preview && (
          <g transform={'translate(' + preview.x + ' ' + preview.y + ')'} pointerEvents="none">
            <Drawing a={preview} />
            <rect
              x="-3.25"
              y="-2.25"
              width="6.5"
              height="4.5"
              fill="none"
              stroke="#07463b"
              strokeWidth=".19"
              strokeDasharray=".38 .2"
            />
          </g>
        )}
        <g pointerEvents="none">
          {zones(site).map((z, i) => (
            <g key={z.name} transform={'translate(' + z.x + ' ' + z.y + ') scale(' + unit + ')'}>
              <g className="zoneTag">
                <rect
                  x="-4.25"
                  y="-.97"
                  width="8.5"
                  height="2.04"
                  rx="1.02"
                  fill="#354739"
                  opacity=".12"
                />
                <rect
                  x="-4.25"
                  y="-1.06"
                  width="8.5"
                  height="2"
                  rx="1"
                  fill="#fffcf4"
                  fillOpacity=".97"
                />
                <circle cx="-3.3" cy="-.06" r=".24" fill={i === 0 ? '#c16d3d' : '#6c9941'} />
                <text
                  x=".44"
                  y=".28"
                  fontSize=".93"
                  fontWeight="700"
                  fill="#213d33"
                  textAnchor="middle"
                >
                  {z.name}
                </text>
              </g>
            </g>
          ))}
        </g>
        {!light && (
          <rect
            width={w}
            height={d}
            rx={0.5 * unit}
            fill="#142945"
            opacity=".54"
            pointerEvents="none"
          />
        )}
        <g transform={'translate(0 ' + (d + 1.15 * u) + ')'} fill="#506359">
          <path
            d={'M0 ' + -0.35 * u + 'V0H' + scale + 'V' + -0.35 * u}
            stroke="#506359"
            strokeWidth={0.105 * u}
            fill="none"
          />
          <text x={scale + 0.5 * u} y={0.2 * u} fontSize={0.93 * u} fontWeight="600">
            {scale} m
          </text>
        </g>
      </svg>
      <div className="north" aria-label="North is up">
        <b>N</b>
        <svg viewBox="0 0 20 22" width="19">
          <path fill="#244939" d="M10 0L19 21L10 16 1 21Z" />
          <path fill="#92aa9d" d="M10 0L10 16 19 21Z" />
        </svg>
      </div>
      <button
        className="expand iconButton"
        onClick={expand}
        aria-label={expanded ? 'Exit large map' : 'Enlarge map'}
      >
        {expanded ? <Shrink /> : <Scan />}
      </button>
      {!light && (
        <div className="nightLabel">
          <Moon />
          Sun below horizon
        </div>
      )}
      <div className="mapHint">
        {editable ? (
          <>
            <Move /> Drag to move · Select to edit
          </>
        ) : (
          <>
            <MapPin /> Saved baseline
          </>
        )}
      </div>
    </div>
  )
}
