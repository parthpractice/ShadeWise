import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import photo from './data/boston.jpg?inline'
import { groundWidth, type Project } from './model/project.ts'
import type { Block, Item, Site } from './model/site.ts'
import { contextShadows, type Polygon } from './model/geometry.ts'
import type { Sun } from './model/solar.ts'

export type View = { yaw: number; tilt: number; zoom: number; x: number; y: number }
export type Frame = View & { w: number; h: number; scale: number }
export const home: View = { yaw: -0.38, tilt: 0.66, zoom: 1, x: 0, y: 0 }
export function frame(v: View, s: Site, w: number, h: number): Frame {
  const size = Math.max(s.width, s.depth * 1.16)
  return { ...v, w, h, scale: Math.min(w / (size * 1.54), h / (size * 1.18)) * v.zoom }
}
/** Orthographic camera shared by WebGL, pointer picking, labels and fallback rendering. */
export function screen(f: Frame, x: number, z: number, y = 0) {
  const dx = x - f.x,
    dz = z - f.y,
    c = Math.cos(f.yaw),
    s = Math.sin(f.yaw)
  return {
    x: f.w / 2 + (c * dx - s * dz) * f.scale,
    y: f.h * 0.5 + ((s * dx + c * dz) * Math.cos(f.tilt) - y * Math.sin(f.tilt)) * f.scale,
  }
}
export function fromScreen(f: Frame, x: number, y: number) {
  const u = (x - f.w / 2) / f.scale,
    v = (y - f.h * 0.5) / f.scale / Math.cos(f.tilt),
    c = Math.cos(f.yaw),
    s = Math.sin(f.yaw)
  return { x: f.x + c * u + s * v, y: f.y - s * u + c * v }
}
export const groundFor = (p: Project) =>
  p.source === 'boston'
    ? { image: photo, span: groundWidth, depth: groundWidth, x: 25.15, y: -15.89 }
    : p.satellite
      ? { ...p.satellite, x: 0, y: 0 }
      : p.surface
        ? { ...p.surface, x: 0, y: 0 }
        : undefined

