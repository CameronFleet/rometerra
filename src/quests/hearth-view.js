// M1 (W6b): The Hearth in the world. The people and props of The Birds Will Not Be Hurried
// (the auguraculum on the Arx, the augur and his household, the sacred chickens' coops) and of
// Nine Black Beans (the fuller's house on the Esquiline, the shrine at the pits' edge), the
// Lemures boss wiring for the quest runner (vows, the wake at the gate), and a walk-up trigger
// that opens a Hearth quest step when Lucius stands at its place. Quest data: quests/hearth.js.
// One main.js hook:
//   const hearth = hearthStage(s, view, { p, m1 }) // M1 hook
// Each cluster is one merged, vertex-coloured mesh (one draw call; people are art.js persons,
// recoloured and baked in). Phone-cheap: 7 small meshes (5 drawn at a time), about 20k triangles, culled as a whole.
import * as T from 'three'
import { person } from '../../art.js'
import { registerBoss } from '../game/registry.js'
import { beginFight, endFight } from './vows.js'
import { wake } from '../arena/lemures-data.js'
import { elevation } from '../map/geography.js'
import { CORN } from './quest-places.js'
import * as Q from './quests.js'
import { hiddenNodes } from '../map/map.js'
import { spots } from './quest-cast.js'
import { hearthPlaces, lemuresVowMods, breaks } from '../../quests/hearth.js'

const { PI, sin, cos, hypot, sqrt } = Math

// Aquila stands in one place at a time: on the treasury steps while the followed quest has him wait
// there, else in front of the temple, 13 m off. He goes back once Lucius is out of sight, or when
// the followed quest calls for him at the temple.
export function onSteps(s, was, away) {
  const id = s.focus?.startsWith('q:') ? s.focus.slice(2) : null
  const at = Q.stepPlace(id && Q.current(s, id))
  return at === 'treasury-steps' || !!(was && !away && at !== 'aquila-saturn')
}

// ---- The Lemures for the quest runner (replaces the bare registration: the fight's vowMods
// must be a function, a broken vow must lapse in vows.js, and losing wakes Lucius at the gate).
registerBoss('lemures', {
  name: 'The Lemures',
  start({ s, view, p, save, hud, notify, onEnd }) {
    let stage = null,
      gone = false
    import('../arena/lemures-view.js').then((m) => {
      if (gone) return
      stage = m.startLemures({
        s,
        view,
        save,
        hud,
        notify,
        vowMods: lemuresVowMods(s),
        // The fight reports the obligation; vows.js keeps Favour, amends owed and the lapse.
        onObligation: (id, r) => {
          if (r === 'broken' && s.vows?.active === id && breaks[id]) beginFight(s).event({ t: 0, ...breaks[id] })
        },
        onWin: (r) => {
          if (s.vows?.active) endFight(s, beginFight(s)) // kept: +2 Favour, the vow is fulfilled
          save?.()
          onEnd('won', r)
        },
        // Lost (or left): he wakes just inside the Esquiline gate. A vow not broken stays made,
        // so the retry needs no second offering.
        onLose: (r) => {
          if (p) Object.assign(p, { x: wake.x, z: wake.z })
          Object.assign(s, { x: wake.x, z: wake.z })
          save?.()
          onEnd('lost', r)
        },
      })
    })
    return () => {
      gone = true
      stage?.leave?.()
    }
  },
})

// ---- Geometry helpers.
export const M = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz))
// parts: [geometry, colour hex | null (keep the geometry's colours), matrix]
export function merge(parts) {
  const pos = [],
    nor = [],
    col = []
  for (const [g, color, m] of parts) {
    const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m)
    if (!q.attributes.normal) q.computeVertexNormals()
    const c = color == null ? null : new T.Color(color),
      p = q.attributes.position,
      n = q.attributes.normal,
      k = q.attributes.color
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i))
      nor.push(n.getX(i), n.getY(i), n.getZ(i))
      if (c) col.push(c.r, c.g, c.b)
      else col.push(k.getX(i), k.getY(i), k.getZ(i))
    }
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  out.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  out.computeBoundingSphere()
  return out
}
const box = new T.BoxGeometry(),
  cyl = (n = 8) => new T.CylinderGeometry(1, 1, 1, n),
  rock = new T.DodecahedronGeometry(),
  chip = new T.OctahedronGeometry(),
  roof = new T.ConeGeometry(1, 1, 4)
