// M2 (W6): the Aerarium vaults under the Temple of Saturn, a real interior drawn in its own small scene on
// the city's renderer while Lucius is inside (the lemures-view.js pattern), and the staging of The Doors of
// Saturn (1.7) on it. The quest runner (quests-view.js) still runs every step (speech panel, games, choice);
// this module only decides what the camera sees behind them: the shut doors, Metellus in the doorway with
// Caesar's soldiers below him (Caesar himself is never drawn: he is a voice beyond the doors), the doors
// forced, the count with soldiers carrying out bars, the drain. Plan, beats and shots: aerarium.js.
// Also: the city mood 'arrival' pickets (soldiers posted round the Forum, one merged mesh).
// One main.js hook:
//   import('./aerarium-view.js').then((m) => m.aerariumHook({ s, p, view, m1, save, hud, notify, sound, audio, close, display, btn, actions })) // M2 hook
// Dev and tests: ?aerarium=1 walks into the vaults after Begin; ?doors=1 sets up The Doors of Saturn (dev
// save edit: prerequisites, gates, the dev unlock) and follows it. window.__aerarium for tests.
// Cheap on a phone: static stone, props and each metal are one mesh each; people are art.js persons baked
// into one mesh each; about 25 draw calls, three point lamps and one door light, no shadows.
import { sparrowFight } from '../../stories/sparrow.js'
import { stageFrame } from '../../stories/ctx.js'
import { rackGame } from '../../stories/count.js'
import { city } from '../map/extent.js'
import { at as inCity, placed, yawAt } from '../city/city-turn.js'
import { PLAN } from '../city/city-plan.js'
import * as T from 'three'
import { partsOf } from './great-view.js'
import { Stone, unpack, LAMP } from './landmark-view.js'
import { person } from '../../art.js'
import * as Q from '../quests/quests.js'
import { isOpen, unlock } from '../buildings/gates.js'
import { cityMood } from '../city/city-mood.js'
import { distance, nearest } from '../city/world.js'
import { minigames, registerMinigame, registerBoss } from '../game/registry.js'
import { fighter, strike } from '../arena/brawl.js'
import { registerFallbacks } from '../minigames/doors-games.js'
import { startArena } from '../arena/arena-view.js' // quest arena: the vault thief in the Forum
import { PLACE, QUEST, plan, hidingSpots, beat, lineIndex, insideStep, shotFor, stands, outdoors, THIEF, thiefFight, thiefInput } from './aerarium.js'
import { xpFor } from '../player/xp.js'
import { arrivalFilm } from '../quests/arrival-film-view.js'
import { text as text2 } from '../../quests/text-ink2.js'
import { text as text1 } from '../../quests/text-slice.js'

// The fallback 'hide' and 'inventory' games (W5's replace them when registered).
registerFallbacks(registerMinigame, minigames)

const { PI, sin, cos, min, max, atan2 } = Math
const clamp = (x, a = 0, b = 1) => max(a, min(b, x))
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const M = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz))
// parts: [geometry, colour | null (keep the geometry's colours), matrix]. One vertex-coloured geometry.
// planar: UVs from world position on the face's main axis (stone texture, metres / tile).
export function merge(parts, planar = 0) {
  const pos = [],
    nor = [],
    col = [],
    uv = []
  for (const [g, color, m] of parts) {
    const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m)
    if (!q.attributes.normal) q.computeVertexNormals()
    const c = color == null ? null : new T.Color(color),
      p = q.attributes.position,
      n = q.attributes.normal,
      k = q.attributes.color
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      pos.push(x, y, z)
      nor.push(n.getX(i), n.getY(i), n.getZ(i))
      if (c) col.push(c.r, c.g, c.b)
      else if (k) col.push(k.getX(i), k.getY(i), k.getZ(i))
      else col.push(1, 1, 1)
      if (planar && g.parameters?.openEnded) {
        // Unroll the barrel. Switching projection axes midway stretched the joints.
        const { height, radiusTop } = g.parameters
        uv.push(q.attributes.uv.getY(i) * height / planar, q.attributes.uv.getX(i) * PI * radiusTop / planar)
      } else if (planar) {
        const ax = Math.abs(n.getX(i)),
          ay = Math.abs(n.getY(i)),
          az = Math.abs(n.getZ(i))
        if (ay >= ax && ay >= az) uv.push(x / planar, z / planar)
        else if (ax >= az) uv.push(z / planar, y / planar)
        else uv.push(x / planar, y / planar)
      }
    }
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  out.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  if (planar) out.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  out.computeBoundingSphere()
  return out
}
const box = new T.BoxGeometry(),
  cyl = (n = 10) => new T.CylinderGeometry(1, 1, 1, n),
  cone = new T.ConeGeometry(1, 1, 7),
  ball = new T.IcosahedronGeometry(1, 1),
  disc = new T.CylinderGeometry(1, 1, 1, 14)
// A person from art.js baked into one geometry at the origin, facing +z; paint: [[from, to]], carry: parts at the right fist.
export function figure(model, { paint = [], carry = null, kit, cloak = false, extra = [], mounted = false, pose = null } = {}) {
  const a = mounted ? person(model, false, {}, true) : model === 'hero' ? person('hero', cloak, kit) : person(model, false, { carry, dye: paint })
  // Spread the thighs around the barrel and let the shins hang from the knees.
  if (mounted) for (const i of [1, 3]) {
    const side = i === 1 ? -1 : 1
    const thigh = a.limbs[i], shin = a.joints[i]
    a.limbs[i - 1].rotation.set(i === 1 ? -0.42 : -0.29, 0, side * 0.25)
    thigh.position.x = side * 0.35
    thigh.rotation.set(-0.61, 0, side * 0.81)
    shin.quaternion.copy(thigh.quaternion).invert()
    shin.rotateX(0.2)
  }
  if (carry) a.limbs[0].rotation.set(-0.93, 0, -0.36)
  if (pose) pose.forEach((v, i) => a.limbs[i].rotation.set(...v)) // left arm, left leg, right arm, right leg
  a.g.updateMatrixWorld(true)
  const root = a.g.matrixWorld.clone().invert()
  // The rigid sandal sole is 0.015 above the rig origin.
  const floor = !mounted && ['levy', 'picket', 'hero', 'porter', 'aquila'].includes(model) ? -0.015 * a.g.scale.y : 0.02
  const place = M(0, floor, 0, a.g.scale.x, a.g.scale.y, a.g.scale.z)
  const swaps = paint.map(([f, t]) => [new T.Color(f), new T.Color(t)])
  const parts = []
  a.g.traverse((m) => {
    if (!m.isMesh || !m.geometry?.attributes?.position) return
    const g = m.geometry.clone()
    const c = g.attributes.color
    if (c && swaps.length)
      for (let i = 0; i < c.count; i++)
        for (const [f, t] of swaps)
          if (Math.abs(c.getX(i) - f.r) + Math.abs(c.getY(i) - f.g) + Math.abs(c.getZ(i) - f.b) < 1e-3) {
            c.setXYZ(i, t.r, t.g, t.b)
            break
          }
    parts.push([g, m.geometry.attributes.color ? null : m.material?.color?.getHex?.() ?? 0xcccccc, place.clone().multiply(root.clone().multiply(m.matrixWorld))])
  })
  if (carry) {
    const fist = new T.Vector3(0, -0.641, 0).applyMatrix4(a.limbs[0].matrixWorld).applyMatrix4(root)
    const grip = place.clone().multiply(M(fist.x, fist.y, fist.z))
    for (const [g, tint, m] of carry()) parts.push([g, tint, grip.clone().multiply(m)])
  }
  parts.push(...extra)
  if (!mounted) parts.push([new T.CircleGeometry(0.5, 10).rotateX(-PI / 2), 0x2a231c, M(0, floor < 0 ? 0.004 : 0.03, 0)])
  return parts
}
// Bake a list of [parts, x, z, yaw] into one geometry.
export const crowd = (list) => list.flatMap(([parts, x, z, yaw = 0]) => parts.map(([g, c, m]) => [g, c, M(x, 0, z, 1, 1, 1, 0, yaw).multiply(m)]))
export const face = (x, z, tx, tz) => atan2(tx - x, tz - z)
// Caesar's men, one livery (Cameron, 20:59): red tunics and cloaks, red shields with gilded rims and bosses.
export const LIVERY = [
  [0x801d22, 0xb0281f],
  [0x9f221e, 0x981e18],
  [0xd59a46, 0xe8b84a],
  [0xa9b7bf, 0xe8b84a],
]
export const legionary = (carry, more = [], mounted = false) =>
  figure('levy', { paint: LIVERY, carry, mounted, extra: [[new T.BoxGeometry(), 0x9a1f1a, M(0, 0.87, -0.37, 0.72, 0.94, 0.08, 0.12)], ...more] })
