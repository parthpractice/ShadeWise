import * as T from 'three'
import { TilesRenderer } from '3d-tiles-renderer/three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Sun } from './model/solar.ts'
import { creditsFor } from './model/credits.ts'

export type ViewAction = 'home' | 'overhead' | 'closer' | 'back' | 'east' | 'west' | 'tilt' | 'rise'
type Callbacks = {
  status: (text: string) => void
  credits: (text: string) => void
  visible: () => void
}
export function googleScene(
  canvas: HTMLCanvasElement,
  lat: number,
  lon: number,
  events: Callbacks,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: false,
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 1, 300000)
  scene.background = new T.Color(0xdae7eb)
  const controls = new OrbitControls(camera, canvas)
  controls.maxPolarAngle = Math.PI * 0.48
  controls.minDistance = 28
  controls.maxDistance = 16000
  controls.screenSpacePanning = false
  controls.enableDamping = false
  const tiles = new TilesRenderer(new URL('/atlas-api/root.json', location.origin).href)
  tiles.errorTarget = 20
  tiles.fetchOptions = {
    headers: { 'X-Atlas-View': '1' },
    credentials: 'omit',
    redirect: 'error',
    cache: 'no-store',
  }
  const draco = new DRACOLoader()
  draco.setDecoderPath('/draco/')
  draco.setWorkerLimit(2)
  tiles.manager.addHandler(
    /\.gl(?:tf|b)(?:\?|$)/i,
    new GLTFLoader(tiles.manager).setDRACOLoader(draco),
  )
  tiles.setCamera(camera)
  // Transform Earth-centred tiles to a local east/up/south display frame.
  const matrix = tiles.ellipsoid.getEastNorthUpFrame(
    T.MathUtils.degToRad(lat),
    T.MathUtils.degToRad(lon),
    0,
    new T.Matrix4(),
  )
  matrix.multiply(new T.Matrix4().makeRotationX(Math.PI / 2)).invert()
  tiles.group.matrixAutoUpdate = false
  tiles.group.matrix.copy(matrix)
  tiles.group.matrixWorldNeedsUpdate = true
  const light = new T.DirectionalLight(0xfff4d9, 2.2),
    sky = new T.HemisphereLight(0xffffff, 0xc6c3be, 1.85)
  light.castShadow = true
  light.shadow.mapSize.set(2048, 2048)
  Object.assign(light.shadow.camera, {
    left: -520,
    right: 520,
    top: 520,
    bottom: -520,
    near: 5,
    far: 8000,
  })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.normalBias = 0.45
  light.shadow.bias = -0.00012
  scene.add(tiles.group, light, light.target, sky)
  let alive = true,
    ready = false,
    dirty = true,
    sim = false,
    focus = true,
    settle = 0,
    lastCredits = '',
    raf = 0
  let sun: Sun | undefined
  const materials = new Map<
    T.Mesh,
    { original: T.Material | T.Material[]; lit: T.Material | T.Material[] }
  >()
  const credits = new Map<unknown, string>()
  const home = new T.Vector3()
  const lit = (material: T.Material) => {
    const source = material as T.MeshBasicMaterial
    return new T.MeshLambertMaterial({
      map: source.map ?? null,
      color: source.color ?? 0xffffff,
      side: T.DoubleSide,
      transparent: source.transparent,
      opacity: source.opacity,
      vertexColors: source.vertexColors,
    })
  }
  tiles.addEventListener('load-model', ({ scene: obj }) => {
    obj.traverse((o) => {
      if (!(o instanceof T.Mesh)) return
      const original = o.material,
        shaded = Array.isArray(original) ? original.map(lit) : lit(original)
      materials.set(o, { original, lit: shaded })
      if (sim) o.material = shaded
      o.castShadow = o.receiveShadow = true
    })
  })
  tiles.addEventListener('dispose-model', ({ scene: obj }) =>
    obj.traverse((o) => {
      if (!(o instanceof T.Mesh)) return
      const m = materials.get(o)
      if (m) {
        o.material = m.original
        for (const x of [m.lit].flat()) x.dispose()
        materials.delete(o)
      }
    }),
  )
  tiles.addEventListener('tile-visibility-change', ({ tile, visible }) => {
    if (!alive) return
    const data = tile as unknown as {
      engineData?: { metadata?: { asset?: { copyright?: string } } }
    }
    if (visible) credits.set(tile, data.engineData?.metadata?.asset?.copyright ?? '')
    else credits.delete(tile)
    dirty = true
    if (focus) settle = performance.now() + 250
    if (visible && !ready) {
      ready = true
      events.visible()
      events.status('')
    }
  })
  tiles.addEventListener('load-error', ({ tile }) => {
    if (!alive) return
    if (!tile || !ready)
      events.status(
        'Google could not open this view. Check Map Tiles API access, billing, quota and connectivity. Wait 15 seconds before retrying.',
      )
    else events.status('Some tiles could not load. Detail may be incomplete.')
  })
  const change = () => {
    dirty = true
  }
  controls.addEventListener('change', change)
  controls.addEventListener('start', () => {
    focus = false
  })
  const draw = () => {
    if (!alive) return
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    tiles.setResolutionFromRenderer(camera, renderer)
    dirty = true
  }
  const resize = new ResizeObserver(draw)
  resize.observe(canvas)
  draw()
  camera.position.set(0, 11000, 280)
  controls.update()
  const action = (mode: ViewAction) => {
    focus = false
    const offset = camera.position.clone().sub(controls.target)
    const sphere = new T.Spherical().setFromVector3(offset)
    if (mode === 'home') {
      controls.target.copy(home)
      sphere.set(430, 0.88, -0.56)
    }
    if (mode === 'overhead') sphere.phi = 0.001
    if (mode === 'closer') sphere.radius *= 0.67
    if (mode === 'back') sphere.radius *= 1.5
    if (mode === 'west') sphere.theta -= Math.PI / 6
    if (mode === 'east') sphere.theta += Math.PI / 6
    if (mode === 'tilt') sphere.phi = Math.min(1.5, sphere.phi + 0.22)
    if (mode === 'rise') sphere.phi = Math.max(0.001, sphere.phi - 0.22)
    camera.position.setFromSpherical(sphere).add(controls.target)
    controls.update()
    dirty = true
  }
  const timer = window.setTimeout(() => {
    if (alive && !ready)
      events.status(
        'No tiles are visible yet. Check your connection, access and the Google coverage map.',
      )
  }, 30000)
  const loop = () => {
    if (!alive) return
    camera.updateMatrixWorld()
    tiles.group.updateMatrixWorld(true)
    tiles.update()
    if (dirty) {
      const line = creditsFor(credits.values())
      if (line !== lastCredits) {
        lastCredits = line
        events.credits(line)
      }
    }
    // A transient camera collision test centres the view on the rendered surface.
    // Never pass tile or intersection data to any metric, planner, file or report.
    if (ready && focus && settle && performance.now() > settle) {
      settle = 0
      const ray = new T.Raycaster(new T.Vector3(0, 12000, 0), new T.Vector3(0, -1, 0), 0, 14000)
      const hit = ray.intersectObject(tiles.group, true)[0]
      if (hit) {
        home.copy(hit.point)
        action('home')
        focus = true
      }
    }
    if (dirty) {
      sky.intensity = sim && sun && !sun.light ? 0.36 : 2
      light.intensity = sim && sun?.light ? 2.1 : 0
      light.castShadow = Boolean(sim && sun?.light)
      if (sun) {
        light.target.position.copy(controls.target)
        light.position.set(sun.east, sun.up, -sun.north).multiplyScalar(3000).add(controls.target)
      }
      renderer.render(scene, camera)
      dirty = false
    }
    raf = requestAnimationFrame(loop)
  }
  loop()
  return {
    action,
    update(next: Sun, enabled: boolean) {
      sun = next
      if (enabled !== sim) {
        sim = enabled
        for (const [mesh, m] of materials) mesh.material = sim ? m.lit : m.original
      }
      dirty = true
    },
    dispose() {
      alive = false
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      resize.disconnect()
      controls.dispose()
      tiles.dispose()
      draco.dispose()
      light.shadow.dispose()
      renderer.dispose()
      materials.clear()
      credits.clear()
    },
  }
}