function texture(canvas: HTMLCanvasElement) {
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
function facade() {
  const cvs = document.createElement('canvas')
  cvs.width = 256
  cvs.height = 128
  const g = cvs.getContext('2d')!
  g.fillStyle = '#bdb8ac'
  g.fillRect(0, 0, 256, 128)
  for (let i = 0; i < 6; i++) {
    const x = i * 43 + 3
    g.fillStyle = '#706f6d'
    g.fillRect(x, 19, 38, 82)
    g.fillStyle = i % 3 ? '#505f65' : '#63737b'
    g.fillRect(x + 2, 23, 34, 72)
    g.fillStyle = '#8d9899'
    g.fillRect(x + 2, 55, 34, 2)
    g.fillStyle = '#d5d2c6'
    g.fillRect(x, 101, 39, 5)
  }
  g.fillStyle = '#777674'
  g.fillRect(0, 122, 256, 6)
  const map = texture(cvs)
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
function baseMesh(map: T.Texture | undefined, span: number, depth: number, x: number, y: number) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(span, depth),
    new T.MeshBasicMaterial({ map: map ?? null, color: map ? 0xffffff : 0x9aa69e }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(x, -0.065, y)
  return mesh
}
function massing(
  blocks: Block[],
  aerial: T.Texture | undefined,
  plan: boolean,
  satellite?: Project['satellite'],
) {
  const result = new T.Group()
  const wallPositions: number[] = [],
    wallUV: number[] = [],
    roofs: number[] = [],
    uv: number[] = []
  for (const b of blocks) {
    const pts = b.points.map((p) => new T.Vector2(p.x, p.y))
    const h = plan ? 0.04 : b.h
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        q = pts[(i + 1) % pts.length],
        w = a.distanceTo(q) / 8,
        v = h / 3.8
      wallPositions.push(
        a.x,
        0,
        a.y,
        a.x,
        h,
        a.y,
        q.x,
        h,
        q.y,
        q.x,
        h,
        q.y,
        q.x,
        0,
        q.y,
        a.x,
        0,
        a.y,
      )
      wallUV.push(0, 0, 0, v, w, v, w, v, w, 0, 0, 0)
    }
    for (const tri of T.ShapeUtils.triangulateShape(pts, []))
      for (const j of tri) {
        const p = pts[j]
        roofs.push(p.x, h, p.y)
        if (satellite) uv.push(0.5 + p.x / satellite.span, 0.5 - p.y / satellite.depth)
        else uv.push((p.x - 25.15) / groundWidth + 0.5, 0.5 - (p.y + 15.89) / groundWidth)
      }
  }
  const geometry = (pos: number[], tex: number[]) => {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
    geo.computeVertexNormals()
    return geo
  }
  if (wallPositions.length && !plan)
    result.add(
      new T.Mesh(
        geometry(wallPositions, wallUV),
        new T.MeshLambertMaterial({
          map: satellite ? null : facade(),
          side: T.DoubleSide,
          color: satellite ? 0xb6bab9 : 0xe1e1de,
        }),
      ),
    )
  if (roofs.length)
    result.add(
      new T.Mesh(
        geometry(roofs, uv),
        new T.MeshBasicMaterial({
          map: aerial ?? null,
          side: T.DoubleSide,
          color: aerial ? 0xf7f6f1 : 0xd6d9d7,
        }),
      ),
    )
  return result
}
function box(
  parent: T.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: number,
) {
  const obj = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color }))
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
function crown(a: Item) {
  const root = new T.Group(),
    r = a.w / 2
  let seed = 128 + a.id * 4649
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  const wood = new T.MeshLambertMaterial({ color: 0x674f3e })
  function limb(
    x: number,
    y: number,
    z: number,
    x2: number,
    y2: number,
    z2: number,
    width: number,
  ) {
    const v = new T.Vector3(x2 - x, y2 - y, z2 - z)
    const branch = new T.Mesh(new T.CylinderGeometry(width * 0.46, width, v.length(), 7), wood)
    branch.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
    branch.position.set((x + x2) / 2, (y + y2) / 2, (z + z2) / 2)
    root.add(branch)
  }
  limb(0, 0, 0, 0, a.h * 0.72, 0, r * 0.064)
  const green = [0x50783e, 0x547c47, 0x668344, 0x3c713f, 0x708742][a.id % 5]
  const leaves: T.BufferGeometry[] = []
  const common = new T.IcosahedronGeometry(1, 0)
  const bush = (x: number, y: number, z: number, size: number, tone: number) => {
    const g = common.clone()
    g.scale(size, size * 0.84, size)
    g.rotateY(rand() * 6)
    g.translate(x, y, z)
    const c = new T.Color(green).multiplyScalar(tone)
    const rgb = []
    for (let k = 0; k < g.attributes.position.count; k++) rgb.push(c.r, c.g, c.b)
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    leaves.push(g)
  }
  for (let i = 0; i < 21; i++) {
    const angle = i * 2.4,
      rad = r * 0.75 * Math.sqrt(i / 21),
      x = Math.cos(angle) * rad,
      z = Math.sin(angle) * rad
    const y = a.h * (0.86 - (0.18 * i) / 21) + r * (rand() - 0.5) * 0.24
    if (i % 3 === 0) limb(0, a.h * 0.37, 0, x, y, z, r * 0.029)
    bush(x, y, z, 0.32 * r, 0.61)
    for (let k = 0; k < 18; k++) {
      const u = rand() * Math.PI * 2,
        v = rand() * 2 - 1,
        d = r * (0.12 + 0.19 * rand()),
        size = r * (0.095 + rand() * 0.105)
      bush(
        x + Math.cos(u) * d * Math.sqrt(1 - v * v),
        y + d * v,
        z + Math.sin(u) * d * Math.sqrt(1 - v * v),
        size,
        (0.69 + rand() * 0.74) * (v * 0.19 + 1),
      )
    }
  }
  root.add(
    new T.Mesh(
      mergeGeometries(leaves),
      new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
    ),
  )
  common.dispose()
  leaves.forEach((g) => g.dispose())
  return root
}
function structure(a: Item, preview: boolean) {
  const { w, d, h } = a
  const root = new T.Group()
  if (a.kind === 'building') {
    const wall = box(root, w, h, d, 0, h / 2, 0, 0xf6f1de),
      map = facade()
    map.repeat.set(w / 8, h / 3.8)
    wall.material.map = map
    box(root, w + 0.1, 0.34, d + 0.1, 0, h, 0, 0xd1cdbf)
    box(root, w * 0.91, 0.12, d * 0.88, 0, h + 0.2, 0, 0xb0afaa)
    if (w > 4 && d > 3)
      for (let i = 0; i < 2; i++)
        box(root, w * 0.16, 0.48, d * 0.2, w * (0.1 + i * 0.22), h + 0.36, -d * 0.18, 0xf7f5ed)
  } else {
    const cols = Math.max(1, Math.round(w / 6))
    for (let j = 0; j <= cols; j++)
      for (const side of [-1, 1])
        box(root, 0.155, h, 0.155, w * (j / cols - 0.5), h / 2, side * d * 0.5, 0x283638)
    for (let i = 0; i < cols; i++) {
      const geo = new T.PlaneGeometry(w / cols, d, 12, 12)
      geo.rotateX(-Math.PI / 2)
      const pos = geo.attributes.position
      for (let j = 0; j < pos.count; j++)
        pos.setY(
          j,
          h +
            Math.min(0.95, h * 0.17) *
              Math.cos((pos.getX(j) * Math.PI * cols) / w) *
              Math.cos((pos.getZ(j) * Math.PI) / d),
        )
      geo.computeVertexNormals()
      const mesh = new T.Mesh(
        geo,
        new T.MeshStandardMaterial({
          color: preview ? 0xfdb839 : 0xfff8df,
          roughness: 0.9,
          side: T.DoubleSide,
        }),
      )
      mesh.position.x = w * ((i + 0.5) / cols - 0.5)
      root.add(mesh)
      for (const side of [-1, 1])
        box(root, w / cols, 0.14, 0.13, mesh.position.x, h - 0.1, d * 0.5 * side, 0x445453)
    }
  }
  return root
}
function disposeGroup(group: T.Object3D, preserve?: T.Texture) {
  group.traverse((child) => {
    if (child instanceof T.Mesh || child instanceof T.Line) {
      child.geometry.dispose()
      if (child.material.map && child.material.map !== preserve) child.material.map.dispose()
      child.material.dispose()
    }
  })
  group.clear()
}