// Everybody placed this way, who and where: they end up in one mesh, and a count of the people in the city would miss them (tests/bake-fits.test.js).
export const stood = []
// A person from art.js, recoloured (paint: [[from, to], ...]) and placed: geometry parts.
export function figure(model, x, z, yaw, paint = [], carry, floor = model === 'priest' ? 0.13 : 0) {
  const a = person(model, false, { dye: paint })
  stood.push({ who: model, x, z })
  if (carry) a.limbs[0].rotation.set(-0.93, 0, -0.36)
  a.g.updateMatrixWorld(true)
  const root = a.g.matrixWorld.clone().invert()
  const place = M(x, floor + 0.05, z, a.g.scale.x, a.g.scale.y, a.g.scale.z, 0, yaw, 0)
  const swaps = paint.map(([f, t]) => [new T.Color(f), new T.Color(t)])
  const parts = []
  a.g.traverse((m) => {
    if (!m.isMesh) return
    const g = m.geometry.clone()
    const c = g.attributes.color
    if (c && swaps.length)
      for (let i = 0; i < c.count; i++)
        for (const [f, t] of swaps)
          if (Math.abs(c.getX(i) - f.r) + Math.abs(c.getY(i) - f.g) + Math.abs(c.getZ(i) - f.b) < 1e-3) {
            c.setXYZ(i, t.r, t.g, t.b)
            break
          }
    parts.push([g, null, place.clone().multiply(root.clone().multiply(m.matrixWorld))])
  })
  // Bake the prop at the right fist, upright in the figure's frame.
  if (carry) {
    const fist = new T.Vector3(0, -0.641, 0).applyMatrix4(a.limbs[0].matrixWorld).applyMatrix4(root)
    const grip = place.clone().multiply(M(fist.x, fist.y, fist.z))
    for (const [g, tint, m] of carry()) parts.push([g, tint, grip.clone().multiply(m)])
  }
  // A soft dark patch under the feet.
  parts.push([new T.CircleGeometry(0.55, 10).rotateX(-PI / 2), 0x4a4034, M(x, floor + 0.04, z)])
  return parts
}
export const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z)
// Parts placed in a local frame (x, z, yaw) around an origin.
const at = (ox, oz, yaw) => (x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => {
  const c = cos(yaw),
    s = sin(yaw)
  return M(ox + x * c + z * s, y, oz - x * s + z * c, sx, sy, sz, rx, ry + yaw, rz)
}

// ---- The Capitol: the auguraculum on the Arx and the sacred chickens.
const stone = 0xd8c8a6,
  wood = 0x7a4a2a,
  wicker = 0xa07a46,
  linen = 0xe9dfc6
function auguraculum() {
  const { x: ox, z: oz } = hearthPlaces.auguraculum
  const L = at(ox, oz, 0.35)
  const out = [
    [box, stone, L(0, 0.05, 0, 7, 0.1, 7)], // the marked ground, squared to the sky
    [box, 0xcbb994, L(0, 0.11, 0, 6.2, 0.03, 6.2)],
  ]
  for (const side of [-1, 1]) {
    for (const x of [-3.3, 3.3]) {
      out.push([box, wood, L(x, 0.71, side * 3.3, 0.2, 1.22, 0.2)])
      out.push([box, 0xb33426, L(x, 1.2, side * 3.3, 0.23, 0.18, 0.23)])
    }
    // Pale cords above a dark, square border.
    for (const yaw of [0, PI / 2]) {
      const x = sin(yaw) * side * 3.3,
        z = cos(yaw) * side * 3.3
      out.push([box, 0x93462e, L(x, 0.112, z, 6.65, 0.022, 0.16, 0, yaw)])
      out.push([box, 0xffedbb, L(x, 1.07, z, 6.6, 0.084, 0.084, 0, yaw)])
    }
  }
  // Canvas over a ridge pole, with the front flaps drawn apart.
  const triangle = new T.BufferGeometry()
  triangle.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 0, 1, 0], 3))
  out.push([triangle, 0x483025, L(0, 0.13, -1.68, 1.42, 2.66, 1)])
  const flap = new T.BufferGeometry()
  flap.setAttribute('position', new T.Float32BufferAttribute([0.54, 0, 0, 1.46, 0, 0, 0, 2.67, 0], 3))
  for (const side of [-1, 1]) {
    out.push(
      [box, side > 0 ? linen : 0xd1b88f, L(side * 0.73, 1.46, -2.22, 0.087, 3.04, 1.82, 0, 0, side * 0.5)],
      [flap, linen, L(0, 0.13, -1.3, side, 1, 1)],
      [box, 0xb36942, L(side * 0.74, 1.46, -1.3, 0.105, 3.06, 0.09, 0, 0, side * 0.5)],
    )
  }
  out.push([cyl(6), wood, L(0, 2.81, -2.22, 0.084, 2.08, 0.084, PI / 2)])
  out.push([box, stone, L(-0.2, 0.42, 0.2, 0.9, 0.6, 0.6)])
  return out
}

