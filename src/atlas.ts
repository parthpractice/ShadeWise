import {
  addresses,
  attribution,
  imageryZoom,
  queryText,
  windowAt,
  type Imagery,
} from './model/atlas.ts'

const options = (signal: AbortSignal) => ({
  signal,
  credentials: 'omit' as const,
  referrerPolicy: 'no-referrer' as const,
  redirect: 'error' as const,
  cache: 'no-store' as const,
})
async function smallJson(url: string, signal: AbortSignal, limit: number): Promise<unknown> {
  const r = await fetch(url, options(signal))
  if (!r.ok || Number(r.headers.get('content-length')) > limit) throw Error('Service unavailable.')
  const text = await r.text()
  if (text.length > limit) throw Error('Response too large.')
  return JSON.parse(text)
}
export async function lookupAddress(input: string, signal: AbortSignal) {
  const params = new URLSearchParams({ q: queryText(input), limit: '6', lang: 'en' })
  return addresses(await smallJson('https://photon.komoot.io/api/?' + params, signal, 100000))
}
const contributors = 'https://static.arcgis.com/attribution/World_Imagery'
const tileHost =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/'
async function mosaic(lat: number, lon: number, span: number, zoom: number, signal: AbortSignal) {
  const win = windowAt(lat, lon, span, zoom)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = Math.ceil(win.size)
  const g = canvas.getContext('2d')!
  // Assemble at integer tile boundaries to prevent hairline gaps. Crop once, at subpixel precision.
  const stage = document.createElement('canvas')
  const x0 = win.tiles[0].x,
    y0 = win.tiles[0].y
  stage.width = Math.ceil((win.size - x0) / 256) * 256
  stage.height = Math.ceil((win.size - y0) / 256) * 256
  const ctx = stage.getContext('2d')!
  const tasks = win.tiles.map(async ({ col, row, x, y }) => {
    const res = await fetch(
      tileHost + zoom + '/' + row + '/' + col + '?blankTile=false',
      options(signal),
    )
    if (
      !res.ok ||
      res.headers.get('blank-tile') === 'true' ||
      !/^image\/(jpeg|png)/i.test(res.headers.get('content-type') ?? '')
    )
      throw Error('Imagery unavailable.')
    const b = await res.blob()
    if (!b.size || b.size > 1500000) throw Error('Invalid tile.')
    const bitmap = await createImageBitmap(b)
    try {
      if (bitmap.width !== 256 || bitmap.height !== 256) throw Error('Unknown tile size.')
      ctx.drawImage(bitmap, Math.round(x - x0), Math.round(y - y0))
    } finally {
      bitmap.close()
    }
  })
  const results = await Promise.allSettled(tasks)
  signal.throwIfAborted()
  if (results.some((v) => v.status === 'rejected')) throw Error('Incomplete satellite coverage.')
  g.drawImage(stage, -x0, -y0, win.size, win.size, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.96)
}
/** On-screen only. Never persist the imagery in project revisions or exports. */
export async function imagery(lat: number, lon: number, signal: AbortSignal): Promise<Imagery> {
  if (Math.abs(lat) > 85) throw Error('Outside imagery bounds.')
  const span = 410
  const credits = smallJson(contributors, signal, 3000000).catch(() => null)
  const start = imageryZoom(lat, span)
  for (let zoom = start; zoom >= start - 2; zoom--) {
    try {
      const image = await mosaic(lat, lon, span, zoom, signal)
      const credit = attribution(await credits, lat, lon, span, zoom)
      signal.throwIfAborted()
      return { image, span, depth: span, credit, zoom }
    } catch {
      signal.throwIfAborted()
    }
  }
  throw Error('No complete image available.')
}