export class Viewport {
  renderer: T.WebGLRenderer
  scene = new T.Scene()
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 6500)
  sun = new T.DirectionalLight(0xfff2d4, 2)
  sky = new T.HemisphereLight(0xf5faff, 0x998d7a, 1.5)
  ground = new T.Group()
  models = new T.Group()
  context = new T.Group()
  shade = new T.Group()
  shadePaint = document.createElement('canvas')
  shadeMap: T.CanvasTexture
  map?: T.Texture
  modelCache = new Map<number, { node: T.Group; key: string }>()
  project?: Project
  plan = false
  contextOn = true
  lastFrame?: Frame
  finished = false
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      preserveDrawingBuffer: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65))
    this.scene.background = new T.Color('#3a4549')
    this.scene.add(this.sky, this.sun, this.ground, this.models, this.context, this.shade)
    this.shadePaint.width = this.shadePaint.height = 1024
    this.shadeMap = texture(this.shadePaint)
    this.shadeMap.generateMipmaps = false
    this.shadeMap.minFilter = T.LinearFilter
    const mat = new T.MeshBasicMaterial({
      map: this.shadeMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.64,
    })
    const shadow = new T.Mesh(new T.PlaneGeometry(1, 1), mat)
    shadow.rotation.x = -Math.PI / 2
    this.shade.add(shadow)
  }
  rebuildContext() {
    disposeGroup(this.context, this.map)
    if (this.project && this.contextOn)
      this.context.add(
        massing(
          this.project.site.blocks ?? [],
          this.project.source === 'boston' || this.project.satellite ? this.map : undefined,
          this.plan,
          this.project.satellite,
        ),
      )
  }
  update(
    p: Project,
    items: Item[],
    shapes: Polygon[],
    sun: Sun,
    preview: Item | undefined,
    flat: boolean,
    contextOn: boolean,
    shadeEnabled: boolean,
    heat?: { w: number; h: number; cells: Uint8Array; samples: number },
  ) {
    const s = p.site,
      prev = this.project
    const reset =
      !prev ||
      p.source !== prev.source ||
      p.surface !== prev.surface ||
      p.satellite !== prev.satellite
    this.project = p
    if (reset) {
      disposeGroup(this.ground)
      this.map = undefined
      const grid = document.createElement('canvas')
      grid.width = grid.height = 256
      const c = grid.getContext('2d')!
      c.fillStyle = '#475456'
      c.fillRect(0, 0, 256, 256)
      c.strokeStyle = '#637174'
      c.lineWidth = 2
      c.strokeRect(0, 0, 256, 256)
      for (let i = 1; i < 5; i++) {
        c.lineWidth = 0.5
        c.strokeRect(i * 51.2, 0, 0.1, 256)
        c.strokeRect(0, i * 51.2, 256, 0.1)
      }
      const t = texture(grid)
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.repeat.set(300, 300)
      const g = baseMesh(t, 3000, 3000, 0, 0)
      g.position.y = -0.16
      this.ground.add(g)
      const data = groundFor(p)
      if (data) {
        this.map = new T.TextureLoader().load(data.image, () => {
          if (!this.finished && this.lastFrame) this.draw(this.lastFrame)
        })
        this.map.colorSpace = T.SRGBColorSpace
        this.map.anisotropy = 8
        this.ground.add(baseMesh(this.map, data.span, data.depth, data.x, data.y))
      }
    }
    if (
      reset ||
      s.blocks !== prev?.site.blocks ||
      flat !== this.plan ||
      contextOn !== this.contextOn
    ) {
      this.plan = flat
      this.contextOn = contextOn
      this.rebuildContext()
    }
    const all = preview ? [...items, preview] : items
    for (const [id, { node }] of this.modelCache)
      if (!all.some((a) => a.id === id)) {
        this.models.remove(node)
        disposeGroup(node)
        this.modelCache.delete(id)
      }
    for (const a of all) {
      const key = [a.kind, a.w, a.d, a.h, a === preview].join('/')
      let entry = this.modelCache.get(a.id)
      if (entry?.key !== key) {
        if (entry) {
          this.models.remove(entry.node)
          disposeGroup(entry.node)
        }
        const node = a.kind === 'tree' ? crown(a) : structure(a, a === preview)
        entry = { key, node }
        node.userData.id = a.id
        this.models.add(node)
        this.modelCache.set(a.id, entry)
      }
      entry.node.position.set(a.x - s.width / 2, 0, a.y - s.depth / 2)
    }
    // Extend visual shadows into the neighbourhood. Numerical coverage remains clipped to the site.
    const span = p.satellite && !heat ? p.satellite.span : 0
    const width = span || s.width,
      depth = span || s.depth
    this.shade.children[0].scale.set(width, depth, 1)
    const ctx = this.shadePaint.getContext('2d')!
    ctx.clearRect(0, 0, 1024, 1024)
    ctx.fillStyle = '#09243a'
    const paint = (poly: Polygon, dx: number, dy: number) => {
      ctx.beginPath()
      for (const pt of poly) ctx.lineTo(((pt.x + dx) / width) * 1024, ((pt.y + dy) / depth) * 1024)
      ctx.closePath()
      ctx.fill()
    }
    if (span && contextOn && shadeEnabled && sun.light) {
      for (const poly of contextShadows({ ...s, width, depth }, sun)) paint(poly, 0, 0)
    }
    for (const poly of shapes) paint(poly, (width - s.width) / 2, (depth - s.depth) / 2)
    if (heat && heat.samples) {
      const palette = ['#f1a449', '#f5df9d', '#8dd9be', '#218c86', '#123854']
      const small = document.createElement('canvas')
      small.width = heat.w
      small.height = heat.h
      const g = small.getContext('2d')!
      for (let i = 0; i < heat.cells.length; i++) {
        g.fillStyle = palette[Math.round((4 * heat.cells[i]) / heat.samples)]
        g.fillRect(i % heat.w, Math.floor(i / heat.w), 1, 1)
      }
      ctx.drawImage(small, 0, 0, 1024, 1024)
    }
    this.shadeMap.needsUpdate = true
    this.sun.position.set(sun.east, Math.max(0.15, sun.up), -sun.north)
    this.sun.intensity = sun.light ? 2.3 : 0
    this.sky.intensity = sun.light ? 1.74 : 0.74
  }
  draw(f: Frame) {
    if (this.lastFrame?.w !== f.w || this.lastFrame?.h !== f.h)
      this.renderer.setSize(f.w, f.h, false)
    this.lastFrame = f
    const cam = this.camera
    cam.left = -f.w / 2 / f.scale
    cam.right = -cam.left
    cam.top = f.h / 2 / f.scale
    cam.bottom = -cam.top
    const u = Math.sin(f.yaw),
      v = Math.cos(f.yaw),
      d = Math.sin(f.tilt) * 2300
    cam.position.set(f.x + u * d, Math.cos(f.tilt) * 2300, f.y + v * d)
    cam.up.set(-u * Math.cos(f.tilt), Math.sin(f.tilt), -v * Math.cos(f.tilt))
    cam.lookAt(f.x, 0, f.y)
    cam.updateProjectionMatrix()
    this.renderer.render(this.scene, cam)
  }
  hit(x: number, y: number, f: Frame) {
    const ray = new T.Raycaster()
    ray.setFromCamera(new T.Vector2((x / f.w) * 2 - 1, 1 - (y / f.h) * 2), this.camera)
    const result = ray.intersectObjects(this.models.children, true)[0]
    let obj: T.Object3D | undefined = result?.object
    while (obj && obj.parent !== this.models) obj = obj.parent ?? undefined
    return obj?.userData.id as number | undefined
  }
  dispose() {
    this.finished = true
    disposeGroup(this.scene)
    this.modelCache.clear()
    this.renderer.dispose()
  }
}