// A continuous crook winding inwards from the shaft, clear of the veil.
function lituus() {
  const path = [new T.Vector3(0, -0.79, 0), new T.Vector3(0, 1.04, 0)]
  for (let i = 0; i <= 24; i++) {
    const a = i * PI / 9,
      r = 0.35 - i * 0.011
    path.push(new T.Vector3(-0.35 + r * cos(a), 1.43 + r * sin(a), 0))
  }
  const curve = new T.CatmullRomCurve3(path)
  return [[new T.TubeGeometry(curve, 48, 0.05, 5), 0x8a4a20, M(0, 0, 0)]]
}

const caged = [] // the white hens in their cage: a mesh of their own, so they can walk out
function coops() {
  caged.length = 0
  const { x: ox, z: oz } = hearthPlaces.coops
  const out = []
  // Lucius stands at the place; the cages are a step in front of him, towards the augur.
  const L0 = at(ox, oz, 0)
  const L = (x, y, z, ...r) => L0(x, y, z - 2.2, ...r)
  // Keep the puzzle counts and give each bird a profile, comb and raised tail.
  function hen(x, y, z, plumage, side, into = out) {
    const wing = plumage === 0xb58a57 ? 0x563b2c : plumage === 0x28242a ? 0x484353 : 0xe0cfad
    into.push(
      [rock, plumage, L(x, y, z, 0.21, 0.205, 0.23)],
      [rock, wing, L(x - side * 0.035, y, z + 0.125, 0.15, 0.125, 0.103)],
      [box, wing, L(x - side * 0.15, y + 0.13, z - 0.09, 0.12, 0.21, 0.15, -0.36, 0, side * 0.58)],
      [rock, plumage, L(x + side * 0.12, y + 0.2, z + 0.076, 0.13, 0.167, 0.127)],
      [box, 0xd82d1e, L(x + side * 0.12, y + 0.37, z + 0.075, 0.135, 0.094, 0.076)],
      [chip, 0xffb72f, L(x + side * 0.24, y + 0.19, z + 0.138, 0.118, 0.067, 0.063)],
      [chip, 0x1e1420, L(x + side * 0.154, y + 0.24, z + 0.181, 0.031, 0.031, 0.023)],
    )
  }
  const cage = (cx, columns, colour, sealed) => {
    out.push([box, wood, L(cx, 0.1, 0, 1.65, 0.2, 1.26)], [box, wicker, L(cx, 0.64, -0.58, 1.6, 0.94, 0.08)])
    for (const side of [-1, 1]) {
      out.push([box, wood, L(cx, 1.09, side * 0.57, 1.67, 0.12, 0.12)])
      for (const z of [-0.56, 0, 0.56]) out.push([box, wood, L(cx + side * 0.77, 0.65, z, 0.094, 0.97, 0.094)])
    }
    for (let i = -3; i <= 3; i++) {
      out.push([box, wicker, L(cx + i * 0.25, 1.1, 0, 0.12, 0.08, 1.13)])
      if (i % 2) out.push([box, 0x603920, L(cx + i * 0.195, 0.62, 0.57, 0.058, 0.88, 0.07)])
    }
    out.push([box, wood, L(cx, 0.34, 0.57, 1.57, 0.077, 0.076)])
    out.push([box, linen, L(cx + 0.61, 0.54, 0.62, 0.057, 0.4, 0.045)])
    if (sealed) {
      out.push([cyl(9), 0xd32218, L(cx + 0.61, 0.5, 0.67, 0.134, 0.07, 0.134, PI / 2)])
      out.push([cyl(8), 0x851310, L(cx + 0.61, 0.5, 0.71, 0.071, 0.02, 0.071, PI / 2)])
    } else {
      for (const side of [-1, 1]) out.push([rock, 0xa03520, L(cx + 0.61 + side * 0.077, 0.5 - side * 0.041, 0.67, 0.074, 0.106, 0.053, 0, 0, -0.3)])
    }
    for (let i = 0; i < columns * 2; i++) {
      const back = i >= columns
      const offset = (i % columns) - (columns - 1) / 2
      const spacing = columns === 2 ? 0.75 : 0.49
      hen(cx + offset * spacing, back ? 0.55 : 0.395, back ? -0.29 : 0.22, colour, columns === 2 ? Math.sign(offset) : back ? -1 : 1, sealed ? caged : out)
    }
  }
  cage(-1.83, 3, 0xb58a57, false)
  cage(0, 2, 0xfff9e7, true)
  // Zoilus's open market basket.
  out.push([new T.CylinderGeometry(0.64, 0.46, 0.54, 10), wicker, L(1.75, 0.27, 0.1)])
  for (const y of [0.18, 0.49]) out.push([cyl(10), 0x754324, L(1.75, y, 0.1, 0.49 + y * 0.34, 0.064, 0.49 + y * 0.34)])
  out.push([new T.TorusGeometry(0.61, 0.052, 4, 12, PI), wicker, L(1.75, 0.53, 0, 1, 1.38, 1)])
  for (let i = -1; i <= 1; i++) hen(1.75 + i * 0.35, i ? 0.62 : 0.74, i ? 0.29 : -0.09, 0x28242a, i || 1)
  for (let i = 0; i < 8; i++) out.push([chip, 0xffc85e, L(-1.54 + 0.33 * sin(i * 4), 0.04, 0.95 + i * 0.051, 0.085, 0.06, 0.069)])
  return out
}
// The four white hens once they are let out (the feeding cutscene and the sign after it): on the grass before the
// cages, heads down in the scattered meal. They leave their cage empty (cagedHens).
function looseHens() {
  const { x: ox, z: oz } = hearthPlaces.coops
  const out = [],
    white = 0xfff9e7,
    wing = 0xe0cfad,
    leg = 0xd99a35
  // [x, z, heading, pecking]
  for (const [x, z, yaw, peck] of [[-0.55, -0.75, 1.2, true], [0.62, -0.5, -1.9, true], [0.15, -1.2, 0.2, false], [-0.1, -0.05, 2.9, true]]) {
    const L = at(ox + x, oz + z, yaw)
    const y = peck ? 0.27 : 0.62,
      f = peck ? 0.35 : 0.2
    out.push(
      [rock, white, L(0, 0.37, 0, 0.2, 0.2, 0.27)],
      [box, wing, L(0, 0.56, -0.25, 0.1, 0.27, 0.16, -0.4)],
      [rock, white, L(0, (0.44 + y) / 2, (0.2 + f) / 2, 0.11, 0.15, 0.13)],
      [rock, white, L(0, y, f, 0.112, 0.115, 0.125)],
      [box, 0xd82d1e, L(0, y + 0.12, f, 0.05, 0.1, 0.15)],
      [chip, 0xffb72f, L(0, y - 0.02, f + 0.15, 0.05, 0.05, 0.09)],
    )
    for (const side of [-1, 1])
      out.push(
        [rock, wing, L(side * 0.16, 0.38, -0.03, 0.07, 0.13, 0.18)],
        [box, leg, L(side * 0.08, 0.1, 0, 0.035, 0.2, 0.035)],
        [box, leg, L(side * 0.08, 0.02, 0.05, 0.09, 0.025, 0.14)],
        [chip, 0x1e1420, L(side * 0.1, y + 0.03, f + 0.05, 0.022, 0.026, 0.026)],
      )
  }
  const meal = at(ox + 0.05, oz - 0.5, 0)
  for (let i = 0; i < 30; i++) out.push([chip, i % 3 ? 0xffc85e : 0xe9a93c, meal(0.12 * sqrt(i) * cos(i * 2.4), 0.04, 0.12 * sqrt(i) * sin(i * 2.4), 0.05, 0.035, 0.05)])
  return out
}
// Cominia's grain stall below the steps.
function stall(x, z) {
  const L = at(x, z, 0.9)
  const out = [
    [box, wood, L(0, 0.45, 0, 1.74, 0.9, 0.74)],
    [box, wicker, L(0, 0.91, 0, 1.92, 0.11, 0.87)],
  ]
  for (const side of [-1, 1]) out.push([box, wood, L(side * 0.87, 1.17, -0.53, 0.094, 2.34, 0.094)])
  for (let i = -2; i <= 2; i++) {
    const tint = i % 2 ? linen : 0xa43422
    out.push([box, tint, L(i * 0.414, 2.23, 0, 0.414, 0.07, 1.37, 0.18)])
    out.push([box, tint, L(i * 0.414, 2.01, 0.65, 0.414, 0.23, 0.07)])
  }
  // Rolled sack mouths framing heaped barley and lentils.
  for (const [x, y, z, r, grain] of [[-0.54, 0.96, 0, 0.26, 0xfac552], [0, 0.96, 0, 0.25, 0xa95c2e], [0.54, 0.96, 0, 0.25, 0xdb9d3c], [1.27, 0, 0.3, 0.41, 0xfac552]]) {
    const h = y ? 0.26 : 0.75
    out.push(
      [new T.CylinderGeometry(0.86, 1, 1, 8), 0xc39560, L(x, y + h / 2, z, r, h, r)],
      [cyl(), 0xf3d19a, L(x, y + h, z, r, 0.08, r)],
      [rock, grain, L(x, y + h + 0.035, z, r * 0.91, r * 0.51, r * 0.91)],
    )
  }
  out.push([box, wood, L(1.36, 0.99, 0.27, 0.085, 0.44, 0.09, -0.28, 0, -0.5)])
  return out
}
// ---- The Esquiline: the fuller's house inside the gate, the shrine at the pits' edge.
function fullerHouse() {
  const { x: ox, z: oz } = hearthPlaces['fuller-house']
  const L = at(ox - 4.6, oz + 0.8, PI / 2) // its door faces east, to the gate road; Lucius stands outside it
  const out = [
    [box, 0xd2ad80, L(0, 1.6, 0, 6, 3.2, 4.6)],
    [roof, 0xa4492f, L(0, 3.9, 0, 4.6, 1.4, 3.6, 0, PI / 4, 0)],
    [box, 0x2a1c14, L(0.8, 1.17, 2.31, 1.46, 2.34, 0.04)],
    [box, wood, L(0.8, 2.4, 2.36, 1.8, 0.2, 0.22)],
    [box, 0x3b2a20, L(-1.6, 2, 2.31, 0.6, 0.5, 0.04)],
  ]
  // Low partitions to brace against while treading the cloth.
  for (const x of [-2.97, -1.62, -0.27]) out.push([box, stone, L(x, 0.63, 3.05, 0.17, 1.26, 1.5)])
  for (const x of [-2.3, -0.94]) {
    out.push(
      [cyl(10), 0x99502d, L(x, 0.36, 3.18, 0.55, 0.72, 0.55)],
      [cyl(10), 0xbe7652, L(x, 0.73, 3.18, 0.59, 0.13, 0.59)],
      [cyl(10), 0x709da7, L(x, 0.8, 3.18, 0.5, 0.02, 0.5)],
      [rock, linen, L(x, 0.83, 3.48, 0.29, 0.1, 0.35)],
      [box, linen, L(x, 0.65, 3.76, 0.47, 0.45, 0.077, -0.12)],
    )
  }
  // Hang the washing to one side so the vats remain visible.
  for (const x of [-5.35, -2.37]) out.push([box, wood, L(x, 1.12, 4.47, 0.098, 2.24, 0.098)])
  out.push([box, wood, L(-3.86, 2.12, 4.47, 3, 0.059, 0.059)])
  for (const [x, h, tint] of [[-4.59, 1.25, 0xfff7e6], [-3.16, 0.93, 0xc89dba]]) {
    for (let i = -1; i <= 1; i++) {
      const z = i ? 4.48 : 4.53
      out.push([box, tint, L(x + i * 0.389, 2.14 - h / 2, z, 0.4, h, 0.074, 0, i * 0.16)])
      out.push([box, 0x854553, L(x + i * 0.389, 2.27 - h, z, 0.4, 0.066, 0.088, 0, i * 0.16)])
    }
  }
  return out
}
function shrine() {
  const { x: ox, z: oz } = hearthPlaces['pits-shrine']
  const L = at(ox + 1.3, oz - 1.3, -0.36)
  const out = [
    [box, stone, L(0, 0.18, 0, 2.1, 0.36, 1.6)],
    [box, 0xbd996f, L(0, 1.25, -0.42, 1.8, 1.8, 0.62)],
    [box, 0x68291e, L(0, 1.6, -0.09, 1.4, 1.06, 0.06)],
    [box, linen, L(0, 2.17, -0.22, 2, 0.16, 1.06)],
    [box, 0xc9b48f, L(0, 0.73, 0.24, 1.32, 0.74, 0.74)],
    [box, linen, L(0, 1.11, 0.29, 1.64, 0.15, 0.86)],
  ]
  // Solid pediment, projecting eaves and two short pilasters.
  const gable = new T.Shape()
  gable.moveTo(-1, 0)
  gable.lineTo(0, 0.48)
  gable.lineTo(1, 0)
  out.push([new T.ExtrudeGeometry(gable, { depth: 0.95, bevelEnabled: false }), stone, L(0, 2.24, -0.7)])
  for (const side of [-1, 1]) {
    out.push(
      [box, 0xa4442d, L(side * 0.52, 2.51, -0.21, 1.22, 0.14, 1.16, 0, 0, -side * 0.45)],
      [box, stone, L(side * 0.79, 1.23, 0.04, 0.23, 1.74, 0.35)],
      [box, linen, L(side * 0.79, 2.01, 0.04, 0.33, 0.16, 0.47)],
    )
  }
  // A spouted lamp and a light dish to set off the nine black beans.
  out.push(
    [rock, 0xc76532, L(-0.32, 1.3, 0.39, 0.25, 0.14, 0.21)],
    [box, 0xdf7734, L(-0.31, 1.31, 0.57, 0.13, 0.1, 0.31, -0.18)],
    [chip, 0xffbf34, L(-0.31, 1.57, 0.67, 0.098, 0.22, 0.095, 0, 0, -0.18)],
    [new T.CylinderGeometry(0.29, 0.18, 0.115, 10), 0xf5d68d, L(0.32, 1.24, 0.42)],
  )
  for (let i = 0; i < 9; i++) {
    const r = i < 7 ? 0.187 : 0.061
    out.push([rock, 0x241a21, L(0.32 + r * cos(i * 0.9), i < 7 ? 1.33 : 1.4, 0.42 + r * sin(i * 0.9), 0.079, 0.06, 0.064)])
  }
  return out
}

