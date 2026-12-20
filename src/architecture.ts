import * as T from 'three'
import { solids } from './model/landmarks.ts'
import { groundWidth, type Project } from './model/project.ts'
import type { Block } from './model/site.ts'

/** Deterministic surface samples. Glazing, joints and trim are illustrations, never inferred photos. */
function surface(style: number) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const g = c.getContext('2d')!
  let seed = 67 + style
  const noise = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const fill = (colour: string, x: number, y: number, w: number, h: number) => {
    g.fillStyle = colour
    g.fillRect(x, y, w, h)
  }
  if (style === 3) {
    fill('#999794', 0, 0, 512, 512)
    for (let y = 0; y < 16; y++)
      for (let x = -1; x < 7; x++) {
        const shade = 209 + Math.floor(noise() * 45)
        fill(
          'rgb(' + shade + ',' + shade + ',' + (shade - 3) + ')',
          (x + (y % 2) / 2) * 85.333 + 0.6,
          y * 32 + 0.7,
          84.25,
          30.9,
        )
      }
    for (let i = 0; i < 46000; i++)
      fill(noise() > 0.4 ? '#24190911' : '#ffffff55', noise() * 512, noise() * 512, 1.8, 1.4)
  } else {
    fill(style === 2 ? '#698590' : '#e7e3dc', 0, 0, 512, 512)
    const cols = style === 2 ? 7 : 4,
      width = 512 / cols
    for (let row = 0; row < 4; row++) {
      const y = row * 128
      if (style !== 2) fill('#737672', 0, y, 512, 5)
      for (let k = 0; k < cols; k++) {
        const inset = style === 2 ? 2 : style === 1 ? 17 : 25
        const x = k * width + inset,
          w = width - 2 * inset,
          h = style === 2 ? 111 : style === 1 ? 87 : 66,
          top = y + (style === 2 ? 6 : 18)
        fill('#373d41', x - 3, top - 3, w + 6, h + 6)
        const shade = g.createLinearGradient(x, top, x + 12, top + h)
        shade.addColorStop(0, noise() > 0.3 ? '#79929d' : '#b5af9d')
        shade.addColorStop(0.54, noise() > 0.5 ? '#547181' : '#708692')
        shade.addColorStop(1, noise() > 0.5 ? '#344554' : '#283b45')
        g.fillStyle = shade
        g.fillRect(x, top, w, h)
        if (noise() > 0.47) fill('#d0c9b07a', x, top, w, 10 + noise() * 46)
        if (style !== 2) fill('#42484a', x + w / 2 - 2, top, 4, h)
        fill('#2c3b4788', x, top, w, 6)
        fill('#ecf1ec88', x + 1, top, 2, h)
        if (style === 1) {
          fill('#47535aad', x - 7, top + 62, w + 14, 35)
          for (let r = 0; r < 9; r++) fill('#b7b8ac', x - 5 + (r * (w + 10)) / 8, top + 62, 1.5, 35)
          fill('#dad5ca', x - 8, top + 60, w + 16, 3)
        }
      }
      fill(style === 2 ? '#354f5d' : '#9b9a94', 0, y + 117, 512, 8)
      fill('#e8e4db', 0, y + 115, 512, 3)
      fill('#14263738', 0, y + 124, 512, 4)
    }
  }
  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 6
  return t
}

