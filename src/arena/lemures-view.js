// M1 story boss: the Lemures of the Puticuli, drawn in its own small night scene on the city's renderer while it
// runs (the legion-view.js pattern). Rules live in lemures-data.js (localLemures). One main.js hook:
//   import('./lemures-view.js').then((m) => m.lemuresHook({ s, view, save, hud, notify, sound })) // M1 hook
// The quest runner then calls startLemures({ onWin, onLose, vow, vowMods, onObligation }) (the hook's context is
// remembered, so only the callbacks are needed). ?lemures=1 starts the fight as soon as the game begins (dev/test).
import * as T from 'three'
import { person } from '../../art.js'
import { animate, strikePose } from '../graphics/animation.js'
import { elevation } from '../map/geography.js'
import { fighter, strike } from './brawl.js'
import { equipment } from '../player/kit.js'
import { items, healing } from '../game/game.js'
import { deskQuery } from '../ui/desktop.js'
import { arena, lemures as L, pits, chiefPit, localLemures, lemuresLoot, ledger, shroudSet } from './lemures-data.js'
import { arenaShrines, hooks as vowHooks } from '../quests/vows.js' // M2: the arena shrine (stand 2 s to change a vow)
import { TUNE } from '../player/tuning.js'
const SHRINE = arenaShrines.find((q) => q.id === 'pits').local

const { PI, sin, cos, min, max, hypot } = Math
const clamp = (x, a = 0, b = 1) => max(a, min(b, x))
const AX = arena.x,
  AZ = arena.z
// Arena-local (x, z) to the scene: the arena sits at its real place, so the city's terrain shader lifts every
// mesh to the ground there exactly as it does in the city.
// The camera's heading (radians from south towards east); the joystick and keys turn with it.
const YAW = 0.5
const wx = (x) => AX + x,
  wz = (z) => AZ + z

// Merge primitives into one vertex-coloured geometry (one draw call).
function merge(parts, alpha = false) {
  const pos = [],
    nor = [],
    col = []
  for (const [g, color, m, opacity = 1] of parts) {
    const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m)
    const c = color == null ? null : new T.Color(color),
      k = q.attributes.color,
      p = q.attributes.position,
      n = q.attributes.normal
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i))
      nor.push(n.getX(i), n.getY(i), n.getZ(i))
      if (c) col.push(c.r, c.g, c.b)
      else col.push(k.getX(i), k.getY(i), k.getZ(i))
      if (alpha) col.push(opacity)
    }
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  out.setAttribute('color', new T.Float32BufferAttribute(col, alpha ? 4 : 3))
  return out
}
const M = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  new T.Matrix4().compose(
    new T.Vector3(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
    new T.Vector3(sx, sy, sz),
  )
function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.25, 'rgba(255,230,180,.8)')
  r.addColorStop(1, 'rgba(255,200,120,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}
function fogTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 128,
      y = rnd() * 128,
      r = 10 + rnd() * 26
    const gr = g.createRadialGradient(x, y, 0, x, y, r)
    gr.addColorStop(0, 'rgba(190,205,225,.16)')
    gr.addColorStop(1, 'rgba(190,205,225,0)')
    g.fillStyle = gr
    g.fillRect(0, 0, 128, 128)
  }
  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
function groundTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = '#3a3228'
  g.fillRect(0, 0, 128, 128)
  let seed = 3
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  for (let i = 0; i < 900; i++) {
    const v = 40 + rnd() * 50
    g.fillStyle = `rgba(${v + 10},${v},${v - 12},.5)`
    g.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 2, 1 + rnd() * 2)
  }
  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.set(9, 9)
  t.colorSpace = T.SRGBColorSpace
  return t
}

// A shallow clay reservoir, filling hole, loop and projecting wick.
function oilLamp(parts, base) {
  const add = (g, tint, ...args) => parts.push([g, tint, base.clone().multiply(M(...args))])
  add(new T.CylinderGeometry(0.24, 0.16, 0.16, 9), 0xcd6938, 0, 0.08, 0)
  add(new T.CylinderGeometry(0.16, 0.24, 0.07, 9), 0xffa858, 0, 0.195, 0)
  add(new T.CircleGeometry(0.087, 8), 0x351713, 0, 0.232, 0, 1, 1, 1, -PI / 2)
  add(new T.TorusGeometry(0.105, 0.039, 4, 9), 0xc4663c, -0.23, 0.19, 0)
  add(new T.BoxGeometry(), 0xee8843, 0.24, 0.14, 0, 0.34, 0.13, 0.17, 0, 0, 0.19)
  add(new T.OctahedronGeometry(), 0xffe597, 0.37, 0.34, 0, 0.076, 0.17, 0.076, 0, 0, -0.15)
}

function shadeGeometry() {
  // A pinched waist, swept train and uneven strips of cloth below the knees.
  const cloth = new T.CylinderGeometry(1, 1, 1, 16, 3, true)
  const p = cloth.attributes.position
  const rows = [[0.49, 1.68, 0.04], [0.29, 1.17, 0], [0.41, 0.62, -0.16], [0.62, 0.05, -0.42]]
  for (let i = 0; i < p.count; i++) {
    const row = Math.floor(i / 17),
      [r, y, trail] = rows[row],
      a = (i % 17) * PI / 8,
      fold = (i % 17) % 2 ? 0.78 : 1
    const rag = row === 3 ? (fold < 1 ? 0.37 : 0.12 * sin(3 * a)) : 0
    p.setXYZ(i, r * fold * sin(a), y + rag, trail + r * fold * cos(a) * 0.8)
  }
  const hood = new T.DodecahedronGeometry()
  const frost = new T.Color(0xdfffff).multiplyScalar(2.1)
  const body = [
    [cloth, 0x96bad4, M(0, 0, 0), 0.78],
    [hood, 0xc5e2f4, M(0, 1.63, 0, 0.61, 0.26, 0.36)],
    [hood, 0xdcecff, M(0, 2.01, 0.03, 0.43, 0.48, 0.41)],
    [new T.ConeGeometry(0.27, 0.56, 6), 0xabc8e7, M(0, 2.32, -0.14, 1, 1, 1, -0.82)],
  ]
  for (const side of [-1, 1]) {
    body.push([new T.ConeGeometry(0.14, 0.86, 5), 0xb9daee, M(side * 0.24, 1.42, 0.24, 1, 1, 0.68, PI, 0, side * 0.3)])
  }
  // Tip the opening towards the high camera, clear of the brow.
  body.push([hood, 0x050c1c, M(0, 2.03, 0.29, 0.325, 0.37, 0.17, -0.28), 1.25])
  for (const side of [-1, 1])
    body.push([hood, frost, M(side * 0.13, 2.09, 0.45, 0.081, 0.054, 0.03, 0, 0, side * 0.22)])

  // Swing both flared sleeves from the shoulders. Long split fingers lead the reach.
  const pose = (pitch) => {
    const parts = [...body]
    for (const side of [-1, 1]) {
      const pivot = M(side * 0.44, 1.64, 0.04, 1, 1, 1, pitch, 0, side * 0.31)
      const local = (...args) => pivot.clone().multiply(M(...args))
      parts.push(
        [new T.CylinderGeometry(0.145, 0.23, 0.65, 7), 0xb4d2ec, local(0, -0.29, 0)],
        [new T.CylinderGeometry(0.076, 0.05, 0.29, 6), 0x94b6cf, local(0, -0.73, 0)],
        [hood, frost, local(0, -0.91, 0, 0.14, 0.16, 0.082)],
      )
      for (let j = -1; j <= 1; j++) {
        parts.push([new T.ConeGeometry(0.052, j ? 0.24 : 0.34, 4), frost, local(j * 0.091, -1.09, 0.027, 1, 1, 1, PI - 0.24, 0, -j * 0.21)])
      }
    }
    return merge(parts, true)
  }
  const g = pose(-0.38)
  g.morphAttributes.position = [pose(-1.71).attributes.position]
  // Fade the train into the ground mist.
  const { position, color } = g.attributes
  for (let i = 0; i < cloth.index.count; i++) {
    color.setW(i, 0.18 + 0.7 * clamp(position.getY(i)))
  }
  return g
}

// Start just outside Lucius's feet. The bright edge meets the fixed rim at impact.
function warningGeometry() {
  const disc = new T.CircleGeometry(1, 48).rotateX(-PI / 2)
  const edge = new T.RingGeometry(0.94, 1, 48).rotateX(-PI / 2)
  const rim = new T.RingGeometry(0.8, 1, 48).rotateX(-PI / 2)
  const g = merge([
    [disc, 0xf02118, M(0, 0.14, 0), 0.62],
    [edge, 0xff9663, M(0, 0.15, 0), 0.95],
    [rim, 0xff4233, M(0, 0.16, 0)],
  ], true)
  const start = g.attributes.position
  const end = start.clone()
  for (let i = 0; i < disc.index.count + edge.index.count; i++) {
    const x = start.getX(i),
      z = start.getZ(i)
    start.setXYZ(i, x * 0.29, start.getY(i), z * 0.29)
    end.setXYZ(i, x * 0.8, end.getY(i), z * 0.8)
  }
  g.morphAttributes.position = [end]
  return g
}

