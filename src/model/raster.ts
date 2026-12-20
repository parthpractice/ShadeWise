/** Narrow reader for the little-endian, separate-band Google Temporal V1 GeoTIFF.
 * Select only the 2 m overview. A 512-pixel block spans 1024 m. Fail closed on format changes. */
export type Range = { start: number; size: number }
export function directory(bytes: ArrayBuffer, width: number, height: number) {
  const v = new DataView(bytes)
  const u16 = (i: number) => v.getUint16(i, true),
    u32 = (i: number) => v.getUint32(i, true)
  if (u16(0) !== 0x4949 || u16(2) !== 42) throw Error('Unrecognized height raster.')
  let p = u32(4)
  for (let level = 0; level < 18 && p; level++) {
    const count = u16(p)
    if (count > 64) break
    const tags = new Map<number, number>()
    for (let j = 0; j < count; j++) {
      const k = p + 2 + j * 12
      tags.set(u16(k), u32(k + 8))
    }
    const w = tags.get(256),
      h = tags.get(257)
    if (
      w === Math.ceil(width / 4) &&
      h === Math.ceil(height / 4) &&
      tags.get(259) === 8 &&
      tags.get(284) === 2 &&
      tags.get(317) === 3 &&
      tags.get(277) === 3 &&
      tags.get(322) === 512 &&
      tags.get(323) === 512
    ) {
      const nx = Math.ceil(w / 512),
        ny = Math.ceil(h / 512)
      return (x: number, y: number, band: 1 | 2): Range | undefined => {
        if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x >= nx || y < 0 || y >= ny)
          return
        const index = 4 * (nx * ny * band + nx * y + x)
        const start = u32(tags.get(324)! + index),
          size = u32(tags.get(325)! + index)
        if (start > 0 && size > 0 && size <= 1100000 && start + size < 4294967296)
          return { start, size }
      }
    }
    p = u32(p + 2 + count * 12)
  }
  throw Error('Unsupported height overview.')
}
export async function bounded(body: ReadableStream<Uint8Array> | null, max: number) {
  if (!body) throw Error('Missing height data.')
  const reader = body.getReader(),
    buf = new Uint8Array(max)
  let off = 0
  try {
    while (true) {
      const r = await reader.read()
      if (r.done) break
      if (off + r.value.length > max) {
        await reader.cancel()
        throw Error('Oversized height data.')
      }
      buf.set(r.value, off)
      off += r.value.length
    }
  } finally {
    reader.releaseLock()
  }
  return buf.buffer.slice(0, off)
}
export async function unpack(buf: ArrayBuffer) {
  const n = 512,
    raw = new Uint8Array(
      await bounded(
        new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate')),
        4 * n * n,
      ),
    )
  if (raw.length !== 4 * n * n) throw Error('Incomplete height data.')
  const floats = new Float32Array(n * n),
    bits = new Uint32Array(floats.buffer)
  for (let y = 0; y < n; y++) {
    const k = y * n * 4
    // TIFF predictor 3 differences continue across byte planes within each row.
    for (let i = k + 1; i < k + 4 * n; i++) raw[i] += raw[i - 1]
    for (let x = 0; x < n; x++) {
      const i = k + x
      bits[y * n + x] = (raw[i] << 24) | (raw[i + n] << 16) | (raw[i + 2 * n] << 8) | raw[i + 3 * n]
    }
  }
  return floats
}
