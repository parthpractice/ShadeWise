import { monuments, withLandmarks } from './landmarks.ts'
import { plaza, type Project } from './project.ts'
import { sunAt } from './solar.ts'
import { displacement, measure } from './geometry.ts'

export function delhi(minute = 540): Project {
  const { lat, lon, name } = monuments.qutb
  return {
    title: name,
    place: 'New Delhi, India · Simplified monument',
    source: 'grid',
    version: 2,
    proposal: [],
    baseline: [],
    site: {
      lat,
      lon,
      offset: 5.5,
      zoneId: 'Asia/Kolkata',
      date: '2026-04-15',
      minute,
      width: 200,
      depth: 200,
      blocks: withLandmarks([], lat, lon),
      regions: [{ name: 'Visitor area · illustrative', x: 68, y: 82, w: 24, d: 20 }],
    },
  }
}
export function referenceScenes() {
  const reference = plaza()
  const base = measure(reference.baseline, sunAt(reference.site), reference.site)
  const plan = measure(reference.proposal, sunAt(reference.site), reference.site)
  const lengths = [540, 750, 960].map((minute) => {
    const { site } = delhi(minute)
    const v = displacement(sunAt(site), monuments.qutb.h)
    return v ? Math.hypot(v.x, v.y) : null
  })
  return { reference, base, plan, lengths }
}