// Wrap the cheeks back towards the ears, tapering below the headband to the chin.
function maskedHead(head) {
  // Each row runs from the bridge of the nose to one temple or jaw.
  const rows = [
    [[0, 0.49, 0.451], [0.07, 0.49, 0.444], [0.24, 0.49, 0.402], [0.32, 0.47, 0.245]],
    [[0, 0.39, 0.463], [0.07, 0.39, 0.45], [0.24, 0.39, 0.397], [0.34, 0.379, 0.243]],
    [[0, 0.245, 0.54], [0.07, 0.245, 0.448], [0.24, 0.245, 0.363], [0.35, 0.25, 0.177]],
    [[0, 0.187, 0.45], [0.07, 0.187, 0.424], [0.226, 0.187, 0.348], [0.313, 0.17, 0.165]],
    [[0, 0.093, 0.394], [0.07, 0.093, 0.382], [0.19, 0.093, 0.321], [0.26, 0.081, 0.202]],
    [[0, -0.032, 0.234], [0.068, -0.032, 0.225], [0.133, -0.015, 0.208], [0.188, 0.016, 0.176]],
  ]
  const pos = []
  for (let i = 1; i < rows.length; i++) {
    for (let j = 1; j < rows[i].length; j++) {
      const top = rows[i - 1],
        bottom = rows[i]
      pos.push(...top[j - 1], ...bottom[j - 1], ...top[j], ...top[j], ...bottom[j - 1], ...bottom[j])
    }
  }
  const cheek = new T.BufferGeometry()
  cheek.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  cheek.computeVertexNormals()
  const facet = new T.DodecahedronGeometry()
  const bone = new T.Color(0xfff1ce).multiplyScalar(3)
  const parts = [
    [head, null, M(0, 0, 0)],
    [facet, 0x261619, M(0, 0.131, 0.423, 0.084, 0.033, 0.018, 0.42)],
  ]
  for (const side of [-1, 1]) {
    parts.push([cheek, bone, M(0, 0, 0, side, 1, 1)])
    parts.push([facet, 0x100d13, M(side * 0.151, 0.33, 0.429, 0.105, 0.069, 0.021, 0.13, side * 0.35, side * 0.14)])
  }
  return merge(parts)
}

// ---------- the scene ----------
function build(s) {
  const scene = new T.Scene()
  const night = 0x0a0f1c
  scene.background = new T.Color(night)
  scene.fog = new T.FogExp2(0x0d1322, 0.043)
  const camera = new T.PerspectiveCamera(50, 1, 0.3, 140)
  const moon = new T.DirectionalLight(0x9db2e6, 0.85)
  moon.position.set(wx(-30), 60, wz(-40))
  moon.target.position.set(wx(0), 12, wz(0))
  const lamp = new T.PointLight(0xffa24a, 30, 16, 1.6)
  lamp.position.set(wx(-3.2), elevation(wx(-3.2), wz(1.5)) + 2.6, wz(1.5))
  const carried = new T.PointLight(0xffb35a, 0, 9, 1.6) // the chief's lamp (off until he climbs out)
  scene.add(moon, moon.target, new T.HemisphereLight(0x5a6c98, 0x1a120e, 0.75), lamp, carried)
  // The trodden ground (subdivided so the terrain shader can follow the slope).
  const ground = new T.Mesh(
    new T.PlaneGeometry(64, 64, 36, 36).rotateX(-PI / 2),
    new T.MeshLambertMaterial({ map: groundTexture(), color: 0x8a7a68 }),
  )
  ground.position.set(wx(0), 0.02, wz(0))
  scene.add(ground)
  // Pits, rims, grave markers, lamp posts, the Servian wall and the gate: one merged mesh.
  const parts = []
  const disc = new T.CylinderGeometry(1, 1, 1, 18),
    box = new T.BoxGeometry(),
    cyl = new T.CylinderGeometry(1, 1, 1, 8)
  for (const q of pits) {
    const big = q === chiefPit ? 1.25 : 1
    // A dark cut with an earthen lip, open towards the camera.
    parts.push([disc, 0x050404, M(q.x, 0.06, q.z, 1.75 * big, 0.04, 1.55 * big)])
    const rim = new T.RingGeometry(0.78, 1, 18, 2).rotateX(-PI / 2)
    const edge = rim.attributes.position
    for (let i = 0; i < edge.count; i++) {
      const ridge = i >= 19 && i < 38
      edge.setY(i, ridge ? 0.23 - edge.getZ(i) * 0.13 + 0.05 * sin((i % 19) * 4) : 0.055)
    }
    rim.computeVertexNormals()
    parts.push([rim, 0x836044, M(q.x, 0, q.z, 2.15 * big, 1, 1.95 * big)])
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3 + q.x
      parts.push([box, 0x6b5d4b, M(q.x + cos(a) * 2.3 * big, 0.12, q.z + sin(a) * 2.1 * big, 0.5, 0.25, 0.35, 0, a, 0)])
    }
  }
  // Rough cippi and broken amphorae marking the poor graves.
  for (let i = 0; i < 16; i++) {
    const a = i * 2.39,
      r = 12.5 + (i % 4) * 1.6
    parts.push([box, i % 3 ? 0x77695a : 0x8c7d68, M(cos(a) * r, 0.45, sin(a) * r, 0.32, 0.9 + (i % 3) * 0.3, 0.22, 0, a, (i % 5) * 0.06)])
  }
  for (let i = 0; i < 6; i++) {
    const a = i * 1.7 + 0.4,
      r = 4 + (i % 3) * 2.6
    parts.push([cyl, 0x8a5a3a, M(cos(a) * r, 0.16, sin(a) * r, 0.22, 0.42, 0.22, PI / 2.3, a, 0)])
  }
  // M2: the arena shrine, a small altar with a niche (stand by it 2 s to make or change a vow).
  parts.push([box, 0x9a8b70, M(SHRINE.x, 0.5, SHRINE.z, 0.9, 1, 0.7, 0, 0.8, 0)])
  parts.push([box, 0xb3a184, M(SHRINE.x, 1.06, SHRINE.z, 1.05, 0.12, 0.85, 0, 0.8, 0)])
  parts.push([box, 0x3a2418, M(SHRINE.x + 0.2, 0.62, SHRINE.z + 0.2, 0.4, 0.45, 0.4, 0, 0.8, 0)])
  const lamps = [
    [-3.2, 1.5],
    [5.2, -1.2],
    [-1.5, -6.8],
    [3.5, 8.4],
  ]
  for (const [x, z] of lamps) {
    parts.push([cyl, 0x3b2a1c, M(x, 1.2, z, 0.07, 2.4, 0.07)])
    parts.push([cyl, 0x986134, M(x, 2.37, z, 0.28, 0.12, 0.28)])
    oilLamp(parts, M(x, 2.43, z, 1.18, 1.18, 1.18))
  }
  // The Servian wall behind, with the Porta Esquilina arch (tufa blocks), across the road to the city.
  const gx = -27,
    gz = -9
  const wallA = Math.atan2(0.89, -0.45) // along the wall
  const ux = sin(wallA),
    uz = cos(wallA)
  for (const side of [-1, 1]) {
    const c = side * 17
    parts.push([box, 0x7d7464, M(gx + ux * c, 3.5, gz + uz * c, 1.4, 7, 28, 0, wallA, 0)])
  }
  parts.push([box, 0x8a8170, M(gx, 6.6, gz, 1.6, 1.6, 6.4, 0, wallA, 0)])
  for (const side of [-1, 1]) parts.push([box, 0x857c6c, M(gx + ux * side * 2.6, 3, gz + uz * side * 2.6, 1.7, 6, 1.2, 0, wallA, 0)])
  // Fill the spandrels behind the projecting arch stones.
  const gate = M(gx, 3.82, gz, 1, 1, 1, 0, wallA)
  for (const side of [-1, 1]) {
    parts.push([box, 0x857c6c, gate.clone().multiply(M(0, 1.69, side * 1.68, 1.56, 0.7, 0.92))])
  }
  for (let i = -4; i <= 4; i++) {
    const a = i * PI / 9
    parts.push([box, i % 2 ? 0x9d8f75 : 0xae9f84, gate.clone().multiply(M(0, 2.16 * cos(a), 2.16 * sin(a), 1.86, 0.54, 0.74, a))])
  }
  const props = new T.Mesh(merge(parts), new T.MeshLambertMaterial({ vertexColors: true }))
  props.position.set(wx(0), 0, wz(0))
  scene.add(props)
  // Lamp flames and glows (one Points draw).
  const glowTex = glowTexture()
  const flamePos = []
  for (const [x, z] of lamps) flamePos.push(wx(x + 0.44), 2.83, wz(z))
  flamePos.push(0, 0, 0) // Reserved for the moving wick.
  const flames = new T.Points(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(flamePos, 3)),
    new T.PointsMaterial({ map: glowTex, color: 0xffb060, size: 1.6, transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
  )
  flames.frustumCulled = false
  flames.geometry.setDrawRange(0, lamps.length)
  scene.add(flames)
  // Mirrored UVs let the two heights drift across one another in the same draw.
  const fogLayer = new T.PlaneGeometry(56, 56, 12, 12).rotateX(-PI / 2).toNonIndexed()
  const fogGeo = merge([[fogLayer, 0xaebbd6, M(0, 0.35, 0), 0.85], [fogLayer, 0xaebbd6, M(0, 0.9, 0), 0.55]], true)
  const uv = fogLayer.attributes.uv
  const coords = new T.BufferAttribute(new Float32Array(4 * uv.count), 2)
  for (let i = 0; i < uv.count; i++) {
    coords.setXY(i, uv.getX(i) * 3, uv.getY(i) * 3)
    coords.setXY(i + uv.count, -uv.getX(i) * 4, uv.getY(i) * 4)
  }
  fogGeo.setAttribute('uv', coords)
  const fog = new T.Mesh(fogGeo, new T.MeshBasicMaterial({ map: fogTexture(), transparent: true, depthWrite: false, vertexColors: true }))
  fog.position.set(wx(0), 0, wz(0))
  // Draw the mist before the warning so it cannot wash out the red.
  fog.renderOrder = 3
  scene.add(fog)
  const shadeGeo = shadeGeometry()
  const shades = []
  for (let i = 0; i < L.onField; i++) {
    const m = new T.Mesh(shadeGeo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false }))
    // The terrain shader raises these small effects above their CPU bounds.
    m.frustumCulled = false
    m.renderOrder = 6
    m.rotation.order = 'YXZ'
    m.visible = false
    scene.add(m)
    shades.push({ m, k: 0, x: 0, z: 0, fade: -1 })
  }
  const warning = warningGeometry()
  const teles = []
  const warningMaterial = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false })
  for (let i = 0; i < L.grab.most; i++) {
    const g = new T.Mesh(warning, warningMaterial)
    g.frustumCulled = false
    g.renderOrder = 4
    g.visible = false
    scene.add(g)
    teles.push(g)
  }
  // Rite effects: beans flying (instanced), a bronze clash ring, the words' glow, a banishing flash.
  const beans = new T.InstancedMesh(new T.SphereGeometry(0.06, 5, 4), new T.MeshBasicMaterial({ color: 0x0c0a08 }), 9)
  beans.frustumCulled = false
  beans.count = 0
  scene.add(beans)
  const clash = new T.Mesh(
    new T.RingGeometry(0.9, 1, 40).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }),
  )
  clash.frustumCulled = false
  clash.renderOrder = 7
  clash.visible = false
  scene.add(clash)
  const flash = new T.Mesh(
    new T.CylinderGeometry(0.8, 1.1, 5, 16, 1, true),
    new T.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }),
  )
  flash.frustumCulled = false
  flash.renderOrder = 8
  flash.visible = false
  flash.material.forceSinglePass = true
  scene.add(flash)
  // Lucius and the chief.
  const hero = person('hero', s.gear.includes('cloak'), s.kit)
  hero.g.traverse((m) => (m.frustumCulled = false))
  scene.add(hero.g)
  const chief = person('clodian', true, { weapon: 'pugio', armour: 'hide' }, true)
  chief.g.traverse((m) => (m.frustumCulled = false))
  chief.head.geometry = maskedHead(chief.head.geometry)
  // The bent left forearm supports the lamp. Its wick supplies the fifth glow point.
  const hand = chief.joints[2]
  const held = [[hand.geometry, null, M(0, 0, 0)]]
  const base = M(0.055, -0.31, 0.13, 0.85, 0.85, 0.85, PI / 2)
  base.multiply(new T.Matrix4().makeRotationY(-0.52))
  oilLamp(held, base)
  hand.geometry = merge(held)
  holdLamp(chief)
  const wick = new T.Vector3(0.37, 0.34, 0).applyMatrix4(base)
  chief.g.visible = false
  scene.add(chief.g)
  // A warm ring on the ground under the chief, so the one who bleeds stands out from the shades.
  const mark = new T.Mesh(
    new T.RingGeometry(0.72, 0.95, 32).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending, fog: false }),
  )
  mark.frustumCulled = false
  mark.renderOrder = 5
  mark.visible = false
  scene.add(mark)
  return { scene, camera, lamp, carried, flames, fog, shades, teles, beans, clash, flash, hero, chief, wick, mark }
}

