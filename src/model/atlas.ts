/** All addresses are untrusted public search results. Only return display fields and a point. */
export type Address = {
  lat: number
  lon: number
  name: string
  detail: string
  label: string
  type: string
  streetOnly: boolean
  houseNumber: string
}
export type Imagery = { image: string; span: number; depth: number; credit: string; zoom: number }
const clean = (v: unknown) =>
  typeof v === 'string'
    ? v
        .replace(/[\p{Cc}\p{Cf}]/gu, ' ')
        .trim()
        .replace(/\s+/g, ' ')
        .slice(0, 120)
    : ''
export function queryText(value: string) {
  const q = value.trim().replace(/\s+/g, ' ')
  if (q.length < 3 || q.length > 180 || /[\p{Cc}\p{Cf}]/u.test(q))
    throw Error('Check the search text.')
  return q
}
export function addresses(data: unknown): Address[] {
  const features = (data as { features?: unknown })?.features
  if (!Array.isArray(features)) throw Error('Invalid results.')
  const out: Address[] = []
  for (const f of features.slice(0, 12)) {
    if (f?.geometry?.type !== 'Point' || !Array.isArray(f.geometry.coordinates) || !f.properties)
      continue
    const [lon, lat] = f.geometry.coordinates
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
      continue
    const p = f.properties
    const street = [clean(p.housenumber), clean(p.street)].filter(Boolean).join(' ')
    const name = clean(p.name) || street || clean(p.locality) || clean(p.city)
    if (!name) continue
    const detail = [
      ...new Set([street, ...[p.district, p.city, p.state, p.postcode, p.country].map(clean)]),
    ]
      .filter((v) => v && v !== name)
      .join(', ')
      .slice(0, 190)
    const label = [name, detail].filter(Boolean).join(', ').slice(0, 140)
    if (out.some((a) => Math.abs(a.lat - lat) < 0.00001 && Math.abs(a.lon - lon) < 0.00001))
      continue
    const type = (clean(p.osm_value) || clean(p.type)).replaceAll('_', ' ')
    out.push({
      lat,
      lon,
      name,
      detail,
      label,
      type,
      streetOnly: p.type === 'street' || p.osm_key === 'highway',
      houseNumber: clean(p.housenumber),
    })
  }
  return out.slice(0, 6)
}

/** A location from a street or a result without the requested number is only a starting point. */
export function matchNotice(hit: Address, query: string) {
  if (hit.streetOnly)
    return 'Street match only. Verify the exact address and click the preview to move the centre.'
  const requested = query.match(/^\s*(?:no\.?\s*|#)?(\d+[a-z]?)(?=[\s,/-])/i)?.[1]
  if (requested && hit.houseNumber.toLowerCase() !== requested.toLowerCase())
    return 'House number unconfirmed. Check the map before opening.'
  return ''
}
/** Native Web Mercator pixels. Crop about a fractional pixel centre, wrapping only longitude. */
export function windowAt(lat: number, lon: number, span: number, zoom: number) {
  if (
    !Number.isFinite(lat) ||
    Math.abs(lat) > 85 ||
    !Number.isFinite(lon) ||
    Math.abs(lon) > 180 ||
    !Number.isFinite(span) ||
    span < 1 ||
    span > 620 ||
    !Number.isInteger(zoom) ||
    zoom < 12 ||
    zoom > 19
  )
    throw Error('Outside imagery bounds.')
  const n = 2 ** zoom,
    phi = (lat * Math.PI) / 180,
    m = (40075016.68557849 * Math.cos(phi)) / n
  const cx = (n * (lon + 180)) / 360,
    cy = (n * (1 - Math.asinh(Math.tan(phi)) / Math.PI)) / 2
  const size = span / m,
    left = cx - size / 2,
    top = cy - size / 2
  if (size > 3.001 || top < 0 || top + size > n) throw Error('Choose a lower zoom.')
  const tiles = []
  for (let y = Math.floor(top); y < Math.ceil(top + size); y++)
    for (let x = Math.floor(left); x < Math.ceil(left + size); x++)
      tiles.push({ col: (x + n) % n, row: y, x: (x - left) * 256, y: (y - top) * 256 })
  return { tiles, size: size * 256, metresPerPixel: m / 256 }
}
export function imageryZoom(lat: number, span: number) {
  return Math.max(
    12,
    Math.min(
      19,
      Math.floor(Math.log2((3 * 40075016.68557849 * Math.cos((lat * Math.PI) / 180)) / span)),
    ),
  )
}
export function attribution(data: unknown, lat: number, lon: number, span: number, zoom: number) {
  const list = (data as { contributors?: unknown })?.contributors
  const dy = span / 222640,
    dx = dy / Math.cos((lat * Math.PI) / 180)
  const names = new Set<string>(['Esri'])
  if (Array.isArray(list))
    for (const c of list.slice(0, 2000)) {
      const text = clean(c?.attribution)
      if (!text || !Array.isArray(c.coverageAreas)) continue
      for (const a of c.coverageAreas) {
        if (!a || !(a.zoomMin <= zoom && zoom <= a.zoomMax) || !Array.isArray(a.bbox)) continue
        const [south, west, north, east] = a.bbox
        if (
          south <= lat + dy &&
          north >= lat - dy &&
          [lon, lon - 360, lon + 360].some((x) => west <= x + dx && east >= x - dx)
        ) {
          names.add(text)
          break
        }
      }
    }
  return names.size > 1
    ? [...names].join(', ')
    : 'Esri, Vantor, Earthstar Geographics and the GIS User Community'
}