const castle = () => {
  const aug = hearthPlaces.auguraculum,
    co = hearthPlaces.coops
  const feed = () => [
    [new T.CylinderGeometry(0.285, 0.18, 0.15, 8), 0xb35031, M(0, 0.14, 0)],
    [rock, 0xf2cd76, M(0, 0.21, 0, 0.25, 0.107, 0.25)],
    [chip, 0xffdc8f, M(0.083, 0.3, 0.07, 0.104, 0.081, 0.103)],
  ]
  const lantern = () => {
    const parts = [
      [new T.TorusGeometry(0.152, 0.033, 4, 8, PI), wood, M(0, -0.15, 0)],
      [cyl(6), 0xffbf49, M(0, -0.37, 0, 0.169, 0.39, 0.169)],
    ]
    for (const side of [-1, 1]) {
      parts.push([cyl(6), 0x694426, M(0, -0.37 + side * 0.2, 0, 0.211, 0.078, 0.211)])
      parts.push([box, wood, M(side * 0.15, -0.37, 0, 0.046, 0.4, 0.064)])
    }
    return parts
  }
  const purse = () => [
    [rock, 0xa55225, M(0, -0.217, 0, 0.213, 0.224, 0.19)],
    [cyl(6), 0xf9bc44, M(0, -0.088, 0, 0.148, 0.059, 0.148)],
  ]
  return [
    // Spurius Ancharius, the pullarius, by his coops; Pudens the night keeper; Zoilus. (The augur and Corax: college.)
    ...figure('porter', co.x - 1.4, co.z - 0.4, face(co.x - 1.4, co.z - 0.4, co.x, co.z + 2), [[0xb1976d, 0x8a6f4a], [0x7f573c, 0xe2c88f]], feed),
    ...figure('veteran', co.x - 3.4, co.z + 1.2, face(co.x - 3.4, co.z + 1.2, co.x, co.z), [[0xf5dfbc, 0x6c7b84], [0x92826a, 0x3c4650], [0xfff1ce, 0x677788]], lantern),
    ...figure('eques', co.x + 2.6, co.z + 0.2, face(co.x + 2.6, co.z + 0.2, co.x, co.z + 1), [[0x6d2752, 0x2f7a4a], [0xf5dfbc, 0xe6e1d2], [0xfff1ce, 0x38764d]], purse),
    // Cominia below the Capitol steps, with her barley (moved 7 m on 22 Dec: the Tabularium's door is where she stood).
    ...stall(CORN.x, CORN.z),
    ...figure('vendor', CORN.x - 0.6, CORN.z + 1.4, face(CORN.x - 0.6, CORN.z + 1.4, CORN.x + 8, CORN.z + 6), [[0xf1b946, 0xc76b3a], [0x9f3a27, 0x3f6a3a], [0x733743, 0xb9732b], [0x939b41, 0xf0c360]]),
    ...auguraculum(),
    ...coops(),
  ]
}
// The augur and the consul's freedman walk: at the auguraculum, and over at the coops once Zoilus is named
// (their lines there were spoken from ten metres off, out of the picture). Spots: quest-cast.js.
const college = (where) => {
  const o = hearthPlaces[where],
    spot = (k) => ({ x: o.x + spots[where][k].dx, z: o.z + spots[where][k].dz })
  const g = spot('augur'),
    c = spot('consul-man')
  const yaw = where === 'auguraculum' ? face(o.x, o.z, o.x + 2, o.z + 4) : face(g.x, g.z, o.x, o.z)
  const veil = at(g.x, g.z, yaw)
  const dispatch = () => [
    [cyl(8), linen, M(0, 0.08, 0, 0.1, 0.79, 0.1, 0, 0, -0.31)],
    [cyl(8), 0x9e2420, M(0.063, 0.2, 0, 0.109, 0.081, 0.109, 0, 0, -0.31)],
  ]
  return [
    // Gnaeus Vibius Cursor, augur: the priest's toga, a scarlet-and-purple trabea, a curved staff.
    ...figure('priest', g.x, g.z, yaw,
      [[0xfff1ce, 0xc7332c], [0xf5dfbc, 0x60204e], [0xedd3ae, 0xde4936], [0xe1bb89, 0x642258]], lituus),
    [rock, 0xbe302f, veil(0, 2.22, 0.17, 0.505, 0.282, 0.375)],
    [rock, 0x60204e, veil(0, 2.139, 0.23, 0.5, 0.174, 0.308)],
    ...figure('runner', c.x, c.z, face(c.x, c.z, o.x, o.z), [[0x387b87, 0x5b4a8a], [0xe5c38a, 0xd9b04a]], dispatch),
  ]
}
// Aquila on the treasury steps at dawn, waiting for the auspices like everyone else.
const treasury = () => {
  const t = hearthPlaces['treasury-steps']
  return figure('aquila-saturn', t.x - 1.2, t.z - 0.8, face(t.x - 1.2, t.z - 0.8, t.x + 2, t.z + 1))
}
const esquiline = () => {
  const h = hearthPlaces['fuller-house']
  return [
    // Publius Minucius the fuller at his door.
    ...figure('fuller', h.x - 1.4, h.z - 0.6, face(h.x - 1.4, h.z - 0.6, h.x + 3, h.z + 1), [[0x567868, 0x8a7d5c], [0xfff1ce, 0xd8cdb2]], () => [
      [box, linen, M(0, -0.149, 0.11, 0.34, 0.61, 0.11)],
      [box, 0x854553, M(0, -0.36, 0.11, 0.35, 0.065, 0.12)],
      [box, linen, M(0, 0.116, 0, 0.34, 0.1, 0.28)],
    ]),
    ...fullerHouse(),
    ...shrine(),
  ]
}