function holdLamp(chief) {
  chief.limbs[2].rotation.set(-0.45, 0, 0)
  chief.joints[2].rotation.x = 0.45 - PI / 2
}

// ---------- the stage ----------
let ctx = null,
  stage = null
export function lemuresHook(c) {
  ctx = c
  window.__lemures = api()
  if (/[?&]lemures(=|&|$)/.test(location.search)) {
    const go = () => setTimeout(() => startLemures({}), 400)
    const b = document.querySelector('#begin')
    if (b) b.addEventListener('click', go, { once: true })
  }
}
// Start the fight. opts: { onWin(result), onLose(result), vow, vowMods, onObligation } plus, if lemuresHook was not
// called, the context { s, view, save, hud, notify, sound }. onWin gets { won: true, readingChoice: true, loot,
// first, ms }: the quest runner then shows "What did you see?". onLose gets { won: false, ms } when the player
// leaves after losing (Try again restarts the fight without leaving).
let lemuresLosses = 0 // falls this page session (hotfix 19 Dec: skip after two)
export function startLemures(opts = {}) {
  const c = { ...ctx, ...opts }
  stage ??= lemuresStage(c)
  stage.start(c)
  return stage
}
function api() {
  return {
    start: (o) => startLemures(o || {}),
    get active() {
      return !!stage?.active()
    },
    get state() {
      return stage?.state()
    },
    get stage() {
      return stage
    },
    get built() {
      return stage?.built()
    },
    send: (m) => stage?.send(m),
    clock: () => stage?.clock(),
    fps: () => stage?.fps(),
    get calls() {
      return ctx.view.renderer.info.render.calls
    },
    get triangles() {
      return ctx.view.renderer.info.render.triangles
    },
  }
}

