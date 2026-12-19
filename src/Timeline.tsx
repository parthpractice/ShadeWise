import { useEffect, useMemo } from 'react'
import { CalendarDays, Moon, Pause, Play, Sun } from 'lucide-react'
import { lightBands, type Sun as Solar } from './model/solar.ts'
import type { Site } from './model/site.ts'
export const clockText = (m: number) =>
  String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
export const localTime = (m: number) =>
  (Math.floor(m / 60) % 12 || 12) +
  ':' +
  String(m % 60).padStart(2, '0') +
  (m >= 720 ? ' PM' : ' AM')
export const offsetText = (v: number) => 'UTC' + (v < 0 ? '−' : '+') + clockText(Math.abs(v) * 60)
export function Timeline({
  site,
  sun,
  playing,
  play,
  jump,
  settings,
}: {
  site: Site
  sun: Solar
  playing: boolean
  play: (v: boolean) => void
  jump: (n: number) => void
  settings: () => void
}) {
  const { minute, lat, lon, date, offset } = site
  const bands = useMemo(
    () => lightBands({ lat, lon, date, offset, minute: 0 }),
    [lat, lon, date, offset],
  )
  useEffect(() => {
    if (!playing) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(
      () => jump((minute + (reduced ? 30 : 5)) % 1440),
      reduced ? 900 : 110,
    )
    return () => clearTimeout(timer)
  }, [minute, playing, jump])
  function manual(m: number) {
    play(false)
    jump(m)
  }
  return (
    <section aria-label="Sun timeline" className="timeline">
      <div className="timeHeading">
        <div className="timeReadout">
          <button
            className="play"
            aria-label={playing ? 'Pause day' : 'Play day'}
            onClick={() => play(!playing)}
          >
            {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          </button>
          <label className="timeInput">
            <span>{localTime(minute)}</span>
            <input
              type="time"
              aria-label="Local time"
              value={clockText(minute)}
              onChange={(e) => {
                if (e.target.value) {
                  const [h, m] = e.target.value.split(':').map(Number)
                  manual(h * 60 + m)
                }
              }}
            />
          </label>
        </div>
        <button className="date" title="Site settings and date" onClick={settings}>
          <CalendarDays />
          {new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
          })}
        </button>
        <div className="sunInfo">
          {sun.light ? (
            <>
              <Sun />
              <span>
                Elevation <b>{sun.elevation.toFixed(1)}°</b>
              </span>
              <span>
                Azimuth <b>{sun.azimuth.toFixed(1)}°</b>
              </span>
            </>
          ) : (
            <>
              <Moon />
              Nighttime
            </>
          )}
        </div>
      </div>
      <div className="slider">
        <div className="track">
          {bands.map(([a, b]) => (
            <span key={a} style={{ left: a / 14.4 + '%', width: (b - a) / 14.4 + '%' }} />
          ))}
        </div>
        <input
          type="range"
          min="0"
          max="1439"
          step="1"
          value={minute}
          aria-label="Time of day"
          aria-valuetext={localTime(minute)}
          onChange={(e) => manual(Number(e.target.value))}
        />
      </div>
      <div className="ticks">
        {['00:00', '03:00', '06:00', '09:00', 'Noon', '15:00', '18:00', '21:00', '23:59'].map(
          (label, i) => (
            <button key={i} aria-label={label} onClick={() => manual(i === 8 ? 1439 : i * 180)}>
              {label}
            </button>
          ),
        )}
      </div>
    </section>
  )
}