type Point = { x: number; y: number }
class Batch {
  pos: number[] = []
  uv: number[] = []
  col: number[] = []
  ids: number[] = []
  vertex(p: Point, h: number, u: number, v: number, tint: T.Color, id: number, ao = 1) {
    this.pos.push(p.x, h, p.y)
    this.uv.push(u, v)
    this.col.push(tint.r * ao, tint.g * ao, tint.b * ao)
    this.ids.push(id)
  }
  add(group: T.Group, tex: T.Texture | null, flat = false) {
    if (!this.pos.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3))
    g.computeVertexNormals()
    const opt = { map: tex, side: T.DoubleSide, vertexColors: true }
    const obj = new T.Mesh(g, flat ? new T.MeshBasicMaterial(opt) : new T.MeshLambertMaterial(opt))
    obj.userData.indices = this.ids
    obj.castShadow = obj.receiveShadow = !flat
    group.add(obj)
  }
}
// Surface relief shares the building's measured or estimated height envelope.
// The geometry is decorative. Numerical ground shadows use the recorded envelope.
function frontage(batch: Batch, b: Block, id: number, seed: number, tint: T.Color, levels: number) {
  const ring = b.points,
    base = b.base ?? 0
  const floor = (b.h - base) / levels
  if (floor < 2.1 || b.h - base < 3 || ring.length > 55 || Math.hypot(ring[0].x, ring[0].y) > 195)
    return
  const sign = Math.sign(
    ring.reduce((sum, a, i) => {
      const q = ring[(i + 1) % ring.length]
      return sum + a.x * q.y - q.x * a.y
    }, 0),
  )
  const trim = new T.Color(0xf5efe3).lerp(tint, 0.29)
  const dark = new T.Color([0x454539, 0x595650, 0x485963, 0x5a4840][seed % 4])
  const steel = new T.Color(0x555f63),
    slate = new T.Color(0x283842)
  const accent = new T.Color([0xaf7651, 0xa9b8ba, 0xb89270, 0x8f9285, 0xe8ceab, 0x926551][seed % 6])
  const walls = ring
    .map((p, i) => {
      const q = ring[(i + 1) % ring.length]
      return { p, q, len: Math.hypot(p.x - q.x, p.y - q.y), i }
    })
    .sort((a, b) => b.len - a.len)
  for (const [rank, { p, q, len, i }] of walls.entries()) {
    if (len < 2.6 || rank > 13 || batch.ids.length > 1150000) break
    const dx = (q.x - p.x) / len,
      dy = (q.y - p.y) / len
    const at = (u: number, d: number) => ({
      x: p.x + u * dx + d * dy * sign,
      y: p.y + u * dy - d * dx * sign,
    })
    // A slender extruded band with a lit top, shaded underside and closed returns.
    function band(
      x0: number,
      x1: number,
      inner: number,
      outer: number,
      z: number,
      height: number,
      color: T.Color,
    ) {
      const pts = [at(x0, inner), at(x1, inner), at(x1, outer), at(x0, outer)]
      function quad(a: number, b: number, c: number, d: number, ao: number) {
        for (const j of [a, b, c, a, c, d])
          batch.vertex(pts[j % 4], z + (j > 3 ? height : 0), 0, 0, color, id, ao)
      }
      quad(4, 5, 6, 7, 1)
      quad(0, 3, 2, 1, 0.53)
      quad(3, 7, 6, 2, 0.96)
      quad(0, 4, 7, 3, 0.8)
      quad(2, 6, 5, 1, 0.8)
    }
    const roof = b.h
    band(0, len, -0.19, 0.075, roof - 0.24, 0.24, trim)
    if (rank >= 5 || len < 4) continue
    band(0.05, len - 0.05, 0.01, 0.09, base, 0.3, dark)
    const count = Math.min(3, Math.max(1, Math.round(len / 8)))
    const width = len / count
    const balcony = (seed + i) % 4 !== 0 && len < 50
    const dz = Math.max(1, Math.ceil(levels / 12))
    for (let level = 1; level < levels; level += dz) {
      const z = base + level * floor
      band(0.03, len - 0.03, 0.005, 0.18, z - 0.1, 0.17, trim)
      if (rank > 2 || !balcony) continue
      for (let bay = 0; bay < count; bay++) {
        if ((seed + bay) % 3 === 0 && count > 1) continue
        const center = (bay + 0.5) * width,
          x0 = center - Math.min(2.55, width * 0.37),
          x1 = 2 * center - x0
        const depth = 0.64 + (seed % 4) * 0.11
        band(x0, x1, 0, depth, z - 0.17, 0.2, trim)
        band(
          x0 + 0.03,
          x1 - 0.03,
          depth - 0.09,
          depth - 0.025,
          z + 0.025,
          0.67,
          (seed + i) % 2 ? accent : slate,
        )
        band(x0, x1, depth - 0.11, depth, z + 0.83, 0.07, steel)
        for (const u of [x0 + 0.09, center, x1 - 0.09])
          band(u - 0.027, u + 0.027, depth - 0.1, depth - 0.025, z + 0.68, 0.17, steel)
      }
    }
    if (rank < 2 && len > 6) {
      const x = Math.min(0.24 * len, 2.2)
      band(x - 0.95, x + 0.95, 0.015, 0.11, base + 0.03, Math.min(floor * 0.79, 2.65), dark)
      band(x - 1.2, x + 1.2, 0, 0.69, base + Math.min(floor * 0.8, 2.7), 0.14, trim)
      if (seed % 3 !== 0)
        band(len - 0.58, len - 0.18, 0, 0.15, base + 0.1, roof - base - 0.32, accent)
    }
  }
}
export function massing(
  blocks: Block[],
  aerial: T.Texture | undefined,
  plan: boolean,
  satellite?: Project['satellite'],
  residential = false,
) {
  const group = new T.Group(),
    roof = new Batch(),
    relief = new Batch(),
    batches = [new Batch(), new Batch(), new Batch(), new Batch()]
  const white = new T.Color(0xffffff)
  const heritage = blocks.find((b) => b.landmark === 'qutb')
  function walls(
    id: number,
    base: Point[],
    top: Point[],
    low: number,
    h: number,
    tint: T.Color,
    style: number,
    floors: number,
  ) {
    const batch = batches[style]
    for (let i = 0; i < base.length; i++) {
      const j = (i + 1) % base.length,
        a = base[i],
        b = base[j],
        c = top[j],
        d = top[i]
      const edge = Math.hypot(a.x - b.x, a.y - b.y)
      const u = style === 3 ? edge / 7 : Math.max(1, Math.round(edge / 2.85)) / 4,
        v = style === 3 ? (h - low) / 7 : floors / 4
      const occlusion = low < 0.1 ? 0.63 : 0.95
      batch.vertex(a, low, 0, 0, tint, id, occlusion)
      batch.vertex(d, h, 0, v, tint, id)
      batch.vertex(c, h, u, v, tint, id)
      batch.vertex(c, h, u, v, tint, id)
      batch.vertex(b, low, u, 0, tint, id, occlusion)
      batch.vertex(a, low, 0, 0, tint, id, occlusion)
    }
  }
  for (const [id, b] of blocks.entries()) {
    if (b.landmark && !plan) {
      for (const part of solids(b)) {
        const colour = new T.Color(part.colour)
        walls(id, part.bottom, part.top, part.low, part.high, colour, 3, 0)
        // Both faces are needed for arch soffits and for oblique shadows.
        for (const [ring, h] of [
          [part.top, part.high],
          [part.bottom, part.low],
        ] as const) {
          for (let j = 1; j < ring.length - 1; j++)
            for (const i of h === part.low ? [0, j, j + 1] : [0, j + 1, j]) {
              const p = ring[i]
              batches[3].vertex(p, h, p.x / 7, p.y / 7, colour, id)
            }
        }
      }
      continue
    }
    const h = plan ? 0.04 : b.h,
      base = b.base ?? 0
    const seed = Math.floor(Math.abs(b.points[0].x * 311 + b.points[0].y * 717))
    if (!plan) {
      const colour = b.tint
        ? new T.Color(b.tint).lerp(white, 0.36)
        : new T.Color([0xf1e9dc, 0xece2ce, 0xf3f4f5, 0xdecbb2, 0xcfdbdf][seed % 5])
      const stone =
        heritage &&
        Math.hypot(b.points[0].x - heritage.points[0].x, b.points[0].y - heritage.points[0].y) < 110
      if (stone) colour.setHex(0xc79667)
      if (residential && !stone) {
        if (!b.tint)
          colour.setHex(
            [
              0xfff1df, 0xd7dcd9, 0xf6ceac, 0xdbddd8, 0xfdfaed, 0xd3bdae, 0xe4d0c1, 0xb3c6c8,
              0xffe9bc,
            ][seed % 9],
          )
        frontage(
          relief,
          b,
          id,
          seed,
          colour,
          b.floors ?? Math.max(1, Math.round((h - base) / 3.35)),
        )
      }
      const style = stone || h - base < 3 ? 3 : h > 45 && seed % 3 !== 1 ? 2 : seed % 2
      walls(
        id,
        b.points,
        b.points,
        base,
        h,
        colour,
        style,
        b.floors ?? Math.max(1, Math.round((h - base) / 3.35)),
      )
    }
    const pts = b.points.map((p) => new T.Vector2(p.x, p.y))
    const tint = aerial ? white : new T.Color(0xd6d9d7)
    for (const tri of T.ShapeUtils.triangulateShape(pts, []))
      for (const j of [...tri].reverse()) {
        const p = pts[j]
        const u = satellite ? 0.5 + p.x / satellite.span : 0.5 + (p.x - 25.15) / groundWidth
        const v = satellite ? 0.5 - p.y / satellite.depth : 0.5 - (p.y + 15.89) / groundWidth
        roof.vertex(p, residential && !plan && h - base > 3 ? h - 0.045 : h, u, v, tint, id)
      }
  }
  batches.forEach((b, i) => {
    if (b.pos.length) b.add(group, surface(i))
  })
  relief.add(group, null)
  roof.add(group, aerial ?? null, plan || !satellite)
  return group
}