export function lemuresStage(c) {
  const { s, view } = c
  let built = null,
    fight = null,
    active = false,
    paused = false,
    opts = c,
    clock = 0,
    realAt = 0,
    result = null
  const me = { x: L.start.x, z: L.start.z, yaw: PI }
  const stats = { frames: [] }
  const desk = () => matchMedia(deskQuery).matches
  const now = () => clock + (paused || !active ? 0 : min(100, performance.now() - realAt))
  const fx = { beans: -1000, clash: -1000, flash: -1000, flashAt: null, shake: -1000, hurt: -9 }
  let engaged = false,
    goal = null, // a tapped spot on the ground Lucius walks to (one-thumb play)
    intro = true, // the Ready card shows before the first fight of the session
    stick = null,
    keys = new Set(),
    held = null, // the pointer / key holding the words
    lastBeat = -1

  // ---------- overlay ----------
  const root = document.createElement('div')
  root.id = 'lemures'
  root.hidden = true
  root.innerHTML =
    '<div class="lm-pad"></div>' +
    '<div class="lm-top"><div class="lm-card"><strong></strong><i><b></b></i><span></span><div class="lm-chief" hidden><em></em><i><b></b></i></div></div>' +
    '<button class="lm-pause" data-lm="pause" aria-label="Pause">II</button></div>' +
    '<div class="lm-you"><span>Lucius</span><i><b></b></i><em></em><button class="lm-eat" data-lm="eat" hidden><b>Eat</b><small></small></button></div>' +
    '<div class="lm-shout"></div><div class="lm-splats"></div>' +
    '<div class="lm-stick" hidden><b></b></div>' +
    '<div class="lm-dest" hidden></div>' +
    '<div class="lm-tag" hidden><span>' + L.chief.name + '</span><i><b></b></i></div>' +
    '<div class="lm-hint" hidden><div class="lm-ghost"></div><span>Drag or tap to step out</span></div>' +
    '<div class="lm-rite"><button class="lm-strike" data-lm="strike" hidden><b>Strike the masked man</b><small>or tap him</small><kbd>F · Space</kbd></button>' +
    '<div class="lm-meter"><i><b></b></i><span></span></div>' +
    '<div class="lm-buttons">' +
    '<button data-rite="bean"><b>Beans</b><small>tap</small><kbd>1 · J</kbd></button>' +
    '<button data-rite="bronze"><b>Bronze</b><small>tap</small><kbd>2 · K</kbd></button>' +
    '<button data-rite="words"><b>Words</b><small>tap</small><kbd>3 · L</kbd></button>' +
    '</div></div>' +
    '<div class="lm-card-big" hidden></div>'
  const style = document.createElement('style')
  style.textContent = `
body.lemures > :not(#world):not(#lemures):not(script):not(style){display:none!important}
body.lemures > #lemures:not([hidden]){display:block!important}
#lemures{position:fixed;inset:0;z-index:60;font-family:inherit;color:#eef2ff;-webkit-user-select:none;user-select:none;touch-action:none}
#lemures[hidden]{display:none}
#lemures .lm-pad{position:absolute;inset:0}
#lemures button{font:inherit;cursor:pointer;touch-action:none}
#lemures .lm-top{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 8px);display:flex;justify-content:center;padding:0 56px;pointer-events:none}
#lemures .lm-card{pointer-events:none;background:rgba(14,18,32,.82);border:1px solid #8ea2d6;border-radius:12px;padding:7px 14px 8px;min-width:230px;max-width:420px;width:100%;box-sizing:border-box;text-align:center;transition:background .2s,border-color .2s}
#lemures .lm-card strong{display:block;font-family:Cinzel,serif;font-size:16px;color:#dbe4ff;white-space:nowrap}
#lemures .lm-card>i,#lemures .lm-chief i,#lemures .lm-you i,#lemures .lm-meter i{display:block;height:8px;border-radius:4px;background:#232a40;overflow:hidden;margin:5px 0 4px}
#lemures .lm-card>i b{display:block;height:100%;background:#9fb4ee;transition:width .3s}
#lemures .lm-card span{display:block;font-size:13px;opacity:.95;min-height:16px}
#lemures .lm-card.danger{background:rgba(120,18,14,.9);border-color:#ff8a6a}
#lemures .lm-card.danger>i b{background:#ff6a4a}
#lemures .lm-card.warn{border-color:#ff8a6a}
#lemures .lm-card.warn>i b{background:#ffb07a}
#lemures .lm-chief em{display:block;font-style:normal;font-size:12px;color:#ffd7a0;margin-top:4px}
#lemures .lm-chief i b{display:block;height:100%;background:#e0703f;transition:width .25s}
#lemures .lm-chief[hidden]{display:none}
#lemures .lm-pause{position:absolute;right:10px;top:0;width:40px;height:40px;border-radius:20px;border:1px solid #8ea2d6;background:rgba(14,18,32,.8);color:#dbe4ff;font-weight:700;pointer-events:auto}
#lemures .lm-you{position:absolute;left:10px;top:calc(env(safe-area-inset-top) + 108px);display:flex;align-items:center;gap:6px;background:rgba(14,18,32,.72);padding:4px 9px;border-radius:9px;font-size:12px;pointer-events:none}
#lemures .lm-you i{width:84px;margin:0}
#lemures .lm-you i b{display:block;height:100%;background:#6dc26b;transition:width .25s}
#lemures .lm-you i b.low{background:#e0503f}
#lemures .lm-you em{font-style:normal;min-width:38px}
#lemures .lm-eat{pointer-events:auto;min-height:44px;min-width:64px;margin-left:4px;border-radius:12px;border:1px solid #9fd39a;background:#2f5a34;color:#eef2ff;padding:3px 10px;line-height:1.1}
#lemures .lm-eat[hidden]{display:none}
#lemures .lm-eat b{display:block;font-size:14px}
#lemures .lm-eat small{display:block;font-size:11px;opacity:.85}
#lemures .lm-eat:disabled{opacity:.5}
#lemures .lm-splats .heal{background:#2f7a3a;color:#fff}
#lemures .lm-shout{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 140px);transform:translateX(-50%);max-width:86vw;background:rgba(14,18,32,.85);border:1px solid #8ea2d6;border-radius:10px;padding:7px 13px;font-size:14px;font-weight:600;text-align:center;opacity:0;transition:opacity .25s;pointer-events:none}
#lemures .lm-shout.on{opacity:1}
#lemures .lm-shout.bad{background:rgba(130,24,18,.92);border-color:#ff8a6a}
#lemures .lm-splats span{position:absolute;transform:translate(-50%,-50%);font-weight:800;font-size:17px;padding:2px 7px;border-radius:12px;pointer-events:none;opacity:0;white-space:nowrap}
#lemures .lm-splats .hit{background:#b3241a;color:#fff}
#lemures .lm-splats .max,#lemures .lm-splats .crit{background:#d89a1e;color:#fff}
#lemures .lm-splats .miss{background:#2c5aa8;color:#fff}
#lemures .lm-splats .block{background:#666;color:#fff}
#lemures .lm-splats .drain{background:#5a3a9a;color:#fff}
#lemures .lm-stick{position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;border:2px solid rgba(220,230,255,.5);background:rgba(20,26,44,.25);pointer-events:none}
#lemures .lm-stick b{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(220,230,255,.55)}
#lemures .lm-stick[hidden]{display:none}
#lemures .lm-dest{position:absolute;width:34px;height:20px;margin:-10px 0 0 -17px;border-radius:50%;border:2px solid rgba(255,236,190,.9);pointer-events:none;animation:lm-dest .6s ease-out infinite alternate}
@keyframes lm-dest{from{transform:scale(.8);opacity:.9}to{transform:scale(1.15);opacity:.5}}
#lemures .lm-dest[hidden],#lemures .lm-tag[hidden],#lemures .lm-hint[hidden],#lemures .lm-strike[hidden]{display:none}
#lemures .lm-tag{position:absolute;transform:translate(-50%,-100%);background:rgba(60,26,10,.88);border:1px solid #ffb070;border-radius:8px;padding:2px 8px 4px;font-size:12px;font-weight:700;color:#ffe2bf;white-space:nowrap;pointer-events:none;text-align:center}
#lemures .lm-tag i{display:block;width:76px;height:5px;margin:3px auto 0;border-radius:3px;background:#3a2418;overflow:hidden}
#lemures .lm-tag i b{display:block;height:100%;background:#ff8a4a}
#lemures .lm-hint{position:absolute;left:0;top:0;pointer-events:none}
#lemures .lm-hint span{position:absolute;left:0;top:0;transform:translate(-50%,0);white-space:nowrap;background:rgba(130,24,18,.92);border:1px solid #ff8a6a;border-radius:9px;padding:4px 9px;font-size:13px;font-weight:700}
#lemures .lm-ghost{position:absolute;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,240,220,.5);border:2px solid rgba(255,255,255,.85);box-shadow:0 0 12px rgba(255,220,180,.6)}
#lemures .lm-strike{pointer-events:auto;display:block;width:100%;min-height:58px;margin-bottom:8px;border-radius:16px;border:2px solid #ffb070;background:#7a3416;color:#fff3e4;box-shadow:0 4px 0 #2a0f06;padding:6px 4px;animation:lm-strike 1s ease-in-out infinite alternate}
@keyframes lm-strike{from{box-shadow:0 4px 0 #2a0f06,0 0 0 rgba(255,160,80,0)}to{box-shadow:0 4px 0 #2a0f06,0 0 18px rgba(255,160,80,.75)}}
#lemures .lm-strike b{display:block;font-size:17px}
#lemures .lm-strike small{display:block;font-size:11px;opacity:.85}
#lemures .lm-strike kbd{display:none;font-size:10px;opacity:.7;font-family:inherit}
body.desk #lemures .lm-strike kbd{display:block}
#lemures .lm-strike.on{animation:none;background:#4a2414;border-color:#c98a5a}
#lemures .lm-rite.last .lm-buttons,#lemures .lm-rite.last .lm-meter{display:none}
#lemures .lm-rite.last .lm-strike{min-height:84px}
#lemures .lm-rite.last .lm-strike b{font-size:20px}
#lemures .lm-intro .steps{display:grid;grid-template-columns:62px 1fr;gap:12px 12px;align-items:center;margin:10px 0 4px;font-size:14px;line-height:1.3}
#lemures .lm-intro .mini{display:flex;flex-direction:column;gap:3px;align-items:stretch}
#lemures .lm-intro .mini b{display:block;border:2px solid #8ea2d6;background:#1d2440;border-radius:8px;padding:1px 4px;font-size:11px;text-align:center}
#lemures .lm-intro .mini b.w{border-color:#ffe3a6}
#lemures .lm-intro .ring,#lemures .lm-intro .mask{justify-self:center}
#lemures .lm-intro .ring{display:inline-block;width:40px;height:24px;border-radius:50%;border:4px solid #ff4233;background:rgba(240,33,24,.45);box-sizing:border-box}
#lemures .lm-intro .mask{display:inline-block;width:40px;height:24px;border-radius:50%;border:3px solid #ffa040;box-sizing:border-box}
#lemures .lm-intro .desk{display:none;font-size:12px;opacity:.8}
body.desk #lemures .lm-intro .desk{display:block}
#lemures .lm-rite{position:absolute;right:8px;bottom:calc(env(safe-area-inset-bottom) + 12px);width:min(236px,60vw);pointer-events:none}
#lemures .lm-meter{background:rgba(14,18,32,.78);border:1px solid #8ea2d6;border-radius:10px;padding:5px 9px;margin-bottom:8px;font-size:12px;text-align:center}
#lemures .lm-meter i{height:10px;margin:2px 0 3px}
#lemures .lm-meter i b{display:block;height:100%;background:linear-gradient(90deg,#6a7fd0,#cfe0ff);transition:width .15s}
#lemures .lm-buttons{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto;gap:8px}
#lemures .lm-buttons button{pointer-events:auto;position:relative;min-height:70px;border-radius:18px;border:2px solid #8ea2d6;background:#1d2440;color:#eef2ff;box-shadow:0 4px 0 #090c18;padding:6px 4px}
#lemures .lm-buttons button[data-rite="words"]{grid-column:1 / span 2;min-height:64px}
#lemures .lm-buttons button b{display:block;font-size:18px}
#lemures .lm-buttons button small{display:block;font-size:11px;opacity:.8}
#lemures .lm-buttons kbd{display:none;font-size:10px;opacity:.7;font-family:inherit}
body.desk #lemures .lm-buttons kbd{display:block}
#lemures .lm-buttons button.want{border-color:#ffe3a6;background:#2a3462}
#lemures .lm-buttons button.want::after{content:'';position:absolute;inset:-6px;border-radius:22px;border:3px solid #ffe3a6;opacity:var(--pulse,0);pointer-events:none}
#lemures .lm-buttons button.ok{background:#2f6c3a}
#lemures .lm-buttons button.bad{background:#8a2318}
#lemures .lm-buttons button.held{background:#5a4bb0;transform:translateY(3px);box-shadow:0 1px 0 #090c18}
#lemures .lm-card-big{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 16px);transform:translateX(-50%);width:min(500px,calc(100vw - 24px));max-height:70dvh;overflow:auto;background:rgba(14,18,32,.95);border:1px solid #8ea2d6;border-radius:16px;padding:14px 16px;box-sizing:border-box;z-index:2}
#lemures .lm-card-big[hidden]{display:none}
#lemures .lm-card-big h2{margin:0 0 4px;font-family:Cinzel,serif;font-size:20px;color:#dbe4ff}
#lemures .lm-card-big h3{margin:0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#9fb4ee}
#lemures .lm-card-big p{margin:8px 0;font-size:15px;line-height:1.35}
#lemures .lm-card-big ul{margin:6px 0;padding-left:20px;font-size:14px}
#lemures .lm-card-big .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
#lemures .lm-card-big button{flex:1;min-height:48px;border-radius:12px;border:1px solid #8ea2d6;background:#232a40;color:#eef2ff;font-size:16px;font-weight:600}
#lemures .lm-card-big button.primary{background:#3a4a8a}
body.lemures.flash #lemures .lm-pad{background:radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,rgba(160,20,20,.45) 100%)}
`
  document.head.append(style)
  document.body.append(root)
  const $ = (q) => root.querySelector(q)
  const buttons = Object.fromEntries([...root.querySelectorAll('[data-rite]')].map((b) => [b.dataset.rite, b]))
  const splats = []
  for (let i = 0; i < 10; i++) {
    const e = document.createElement('span')
    $('.lm-splats').append(e)
    splats.push({ e, at: -9, x: 0, y: 0, z: 0 })
  }
  let shoutUntil = 0
  function shout(text, bad = false, ms = 1800) {
    const e = $('.lm-shout')
    e.textContent = text
    e.classList.add('on')
    e.classList.toggle('bad', bad)
    shoutUntil = performance.now() + ms
  }
  function splat(text, kind, x, z, y = 2.3) {
    const sp = splats.find((p) => performance.now() - p.at > 900) || splats[0]
    sp.at = performance.now()
    Object.assign(sp, { x, z, y })
    sp.e.className = kind
    sp.e.textContent = text
  }
  function bigCard(html) {
    const e = $('.lm-card-big')
    e.innerHTML = html
    e.hidden = !html
  }

  // ---------- the fight ----------
  function wire(f) {
    f.on('say', (m) => shout(m.m))
    f.on('rite', (m) => {
      const b = buttons[m.action]
      if (b) {
        b.classList.remove('ok', 'bad')
        void b.offsetWidth
        b.classList.add(m.hit ? 'ok' : 'bad')
        setTimeout(() => b.classList.remove('ok', 'bad'), 220)
      }
      if (m.hit && m.action === 'bean') fx.beans = now()
      if (m.hit && m.action === 'bronze') {
        fx.clash = now()
        c.sound?.([880, 1320], 0.12)
      }
      if (m.hit && m.action === 'bean') c.sound?.('tap')
      if (!m.hit && m.reason && m.reason !== 'grab' && m.action !== 'lapse') {
        c.sound?.('miss')
        shout(
          { offbeat: 'Off the beat', wrong: 'Tap the glowing one: beans, bronze, words', short: 'Hold the words longer', held: 'Finish the words first', double: 'One action per beat', late: 'The rhythm slipped', early: 'Wait for the beat', stagger: 'Staggered · a moment' }[m.reason] || 'Missed',
          true,
          1100,
        )
      }
      if (m.action === 'lapse') shout('The rhythm slipped', true, 1100)
    })
    f.on('banish', (m) => {
      const sh = built.shades.find((x) => x.k === m.k)
      if (sh) {
        sh.fade = now()
        sh.k = 0
      }
      fx.flash = now()
      fx.flashAt = sh ? { x: sh.x, z: sh.z } : { ...me }
      c.sound?.([392, 523, 659], 0.3)
      shout('A shade is sent away · ' + m.banished + ' / ' + L.shades)
      if ('Pietas' in s.xp) s.xp.Pietas += 4
    })
    f.on('tele', () => c.sound?.([160, 120], 0.25))
    f.on('grab', (m) => {
      fx.hurt = now()
      fx.shake = now()
      splat('-' + m.dmg, 'drain', me.x, me.z, 2.2)
      c.sound?.('hit')
      shout('Cold hands! The rite slips back two steps', true, 1500)
      document.body.classList.add('flash')
      setTimeout(() => document.body.classList.remove('flash'), 350)
    })
    f.on('phase', () => {
      c.sound?.([196, 147, 98], 0.4)
      built.chief.g.visible = true
      fx.flash = -1000 // the banishing light would stand in front of him as he climbs out
    })
    f.on('fx', (m) => {
      const st = f.state
      if (m.to === 'chief') {
        const lethal = !st.chief.hp
        strikePose(built.hero, built.chief, m.dmg, lethal)
        splat(m.kind === 'miss' ? '0' : String(m.dmg), m.kind === 'miss' ? 'miss' : m.kind, st.chief.x, st.chief.z)
        if (m.dmg) {
          s.xp.Brawling += m.dmg * 2
          c.sound?.('hit')
        }
      } else {
        strikePose(built.chief, built.hero, m.dmg, false)
        splat(m.kind === 'miss' ? '0' : m.kind === 'block' ? 'block' : String(m.dmg), m.kind, me.x, me.z, 2.1)
        if (m.dmg) fx.hurt = now()
      }
    })
    f.on('win', (m) => {
      const first = !(s.papers || []).includes(ledger)
      // Kills so far (save v3 reserved key `collection`): the Shroud pieces' bad-luck protection.
      const kills = s.collection?.lemures?.kills || 0
      const loot = lemuresLoot(m.seed, { first, kills, owned: s.kit.owned })
      s.collection = s.collection && typeof s.collection === 'object' && !Array.isArray(s.collection) ? s.collection : {}
      s.collection.lemures = { ...(s.collection.lemures || {}), kills: kills + 1 }
      const got = []
      s.gold += loot.gold
      got.push('+' + loot.gold + ' denarii')
      for (const [k, n] of Object.entries(loot.bag)) {
        s.bag[k] = (s.bag[k] || 0) + n
        got.push(n + ' × ' + (items[k]?.[0] || k))
      }
      for (const k of loot.kit) {
        if (s.kit.owned.includes(k)) {
          s.gold += 5
          got.push(equipment[k].name + ' (again: +5 denarii)')
        } else {
          s.kit.owned.push(k)
          got.push(equipment[k].name)
        }
      }
      if (loot.papers.length) {
        s.papers = Array.isArray(s.papers) ? s.papers : []
        for (const p of loot.papers) if (!s.papers.includes(p)) s.papers.push(p)
        got.push('A page torn from a ledger, a dolphin drawn in its margin')
      }
      c.save?.()
      c.hud?.()
      c.sound?.('level')
      result = { won: true, readingChoice: true, loot, first, ms: m.ms }
      const secs = Math.round(m.ms / 1000)
      setTimeout(
        () =>
          bigCard(
            '<h3>The Lemuria · the puticuli</h3><h2>The pits are quiet</h2><p>Nine shades sent away. The chief lies in the mud, his mask cracked. ' +
              Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') + '.</p><ul>' +
              got.map((g) => '<li>' + g + '</li>').join('') +
              '</ul><div class="row"><button class="primary" data-lm="won">Continue</button></div>',
          ),
        1400,
      )
    })
    f.on('lose', (m) => {
      result = { won: false, ms: m.ms }
      lemuresLosses++ // hotfix 19 Dec: after two falls the fight can be skipped
      c.save?.()
      c.sound?.([220, 165, 110], 0.5)
      setTimeout(
        () =>
          bigCard(
            '<h3>The Lemuria · the puticuli</h3><h2>The dark closes over you</h2><p>You wake at the Esquiline gate, cold to the bone, the lamps still burning beyond the wall. The rite can be begun again.</p>' +
              '<div class="row"><button class="primary" data-lm="again">Try again</button>' +
              (lemuresLosses >= 2 ? '<button data-lm="skip">Skip the fight</button>' : '') +
              '<button data-lm="leave">Leave</button></div>',
          ),
        1200,
      )
    })
  }
  function begin() {
    const h = fighter(s)
    me.x = L.start.x
    me.z = L.start.z
    me.yaw = PI
    engaged = false
    result = null
    fx.beans = fx.clash = fx.flash = fx.shake = -1000
    for (const sh of built.shades) {
      sh.k = 0
      sh.fade = -1
      sh.m.visible = false
    }
    built.chief.g.visible = false
    const pietas = 'Pietas' in s.xp ? 1 + Math.floor(Math.sqrt((s.xp.Pietas || 0) / 20)) : 1
    fight = localLemures({
      where: () => me,
      hero: h,
      strike,
      now,
      pietas,
      vow: opts.vow ?? s.vows?.active ?? null,
      vowMods: opts.vowMods || null,
      onObligation: opts.onObligation || (() => {}),
      shroud: shroudSet(s.kit),
    })
    wire(fight)
    fight.begin()
    bigCard('')
    lastBeat = -1
    goal = null
    if (intro) {
      // Teach it in one screen, then begin: the fight's clock waits for Ready.
      paused = true
      shoutUntil = 0
      $('.lm-shout').classList.remove('on')
      bigCard(
        '<div class="lm-intro"><h3>The Lemuria · the puticuli</h3><h2>Send the shades away</h2><div class="steps">' +
          '<span class="mini"><b>Beans</b><b>Bronze</b><b class="w">Words</b></span><span>Tap <b>Beans</b>, <b>Bronze</b>, <b>Words</b> in that order: tap whichever button glows, no rush. A full meter sends one shade away; nine in all.</span>' +
          '<span class="ring"></span><span>A red ring under you means grasping hands. <b>Step out:</b> tap the ground (or drag) to walk.</span>' +
          '<span class="mask"></span><span>Halfway, a masked man climbs out. He bleeds: <b>strike him</b> (the button, or tap him).</span>' +
          '</div><p class="desk">Keys: 1 2 3 or J K L for the rite, in order, WASD or click to walk, F to strike.</p>' +
          '<div class="row"><button class="primary" data-lm="ready">Ready</button></div></div>',
      )
    }
  }
  function start(o) {
    opts = { ...c, ...o }
    if (!built) built = build(s)
    active = true
    paused = false
    clock = 0
    realAt = performance.now()
    stats.frames.length = 0
    root.hidden = false
    document.body.classList.add('lemures')
    if (!wrapped) wrap()
    begin()
  }
  function exit() {
    active = false
    paused = false
    root.hidden = true
    document.body.classList.remove('lemures', 'flash')
    bigCard('')
    fight = null
    c.hud?.()
  }
  // While the fight runs, the city's render call draws this scene instead (main.js's loop stays untouched).
  let wrapped = false
  function wrap() {
    wrapped = true
    const city = view.render
    view.render = (...a) => (active ? frame() : city(...a))
    // A flyover film draws through sweep() instead; the fight takes that over too.
    const film = view.sweep
    if (film) view.sweep = (...a) => (active ? frame() : film(...a))
  }

  // ---------- input ----------
  function rite(a, down = true) {
    if (!fight || paused || result) return
    if (a === 'words') {
      if (down) {
        if (held) return
        held = true
        buttons.words.classList.add('held')
        fight.send({ t: 'rite', a: 'words' })
      } else if (held) {
        held = null
        buttons.words.classList.remove('held')
        fight.send({ t: 'rite', a: 'release' })
      }
      return
    }
    if (down) fight.send({ t: 'rite', a })
  }
  for (const [a, b] of Object.entries(buttons)) {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault()
      e.stopPropagation()
      try {
        b.setPointerCapture(e.pointerId)
      } catch {}
      rite(a, true)
    })
    const up = (e) => {
      e.stopPropagation()
      if (a === 'words') rite(a, false)
    }
    b.addEventListener('pointerup', up)
    b.addEventListener('pointercancel', up)
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lm]')
    if (!b) return
    e.stopPropagation()
    const a = b.dataset.lm
    if (a === 'pause') {
      if (result || root.querySelector('[data-lm="ready"]')) return
      paused = !paused
      if (paused)
        bigCard(
          '<h3>Paused</h3><h2>The Lemures of the Puticuli</h2><p>Tap Beans, Bronze, Words in order (the glowing button). Nine rites send nine shades away. Step out of the red rings when the shades reach for you: tap the ground or drag to walk. When the masked man comes, strike him.</p><div class="row"><button class="primary" data-lm="resume">Resume</button><button data-lm="restart">Start again</button><button data-lm="leave">Leave</button></div>',
        )
      else bigCard('')
      realAt = performance.now()
    } else if (a === 'ready') {
      intro = false
      paused = false
      realAt = performance.now()
      bigCard('')
      shout('Beans first')
    } else if (a === 'strike') {
      if (fight?.state?.chief?.hp) engage()
    } else if (a === 'resume') {
      paused = false
      realAt = performance.now()
      bigCard('')
    } else if (a === 'restart' || a === 'again') {
      paused = false
      begin()
    } else if (a === 'eat') {
      eat()
    } else if (a === 'skip') {
      // Hotfix 19 Dec: no softlock. The story goes on as if won; no loot, no kill counted.
      const r = { won: true, skipped: true, readingChoice: true, loot: null, first: false, ms: result?.ms || 0 }
      exit()
      opts.onWin?.(r)
    } else if (a === 'won') {
      const r = result
      exit()
      opts.onWin?.(r)
    } else if (a === 'leave') {
      const r = result || { won: false, ms: fight ? now() : 0, left: true }
      exit()
      opts.onLose?.(r)
    }
  })
  // Eating in the fight (the household's flatbreads and whatever Lucius carries): the best food
  // first, as brawl.js does; the fight decides the cooldown (1.8 s) and caps HP at the max.
  const foods = ['kit', 'salve', 'tonic', 'feast', 'stew', 'wine', 'oil', 'bread', 'posca']
  const food = () => foods.find((k) => s.bag?.[k] > 0 && healing[k])
  function eat() {
    const st = fight?.state,
      k = food()
    if (!st || st.over || paused || !k) return false
    const before = st.you.hp
    fight.send({ t: 'eat', h: healing[k] })
    const gained = st.you.hp - before
    if (gained <= 0) {
      shout(st.you.hp >= st.you.max ? 'You are not hungry' : 'Swallow first', false, 900)
      return false
    }
    if (!--s.bag[k]) delete s.bag[k]
    splat('+' + gained, 'heal', me.x, me.z, 2.2)
    c.sound?.([523, 659], 0.12)
    c.save?.()
    return true
  }
  // The pad: a floating joystick on the left, taps elsewhere (on the chief to fight him).
  const pad = $('.lm-pad')
  let down = null
  pad.addEventListener('pointerdown', (e) => {
    if (!active) return
    e.preventDefault()
    try {
      pad.setPointerCapture(e.pointerId)
    } catch {}
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), moved: false, touch: e.pointerType !== 'mouse' }
  })
  pad.addEventListener('pointermove', (e) => {
    if (!down || down.id !== e.pointerId) return
    if (!down.moved && hypot(e.clientX - down.x, e.clientY - down.y) > 12) {
      down.moved = true
      // A drag anywhere on the ground is a floating joystick, anchored where the thumb came down.
      if (down.touch && !stick) {
        stick = { id: e.pointerId, x: down.x, y: down.y, dx: 0, dy: 0 }
        goal = null
        const el = $('.lm-stick')
        el.hidden = false
        el.style.left = down.x + 'px'
        el.style.top = down.y + 'px'
        el.firstChild.style.transform = ''
      }
    }
    if (stick?.id === e.pointerId) {
      let dx = e.clientX - stick.x,
        dy = e.clientY - stick.y
      const d = hypot(dx, dy)
      if (d > 44) {
        dx *= 44 / d
        dy *= 44 / d
      }
      stick.dx = dx / 44
      stick.dy = dy / 44
      $('.lm-stick b').style.transform = `translate(${dx}px,${dy}px)`
    }
  })
  const lift = (e) => {
    if (!down || down.id !== e.pointerId) return
    const tap = !down.moved && performance.now() - down.at < 450
    if (stick?.id === e.pointerId) {
      stick = null
      $('.lm-stick').hidden = true
    }
    down = null
    if (tap && !pick(e.clientX, e.clientY)) walkTo(e.clientX, e.clientY)
  }
  // Tap-to-walk, as in the city: Lucius walks to the tapped spot on the trodden ground.
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0),
    hitAt = new T.Vector3()
  function walkTo(x, y) {
    if (!fight || paused || result || !built) return false
    ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), built.camera)
    plane.constant = -elevation(wx(me.x), wz(me.z))
    if (!ray.ray.intersectPlane(plane, hitAt)) return false
    let gx = hitAt.x - AX,
      gz = hitAt.z - AZ
    const r = hypot(gx, gz)
    if (r > L.radius) {
      gx *= L.radius / r
      gz *= L.radius / r
    }
    goal = { x: gx, z: gz }
    return true
  }
  pad.addEventListener('pointerup', lift)
  pad.addEventListener('pointercancel', lift)
  function screen(x, y, z) {
    const v = new T.Vector3(wx(x), elevation(wx(x), wz(z)) + y, wz(z)).project(built.camera)
    return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2, v.z]
  }
  function pick(x, y) {
    const st = fight?.state
    if (!st?.chief?.hp || now() < st.chief.from) return false
    const [u, v, z] = screen(st.chief.x, 1, st.chief.z),
      [, top] = screen(st.chief.x, 2.2, st.chief.z)
    const h = Math.abs(v - top)
    if (z < 0 || z > 1 || Math.abs(x - u) > max(30, h * 0.8) || y < top - 20 || y > v + h * 0.9) return false
    engage()
    return true
  }
  function engage() {
    engaged = true
    goal = null
    fight?.send({ t: 'fight' })
    shout('You go for the masked man')
  }
  // Keys: WASD / arrows walk, 1 2 3 or J K L for the rite (3 / L held for the words), F or Space to fight him.
  const riteKeys = { 1: 'bean', j: 'bean', 2: 'bronze', k: 'bronze', 3: 'words', l: 'words' }
  function onKey(e, isDown) {
    if (!active) return
    const k = e.key.toLowerCase()
    e.stopImmediatePropagation()
    if (k === 'escape' && isDown) {
      e.preventDefault()
      return root.querySelector('[data-lm="ready"],[data-lm="resume"],[data-lm="pause"]')?.click()
    }
    if (k === 'enter' && isDown && root.querySelector('[data-lm="ready"]')) {
      e.preventDefault()
      return root.querySelector('[data-lm="ready"]').click()
    }
    if (riteKeys[k]) {
      e.preventDefault()
      if (e.repeat) return
      if (riteKeys[k] === 'words') {
        if (isDown && !held) held = k
        else if (!isDown && held !== k) return
      }
      return rite(riteKeys[k], isDown)
    }
    if (k === 'e' && isDown && !e.repeat) {
      e.preventDefault()
      return eat()
    }
    if ((k === 'f' || k === ' ') && isDown) {
      e.preventDefault()
      if (fight?.state?.chief?.hp) engage()
      return
    }
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault()
      if (isDown) keys.add(k)
      else keys.delete(k)
    }
  }
  addEventListener('keydown', (e) => onKey(e, true), true)
  addEventListener('keyup', (e) => onKey(e, false), true)
  addEventListener('blur', () => keys.clear())

  // ---------- each frame ----------
  function move(dt) {
    let dx = 0,
      dz = 0
    if (stick) {
      dx = stick.dx
      dz = stick.dy
    }
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1
    if (keys.has('d') || keys.has('arrowright')) dx += 1
    if (keys.has('w') || keys.has('arrowup')) dz -= 1
    if (keys.has('s') || keys.has('arrowdown')) dz += 1
    const st = fight.state
    const chief = st.chief?.hp && now() >= st.chief.from ? st.chief : null
    // Screen right / down to the ground, turned by the camera heading.
    ;[dx, dz] = [dx * cos(YAW) + dz * sin(YAW), -dx * sin(YAW) + dz * cos(YAW)]
    let v = hypot(dx, dz)
    if (v > 0.15) {
      if (v > 1) {
        dx /= v
        dz /= v
        v = 1
      }
      me.x += dx * L.walk * dt
      me.z += dz * L.walk * dt
      me.yaw = Math.atan2(dx, dz)
      goal = null
    } else if (goal) {
      const d = hypot(goal.x - me.x, goal.z - me.z),
        sp = L.walk * dt
      if (d <= sp) {
        me.x = goal.x
        me.z = goal.z
        goal = null
      } else {
        me.x += ((goal.x - me.x) / d) * sp
        me.z += ((goal.z - me.z) / d) * sp
        me.yaw = Math.atan2(goal.x - me.x, goal.z - me.z)
      }
    } else if (engaged && chief) {
      const reach = fighter(s).reach
      const d = hypot(chief.x - me.x, chief.z - me.z)
      if (d > reach + 0.2) {
        const sp = min(d - reach, L.walk * dt)
        me.x += ((chief.x - me.x) / d) * sp
        me.z += ((chief.z - me.z) / d) * sp
      }
      me.yaw = Math.atan2(chief.x - me.x, chief.z - me.z)
    }
    const r = hypot(me.x, me.z)
    if (r > L.radius) {
      me.x *= L.radius / r
      me.z *= L.radius / r
    }
    if (!chief) engaged = false
  }
  // M2: standing by the arena shrine for TUNE.vows.stand seconds offers a vow change (skills-view.js).
  let shrineT = 0,
    shrineOn = false
  function shrineCheck(dt) {
    const st = fight?.state
    const at = !!st && !st.over && !result && hypot(me.x - SHRINE.x, me.z - SHRINE.z) < 1.7
    if (at) shrineT += dt
    else shrineT = 0
    const on = at && shrineT >= TUNE.vows.stand
    if (on === shrineOn) return
    shrineOn = on
    vowHooks.shrine?.(on, { where: 'lemures', setVow: (id) => fight?.vow?.(id), lapsed: () => !!fight?.state?.lapsed })
  }
  function frame() {
    const real = performance.now()
    const dtReal = min(0.1, (real - realAt) / 1000)
    realAt = real
    if (!paused) clock += dtReal * 1000
    const t = clock,
      dt = paused ? 0 : dtReal,
      time = real / 1000
    if (fight && !paused) {
      if (!result) move(dt)
      fight.tick()
      shrineCheck(dt)
    }
    const st = fight?.state
    if (st) draw(st, t, dt, time)
    hudUpdate(st, t)
    built.camera.aspect = innerWidth / innerHeight
    built.camera.updateProjectionMatrix()
    view.renderer.render(built.scene, built.camera)
    stats.frames.push(dtReal)
    if (stats.frames.length > 1200) stats.frames.shift()
  }
  const node = new T.Object3D()
  function draw(st, t, dt, time) {
    const B = built
    // Lucius.
    const hy = 0.07
    B.hero.g.position.set(wx(me.x), hy, wz(me.z))
    const turn = Math.atan2(sin(me.yaw - B.hero.g.rotation.y), cos(me.yaw - B.hero.g.rotation.y))
    B.hero.g.rotation.y += turn * min(1, dt * 12)
    animate(B.hero, time, dt, true, false, engaged)
    // Shades (map model shades onto the three meshes).
    for (let i = 0; i < B.shades.length; i++) {
      const sh = B.shades[i]
      if (sh.fade < 0) continue
      const u = (t - sh.fade) / 1200
      if (u >= 1) {
        sh.m.visible = false
        sh.fade = -1
        continue
      }
      sh.m.position.set(wx(sh.x), 0.15 + u * 3.5, wz(sh.z))
      sh.m.material.opacity = 0.6 * (1 - u)
      sh.m.material.color.setRGB(1, 1, 1)
      sh.m.scale.setScalar(1 + u * 0.6)
    }
    for (let i = 0; i < st.shades.length; i++) {
      const x = st.shades[i]
      if (x.gone || t < x.from) continue
      let sh = null
      for (let j = 0; j < B.shades.length; j++) {
        const q = B.shades[j]
        if (q.k === x.k) {
          sh = q
          break
        }
        if (!sh && !q.k && q.fade < 0) sh = q
      }
      if (!sh) continue
      sh.k = x.k
      sh.x = x.x
      sh.z = x.z
      const rise = clamp((t - x.from) / L.riseMs)
      const m = sh.m
      m.visible = true
      const wind = x.tele ? clamp(1 - (x.tele.at - t) / x.tele.ms) : 0
      m.position.set(wx(x.x), -1.9 * (1 - rise) + 0.15 + 0.12 * sin(time * 2 + x.k), wz(x.z))
      m.rotation.y = Math.atan2(me.x - x.x, me.z - x.z)
      m.rotation.x = wind * 0.22 // leaning in to grab
      m.scale.set(1 + wind * 0.25, 1 + wind * 0.15, 1 + wind * 0.25)
      // Arms hang a little forward at rest, stirring; during the telegraph they rise and reach.
      m.morphTargetInfluences[0] = clamp(0.05 + 0.05 * sin(time * 1.7 + x.k) + wind * 0.95)
      m.material.opacity = (0.61 + 0.1 * sin(time * 9 + x.k * 3) * sin(time * 2.3 + x.k)) * (0.4 + 0.6 * rise) + wind * 0.22
      m.material.color.setRGB(1, 1 - wind * 0.45, 1 - wind * 0.55)
    }
    for (let i = 0; i < B.teles.length; i++) {
      const g = B.teles[i],
        x = st.teles[i]
      g.visible = !!x
      if (!x) continue
      g.position.set(wx(x.x), 0, wz(x.z))
      g.scale.set(x.r, 1, x.r)
      g.morphTargetInfluences[0] = clamp(1 - (x.at - t) / x.ms)
      g.material.opacity = 0.95 + 0.05 * sin(time * 12)
    }
    // The chief.
    const c = st.chief
    if (c && t >= c.from - 1200) {
      B.chief.g.visible = true
      const climb = clamp((t - (c.from - 1200)) / 1200)
      B.chief.g.position.set(wx(c.x), 0.07 - 1.6 * (1 - climb), wz(c.z))
      if (c.hp) B.chief.g.rotation.y = Math.atan2(me.x - c.x, me.z - c.z)
      animate(B.chief, time, dt, true, false, !!c.hp)
      if (!c.hp) {
        B.chief.g.rotation.x = min(PI / 2.2, (B.chief.g.rotation.x || 0) + dt * 3)
      } else B.chief.g.rotation.x = 0
      B.carried.intensity = 14 + 3 * sin(time * 13)
      B.mark.visible = !!c.hp
      B.mark.position.set(wx(c.x), 0.2, wz(c.z))
      B.mark.material.opacity = 0.55 + 0.3 * sin(time * 5)
      holdLamp(B.chief)
      const hand = B.chief.joints[2]
      hand.updateWorldMatrix(true, false)
      const light = B.carried.position.copy(B.wick).applyMatrix4(hand.matrixWorld)
      const points = B.flames.geometry.attributes.position
      points.setXYZ(points.count - 1, light.x, light.y - elevation(light.x, light.z), light.z)
      points.needsUpdate = true
      B.flames.geometry.setDrawRange(0, points.count)
    } else {
      B.chief.g.visible = false
      B.mark.visible = false
      B.carried.intensity = 0
      B.flames.geometry.setDrawRange(0, B.flames.geometry.attributes.position.count - 1)
    }
    // Rite effects.
    const ub = (t - fx.beans) / 600
    B.beans.count = ub < 1 ? 9 : 0
    if (ub < 1) {
      const fwdX = sin(B.hero.g.rotation.y),
        fwdZ = cos(B.hero.g.rotation.y)
      for (let i = 0; i < 9; i++) {
        const spread = (i - 4) * 0.18,
          d = ub * (2.4 + (i % 3) * 0.5)
        const x = me.x - fwdZ * spread * ub * 2 - fwdX * d,
          z = me.z + fwdX * spread * ub * 2 - fwdZ * d
        node.position.set(wx(x), 1.3 + 2.2 * ub * (1 - ub) * 2 - ub * 1.2, wz(z))
        node.updateMatrix()
        B.beans.setMatrixAt(i, node.matrix)
      }
      B.beans.instanceMatrix.needsUpdate = true
    }
    const uc = (t - fx.clash) / 450
    B.clash.visible = uc < 1
    B.clash.material.opacity = uc < 1 ? 0.9 * (1 - uc) : 0
    B.clash.position.set(wx(me.x), 0.25 + uc, wz(me.z))
    B.clash.scale.setScalar(0.4 + clamp(uc) * 3)
    const uf = (t - fx.flash) / 650
    B.flash.visible = uf < 1
    B.flash.material.opacity = uf < 1 ? 0.4 * (1 - uf) * (1 - uf) : 0
    if (fx.flashAt) B.flash.position.set(wx(fx.flashAt.x), 2.4, wz(fx.flashAt.z))
    // Fog drift, lamp flicker.
    B.fog.material.map.offset.set(time * 0.012, time * 0.008)
    B.lamp.intensity = 28 + 4 * sin(time * 11) + 2 * sin(time * 17)
    // Camera: behind and above Lucius, looking north towards the chief's pit; a shake on a grab.
    const portrait = innerHeight > innerWidth
    const tx = me.x * 0.75,
      tz = me.z * 0.75 - 1.5
    const back = portrait ? 15 : 12.5,
      up = portrait ? 12.5 : 10
    const shake = clamp(1 - (t - fx.shake) / 300) * 0.25
    const gy = elevation(wx(tx), wz(tz))
    // From the south-south-east, so Lucius and the chief (who meet on a north-south line) never hide each other.
    B.camera.position.set(wx(tx) + sin(YAW) * back + shake * sin(t * 0.09), gy + up, wz(tz) + cos(YAW) * back)
    B.camera.lookAt(wx(tx), gy + 0.6, wz(tz))
    B.camera.fov = portrait ? 52 : 46
  }
  function hudUpdate(st, t) {
    if (!st) return
    const card = $('.lm-card')
    const inside = st.teles.some((x) => hypot(me.x - x.x, me.z - x.z) <= x.r)
    const winding = st.teles.length > 0
    card.classList.toggle('danger', inside)
    card.classList.toggle('warn', winding && !inside)
    const left = L.shades - st.banished
    const title = 'The Lemures · ' + st.banished + ' / ' + L.shades + ' sent away'
    const strong = card.querySelector('strong')
    if (strong.textContent !== title) strong.textContent = title
    card.querySelector(':scope > i b').style.width = (100 * left) / L.shades + '%'
    let hint
    if (st.over === 'win') hint = 'The pits are quiet'
    else if (st.over === 'lose') hint = 'You fall'
    else if (t < st.beat0) hint = 'Get ready'
    else if (winding) {
      const x = st.teles.slice().sort((a, b) => a.at - b.at)[0]
      hint = 'Grasping hands · ' + (inside ? 'Step out of the red!' : 'Clear') + ' ' + max(0, (x.at - t) / 1000).toFixed(1) + 's'
    } else if (st.chief?.hp && !left) hint = 'All nine shades are gone · now strike the masked man'
    else if (st.chief?.hp && t >= st.chief.from && !engaged && !st.you.fight) hint = 'The masked man bleeds · strike him'
    else if (left) hint = 'Beans, bronze, words · tap the glowing button'
    else hint = 'The rite is complete'
    const span = card.querySelector(':scope > span')
    if (span.textContent !== hint) span.textContent = hint
    const ch = card.querySelector('.lm-chief')
    ch.hidden = !st.chief
    if (st.chief) {
      ch.querySelector('em').textContent = L.chief.name + ' · lvl ' + L.chief.level + '   ' + st.chief.hp + ' / ' + st.chief.max
      ch.querySelector('b').style.width = (100 * st.chief.hp) / st.chief.max + '%'
    }
    const pill = $('.lm-you'),
      under = Math.round(card.getBoundingClientRect().bottom + 8) + 'px'
    if (pill.style.top !== under) pill.style.top = under
    const y = st.you
    const yb = $('.lm-you b')
    yb.style.width = (100 * y.hp) / y.max + '%'
    yb.classList.toggle('low', y.hp <= y.max * 0.3)
    $('.lm-you em').textContent = y.hp + ' / ' + y.max
    const k = food(),
      eatBtn = $('.lm-eat')
    eatBtn.hidden = !k || !!st.over
    if (k) {
      const label = items[k][0] + ' ×' + s.bag[k]
      if (eatBtn.lastChild.textContent !== label) eatBtn.lastChild.textContent = label
      eatBtn.disabled = y.hp >= y.max
    }
    const shoutTop = Math.round(pill.getBoundingClientRect().bottom + 8) + 'px'
    if ($('.lm-shout').style.top !== shoutTop) $('.lm-shout').style.top = shoutTop
    // Phase 2: the strike button, the chief's name tag over his head.
    const chiefUp = !!st.chief?.hp && t >= st.chief.from - 1200 && !st.over
    const strikeBtn = $('.lm-strike')
    strikeBtn.hidden = !chiefUp
    if (chiefUp) {
      const on = engaged || st.you.fight
      strikeBtn.classList.toggle('on', on)
      const label = on ? 'Fighting the masked man' : 'Strike the masked man'
      if (strikeBtn.firstChild.textContent !== label) strikeBtn.firstChild.textContent = label
    }
    $('.lm-rite').classList.toggle('last', chiefUp && !left)
    const tag = $('.lm-tag')
    tag.hidden = !chiefUp
    if (chiefUp) {
      const [u, v, z] = screen(st.chief.x, 2.75, st.chief.z)
      tag.hidden = z < 0 || z > 1
      const w = tag.offsetWidth / 2 + 6
      tag.style.left = clamp(u, w, innerWidth - w) + 'px'
      tag.style.top = max(tag.offsetHeight + 6, v) + 'px'
      tag.querySelector('b').style.width = (100 * st.chief.hp) / st.chief.max + '%'
    }
    // Where a tap sent him.
    const dest = $('.lm-dest')
    dest.hidden = !goal
    if (goal) {
      const [u, v] = screen(goal.x, 0.05, goal.z)
      dest.style.left = u + 'px'
      dest.style.top = v + 'px'
    }
    // Until he has stepped out of a ring once, a ghost thumb shows the way out of the one he stands in.
    const hintEl = $('.lm-hint')
    const ring = inside && !st.stats.dodged && !goal && !stick ? st.teles.find((x) => hypot(me.x - x.x, me.z - x.z) <= x.r) : null
    hintEl.hidden = !ring
    if (ring) {
      // Away from the hands reaching for him (or from the ring's centre, or towards the middle).
      const from = st.shades.find((x) => x.k === ring.k) || ring
      let ax = me.x - from.x,
        az = me.z - from.z
      if (hypot(ax, az) < 0.3) [ax, az] = [-me.x || 1, -me.z]
      const d = hypot(ax, az) || 1
      let gx = ring.x + (ax / d) * (ring.r + 1),
        gz = ring.z + (az / d) * (ring.r + 1)
      if (hypot(gx, gz) > L.radius - 0.5) {
        const k = hypot(ring.x, ring.z) || 1
        gx = ring.x - (ring.x / k) * (ring.r + 1)
        gz = ring.z - (ring.z / k) * (ring.r + 1)
      }
      const [x0, y0] = screen(me.x, 0.1, me.z),
        [x1, y1] = screen(gx, 0.1, gz)
      const u = ((performance.now() / 1100) % 1) ** 0.7
      const ghost = hintEl.firstChild
      ghost.style.transform = `translate(${x0 + (x1 - x0) * u}px,${y0 + (y1 - y0) * u}px)`
      ghost.style.opacity = String(1 - u * 0.6)
      hintEl.lastChild.style.transform = `translate(${x0}px,${y0 + 26}px) translateX(-50%)`
    }
    // The rite meter and the beat.
    const done = st.banished >= L.shades
    $('.lm-meter b').style.width = (100 * st.meter) / st.need + '%'
    $('.lm-meter span').textContent = done ? 'The rite is complete' : 'Rite ' + (st.banished + 1) + ' · combo ' + st.rite.combo
    const b = st.rite.beatAt(t)
    const pulse = t >= st.beat0 - 200 ? clamp(1 - b.phase * 2.2) + clamp((b.phase - 0.82) * 5) : 0
    for (const [a, el] of Object.entries(buttons)) {
      const want = !done && st.rite.want === a
      el.classList.toggle('want', want)
      if (want) el.style.setProperty('--pulse', pulse.toFixed(2))
      el.disabled = done
    }
    if (b.beat !== lastBeat && t >= st.beat0 - 50 && !done && !st.over) {
      lastBeat = b.beat
      c.sound?.([b.beat % 3 === 0 ? 392 : 330], 0.05)
    }
    // Hitsplats.
    const tNow = performance.now()
    for (const sp of splats) {
      const u = (tNow - sp.at) / 900
      if (u >= 1) {
        if (sp.e.style.opacity !== '0') sp.e.style.opacity = '0'
        continue
      }
      const [x, yy] = screen(sp.x, sp.y + u * 0.8, sp.z)
      sp.e.style.left = x + 'px'
      sp.e.style.top = yy + 'px'
      sp.e.style.opacity = String(1 - u * u)
    }
    if (tNow > shoutUntil) $('.lm-shout').classList.remove('on')
  }
  return {
    start,
    active: () => active,
    state: () => fight?.state,
    clock: () => now(),
    built: () => built,
    yaw: YAW,
    send: (m) => fight?.send(m),
    leave: () => active && root.querySelector('[data-lm="leave"]')?.click(),
    get me() {
      return me
    },
    pick,
    screen,
    fps() {
      const f = stats.frames.slice(30).filter((x) => x > 0)
      if (!f.length) return null
      const sorted = f.slice().sort((a, b) => a - b)
      const mean = f.reduce((a, b) => a + b, 0) / f.length
      return {
        fps: Math.round(10 / mean) / 10,
        median: Math.round(sorted[Math.floor(sorted.length / 2)] * 1000 * 10) / 10,
        p95: Math.round(sorted[Math.floor(sorted.length * 0.95)] * 1000 * 10) / 10,
        frames: f.length,
      }
    },
    resetFrames: () => (stats.frames.length = 0),
  }
}

// Test hook (tests/m1-models.js): the night stage, built without starting a fight.
export { build as buildLemuresScene }
