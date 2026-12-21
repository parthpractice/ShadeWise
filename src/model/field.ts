import { displacement } from './geometry.ts'
import { inRange, sunAt, type Clock } from './solar.ts'
import { offsetOn } from './project.ts'
import type { Site } from './site.ts'
import { clock } from './brief.ts'

export type Observation = {
  date: string
  minute: number
  height: number
  length: number
  bearing: number
}
export function fieldCheck(s: Clock, input: Observation) {
  if (
    !inRange(input.height, 0.1, 100) ||
    !inRange(input.length, 0, 10000) ||
    !inRange(input.bearing, 0, 360)
  )
    throw Error('Check pole height, shadow length and compass bearing.')
  const zone = (s as Site).zoneId,
    offset = zone ? (offsetOn(input.date, zone) ?? s.offset) : s.offset
  const sun = sunAt({ ...s, date: input.date, minute: input.minute, offset })
  const v = displacement(sun, input.height)
  if (!v) throw Error('No direct sun at that local time. Choose a daylight observation.')
  const predicted = Math.hypot(v.x, v.y),
    direction = (sun.azimuth + 180) % 360
  return {
    ...input,
    offset,
    predicted,
    direction,
    error: Math.abs(predicted - input.length),
    angleError: Math.abs(((input.bearing - direction + 540) % 360) - 180),
  }
}
export type Checked = ReturnType<typeof fieldCheck>
export function observationCSV(data: Checked[], s: Clock) {
  return [
    'latitude,longitude,date,local_time,utc_offset,pole_m,observed_m,expected_m,absolute_error_m,observed_deg,expected_deg,absolute_error_deg',
    ...data.map((r) =>
      [
        s.lat,
        s.lon,
        r.date,
        clock(r.minute),
        r.offset,
        r.height,
        r.length,
        r.predicted.toFixed(3),
        r.error.toFixed(3),
        r.bearing,
        r.direction.toFixed(2),
        r.angleError.toFixed(2),
      ].join(','),
    ),
  ].join('\n')
}
