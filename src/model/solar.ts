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

/** NOAA solar calculator using Julian centuries. Evaluate annual terms at the UTC instant,
 * then derive the local solar hour angle. No refraction or terrain correction. */
export function sunAt(clock: Clock): Sun {
  if (!validClock(clock)) throw new RangeError('Check coordinates, date, time and UTC offset.')
  return atMinute(clock, clock.minute)
}

// Keep editable clocks integer-valued. Integrate each interval at its exact centre,
// including fractional minutes and the last interval before local midnight.
export function intervalSun(clock: Clock, minutes: number): Sun {
  if (
    !validClock(clock) ||
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    clock.minute + minutes > 1440
  )
    throw new RangeError('Invalid solar interval.')
  return atMinute(clock, clock.minute + minutes / 2)
}
function atMinute(clock: Clock, minute: number): Sun {
  const { date, offset, lat, lon } = clock
  const utc = Date.parse(date + 'T00:00:00Z') + (minute - offset * 60) * 60000
  // Julian centuries from J2000. NOAA's Meeus-based calculator, geometric sun centre.
  // No atmospheric refraction: project straight rays onto a level ground plane.
  const t = (utc / 86400000 - 10957.5) / 36525
  const longitude = ((280.46646 + t * (36000.76983 + 0.0003032 * t)) % 360) * rad
  const anomaly = (357.52911 + t * (35999.05029 - 0.0001537 * t)) * rad
  const ecc = 0.016708634 - t * (0.000042037 + 0.0000001267 * t)
  const centre =
    (1.914602 - t * (0.004817 + 0.000014 * t)) * sin(anomaly) +
    (0.019993 - 0.000101 * t) * sin(2 * anomaly) +
    0.000289 * sin(3 * anomaly)
  const omega = (125.04 - 1934.136 * t) * rad
  const apparent = longitude + (centre - 0.00569 - 0.00478 * sin(omega)) * rad
  const tilt =
    (23 +
      (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60 +
      0.00256 * cos(omega)) *
    rad
  const y = Math.tan(tilt / 2) ** 2
  const equation =
    (4 / rad) *
    (y * sin(2 * longitude) -
      2 * ecc * sin(anomaly) +
      4 * ecc * y * sin(anomaly) * cos(2 * longitude) -
      0.5 * y * y * sin(4 * longitude) -
      1.25 * ecc * ecc * sin(2 * anomaly))
  const d = Math.asin(sin(tilt) * sin(apparent))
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
