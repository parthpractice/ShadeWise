/** Local civil time with an explicit fixed offset, independent of the browser's time zone. */
export type Clock = { lat: number; lon: number; date: string; minute: number; offset: number }
export type Sun = {
  elevation: number
  azimuth: number
  light: boolean
  east: number
  north: number
  up: number
}
export const inRange = (n: number, lo: number, hi: number) =>
  Number.isFinite(n) && n >= lo && n <= hi
export function validDate(value: string) {
  if (!/^20\d\d-\d\d-\d\d$/.test(value)) return false
  const stamp = Date.parse(value + 'T00:00:00Z')
  return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0, 10) === value
}
export function validClock(c: Clock) {
  return (
    inRange(c.lat, -90, 90) &&
    inRange(c.lon, -180, 180) &&
    validDate(c.date) &&
    inRange(c.offset, -12, 14) &&
    Number.isInteger(c.offset * 4) &&
    inRange(c.minute, 0, 1439) &&
    Number.isInteger(c.minute)
  )
}
const rad = Math.PI / 180
const { sin, cos } = Math

/** NOAA fractional-year approximation. Evaluate annual terms at the UTC instant,
 * then derive the local solar hour angle. No refraction or terrain correction. */
export function sunAt(clock: Clock): Sun {
  if (!validClock(clock)) throw new RangeError('Check coordinates, date, time and UTC offset.')
  const { date, minute, offset, lat, lon } = clock
  const utc = Date.parse(date + 'T00:00:00Z') + (minute - offset * 60) * 60000
  const year = new Date(utc).getUTCFullYear()
  const start = Date.UTC(year, 0, 1)
  const g = (2 * Math.PI * (utc - start - 43200000)) / (Date.UTC(year + 1, 0, 1) - start)
  const equation =
    229.18 *
    (0.000075 +
      0.001868 * cos(g) -
      0.032077 * sin(g) -
      0.014615 * cos(2 * g) -
      0.040849 * sin(2 * g))
  const d =
    0.006918 -
    0.399912 * cos(g) +
    0.070257 * sin(g) -
    0.006758 * cos(2 * g) +
    0.000907 * sin(2 * g) -
    0.002697 * cos(3 * g) +
    0.00148 * sin(3 * g)
  const h = ((minute + equation + 4 * lon - 60 * offset) / 4 - 180) * rad
  const p = lat * rad
  const east = -cos(d) * sin(h)
  const north = cos(p) * sin(d) - sin(p) * cos(d) * cos(h)
  const up = sin(p) * sin(d) + cos(p) * cos(d) * cos(h)
  const elevation = Math.asin(Math.max(-1, Math.min(1, up))) / rad
  return {
    east,
    north,
    up,
    elevation,
    azimuth: (Math.atan2(east, north) / rad + 360) % 360,
    light: up > 1e-10,
  }
}

/** Daylight bands can wrap past local midnight. Also handles zero or 24 hours of light. */
export function lightBands(clock: Clock) {
  const bands: [number, number][] = []
  for (let i = 0; i < 1440; i += 10) {
    if (!sunAt({ ...clock, minute: i + 5 }).light) continue
    const previous = bands.at(-1)
    if (previous && previous[1] === i) previous[1] = i + 10
    else bands.push([i, i + 10])
  }
  return bands
}