const ROME = { x: 0, z: 0 } // M3: these all stand in Rome
// The shapes of it all, a group at a time while the game loads (main.js); hearthStage makes whatever is not there yet.
const GROUPS = [castle, treasury, esquiline, () => college('auguraculum'), () => college('coops'), () => caged, looseHens], shapes = []
const shape = (i) => (shapes[i] ??= merge(GROUPS[i]()))
export function* hearthSteps() {
  for (let i = 0; i < GROUPS.length; i++) {
    shape(i)
    yield 'pause'
  }
}
export function hearthStage(s, view, { p, m1 }) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
  const meshes = GROUPS.map((_, i) => {
    const m = new T.Mesh(shape(i), material)
    // The terrain shader lifts every vertex to the ground: lift the culling sphere with it.
    const b = m.geometry.boundingSphere
    b.center.y += elevation(b.center.x, b.center.z)
    b.radius += 4
    m.name = 'hearth'
    m.matrixAutoUpdate = false
    view.add(m, ROME)
    return m
  })
  // Walk-up: standing still at the place of the followed Hearth quest's step opens it (Go
  // does this on arrival; this covers walking there by hand). Once per visit, never for a
  // fight (that waits for Go), and not for where he already stands when the game opens.
  let fired = '',
    first = true
  let aquila = false // placed yet? As the game opens he starts where he belongs
  // Where Aquila, the augur and Corax stand (main.js's loop calls it, open panel or not: the scenes there run on).
  function cast() {
    const step = Q.current(s, 'birds')
    const atCoops = ['accuse', 'ruling', 'feed', 'sign'].includes(step?.id)
    const t = hearthPlaces['treasury-steps']
    const steps = (meshes[1].visible = onSteps(s, aquila && meshes[1].visible, hypot(p.x - t.x, p.z - t.z) > 45))
    aquila = true
    view.showActor?.('aquila-saturn', !steps) // (every frame: the city's people arrive after the start)
    hiddenNodes[steps ? 'add' : 'delete']('aquila-saturn')
    meshes[3].visible = !atCoops
    meshes[4].visible = atCoops
    const loose = ['feed', 'sign'].includes(step?.id)
    meshes[5].visible = !loose
    meshes[6].visible = loose
  }
  function frame() {
    const q = m1.followed()
    const step = q && q.series === 'hearth' ? Q.current(s, q.id) : null
    const id = step && Q.stepPlace(step),
      place = id && hearthPlaces[id]
    const was = first
    first = false
    if (!place || ['reach', 'card', 'boss'].includes(step.type)) return (fired = '')
    const key = q.id + ':' + s.quests[q.id].at
    const near = hypot(p.x - place.x, p.z - place.z) < 3.2
    if (was && near) fired = key
    if (!near) return fired === key && (fired = '')
    if (fired === key) return
    const busy = !document.querySelector('#veil')?.hidden || document.body.classList.contains('moving') || document.body.classList.contains('lemures')
    if (busy || !document.querySelector('#questCard')?.hidden) return
    fired = key
    m1.run(q.id, id)
  }
  // Ride along on the runner's frame (main.js calls m1.frame every frame).
  const runnerFrame = m1.frame
  m1.frame = (...a) => {
    runnerFrame(...a)
    frame()
  }
  const stage = { meshes, frame, cast }
  globalThis.__hearth = { ...stage, view } // test hook (tests/m1-hearth.js)
  return stage
}
