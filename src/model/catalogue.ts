import raw from '../data/cities.tsv?raw'
import { offsetOn } from './project.ts'
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
const countries = new Intl.DisplayNames(['en'], { type: 'region' })
export const catalogue = raw
  .trim()
  .split('\n')
  .map((line) => {
    const [name, ascii, code, lat, lon, zoneId] = line.split('\t')
    const country = countries.of(code) || code
    return {
      name,
      country,
      code,
      lat: Number(lat),
      lon: Number(lon),
      zoneId,
      search: fold(name + ' ' + ascii + ' ' + country + ' ' + code),
    }
  })
export function findCities(query: string) {
  const q = fold(query)
    .replace(/^bangalore/, 'bengaluru')
    .replace(/^bombay/, 'mumbai')
    .replace(/^calcutta/, 'kolkata')
  if (!q) return []
  const tokens = q.split(/[ ,]+/).filter(Boolean)
  const results = catalogue.filter((c) => tokens.every((t) => c.search.includes(t)))
  return [
    ...results.filter((c) => c.search.startsWith(tokens[0])),
    ...results.filter((c) => !c.search.startsWith(tokens[0])),
  ].slice(0, 9)
}
export function nearest(lat: number, lon: number, date: string) {
  let distance = Infinity,
    nearest = catalogue[0]
  for (const city of catalogue) {
    const d =
      (lat - city.lat) ** 2 +
      ((((lon - city.lon + 540) % 360) - 180) * Math.cos((lat * Math.PI) / 180)) ** 2
    if (d < distance) {
      distance = d
      nearest = city
    }
  }
  return { zoneId: nearest.zoneId, offset: offsetOn(date, nearest.zoneId) ?? 0 }
}
