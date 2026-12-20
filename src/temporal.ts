import { region } from './model/geodesy.ts'
import { directory, bounded, unpack, type Range } from './model/raster.ts'
import { sampledHeight, type Patch } from './model/residential.ts'
import type { Block } from './model/site.ts'

const prefix = 'https://storage.googleapis.com/storage/v1/b/open-buildings-temporal-data/o/'
async function read(path: string, signal: AbortSignal, range?: Range) {
  const max = range?.size ?? 5400000
  if (range && (!Number.isSafeInteger(range.start) || range.start < 0 || max < 1 || max > 1100000))
    throw Error('Invalid range.')
  const r = await fetch(prefix + encodeURIComponent(path) + '?alt=media', {
    headers: range ? { Range: 'bytes=' + range.start + '-' + (range.start + max - 1) } : {},
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    signal,
  })
  if (r.status !== (range ? 206 : 200) || Number(r.headers.get('content-length')) > max) {
    await r.body?.cancel()
    throw Error('Height tiles unavailable.')
  }
  const data = await bounded(r.body, max)
  if (range && data.byteLength !== max) throw Error('Incomplete tile.')
  return data
}

type Source = {
  uris?: string[]
  affineTransform?: { translateX: number; translateY: number; scaleX: number; scaleY: number }
  dimensions?: { width: number; height: number }
}
export async function temporal(lat: number, lon: number, parent: AbortSignal) {
  const regionData = region(lat, lon)
  if (!regionData) return
  const { key, o, project } = regionData
  const signal = AbortSignal.any([parent, AbortSignal.timeout(17000)])
  const manifest = JSON.parse(new TextDecoder().decode(await read(key, signal)))
  const ss: Source[] = manifest?.tilesets?.[0]?.sources
  if (
    !Array.isArray(ss) ||
    ss.length > 16000 ||
    typeof manifest.uriPrefix !== 'string' ||
    manifest.bands?.[1]?.id !== 'building_height' ||
    manifest.bands?.[2]?.id !== 'building_presence'
  )
    return
  const candidates = []
  for (const s of ss) {
    const a = s?.affineTransform,
      d = s?.dimensions
    if (
      !a ||
      !d ||
      a.scaleX !== 0.5 ||
      a.scaleY !== -0.5 ||
      !Number.isFinite(a.translateX) ||
      !Number.isFinite(a.translateY) ||
      !Number.isInteger(d.width) ||
      !Number.isInteger(d.height) ||
      d.width < 1 ||
      d.width > 25000 ||
      d.height < 1 ||
      d.height > 25000
    )
      continue
    const x = o.x - a.translateX,
      y = a.translateY - o.y
    if (x < -260 || y < -260 || x > d.width / 2 + 260 || y > d.height / 2 + 260) continue
    const name = manifest.uriPrefix + s.uris?.[0]
    if (
      !/^gs:\/\/open-buildings-temporal-data\/v1\/geotiffs\/[a-f0-9]{1,12}_2023_06_30\/tile_[\w-]{1,32}\.tif$/.test(
        name,
      )
    )
      continue
    const path = name.slice('gs://open-buildings-temporal-data/'.length)
    for (
      let i = Math.max(0, Math.floor((x - 260) / 1024));
      i <= Math.floor((x + 260) / 1024) && i * 2048 < d.width;
      i++
    )
      for (
        let j = Math.max(0, Math.floor((y - 260) / 1024));
        j <= Math.floor((y + 260) / 1024) && j * 2048 < d.height;
        j++
      ) {
        const left = a.translateX + 1024 * i,
          top = a.translateY - 1024 * j
        candidates.push({
          i,
          j,
          d,
          path,
          left,
          top,
          distance: Math.hypot(left + 512 - o.x, top - 512 - o.y),
        })
      }
  }
  const dirs = new Map<string, Promise<ReturnType<typeof directory>>>()
  const patches: Patch[] = []
  const chosen = candidates
    .sort((a, b) => a.distance - b.distance || a.path.localeCompare(b.path))
    .slice(0, 6)
  const results = await Promise.allSettled(
    chosen.map(async ({ i, j, d, path, left, top }) => {
      if (!dirs.has(path))
        dirs.set(
          path,
          read(path, signal, { start: 0, size: 96000 }).then((buf) =>
            directory(buf, d.width, d.height),
          ),
        )
      const dir = await dirs.get(path)!
      const h = dir(i, j, 1),
        p = dir(i, j, 2)
      if (!h || !p) return
      const [heights, presence] = await Promise.all(
        [h, p].map((r) => read(path, signal, r).then(unpack)),
      )
      return {
        left,
        top,
        width: Math.min(512, Math.ceil(d.width / 4) - i * 512),
        depth: Math.min(512, Math.ceil(d.height / 4) - j * 512),
        heights,
        presence,
      }
    }),
  )
  for (const r of results) if (r.status === 'fulfilled' && r.value) patches.push(r.value)
  if (!patches.length) return
  return (b: Block) => sampledHeight(b, project, patches)
}