// The Thirteenth's standard: a pole, a crossbar and a red vexillum lettered LEG XIII (the cloth is a textured quad).
export function vexillumTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 160
  const g = c.getContext('2d')
  g.fillStyle = '#a3201b'
  g.fillRect(0, 0, 128, 160)
  g.strokeStyle = '#e8b84a'
  g.lineWidth = 6
  g.strokeRect(6, 6, 116, 130)
  g.fillStyle = '#f3d27a'
  g.font = 'bold 34px Georgia, serif'
  g.textAlign = 'center'
  g.fillText('LEG', 64, 62)
  g.fillText('XIII', 64, 108)
  for (let i = 0; i < 6; i++) g.fillRect(10 + i * 21, 140, 8, 20) // the fringe
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
export function standardParts(x, z, yaw = 0, h = 3.4) {
  const L = (lx, ly, lz, sx, sy, sz) => M(x + lx * cos(yaw) + lz * sin(yaw), ly, z - lx * sin(yaw) + lz * cos(yaw), sx, sy, sz, 0, yaw)
  return [
    [new T.CylinderGeometry(1, 1, 1, 6), 0x6b4a2e, L(0, h / 2, 0, 0.045, h, 0.045)],
    [new T.BoxGeometry(), 0xc89a48, L(0, h - 0.1, 0, 0.8, 0.06, 0.13)],
    [new T.ConeGeometry(1, 1, 6), 0xd0d4da, L(0, h + 0.14, 0, 0.06, 0.3, 0.06)],
  ]
}
// The cloth quads of standards at (x, z, yaw, h): one geometry with UVs for vexillumTexture().
export function vexilla(list) {
  const pos = [],
    uv = []
  for (const [x, z, yaw = 0, h = 3.4] of list) {
    const corners = [
      [-0.38, h - 0.12],
      [0.38, h - 0.12],
      [0.38, h - 1.05],
      [-0.38, h - 1.05],
    ].map(([lx, y]) => [x + lx * cos(yaw) + 0.06 * sin(yaw), y, z - lx * sin(yaw) + 0.06 * cos(yaw)])
    const [a, b, c, d] = corners
    pos.push(...a, ...d, ...b, ...b, ...d, ...c)
    uv.push(0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

// ---- textures ------------------------------------------------------------------------------------------
function ashlar() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  g.fillStyle = '#5a4c3a'
  g.fillRect(0, 0, 256, 256)
  // Two courses of tufa blocks per tile, the joints staggered; each block a little different.
  for (let row = 0; row < 4; row++)
    for (let col = -1; col < 3; col++) {
      const x = col * 128 + (row % 2) * 64,
        y = row * 64
      const l = 150 + rnd() * 40
      g.fillStyle = 'rgb(' + Math.round(l + 18) + ',' + Math.round(l + 6) + ',' + Math.round(l - 22) + ')'
      g.fillRect(x + 3, y + 3, 122, 58)
      for (let i = 0; i < 40; i++) {
        g.fillStyle = 'rgba(60,45,30,' + (0.05 + rnd() * 0.1) + ')'
        g.fillRect(x + 3 + rnd() * 118, y + 3 + rnd() * 54, 2 + rnd() * 6, 2 + rnd() * 4)
      }
    }
  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,240,200,1)')
  r.addColorStop(0.3, 'rgba(255,190,110,.55)')
  r.addColorStop(1, 'rgba(255,160,80,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}

// ---- the vaults ------------------------------------------------------------------------------------------
const tufa = 0xd2c19c,
  tufaDark = 0xa89878,
  floorStone = 0xb3a58a,
  wood = 0x6b4a2e,
  woodDark = 0x4a3220,
  bronze = 0x9a6a32,
  iron = 0x3b3a38,
  linen = 0xd9ceb2,
  leather = 0x7a5232,
  clay = 0xb0603a
const SPRING = 3 // corridor walls; the barrel vault springs from here
const BAY_SPRING = 2.1
function shell() {
  const P = []
  const wall = (x0, z0, x1, z1, h, y0 = 0, t = 0.5, c = tufa) => {
    const w = Math.abs(x1 - x0) || t,
      d = Math.abs(z1 - z0) || t
    P.push([box, c, M((x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2, w, h, d)])
  }
  const { door, bays, decrees: R, oil } = plan
  // Floor of the whole vault (flagstones) and the Forum paving outside.
  P.push([box, floorStone, M(0, -0.1, -11.5, 18, 0.2, 25)])
  P.push([box, 0xc2b294, M(0, -0.1, 9, 30, 0.2, 16)])
  // The podium face: tufa ashlar, the door opening, a cornice; columns of the temple above.
  wall(-15, 0.4, -door.half, 0.4, 6, 0, 0.8)
  wall(door.half, 0.4, 15, 0.4, 6, 0, 0.8)
  wall(-door.half, 0.4, door.half, 0.4, 6 - door.height, door.height, 0.8)
  P.push([box, 0xe3d6b8, M(0, 6.1, 0.55, 30.4, 0.3, 1.2)])
  P.push([box, 0xd9ccae, M(0, 6.45, -2.5, 29, 0.4, 7)])
  for (let i = 0; i < 6; i++) {
    const x = -10 + i * 4
    P.push([cyl(14), 0xeee3c8, M(x, 10.6, -1.6, 0.62, 8.2, 0.62)])
    P.push([box, 0xe6dabd, M(x, 6.75, -1.6, 1.5, 0.3, 1.5)])
    P.push([box, 0xe6dabd, M(x, 14.85, -1.6, 1.5, 0.3, 1.5)])
  }
  P.push([box, 0xe9dec4, M(0, 15.6, -1.6, 22, 1.2, 1.9)])
  // Bronze door frame round the opening, on both faces.
  for (const z of [0.82, -0.02]) {
    P.push([box, bronze, M(-door.half - 0.1, door.height / 2, z, 0.2, door.height, 0.06)])
    P.push([box, bronze, M(door.half + 0.1, door.height / 2, z, 0.2, door.height, 0.06)])
    P.push([box, bronze, M(0, door.height + 0.1, z, door.half * 2 + 0.4, 0.2, 0.06)])
  }
  // A flush threshold clears the sandals of Metellus and the smiths.
  P.push([box, 0xcdbf9f, M(0, -0.046, 1.3, 4, 0.1, 1)])
  // Vestibule and corridor walls (with gaps where the bays open).
  wall(-2.4, 0, -2.4, -4, SPRING)
  wall(2.4, 0, 2.4, -4, SPRING)
  wall(-2.4, -4, -2, -4, SPRING, 0, 0.3)
  wall(2, -4, 2.4, -4, SPRING, 0, 0.3)
  for (const s of [-1, 1]) {
    wall(2 * s, -4, 2 * s, -5, SPRING)
    wall(2 * s, -11, 2 * s, -12.5, SPRING)
    wall(2 * s, -19, 2 * s, -21, SPRING)
    // Ledges where the narrower corridor vault meets the vestibule walls.
    P.push([box, tufaDark, M(2.2 * s, SPRING + 0.08, -2, 0.5, 0.16, 4)])
  }
  // Bays and the decrees room: three walls each, lower, under their own vaults.
  for (const r of [...bays, R]) {
    const far = r.x0 < 0 ? r.x0 : r.x1
    wall(far, r.z0, far, r.z1, BAY_SPRING + 0.1)
    wall(r.x0, r.z0, r.x1, r.z0, BAY_SPRING + 0.1)
    wall(r.x0, r.z1, r.x1, r.z1, BAY_SPRING + 0.1)
    // Close the ends above the corridor opening and behind the shelves.
    const jamb = Math.sign(far) * 2.125
    wall(jamb, r.z0, jamb, r.z1, 2.4, SPRING, 0.25, tufaDark)
    P.push([box, tufaDark, M(far, BAY_SPRING + 1.75, (r.z0 + r.z1) / 2, 0.5, 3.3, r.z1 - r.z0)])
  }
  // End wall with the low door to the priests' oil store, and the store itself.
  wall(-2, -21, -0.7, -21, SPRING + 2)
  wall(0.7, -21, 2, -21, SPRING + 2)
  wall(-0.7, -21, 0.7, -21, SPRING + 2 - 2.1, 2.1)
  wall(oil.x0, oil.z0, oil.x0, oil.z1, 2.6)
  wall(oil.x1, oil.z0, oil.x1, oil.z1, 2.6)
  wall(oil.x0, oil.z0, oil.x1, oil.z0, 2.6)
  P.push([box, tufaDark, M(0, 2.7, (oil.z0 + oil.z1) / 2, oil.x1 - oil.x0 + 0.5, 0.2, oil.z1 - oil.z0)])
  return P
}
// The vaults overhead: barrel vaults over the corridor and every bay (hidden for the plan view).
function vaults() {
  const P = []
  const arch = (r, len) => new T.CylinderGeometry(r, r, len, 14, 1, true, 0, PI).rotateX(PI / 2).rotateZ(PI / 2)
  P.push([arch(2, 21), tufaDark, M(0, SPRING, -10.5)])
  for (const r of [...plan.bays, plan.decrees]) {
    const zc = (r.z0 + r.z1) / 2,
      depth = r.z1 - r.z0
    const far = r.x0 < 0 ? r.x0 : r.x1
    // Stop at the jamb. Extending to the centre hung a stone curtain across the aisle.
    const near = Math.sign(far) * 2
    P.push([arch(depth / 2, Math.abs(far - near)).rotateY(PI / 2), tufaDark, M((far + near) / 2, BAY_SPRING, zc)])
  }
  return P
}
// Shelves, chests, decrees, jars, lampstands, the scales, the clerks' table, the drain grating.
function props() {
  const P = []
  const shelf = (x, z, w, d, levels = 3, h = 1.8) => {
    const L = (lx, ly, lz, sx, sy, sz) => M(x + lx, ly, z + lz, sx, sy, sz)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push([box, woodDark, L((sx * w) / 2, h / 2, (sz * d) / 2, 0.08, h, 0.08)])
    for (let i = 0; i < levels; i++) P.push([box, wood, L(0, 0.25 + (i * (h - 0.3)) / (levels - 1), 0, w, 0.05, d)])
  }
  // Racks: bay 1 (gold), bay 2 (silver), bay 3 (the twentieth, the old gold, the silver and the sacks).
  for (const [x, z0, z1] of [
    [-7.9, -10.6, -5.4],
    [7.9, -10.6, -5.4],
    [-7.9, -18.6, -12.9],
  ]) {
    const n = 3
    for (let i = 0; i < n; i++) shelf(x, z0 + ((i + 0.5) * (z1 - z0)) / n, 0.6, (z1 - z0) / n - 0.1)
  }
  for (const [x0, x1, z] of [
    [-7.4, -3, -5.58],
    [3, 7.4, -5.58],
    [-7.4, -3, -10.42],
    [3, 7.4, -10.42],
  ])
    shelf((x0 + x1) / 2, z, x1 - x0, 0.55, 3, 1.5)
  // Decrees: shelves of scroll boxes and tied bundles of wax tablets, two hundred years of them.
  for (let i = 0; i < 3; i++) shelf(7.9, -17.75 + i * 2, 0.6, 1.9, 4, 2)
  for (const [x0, x1, z] of [
    [3, 7.3, -13],
    [3, 7.3, -18.5],
  ])
    shelf((x0 + x1) / 2, z, x1 - x0, 0.5, 4, 2)
  let seed = 3
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const paper = [0xcdb98e, 0xbfa676, 0xd8c8a0, 0x9c8058]
  const bundle = (x, y, z, along) => {
    for (let k = 0; k < 6; k++) {
      const u = (k - 2.5) * (along ? 0.3 : 0.22) + (rnd() - 0.5) * 0.01
      const c = paper[Math.floor(rnd() * 4)]
      if (rnd() < 0.55) P.push([cyl(8), c, M(x + (along ? 0 : u), y + 0.105, z + (along ? u : 0), 0.08, 0.32, 0.08, PI / 2, along ? PI / 2 : 0)])
      else P.push([box, c, M(x + (along ? 0 : u), y + 0.115, z + (along ? u : 0), along ? 0.3 : 0.2, 0.18, along ? 0.2 : 0.3)])
    }
  }
  for (let i = 0; i < 3; i++) for (let l = 0; l < 4; l++) bundle(7.9, 0.25 + (l * 1.7) / 3, -17.75 + i * 2, true)
  for (const z of [-13, -18.5]) for (let l = 0; l < 4; l++) for (let k = 0; k < 3; k++) bundle(3.75 + k * 1.4, 0.25 + (l * 1.7) / 3, z, false)
  // The plate chest in bay 1 (silver plate from old spoils, by the piece), its lid up.
  P.push([box, woodDark, M(-6.9, 0.37, -9.65, 1.2, 0.74, 0.75)])
  P.push([box, bronze, M(-6.9, 0.76, -9.65, 1.24, 0.06, 0.79)])
  P.push([box, woodDark, M(-6.9, 1.05, -10.04, 1.2, 0.6, 0.06, -0.16)])
  for (let i = 0; i < 5; i++) P.push([cyl(9), 0xd5d8dc, M(-7.3 + i * 0.2, 0.85, -9.65, 0.08, 0.12, 0.08)])
  // Keep the oil jars clear of the lampstand's foot.
  for (let i = 0; i < 7; i++) {
    const x = i < 4 ? -0.96 + i * 0.64 : [-1.03, -0.41, 0.74][i - 4],
      z = -23.4 + Math.floor(i / 4) * 0.8
    P.push([ball, clay, M(x, 0.42, z, 0.29, 0.42, 0.29)])
    P.push([cyl(8), clay, M(x, 0.92, z, 0.1, 0.22, 0.1)])
  }
  P.push([box, wood, M(1.03, 0.5, -21.8, 0.7, 0.06, 0.45)])
  for (const x of [0.78, 1.28]) P.push([box, woodDark, M(x, 0.235, -21.8, 0.06, 0.47, 0.39)])
  // The drain grating in bay 3's floor: a dark mouth and iron bars.
  const D = plan.drain
  P.push([disc, 0x0b0907, M(D.x, 0.012, D.z, D.r + 0.05, 0.02, D.r + 0.05)])
  for (let i = -3; i <= 3; i++) P.push([box, iron, M(D.x + i * 0.12, 0.03, D.z, 0.04, 0.04, 2 * Math.sqrt(D.r ** 2 - (i * 0.12) ** 2))])
  P.push([box, iron, M(D.x, 0.035, D.z, D.r * 2, 0.04, 0.05)])
  // The clerks' table in the vestibule: the ledger open, a lamp, the scales for weighing.
  P.push([box, wood, M(-1.5, 0.75, -3.1, 0.9, 0.06, 1.5)])
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push([box, woodDark, M(-1.5 + sx * 0.38, 0.37, -3.1 + sz * 0.66, 0.06, 0.74, 0.06)])
  P.push([box, 0xe8dcbc, M(-1.5, 0.79, -3.0, 0.5, 0.02, 0.36)])
  P.push([cyl(8), bronze, M(1.44, 0.9, -3.4, 0.05, 1.8, 0.05)])
  P.push([box, bronze, M(1.44, 1.78, -3.4, 0.9, 0.04, 0.04)])
  for (const s of [-1, 1]) {
    const x = 1.44 + s * 0.42
    P.push([cyl(10), bronze, M(x, 1.45, -3.4, 0.17, 0.03, 0.17)])
    for (const t of [-1, 1]) P.push([box, bronze, M(x, 1.61, -3.4 + t * 0.07, 0.017, 0.35, 0.017, -t * 0.42)])
  }
  P.push([cyl(10), bronze, M(1.44, 0.03, -3.4, 0.3, 0.06, 0.3)])
  // Bronze lampstands (candelabra): base, shaft, dish. Flames and glows are separate.
  for (const [x, z] of plan.lamps) {
    P.push([cyl(8), bronze, M(x, 0.06, z, 0.24, 0.12, 0.24)])
    P.push([cyl(6), bronze, M(x, 0.8, z, 0.035, 1.5, 0.035)])
    P.push([cyl(10), bronze, M(x, 1.56, z, 0.16, 0.05, 0.16)])
  }
  return P
}
// Gold and silver bars and sealed coin sacks, as instances on the racks (three draw calls).
function valuables() {
  const gold = [],
    silver = [],
    sacks = []
  const fill = (out, x0, x1, y, z0, z1, w, h, d, n) => {
    let k = 0
    for (let layer = 0; layer < 6 && k < n; layer++)
      for (let z = z0 + d / 2; z <= z1 - d / 2 + 1e-6 && k < n; z += d * 1.04)
        for (let x = x0 + w / 2; x <= x1 - w / 2 + 1e-6 && k < n; x += w * 1.06) {
          out.push([x, y + h / 2 + layer * h, z])
          k++
        }
  }
  // Bay 1 gold: on the back racks (along z) and the end racks (along x).
  for (let i = 0; i < 3; i++) for (let l = 0; l < 3; l++) fill(gold, -8.15, -7.65, 0.275 + l * 0.75, -10.5 + i * 1.73, -10.5 + (i + 1) * 1.73 - 0.12, 0.12, 0.07, 0.26, 48)
  for (const z of [-5.58, -10.42]) for (let l = 0; l < 3; l++) fill(gold, -7.3, -3.1, 0.275 + l * 0.6, z - 0.25, z + 0.25, 0.26, 0.07, 0.12, 70)
  // Bay 2 silver: the same, more of it.
  for (let i = 0; i < 3; i++) for (let l = 0; l < 3; l++) fill(silver, 7.65, 8.15, 0.275 + l * 0.75, -10.5 + i * 1.73, -10.5 + (i + 1) * 1.73 - 0.12, 0.12, 0.07, 0.26, 60)
  for (const z of [-5.58, -10.42]) for (let l = 0; l < 3; l++) fill(silver, 3.1, 7.3, 0.275 + l * 0.6, z - 0.25, z + 0.25, 0.26, 0.07, 0.12, 80)
  // Bay 3: the twentieth (45 stamped, a gap where three were), the old gold (12), silver (90).
  fill(gold, -8.15, -7.65, 0.275, -18.5, -16.9, 0.12, 0.07, 0.26, 45)
  fill(gold, -8.15, -7.65, 1.025, -16.6, -15.1, 0.12, 0.07, 0.26, 12)
  fill(silver, -8.15, -7.65, 0.275, -14.8, -13, 0.12, 0.07, 0.26, 90)
  // Sacks: piles on the bays' floors, and bay 3's twenty-four with one place empty.
  const pile = (cx, cz, n, r = 0.24) => {
    let k = 0
    for (let layer = 0; k < n; layer++) {
      const side = max(1, 4 - layer)
      for (let i = 0; i < side && k < n; i++)
        for (let j = 0; j < side && k < n; j++) {
          sacks.push([cx + (i - (side - 1) / 2) * r * 1.9, 0.221 + layer * 0.29, cz + (j - (side - 1) / 2) * r * 1.9])
          k++
        }
    }
  }
  pile(-4.2, -7.2, 30)
  pile(-4.2, -9.3, 30)
  pile(4.2, -7.2, 30)
  pile(4.2, -9.3, 30)
  pile(6.3, -7.2, 14)
  for (let i = 0; i < 25; i++) {
    if (i === 17) continue // the missing sack's place: the dust there is even
    sacks.push([-7.2 + (i % 5) * 0.44, 0.221, -18.4 + Math.floor(i / 5) * 0.44 + 0.2])
  }
  return { gold, silver, sacks }
}
function instanced(points, geometry, material, scale, jitter = 0) {
  const m = new T.InstancedMesh(geometry, material, points.length)
  const q = new T.Matrix4()
  let seed = 5
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  points.forEach(([x, y, z], i) => {
    q.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, (rnd() - 0.5) * jitter, 0)), new T.Vector3(...scale))
    m.setMatrixAt(i, q)
  })
  m.instanceMatrix.needsUpdate = true
  m.computeBoundingSphere?.()
  return m
}

// Today's plain vaults, in case the finished ones cannot be fetched.
function plainVaults(plain, sackGeo) {
  const stoneMap = ashlar()
  const stoneMat = new T.MeshLambertMaterial({ map: stoneMap, vertexColors: true })
  const stone = new T.Mesh(merge(shell(), 1.6), stoneMat)
  const ceiling = new T.Mesh(merge(vaults(), 1.6), new T.MeshLambertMaterial({ map: stoneMap, vertexColors: true, side: T.BackSide }))
  const furniture = new T.Mesh(merge(props()), plain)
  const v = valuables()
  const goldMat = new T.MeshPhongMaterial({ color: 0xe8b23e, specular: 0xfff0b0, shininess: 70, emissive: 0x3a2200 })
  const silverMat = new T.MeshPhongMaterial({ color: 0xcfd3da, specular: 0xffffff, shininess: 80, emissive: 0x16181c })
  const sackMat = new T.MeshLambertMaterial({ color: 0x8a6a46 })
  // A slight casting taper leaves a visible joint even in a full stack.
  const ingot = box.clone()
  const corners = ingot.attributes.position
  for (let i = 0; i < corners.count; i++) {
    if (corners.getY(i) > 0) corners.setXYZ(i, corners.getX(i) * 0.87, 0.5, corners.getZ(i) * 0.87)
  }
  ingot.computeVertexNormals()
  const gold = instanced(v.gold, ingot, goldMat, [1, 1, 1])
  const silver = instanced(v.silver, ingot, silverMat, [1, 1, 1])
  // Match the stacking pitch in fill so each bar rests on the one below.
  for (const [mesh, pts] of [
    [gold, v.gold],
    [silver, v.silver],
  ]) {
    const q = new T.Matrix4()
    pts.forEach(([x, y, z], i) => {
      const along = Math.abs(x) > 7.5 // racks against the back wall hold bars end-on
      q.compose(new T.Vector3(x, y, z), new T.Quaternion(), along ? new T.Vector3(0.11, 0.07, 0.24) : new T.Vector3(0.24, 0.07, 0.11))
      mesh.setMatrixAt(i, q)
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  const sacks = instanced(v.sacks, sackGeo, sackMat, [0.22, 0.26, 0.2], 1)
  for (const m of [gold, silver, sacks]) m.frustumCulled = false
  const flames = new T.Mesh(
    merge(plan.lamps.map(([x, z]) => [cone, 0xffc66a, M(x, 1.68, z, 0.06, 0.2, 0.06)])),
    new T.MeshBasicMaterial({ vertexColors: true }),
  )
  return { stone, ceiling, furniture, gold, silver, sacks, flames }
}

// ---- the finished models ----
// The vaults (tools/street/models/aerarium.js), and for the shots before the doors the temple's own front (saturn.js, as the
// city has it). Fetched when he goes in, or stands at the door and may; if they cannot be had, the plain vaults above serve.
const PIECES = ['aerarium-vault', 'aerarium-vaulting', 'aerarium-fittings', 'aerarium-treasure', 'aerarium-leaf', 'saturn-podium', 'saturn-temple', 'saturn-tablets', 'saturn-things']
// Two shots stand elsewhere among the finished walls: from their old places a pier fills the picture.
const ROUND = {
  count: { eye: [1.6, 2.9, -10.2], at: [-5.5, 0.8, -8.4], fov: [64, 52] },
  decrees: { eye: [-1, 2.3, -13.4], at: [5.6, 1.2, -15.9], fov: [60, 48] },
}
const FRONT = [-5.6, -14.1] // the temple's middle in this frame: its door is in the right-hand block, the wall's face at z = 0.8
let models = null, asked = null
function askModels() {
  asked ??= Promise.all(PIECES.map((k) => partsOf(`great-${k}.js`))).then((all) => (models = Object.fromEntries(all.map((m, i) => [PIECES[i], m]))), () => (asked = null))
}
// Unpacked once; what was fetched is let go.
function finished() {
  const inner = { value: new T.Color() }, outer = { value: new T.Color(0, 0, 0) }, share = { value: 1 }
  const material = (lamplight) => Object.assign(new Stone({ lamplight, share }), { defines: { STANDARD: '', RIGID_BODY: 1 } })
  const mine = material(inner), city = material(outer)
  const group = (...names) => {
    const g = new T.Group()
    for (const name of names) for (const m of models[name]) {
      const mesh = new T.Mesh(unpack(m), name.startsWith('saturn') ? city : mine)
      mesh.scale.setScalar(m.unit)
      mesh.position.fromArray(m.mid)
      g.add(mesh)
    }
    return g
  }
  const front = group('saturn-podium', 'saturn-temple', 'saturn-tablets', 'saturn-things')
  front.position.set(FRONT[0], 0, FRONT[1])
  const leaf = (side) => {
    const g = group('aerarium-leaf')
    g.position.x = side * plan.door.half
    g.scale.x = side
    return g
  }
  const made = { vault: group('aerarium-vault'), ceiling: group('aerarium-vaulting'), fittings: group('aerarium-fittings'), treasure: group('aerarium-treasure'), front, doors: [leaf(1), leaf(-1)], inner }
  models = asked = null
  return made
}
// (`simple`: always the simple walls, whatever has been fetched. Dust at Saturn stages its scenes against those.)
export function buildVaults(s, simple = false) {
  const real = !simple && models && finished()
  const scene = new T.Scene()
  scene.background = new T.Color(0x07060a)
  scene.fog = new T.Fog(0x0b0908, 14, 34)
  const camera = new T.PerspectiveCamera(58, 1, 0.1, 120)
  const plain = new T.MeshLambertMaterial({ vertexColors: true })
  const sackGeo = new T.SphereGeometry(1, 7, 6)
  sackGeo.translate(0, 0.15, 0)
  const none = () => new T.Group()
  const { stone, ceiling, furniture, gold, silver, sacks, flames } = real
    ? { stone: real.vault, ceiling: real.ceiling, furniture: real.fittings, gold: real.treasure, silver: none(), sacks: none(), flames: none() }
    : plainVaults(plain, sackGeo)
  // The square before the finished front, and the ground beside it.
  const ground = real && new T.Mesh(merge([[box, 0xcfb88e, M(0, -0.105, 40.8, 160, 0.2, 80)], [box, 0xcfb88e, M(0, -0.16, -40, 160, 0.2, 81.6)]]), Object.assign(new T.MeshLambertMaterial({ vertexColors: true }), { defines: { RIGID_BODY: 1 } })) // (rigid: it lies flat, not over the city's hills)
  // Flames and their glow.
  const glowGeo = new T.BufferGeometry()
  glowGeo.setAttribute('position', new T.Float32BufferAttribute(plan.lamps.flatMap(([x, z]) => [x, 1.75, z]), 3))
  const glow = new T.Points(glowGeo, new T.PointsMaterial({ map: glowTexture(), size: 1.1, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffb060 }))
  // Markers over the hiding places (the hide beat), one draw call.
  const ids = Object.keys(hidingSpots)
  const markGeo = new T.BufferGeometry()
  markGeo.setAttribute('position', new T.Float32BufferAttribute(ids.flatMap((k) => [hidingSpots[k].x, hidingSpots[k].y + 0.4, hidingSpots[k].z]), 3))
  const markers = new T.Points(markGeo, new T.PointsMaterial({ map: glowTexture(), size: 1.6, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, color: 0xfff0a0 }))
  markers.renderOrder = 5
  // Hinge on the inner face so both leaves clear the jambs as they open.
  const leaf = (side) => {
    const w = plan.door.half,
      h = plan.door.height
    const parts = [[box, 0x5a3a22, M((-side * w) / 2, h / 2, 0, w, h, 0.16)]]
    for (let i = 0; i < 4; i++) parts.push([box, bronze, M((-side * w) / 2, 0.35 + i * 0.85, 0.09, w * 0.92, 0.1, 0.03)])
    for (let i = 0; i < 4; i++) parts.push([box, bronze, M((-side * w) / 2, 0.35 + i * 0.85, -0.09, w * 0.92, 0.1, 0.03)])
    parts.push([ball, 0xc89a48, M(-side * (w - 0.22), 1.6, 0.12, 0.07, 0.07, 0.07)])
    // The bar across the inside, in two halves.
    parts.push([box, 0x4a2e18, M((-side * w) / 2, 1.5, -0.14, w, 0.16, 0.1)])
    const m = new T.Mesh(merge(parts), plain)
    m.position.set(side * w, 0, 0)
    return m
  }
  const doors = real ? real.doors : [leaf(1), leaf(-1)]
  // People, each one mesh.
  const figMat = new T.MeshLambertMaterial({ vertexColors: true })
  const fig = (parts) => {
    const m = new T.Mesh(merge(parts), figMat)
    m.frustumCulled = false
    return m
  }
  const soldier = (carry) => legionary(carry)
  const barCarry = () => [[box, 0xe8b23e, M(0, -0.02, 0.18, 0.5, 0.14, 0.22)]]
  const sackCarry = () => [[sackGeo, 0x8a6a46, M(0, -0.1, 0.22, 0.26, 0.3, 0.24)]]
  const crest = [[box, 0xb8281e, M(0, 2.42, 0, 0.75, 0.19, 0.12)]]
  const hammer = () => [
    [cyl(6), wood, M(0, 0.1, 0.12, 0.03, 0.75, 0.03)],
    [box, iron, M(0, 0.45, 0.12, 0.2, 0.1, 0.1)],
  ]
  const people = {
    lucius: fig(figure('hero', { kit: s.kit, cloak: s.gear?.includes?.('cloak') })),
    aquila: fig(figure('aquila')),
    metellus: fig(figure('praetor', { paint: [[0x72254a, 0x8a2a2a], [0xa6a09a, 0x3a2a20]] })),
    centurion: fig(figure('levy', { paint: [[0x801d22, 0x8a1e1e], ...LIVERY.slice(1)], extra: crest })),
    scribe: fig(figure('aquila', { paint: [[0xe9e1cc, 0xa89070], [0x3d4f5c, 0x5a4030]] })),
    smiths: fig(
      crowd([
        [figure('porter', { carry: hammer }), -0.75, 1.5, PI],
        [figure('porter', { carry: hammer, paint: [[0xb1976d, 0x8a6a4a]] }), 0.8, 1.7, PI],
      ]),
    ),
    soldiersOut: fig(
      crowd(
        [
          [-2.2, 3.4],
          [-3.5, 3.6],
          [-2.4, 5],
          [-3.8, 5.2],
          [-2.6, 6.6],
          [2.2, 3.4],
          [3.5, 3.6],
          [2.4, 5],
          [3.8, 5.2],
          [2.6, 6.6],
        ].map(([x, z]) => [soldier(), x, z, face(x, z, 0, 1.4)]),
      ),
    ),
    soldiersIn: fig(
      crowd(
        [
          [-1.75, -1.6, PI / 2],
          [1.8, -1.4, -PI / 2],
          [1.4, -11.6, -PI / 2],
          [-1.4, -12, PI / 2],
        ].map(([x, z, y]) => [soldier(), x, z, y]),
      ),
    ),
  }
  const carriers = [0, 1, 2].map((i) => fig(soldier(i === 1 ? sackCarry : barCarry)))
  const sparrow = Q.quest(QUEST).steps.find(st => st.id === 'fight').sparrow
  const purse = () => [[sackGeo, 0x9c3725, M(0, -0.2, 0.22, 0.4, 0.42, 0.34)]]
  people.thief = fig(sparrow ? figure('nia', { carry: purse, paint: [[0x257883, 0x92334e]] }) :
    figure('porter', { carry: sackCarry, paint: [[0xb1976d, 0x6a5a48]] }))
  if (sparrow) people.thief.scale.setScalar(0.78)
  // Lights: lamps (warm), the light through the forced doors (cool), daylight outside.
  const hemi = new T.HemisphereLight(0xffd7a0, 0x2a1e14, 0.5)
  const sun = new T.DirectionalLight(0xfff2d8, 0)
  sun.position.set(8, 18, 16)
  const lamps = [
    [plan.lamps[0], 9],
    [plan.lamps[1], 11],
    [plan.lamps[2], 11],
  ].map(([[x, z], i]) => {
    const l = new T.PointLight(0xffa850, i, 13, 1.3)
    l.position.set(x, 2, z)
    l.base = i
    return l
  })
  const doorLight = new T.PointLight(0xd8e4ff, 0, 16, 1.2)
  doorLight.position.set(0, 2.4, -1.4)
  if (real) scene.add(real.front, ground)
  scene.add(stone, ceiling, furniture, gold, silver, sacks, flames, glow, markers, ...doors, ...Object.values(people), ...carriers, hemi, sun, sun.target, ...lamps, doorLight)
  return { real, scene, camera, stone, ceiling, furniture, gold, silver, sacks, flames, glow, markers, doors, people, carriers, hemi, sun, lamps, doorLight, ids }
}

// The arrival mood's pickets round the Forum (city scene; one mesh, shown only in that mood).
// Caesar's pickets (Cameron, 20:59): the Forum, the treasury and the Porta Fontinalis, each post with the
// Thirteenth's standard; and Caesar's escort by the treasury (the world site 'caesar' is Caesar himself):
// lictors with the fasces in two files before him, a guard behind.
const stand = ([x, z, yaw]) => [...placed(x, z), yawAt(city(x), city(z), yaw)]
export const picketSpots = [
  [22, -6, -1.9],
  [23.2, -7.1, -1.6],
  [18, -12, -0.6],
  [-26, 4, 1.3],
  [-27.4, 3.1, 1.1],
  [12, -22, 0.2],
  [28, 10, -2.4],
  [-6, 14, 3],
  [-20, 10, 2.2],
  [-43, -13, 0.9], // the treasury door
  [-52.5, -5.5, 2.4],
  [-76, -133, 0.5], // the Porta Fontinalis
  [-71, -141, -0.4],
].map(stand)
// On the bigger map the temple's front has its own place and turn: on either side of its steps.
if (PLAN) picketSpots.splice(9, 2, [-43.5, -13, -0.37], [-59, -18.5, -0.37])
export const standardSpots = [
  [21.4, -7.6, -1.8],
  [-26.6, 5.2, 1.2],
  [-44.2, -12.2, 0.9],
  [-74.6, -134.4, 0.5],
].map(stand)
if (PLAN) standardSpots.splice(2, 1, [-42, -12.4, -0.37])
const CAESAR_AT = stand([-34, -2, 1.4]) // facing the Forum
export const CAESAR = { x: CAESAR_AT[0], z: CAESAR_AT[1], yaw: CAESAR_AT[2] }
// The fasces: a bundle of birch rods tied with red thongs. No axe: inside the city a magistrate's lictors
// carried the rods alone (M2-W9 history check).
export const fasces = () => [
  ...[[0, 0], [0.045, 0.03], [-0.045, 0.03], [0.03, -0.04], [-0.03, -0.04]].map(([dx, dz]) => [new T.CylinderGeometry(1, 1, 1, 5), 0x8a5a32, M(dx, -0.05, 0.2 + dz, 0.026, 0.95, 0.026)]),
  [new T.BoxGeometry(), 0xb0281f, M(0, 0.15, 0.2, 0.15, 0.04, 0.15)],
  [new T.BoxGeometry(), 0xb0281f, M(0, -0.05, 0.2, 0.15, 0.03, 0.15, 0.4)],
  [new T.BoxGeometry(), 0xb0281f, M(0, -0.38, 0.2, 0.15, 0.04, 0.15)],
]
// A lictor: the praetor's figure without the purple border (that was the magistrate's toga praetexta;
// lictors wore the plain toga in the city), younger, dark-haired.
export const lictor = () => figure('praetor', { carry: fasces, paint: [[0x72254a, 0xf1e6cc], [0x742346, 0xe1bb89], [0xa6a09a, 0x3e2c22]] })
export function escortParts({ x, z, yaw }) {
  const at = (lx, lz) => [x + lx * cos(yaw) + lz * sin(yaw), z - lx * sin(yaw) + lz * cos(yaw)]
  const list = []
  for (let i = 0; i < 12; i++) list.push([lictor(), ...at((i % 2 ? 1 : -1) * 1.3, 2 + (i >> 1) * 1.2), yaw]) // his twelve, waiting in two files
  for (const lx of [-1.1, 0, 1.1]) list.push([legionary(), ...at(lx, -1.6), yaw])
  return crowd(list)
}
function pickets(scene) {
  const parts = [...crowd(picketSpots.map(([x, z, yaw]) => [legionary(), x, z, yaw])), ...standardSpots.flatMap(([x, z, yaw]) => standardParts(x, z, yaw))]
  const mat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })
  const m = new T.Mesh(merge(parts), mat)
  const escort = new T.Mesh(merge(escortParts(CAESAR)), mat)
  escort.name = 'caesar-escort'
  m.add(escort)
  m.userData.escort = escort
  const cloth = new T.Mesh(vexilla(standardSpots), new T.MeshStandardMaterial({ map: vexillumTexture(), roughness: 1, side: T.DoubleSide }))
  m.add(cloth)
  m.name = 'arrival-pickets'
  m.visible = false
  m.geometry.boundingSphere.radius += 3
  cloth.frustumCulled = false
  scene.add(m)
  return m
}

// ---- the stage ------------------------------------------------------------------------------------------
let stage = null
export function aerariumHook(c) {
  stage ??= aerariumStage(c)
  window.__aerarium = stage.api
  const q = location.search
  const go = (f) => {
    const b = document.querySelector('#begin')
    if (b) b.addEventListener('click', () => setTimeout(f, 500), { once: true })
    else setTimeout(f, 500)
  }
  if (/[?&]aerarium(=|&|$)/.test(q)) go(() => stage.enter('visit'))
  if (/[?&]doors(=|&|$)/.test(q)) go(() => stage.dev())
  return stage
}

export function aerariumStage({ s, p, view, m1, save, hud, notify, sound, audio, close, display, btn, actions }) {
  let built = null,
    active = false,
    mode = null, // 'quest' | 'visit'
    left = false, // Leave pressed: stay outside until the runner shows a step here again
    want = false,
    clock = 0,
    realAt = performance.now(),
    shot = null,
    last = { step: '', line: -1 },
    fx = { doors: 0, shake: -9, open: 0, metellus: 0, sink: 0, thumps: 0, thiefGone: 0, shotAt: 0, hitAt: 0, lastShot: '' },
    fight = null, // the fight in the third bay while it runs
    cam = { eye: new T.Vector3(), at: new T.Vector3(), fov: 58, set: false }
  const stats = { frames: [], js: [] }
  // (Fifty soldiers, made the first time they are wanted: that is one day of the story, and most who start the game are not in it.)
  let picketMesh = null
  const guard = () => (picketMesh ??= pickets(view.rootAt({ x: 0, z: 0 })))
  const guarded = () => { const on = cityMood(s).id === 'arrival'; if (on || picketMesh) guard().visible = on }
  // The arrival film (Cameron, 20:59): once, as the arrival mood starts; it walks Caesar to where he then stands.
  const film = arrivalFilm({ s, view, save, audio, sound, onEnd: () => (guard().userData.escort.visible = true) })
  window.__arrivalFilm = film

  // ---- overlay ----
  const root = document.createElement('div')
  root.id = 'aerarium'
  root.hidden = true
  root.innerHTML =
    '<div class="aer-fade"></div><div class="aer-labels"></div>' +
    '<div class="aer-top"><b></b><small></small></div>' +
    '<div class="aer-bar"><p></p><div class="actions"><button class="action primary" data-aer="continue">Continue</button><button class="action" data-aer="leave">Leave</button></div></div>'
  const css = document.createElement('style')
  css.textContent = `
body.aerarium > :not(#world):not(#aerarium):not(#veil):not(#questCard):not(#notice):not(#vaultFight):not(script):not(style){display:none!important}
#aerarium{position:fixed;inset:0;z-index:4;pointer-events:none;color:#f4ead2;font-family:inherit}
#aerarium[hidden],#aerarium.counting > :not(.rack-game){display:none}
#aerarium .rack-game{position:absolute;inset:0;pointer-events:auto;touch-action:manipulation}
#aerarium .rack-game .aer-top{pointer-events:none}
#aerarium .rack-game small,#aerarium .rack-game p{font-size:16px}
#aerarium::before,#aerarium::after{content:'';position:absolute;left:0;right:0;height:0;background:#000;transition:height .5s}
#aerarium::before{top:0}#aerarium::after{bottom:0}
#aerarium.cut::before,#aerarium.cut::after{height:7vh}
#aerarium.cut .aer-top{opacity:0}
#aerarium .aer-bar{z-index:1}
#aerarium.cut .aer-bar{bottom:calc(env(safe-area-inset-bottom) + 7vh + 8px)}
@media (max-width:600px){#aerarium.cut::before,#aerarium.cut::after{height:4.5vh}#aerarium.cut .aer-bar{bottom:calc(env(safe-area-inset-bottom) + 4.5vh + 8px)}}
#vaultFight .hp{display:flex;align-items:center;gap:8px;margin:4px 0}
#vaultFight .hp span{width:72px;font-size:13px}
#vaultFight .hp i{flex:1;height:8px;border-radius:4px;background:#2a2a2a;overflow:hidden;position:relative}
#vaultFight .hp i::after{content:'';position:absolute;inset:0;width:calc(var(--v,1) * 100%);background:#6dc26b}
#vaultFight .hp.foe i::after{background:#e0703f}
#vaultFight .hp em{font-style:normal;min-width:24px;text-align:right;font-size:13px}
#vaultFight .tell{font-weight:700;color:#ffd7a0;min-height:1.3em}
#vaultFight .tell.windup{color:#ff8a6a}
#aerarium .aer-fade{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .5s}
#aerarium.in .aer-fade{opacity:1;transition:none}
#aerarium .aer-top{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 8px);transform:translateX(-50%);background:rgba(20,16,12,.78);border:1px solid #8a7a5a;border-radius:12px;padding:5px 14px 6px;text-align:center;white-space:nowrap}
#aerarium .aer-top b{display:block;font-family:Cinzel,serif;font-size:15px;color:#f1d48b}
#aerarium .aer-top small{display:block;font-size:11px;opacity:.8}
#aerarium .aer-bar{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 14px);transform:translateX(-50%);width:min(440px,calc(100vw - 24px));background:rgba(20,16,12,.9);border:1px solid #8a7a5a;border-radius:14px;padding:10px 12px;box-sizing:border-box;pointer-events:auto}
#aerarium .aer-bar[hidden]{display:none}
#aerarium .aer-bar p{margin:0 0 8px;font-size:14px;line-height:1.35}
#aerarium .aer-bar p:empty{display:none}
#aerarium .aer-bar .actions{display:flex;gap:8px}
#aerarium .aer-bar button{flex:1;min-height:46px}
#aerarium .aer-labels span{position:absolute;transform:translate(-50%,-130%);background:rgba(30,24,14,.86);border:1px solid #e9b44c;border-radius:8px;padding:2px 7px;font-size:11px;font-weight:700;white-space:nowrap;color:#ffe9b0}
#aerarium .aer-labels span.on{background:#7a5a1e;color:#fff}
`
  document.head.append(css)
  document.body.append(root)
  const $ = (q) => root.querySelector(q)
  const D = text2.doors
  const names = Object.fromEntries(D.hiding.map((h) => [h.id, h.name]))
  const labels = Object.keys(hidingSpots).map((id, i) => {
    const e = document.createElement('span')
    e.textContent = String(i + 1) // the numbers on the hide game's buttons
    e.dataset.place = id
    $('.aer-labels').append(e)
    return e
  })
  root.addEventListener('click', (e) => {
    const k = e.target.closest('[data-aer]')?.dataset.aer
    if (!k) return
    e.stopPropagation()
    if (k === 'leave') leave()
    else if (k === 'continue') {
      const b = document.createElement('button')
      b.dataset.act = 'm1 run ' + QUEST
      b.hidden = true
      document.body.append(b)
      b.click()
      b.remove()
    }
  })

  // ---- in and out ----
  const veil = document.querySelector('#veil'),
    card = () => document.querySelector('#questCard')
  const step = () => Q.current(s, QUEST)
  const busy = () => (veil && !veil.hidden) || card()?.hidden === false
  // The quest runner is showing one of this quest's steps (its panel names the quest).
  const runnerHere = () => !!veil && !veil.hidden && veil.querySelector('section')?.dataset.page === 'quest' && veil.textContent.includes(Q.quest(QUEST)?.name || '\u0000')
  // ... or one of its story cards (quests-view.js names the quest on the card).
  const cardHere = () => card()?.hidden === false && card().dataset.quest === QUEST
  function enter(m) {
    if (m === 'visit' && !isOpen(s, 'aerarium') && !Q.done(s, QUEST)) return notify(text1.wiring.openDoor.aerarium.title + ' · after ' + (Q.knownAs('open-door') || 'The Open Door')), false
    mode = m
    left = false
    if (m === 'visit') want = true
    return true
  }
  let rack = null
  m1.on('game:inventory', done => {
    enter('quest')
    rack = { done }
    return () => {
      const closing = rack
      rack = null
      closing?.dispose?.()
    }
  })
  function leave() {
    if (rack) m1.drop()
    if (mode === 'quest') left = true
    mode = null
    want = false
    close?.()
  }
  const unveil = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('in'))) // the dark gives way to the picture
  let patience = 0 // how long he waits in the dark for the finished vaults
  function activate(on) {
    if (on === active) return
    active = on
    root.hidden = !on
    document.body.classList.toggle('aerarium', on)
    if (on) {
      if (!built) askModels(), (patience = performance.now() + 5000)
      cam.set = false
      realAt = performance.now()
      stats.frames.length = stats.js.length = 0
      root.classList.add('in')
      if (built) unveil()
      sound?.([196, 147])
    } else {
      mode = mode === 'quest' ? null : mode
      hud?.()
    }
  }
  // Decide each frame whether Lucius is inside.
  // Not over the title screen or a flyover film.
  const ready = () => !document.getElementById('welcome') && !(document.getElementById('film') && !document.getElementById('film').hidden)
  function check() {
    if (!active && !ready()) return guarded()
    const st = step()
    const questHere = insideStep(st)
    if (questHere) {
      // The runner opened a step here (Go, Continue): back inside after a Leave.
      if (left && runnerHere()) left = false
      // Only the quest's own panels count: his bag or a shopkeeper elsewhere in Rome must not bring him here (M3), and
      // nothing brings him from Ostia but the barge.
      if (!left && !view.region && (distance(p, PLACE) < 12 || runnerHere() || cardHere())) mode = 'quest'
    } else if (mode === 'quest') mode = null
    const on = mode === 'visit' ? want : mode === 'quest' && !left
    if (!built && !asked && (isOpen(s, 'aerarium') || questHere) && distance(p, PLACE) < 12 && !view.region) askModels() // (he stands at the door, and may go in)
    if (rack && (!on || !st?.inWorld)) m1.drop()
    activate(on)
    // Keep Lucius at the door while he is inside (a stray key must not walk him off).
    if (on && distance(p, PLACE) > 3) Object.assign(p, { x: PLACE.x, z: PLACE.z })
    guarded()
  }
  const city = view.render
  view.render = (...a) => {
    if (!film.on && !active && ready() && !view.region && film.wanted()) film.start()
    if (film.on) {
      guard().visible = true
      guard().userData.escort.visible = film.shot === 'treasury'
      if (film.frame()) return
    }
    check()
    return active ? frame() : city(...a)
  }
  const flyover = view.sweep
  if (flyover) view.sweep = (...a) => (active ? frame() : flyover(...a))

  // ---- the beat on screen ----
  function current() {
    if (mode === 'visit') return beat(null, { mode: 'visit', emptied: Q.fulfilled(s, QUEST) })
    const st = step()
    const id = st?.id || ''
    let line = 0,
      speaker = ''
    if (veil && !veil.hidden && veil.querySelector('.speaker')) {
      speaker = veil.querySelector('.speaker strong')?.textContent || ''
      line = lineIndex(st?.lines, veil.querySelector('#line')?.textContent)
    }
    const hid = s.quests?.[QUEST]?.flags?.hide || ''
    return { ...beat(id, { line, speaker, hid }), id, hid }
  }
  const at = new T.Vector3()
  function place(m, x, z, yaw, y = 0) {
    m.position.set(x, y, z)
    m.rotation.y = yaw
  }
  function apply(b, t, dt) {
    const B = built,
      P = B.people
    // Shot and camera: a cut between inside and outside, eased pans inside, and in the cutscene beats a
    // slow move from eye to eye2 (aerarium.js shots).
    const sh = (B.real && ROUND[b.shot]) || shotFor(b.shot, b.hid)
    const portrait = innerHeight > innerWidth
    const fresh = b.shot !== shot
    if (fresh) (shot = b.shot), (fx.shotAt = t)
    const u = sh.eye2 ? clamp((t - fx.shotAt) / 9000) : 0
    const glide = u * u * (3 - 2 * u)
    let eye = sh.eye2 ? sh.eye.map((v, i) => v + (sh.eye2[i] - v) * glide) : sh.eye
    if (b.shot === 'tour') eye = [0.8 + sin(t * 0.00012) * 1.1, 2.3, -1.2 + cos(t * 0.00012) * 0.6]
    const hard = !cam.set || (fresh && (outdoors.has(b.shot) || outdoors.has(fx.lastShot) || fx.lastShot === 'drain' || ['over', 'found', 'bay3', 'drain'].includes(b.shot)))
    const k = hard ? 1 : 1 - Math.exp(-dt * 2.6)
    fx.lastShot = b.shot
    cam.eye.lerp(at.set(...eye), k)
    cam.at.lerp(at.set(...sh.at), k)
    cam.fov += ((portrait ? sh.fov[0] : sh.fov[1]) - cam.fov) * k
    cam.set = true
    root.classList.toggle('cut', !!b.cut)
    const shake = b.doors === 'shake' ? clamp(1 - (t - fx.shake) / 380) * 0.06 : 0
    B.camera.position.copy(cam.eye).add(at.set(sin(t * 0.07) * shake, cos(t * 0.09) * shake, 0))
    B.camera.lookAt(cam.at)
    B.camera.fov = cam.fov
    // Outside or in: the Forum's daylight, or lamps in the dark.
    const outside = outdoors.has(b.shot)
    // With the doors open the Forum's daylight shows through them.
    const day = outside || fx.open > 0.05
    B.scene.background.setHex(day ? 0xa9c4dc : 0x07060a)
    B.scene.fog.color.setHex(outside ? 0xb8c8d6 : day ? 0x6a6458 : 0x0b0908)
    B.scene.fog.near = outside ? 30 : day ? 18 : 14
    B.scene.fog.far = outside ? 90 : day ? 70 : 34
    B.sun.intensity = outside ? 2.2 : 0.5 * fx.open
    B.hemi.intensity = outside ? 1.6 : 0.42
    B.hemi.color.setHex(outside ? 0xe6efff : 0xffd7a0)
    B.ceiling.visible = b.shot !== 'over'
    if (B.real) {
      // The finished stone has its own shade and lamplight worked in; before the doors stands the temple's front.
      B.real.front.visible = outside
      B.stone.visible = B.furniture.visible = !outside
      if (outside) B.ceiling.visible = false
      else B.hemi.color.setHex(0xffe2c4), (B.hemi.intensity = 1.4)
      B.hemi.groundColor.setHex(outside ? 0xc8a878 : 0xb08e72)
      B.real.inner.value.setRGB(...LAMP.map((v) => v * 0.65 * (0.96 + 0.04 * sin(t * 0.011))))
    }
    // Doors: shut, shaken by the smiths, then burst inwards.
    if (b.doors === 'shake' && t - fx.shake > 1600) {
      fx.shake = t
      sound?.([82, 62], 0.35)
    }
    const want = b.doors === 'open' ? 1 : 0
    if (want && fx.open < 1 && fx.open === 0) sound?.([98, 73, 55], 0.5)
    fx.open = want ? min(1, fx.open + dt * 1.6) : max(0, fx.open - dt * 0.8)
    const jolt = b.doors === 'shake' ? clamp(1 - (t - fx.shake) / 260) * 0.09 : 0
    const swing = 1.32 * (1 - (1 - fx.open) ** 3) + jolt
    B.doors[0].rotation.y = -swing
    B.doors[1].rotation.y = swing
    B.doorLight.intensity = 14 * fx.open
    for (const l of B.lamps) l.intensity = l.base * (0.92 + 0.08 * sin(t * 0.011 + l.base)) * (outside ? 0.4 : B.real ? 0.3 : 1)
    // People.
    const S = stands,
      C = S.centurion.here
    const where = ['drain', 'outside', 'fight'].includes(b.lucius) ? b.lucius : b.shot === 'tour' ? 'tour' : b.centurion ? 'centurion' : 'vestibule'
    const lu = S.lucius[where]
    const look = { drain: [plan.drain.x, plan.drain.z], tour: [-5, -8.4], centurion: C, vestibule: [0, 0], outside: S.aquila.outside, fight: S.thief.fight }[where]
    place(P.lucius, lu[0], lu[1], face(...lu, ...look))
    P.aquila.visible = b.aquila !== 'gone' || fx.sink < 1
    if (b.aquila === 'sinking') fx.sink = min(1, fx.sink + dt * 0.45)
    else if (b.aquila !== 'gone') fx.sink = 0
    if (b.aquila === 'drain' || b.aquila === 'sinking') {
      const a = S.aquila.drain
      place(P.aquila, a[0], a[1], face(...a, ...S.lucius.drain), -2.2 * fx.sink)
    } else if (b.aquila === 'outside') place(P.aquila, ...S.aquila.outside, face(...S.aquila.outside, ...S.lucius.outside))
    else {
      const a = S.aquila[b.centurion ? 'centurion' : 'vestibule']
      place(P.aquila, a[0], a[1], face(...a, ...(b.centurion ? C : [0, 0])))
    }
    // The man with the sack: by the third bay's shelves, then squared up to Lucius by the grating.
    P.thief.visible = !!b.thief && fx.thiefGone < 1
    if (b.thief) {
      const th = S.thief[b.thief]
      const won = fight?.status === 'won'
      if (won) fx.thiefGone = min(1, (fx.thiefGone || 0) + dt * 0.5)
      else fx.thiefGone = 0
      place(P.thief, th[0] - fx.thiefGone * 3, th[1] + fx.thiefGone * 6, face(...th, ...S.lucius.fight), fight?.tell === 'windup' ? 0.06 : 0)
      P.thief.rotation.z = fight?.tell === 'windup' ? 0.18 : 0
      if (b.thief === 'fight' && fight && (t - (fx.hitAt || 0)) < 220) P.lucius.position.x += 0.08 * sin(t * 0.08)
    }
    if (b.aquila === 'gone') P.aquila.visible = false
    // Metellus in the doorway with the law, facing the soldiers; then one man's footsteps away.
    if (b.metellus === 'leaving') fx.metellus = min(1, fx.metellus + dt * 0.28)
    else if (b.metellus === 'door') fx.metellus = 0
    P.metellus.visible = b.metellus !== 'gone' && fx.metellus < 1
    place(P.metellus, 0.1 + fx.metellus * 6.5, 1.45 + fx.metellus * 9, fx.metellus > 0.02 ? face(0, 0, 6.5, 9) : 0)
    P.soldiersOut.visible = b.soldiersOut
    P.smiths.visible = b.smiths && fx.open < 1
    P.soldiersIn.visible = b.soldiersIn
    const cen = b.centurion
    P.centurion.visible = P.scribe.visible = !!cen
    if (cen === 'decrees') place(P.centurion, ...S.centurion.decrees, PI / 2)
    else if (cen && hidingSpots[cen]) {
      const h = hidingSpots[cen]
      const cx = h.x > 3 ? h.x - 1.4 : h.x < -3 ? h.x + 1.4 : h.x + 0.9
      const cz = h.z + (Math.abs(h.x) > 3 ? 0.3 : 1.2)
      place(P.centurion, cx, cz, face(cx, cz, h.x, h.z))
    } else if (cen) place(P.centurion, C[0], C[1], face(...C, ...S.lucius.centurion))
    if (cen) place(P.scribe, P.centurion.position.x + 0.9, P.centurion.position.z - 0.5, P.centurion.rotation.y)
    // The count: soldiers carry bars and sacks out of the bays, past the clerks, to the carts.
    const route = [
      [-5, -8],
      [-0.9, -8.4],
      [-0.6, -1.2],
      [0, 3],
    ]
    B.carriers.forEach((m, i) => {
      m.visible = b.carriers
      if (!b.carriers) return
      const from = i === 1 ? [5, -8] : i === 2 ? [-5, -15] : route[0]
      const path = [from, [from[0] > 0 ? 0.9 : -0.9, from[1]], ...route.slice(2)]
      const u = ((t / 1000) * 0.09 + i / 3) % 1
      const segs = path.length - 1
      const f = u * segs,
        j = Math.floor(f),
        w = f - j
      const a = path[j],
        c = path[min(segs, j + 1)]
      const x = a[0] + (c[0] - a[0]) * w,
        z = a[1] + (c[1] - a[1]) * w
      place(m, x, z, face(a[0], a[1], c[0], c[1]), Math.abs(sin(t * 0.012 + i)) * 0.04)
    })
    // The treasury's metal: gone once The Doors of Saturn is over.
    const full = b.bars !== 'empty'
    B.gold.visible = B.silver.visible = B.sacks.visible = full && !(B.real && outside)
    B.markers.visible = b.markers
  }
  // Labels over the hiding places in the plan view; the chosen one lit.
  const v3 = new T.Vector3()
  function paintLabels(b) {
    const on = b.markers && active
    const look = document.querySelector('.dg')?.mg?.look ?? -1
    labels.forEach((e, i) => {
      if (!on) return e.style.display !== 'none' && (e.style.display = 'none')
      const h = hidingSpots[e.dataset.place]
      v3.set(h.x, h.y + 0.5, h.z).project(built.camera)
      const r = built.view
      e.style.display = v3.z < 1 ? '' : 'none'
      e.style.left = ((v3.x + 1) / 2) * r.w + 'px'
      e.style.top = ((1 - v3.y) / 2) * r.h + 'px'
      e.classList.toggle('on', i === look)
    })
  }
  function hudBar() {
    const bar = $('.aer-bar')
    const idle = !busy()
    bar.hidden = !idle
    $('.aer-top b').textContent = mode === 'visit' ? D.vault.title : D.title
    $('.aer-top small').textContent = PLACE.sub
    const cont = $('[data-aer="continue"]')
    cont.hidden = mode !== 'quest'
    const say = mode === 'visit' && Q.fulfilled(s, QUEST) ? D.vault.empty : ''
    if ($('.aer-bar p').textContent !== say) $('.aer-bar p').textContent = say
  }
  function frame() {
    const t0 = performance.now()
    if (!built) {
      if (!models && asked && t0 < patience) return void root.classList.toggle('cut', !!current().cut)
      built = buildVaults(s)
      realAt = t0
      unveil()
    }
    const dtReal = min(0.1, (t0 - realAt) / 1000)
    realAt = t0
    if (rack) return stageFrame(() => {
      if (rack.done) rack = rackGame({ s, p, view, save, sound, notify, vault: built }, root, rack.done)
      rack.frame(dtReal)
    }, leave)
    clock += dtReal * 1000
    const b = current()
    if (b.id !== last.step) last = { step: b.id, line: -1 }
    apply(b, clock, dtReal)
    const r = view.renderer
    const size = r.getSize(new T.Vector2())
    built.view = { w: size.x, h: size.y }
    const B = built
    B.camera.aspect = size.x / size.y
    // With the speech panel over the lower half on a phone, frame the shot in the upper part.
    const lift = size.y > size.x && busy() ? 0.2 : 0
    if (lift) B.camera.setViewOffset(size.x, size.y, 0, size.y * lift, size.x, size.y)
    else B.camera.clearViewOffset()
    B.camera.updateProjectionMatrix()
    r.render(B.scene, B.camera)
    paintLabels(b)
    hudBar()
    stats.frames.push(dtReal)
    stats.js.push((performance.now() - t0) / 1000) // seconds, like frames (pct() reports ms)
    if (stats.frames.length > 1200) stats.frames.shift(), stats.js.shift()
  }
  const pct = (a, q) => {
    const x = a.slice().sort((m, n) => m - n)
    return x.length ? Math.round(x[Math.floor(x.length * q)] * 10000) / 10 : null
  }

  // ---- entry from the city: Aquila at the treasury offers the vaults once they are open ----
  const talk = m1.talk
  m1.talk = (n) => {
    if (talk(n)) return true
    if (n?.id !== 'aquila-saturn' || insideStep(step()) || !(isOpen(s, 'aerarium') || Q.done(s, QUEST))) return false
    const idle = text1.wiring.idle?.['aquila-saturn'] || ''
    display('quest', n.name, '<p>' + esc(idle) + '</p>' + actions(btn('Down to the vaults', 'm1 aerarium', true) + btn('Later', 'close')))
    return true
  }
  m1.on?.('aerarium', () => {
    close?.()
    enter('visit')
  })

  // The thief breaks for the stair. Both versions keep the old boss key.
  const F = D.fight
  const chase = Q.quest(QUEST).steps.find(st => st.id === 'fight')
  const speakLines = (list) => list.map(([k, line]) => [k === 'narrator' ? text1.wiring.narrator : k === 'smith' ? 'A smith' : k, line])
  registerBoss('vault-thief', {
    name: chase.hint,
    start({ onEnd }) {
      if (chase.sparrow) return sparrowFight({ s, p, view, sound, save, notify, onEnd })
      return startArena('vault-thief', {
        kicker: 'The Doors of Saturn',
        title: F.title,
        start: F.chase,
        win: speakLines(F.win),
        lose: speakLines(F.lose),
        onEnd: (status) => onEnd(status === 'won' ? 'won' : 'lost'),
      })
    },
  })

  // ---- dev: set up The Doors of Saturn on this save (?doors=1) ----
  function dev() {
    const q = Q.quest(QUEST)
    if (!q) return
    for (const id of q.requires?.quests || []) if (!Q.done(s, id)) (s.quests ??= {})[id] = { at: Q.quest(id)?.steps.length || 1, done: true }
    for (const [k, lv] of Object.entries(q.requires?.skills || {})) s.xp[k] = max(s.xp[k] || 0, xpFor(lv))
    for (const k of q.requires?.open || []) unlock(s, k)
    unlock(s, 'aerarium')
    if (!Q.started(s, QUEST) && !Q.done(s, QUEST)) Q.start(s, QUEST)
    s.focus = 'q:' + QUEST
    Object.assign(p, nearest(inCity(-47, -8)))
    Object.assign(s, { x: p.x, z: p.z })
    save()
    hud()
    m1.run(QUEST)
  }

  const api = {
    enter: (m = 'visit') => enter(m),
    leave,
    dev,
    get active() {
      return active
    },
    get mode() {
      return mode
    },
    get beat() {
      return active ? current() : null
    },
    get built() {
      return built
    },
    get calls() {
      return view.renderer.info.render.calls
    },
    get triangles() {
      return view.renderer.info.render.triangles
    },
    get pickets() {
      return !!picketMesh?.visible
    },
    fps() {
      const f = stats.frames.slice(20).filter((x) => x > 0)
      if (!f.length) return null
      return { median: pct(f, 0.5), p95: pct(f, 0.95), jsMedian: pct(stats.js.slice(20), 0.5), jsP95: pct(stats.js.slice(20), 0.95), frames: f.length }
    },
    resetFrames: () => ((stats.frames.length = 0), (stats.js.length = 0)),
  }
  return { api, enter, leave, dev, frame }
}
