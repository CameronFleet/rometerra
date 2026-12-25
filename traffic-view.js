// Round 14: draws the road traffic from traffic.js. Every figure, beast, cart
// body and wheel is one instance in a shared InstancedMesh, so the whole
// flow costs a few dozen draw calls however many are on the street. Walkers
// use three baked stride poses (a flip-book) instead of jointed rigs; beyond
// 40 m they hold one pose and lose their contact shadow; past the fog they
// are not drawn at all.
import * as T from 'three'
import { beastPose, hoofPose, soleHeight, walkPose, wheelAngle, wheelHeight, dogPose, tailWag } from './animation.js'
import { kit } from './art.js'
import { elevation } from './geography.js'
import { lift } from './viae.js'
import { sight, CROWD_MOST } from './detail.js'
import { traffic, network, CAPS, trafficHour } from './traffic.js'
import { atWorkshop, bathOrigin, walkable } from './world.js'
import { arena } from './boss-data.js'
// Easter egg: Bernese mountain dogs roaming and pulling milk carts.
import { bernerPoses, bernerTail, tailMount, milkCart, cartLayout } from './berner-model.js'
import { roamers, avoidList } from './berners.js'
import { sites, shopAt } from './world.js'
import { places } from './registry.js'
import './quests/index.js' // registers the Hearth places the dogs keep clear of

const { box, rock, cyl, vase, batch, person, rigid, colours } = kit
const { stone, ivory, trim, shadow, brick, wood, dark, wine, gold } = colours
const pi = Math.PI
// The Berners are drawn a little larger than life so they read on a phone.
const BIG = 1.12

// Merge a posed person into one geometry in its own space.
function bake(g) {
  g.position.set(0, 0, 0)
  g.rotation.set(0, 0, 0)
  g.updateMatrixWorld(true)
  const inv = g.matrixWorld.clone().invert()
  const pos = [],
    col = [],
    nor = []
  const m = new T.Matrix4(),
    nm = new T.Matrix3()
  g.traverse((o) => {
    if (!o.isMesh) return
    m.multiplyMatrices(inv, o.matrixWorld)
    nm.getNormalMatrix(m)
    const g = o.geometry
    const P = g.getAttribute('position'),
      C = g.getAttribute('color'),
      N = g.getAttribute('normal')
    const v = new T.Vector3()
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m)
      pos.push(v.x, v.y, v.z)
      if (C) col.push(C.getX(i), C.getY(i), C.getZ(i))
      else col.push(1, 1, 1)
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize()
      nor.push(v.x, v.y, v.z)
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  return geo
}
const strides = [0.516, 0, -0.516]
function poseWalker(a, stride) {
  a.limbs.forEach((limb, j) => {
    const angle = j === 1 || j === 2 ? stride : -stride
    limb.rotation.x = angle
    if (j % 2) limb.position.y = soleHeight(angle)
  })
}
function walker(id, extra, load) {
  // Reuse the same random clothing and haircut across all three poses.
  const a = person(id)
  if (load) load(a)
  return strides.map((stride) => {
    poseWalker(a, stride)
    if (extra) extra(a, stride)
    return bake(a.g)
  })
}
// Bake both sides together so opposite arms can carry the poles in one pool.
export function bearerPair() {
  const pair = new T.Group()
  const men = [-1, 1].map((side) => {
    const a = person('runner', false, { bearer: side })
    const root = new T.Group()
    root.add(...a.g.children)
    root.position.x = -side * 0.92
    pair.add(root)
    const arm = side > 0 ? 2 : 0
    a.limbs[arm].position.x = side * 0.43
    a.joints[arm].rotation.x = -1.83
    return { a, arm }
  })
  return strides.map((stride) => {
    for (const { a, arm } of men) {
      poseWalker(a, stride)
      a.limbs[arm].rotation.x = -0.99
    }
    return bake(pair)
  })
}
// Loose geometry from the art kit's buffer.
function built(draw) {
  draw()
  const holder = new T.Group()
  return batch(holder).geometry
}
// The porter steadies the amphora on the left shoulder.
function shoulderJar(a) {
  vase(0, 0, 0, 0.3, brick)
  const jar = batch(a.body, 0.55, 1.43, 0.03)
  jar.rotation.z = -0.6
}
// Triangles by hand: corners [x, y, z], seen from outside counter-clockwise.
const tri = (a, b, c, col) => kit.solid([a, c, b].map(([x, y, z]) => [x, z, y]), col)
const quad = (a, b, c, d, col) => (tri(a, b, c, col), tri(a, c, d, col))
// A body from rings along it, hind end first: [y, z, half width, half height, lean]; col: one colour, or one for each stretch.
function loft(rings, col, n = 8) {
  const P = rings.map(([y, z, w, h, lean = 0]) => Array.from({ length: n }, (_, k) => { const a = ((k + 0.5) / n) * 2 * pi; return [Math.cos(a) * w, y + Math.sin(a) * h * Math.cos(lean), z - Math.sin(a) * h * Math.sin(lean)] }))
  const of = (k) => (Array.isArray(col) ? col[Math.min(k, col.length - 1)] : col)
  for (let k = 0; k + 1 < P.length; k++) for (let m = 0; m < n; m++) quad(P[k][m], P[k][(m + 1) % n], P[k + 1][(m + 1) % n], P[k + 1][m], of(k))
  for (let m = 1; m + 1 < n; m++) tri(P[0][0], P[0][m + 1], P[0][m], of(0)), tri(P.at(-1)[0], P.at(-1)[m], P.at(-1)[m + 1], of(P.length))
}
export function beast(ox) {
  // Local +Z is forward. The yoke travels with the cart, the pad with the mule.
  const coat = ox ? 0xd8c7a6 : 0x87654d
  return [0, 1, 2, 3].map((pose) =>
    built(() => {
      const nod = (pose % 2 ? 1 : -1) * (ox ? 0.018 : 0.035)
      if (ox) {
        loft([[1.13, -1.12, 0.1, 0.13], [1.13, -1.06, 0.25, 0.28], [1.1, -0.93, 0.38, 0.41], [1.07, -0.7, 0.46, 0.46], [1.05, -0.4, 0.49, 0.48], [1.03, 0.2, 0.5, 0.5], [1.05, 0.62, 0.43, 0.45], [1.08, 0.88, 0.31, 0.37], [1.1 + nod / 2, 1.08, 0.23, 0.29]], coat)
        loft([[1.13 + nod, 1.02, 0.2, 0.2, -0.4], [1.12 + nod, 1.2, 0.215, 0.2, -0.5], [0.96 + nod, 1.4, 0.155, 0.16, -0.6], [0.84 + nod, 1.5, 0.15, 0.13, -0.5], [0.79 + nod, 1.57, 0.13, 0.1, -0.4]], [coat, coat, 0xc3ad88, 0x8d6a55, 0x7a5a48])
        tri([0, 0.86, 0.72], [0, 0.98, 1.16], [0, 0.6, 0.86], 0xc3ad88), tri([0, 0.98, 1.16], [0, 0.86, 0.72], [0, 0.6, 0.86], 0xc3ad88) // the loose skin under the neck
        for (const side of [-1, 1]) {
          cyl(side * 0.3, 1.33 + nod, 1.12, 0.07, 0.28, ivory, 5, 0.75, -side * 1.15)
          cyl(side * 0.47, 1.5 + nod, 1.14, 0.052, 0.28, ivory, 5, 0.15, -side * 0.35)
          cyl(side * 0.32, 1.17 + nod, 1.06, 0.075, 0.26, 0xc3ad88, 4, 0.3, -side * 1.75)
          box(side * 0.185, 1.08 + nod, 1.31, 0.03, 0.06, 0.07, dark)
          box(side * 0.06, 0.8 + nod, 1.61, 0.035, 0.035, 0.03, dark)
        }
      } else {
        loft([[1.12, -0.8, 0.14, 0.17], [1.08, -0.7, 0.28, 0.32], [1.03, -0.28, 0.35, 0.37], [1.04, 0.2, 0.34, 0.38], [1.1, 0.52, 0.27, 0.35], [1.26, 0.7, 0.17, 0.27, 0.7], [1.5 + nod / 2, 0.82, 0.13, 0.2, 0.9], [1.66 + nod, 0.88, 0.11, 0.14, 1]], coat)
        loft([[1.68 + nod, 0.78, 0.09, 0.09], [1.67 + nod, 0.88, 0.135, 0.15, -0.3], [1.56 + nod, 1.06, 0.115, 0.13, -0.5], [1.43 + nod, 1.22, 0.095, 0.1, -0.5], [1.38 + nod, 1.29, 0.075, 0.075, -0.4]], [coat, coat, 0xa5876a, 0xc6ac89])
        for (let k = 0; k < 4; k++) box(0, 1.42 + k * 0.105 + nod * (k / 3), 0.5 + k * 0.075, 0.05, 0.17, 0.12, dark, 0, 0, 0.62) // the clipped mane
        for (const side of [-1, 1]) {
          cyl(side * 0.1, 1.93 + nod, 0.8, 0.055, 0.36, coat, 5, 0.3, -side * 0.24, 0, -0.16)
          box(side * 0.122, 1.68 + nod, 0.98, 0.025, 0.045, 0.06, dark)
          box(side * 0.11, 1.55 + nod, 1.1, 0.02, 0.17, 0.035, wine, 0, 0, -0.6)
        }
        box(0, 1.57 + nod, 1.15, 0.24, 0.035, 0.05, wine, 0, 0, -0.6)
        // Pad across the withers, shaft loops and a breast strap below the neck.
        for (const [x, y, r] of [[0, 1.42, 0], [-0.21, 1.36, 0.6], [0.21, 1.36, -0.6]]) box(x, y, 0, 0.25, 0.09, 0.5, wine, r)
        for (const side of [-1, 1]) {
          box(side * 0.36, 1.18, 0, 0.05, 0.36, 0.11, wood, side * 0.2)
          box(side * 0.33, 1.13, 0.4, 0.035, 0.09, 0.62, dark, 0, -side * 0.22)
        }
        box(0, 1.13, 0.73, 0.5, 0.09, 0.05, dark)
      }
      // Left hind, left fore, right hind, right fore.
      for (let leg = 0; leg < 4; leg++) {
        const x = (leg < 2 ? 1 : -1) * (ox ? 0.28 : 0.19)
        const z = (leg % 2 ? 1 : -1) * (ox ? 0.6 : 0.44)
        const { forward, height, lifted } = hoofPose(pose, leg, ox)
        const ankle = z + forward
        if (!ox && lifted) {
          const knee = z + (leg % 2 ? 0.025 : -0.025)
          kit.legSection(x, 0.58, knee, 1.04, z, 0.11, 0.13, coat)
          kit.legSection(x, height, ankle, 0.58, knee, 0.11, 0.13, coat)
        } else kit.legSection(x, height, ankle, 1.04, z, ox ? 0.18 : 0.11, ox ? 0.19 : 0.13, coat)
        box(x, height, ankle, ox ? 0.21 : 0.145, 0.11, ox ? 0.23 : 0.17, dark)
      }
      if (ox) {
        box(0, 0.87, -0.9, 0.055, 0.68, 0.055, coat, 0, 0, 0.32)
        box(0, 0.48, -1.03, 0.105, 0.21, 0.12, dark, 0, 0, 0.32)
      } else {
        box(0, 0.93, -0.76, 0.06, 0.66, 0.06, coat, 0, 0, 0.675)
        cyl(0, 0.61, -1.01, 0.023, 0.26, 0x553628, 3, 3.5, 0, 0, 0.55)
      }
    }),
  )
}

// What rolls and what is carried, each as one shape; the origin is on the ground under the bed (wheels: their hub).
export function vehicles() {
  const pale = 0xa3784a, rope = 0xc9a868, iron = 0x4a4540, sides = [-1, 1]
  const wheel = (r, w, spokes, rim, hub) => { // a rim of `n` felloes with an iron tyre, spokes, a hub
    const n = r > 0.4 ? 14 : 10, q = r - rim, at = (k, R, x) => [x, Math.sin((k / n) * 2 * pi) * R, Math.cos((k / n) * 2 * pi) * R]
    for (let k = 0; k < n; k++) {
      quad(at(k, r, w), at(k, r, -w), at(k + 1, r, -w), at(k + 1, r, w), iron)
      quad(at(k + 1, q, w), at(k + 1, q, -w), at(k, q, -w), at(k, q, w), shadow)
      const c = k % 2 ? wood : 0x8a4a30
      quad(at(k, q, w), at(k, r, w), at(k + 1, r, w), at(k + 1, q, w), c)
      quad(at(k + 1, q, -w), at(k + 1, r, -w), at(k, r, -w), at(k, q, -w), c)
    }
    for (let j = 0; j < spokes / 2; j++) box(0, 0, 0, w * 0.9, 0.055, q * 1.93, trim, 0, 0, (j * 2 * pi) / spokes)
    cyl(0, 0, 0, hub, w * 3.4, wood, 7, 0.85, pi / 2)
  }
  return {
    plaustrum: built(() => { // the ox wagon with squared tufa for a temple (exempt from the day ban)
      for (let i = 0; i < 5; i++) box((i - 2) * 0.35, 1.02, 0, 0.335, 0.11, 3, i % 2 ? wood : 0x8a4a30)
      for (const z of [-1.15, 0, 1.15]) box(0, 0.92, z, 1.86, 0.11, 0.13, 0x6f3a22)
      for (const s of sides) {
        for (const z of [-1.4, -0.5, 0.5, 1.4]) box(s * 0.88, 1.27, z, 0.07, 0.56, 0.09, 0x6f3a22)
        for (const y of [1.24, 1.44]) box(s * 0.84, y, 0, 0.05, 0.12, 2.96, pale)
      }
      box(0, 0.75, 0, 2, 0.24, 0.2, wood)
      // The cart origin is 1.2 m aft of the agent. Meet the necks at +2.36.
      box(0, 1.215, 2.48, 0.13, 0.13, 2.24, wood, 0, 0, -0.2)
      for (const s of sides) { // the yoke arches over each neck
        box(s * 0.5, 1.5, 3.56, 0.62, 0.12, 0.16, wood)
        box(s * 0.87, 1.43, 3.56, 0.22, 0.12, 0.16, wood, -s * 0.5)
        for (const x of [0.24, 0.78]) box(s * x, 1.22, 3.56, 0.05, 0.5, 0.07, dark)
      }
      box(0, 1.44, 3.56, 0.42, 0.13, 0.17, wood)
      box(0, 1.44, 3.5, 0.2, 0.17, 0.24, rope)
      for (const [x, y, z, w, d, c] of [[-0.4, 1.36, -0.75, 0.72, 0.95, 0xc9b48a], [0.4, 1.36, -0.72, 0.7, 0.9, 0xbfa97e], [0, 1.36, 0.6, 1.1, 0.86, 0xd0bc94], [-0.06, 1.88, -0.7, 0.86, 0.76, 0xc4af85]]) {
        box(x, y, z, w, 0.52, d, c)
        box(x, y + 0.02, z + d / 2 + 0.03, 0.16, 0.14, 0.08, c) // the knob it was lifted by
      }
      for (const z of [-0.95, -0.45]) { box(0, 2.16, z, 0.96, 0.035, 0.05, rope); for (const s of sides) box(s * 0.66, 1.77, z, 0.035, 0.94, 0.05, rope, s * 0.52) }
      box(0, 1.64, 0.6, 1.2, 0.035, 0.05, rope)
      for (const s of sides) box(s * 0.7, 1.42, 0.6, 0.035, 0.5, 0.05, rope, s * 0.45)
    }),
    carrus: built(() => { // the mule cart: grain, oil and a cage of hens
      for (let i = 0; i < 4; i++) box((i - 1.5) * 0.36, 0.96, 0, 0.345, 0.1, 2.4, i % 2 ? wood : 0x8a4a30)
      for (const s of sides) {
        for (const y of [1.13, 1.35]) box(s * 0.7, y, 0, 0.05, 0.13, 2.4, y > 1.2 ? 0xc98a2c : brick)
        for (const z of [-1.12, -0.38, 0.38, 1.12]) box(s * 0.735, 1.22, z, 0.05, 0.5, 0.08, wood)
        box(s * 0.5, 1.15, 2.2, 0.07, 0.08, 2.2, wood) // shafts
      }
      for (const z of [-1.18, 1.18]) box(0, 1.2, z, 1.4, 0.3, 0.05, brick)
      box(0, 0.67, 0, 1.7, 0.26, 0.17, wood)
      for (const [x, y, z, a, c] of [[-0.34, 1.23, 0.78, 0.1, 0xd9c08d], [0.33, 1.23, 0.74, -0.2, 0xcdb27e], [0, 1.56, 0.74, 0.7, 0xe0ca9a]]) { rock(x, y, z, 0.35, 0.25, 0.36, c, 0, a); box(x, y + 0.23, z, 0.12, 0.1, 0.12, rope, 0, a) }
      for (const x of [-0.42, 0, 0.42]) { cyl(x, 1.24, 0.12, 0.09, 0.46, brick, 7, 2); cyl(x, 1.56, 0.12, 0.18, 0.18, 0xd08a5a, 7, 0.4); cyl(x, 1.73, 0.12, 0.07, 0.17, brick, 7, 1.25) }
      box(0, 1.05, -0.68, 1.1, 0.06, 0.74, pale) // the cage
      box(0, 1.55, -0.68, 1.1, 0.05, 0.74, pale)
      for (let k = 0; k < 6; k++) for (const s of sides) box((k - 2.5) * 0.205, 1.3, -0.68 + s * 0.34, 0.03, 0.46, 0.03, rope)
      for (const s of sides) for (const z of [-0.86, -0.68, -0.5]) box(s * 0.52, 1.3, z, 0.03, 0.46, 0.03, rope)
      for (const [x, z, c] of [[-0.28, -0.7, 0xb5653f], [0.22, -0.62, ivory]]) { rock(x, 1.22, z, 0.17, 0.13, 0.13, c); rock(x + 0.13, 1.36, z, 0.065, 0.08, 0.06, c); box(x + 0.13, 1.45, z, 0.06, 0.05, 0.02, 0xc23a28) }
    }),
    handcart: built(() => { // pushed by its handles: greens, a jar, a sack
      for (let i = 0; i < 3; i++) box((i - 1) * 0.315, 0.63, 0.1, 0.3, 0.07, 1.3, i % 2 ? pale : wood)
      for (const s of sides) {
        box(s * 0.46, 0.79, 0.1, 0.05, 0.22, 1.3, wood)
        box(s * 0.43, 0.76, -0.88, 0.055, 0.055, 0.84, pale, 0, 0, 0.14)
      }
      for (const z of [-0.53, 0.73]) box(0, 0.79, z, 0.9, 0.22, 0.05, wood)
      box(0, 0.44, 0.05, 1.1, 0.12, 0.12, wood)
      for (let k = 0; k < 7; k++) rock((k % 4) * 0.2 - 0.3 + (k > 3 ? 0.1 : 0), 0.78 + (k > 3 ? 0.13 : 0), 0.52 - (k % 2) * 0.14, 0.13, 0.12, 0.13, [0x7f9a48, 0x6a8a3c, 0x94ad5a][k % 3])
      cyl(-0.22, 0.8, -0.08, 0.1, 0.28, brick, 7, 1.7); cyl(-0.22, 1.01, -0.08, 0.17, 0.14, 0xd08a5a, 7, 0.45); cyl(-0.22, 1.12, -0.08, 0.075, 0.09, brick, 7, 1.3)
      rock(0.2, 0.8, -0.12, 0.23, 0.17, 0.25, 0xc2a36d, 0, 0.3); box(0.2, 0.96, -0.12, 0.09, 0.09, 0.09, rope)
      rock(0.02, 0.75, -0.4, 0.15, 0.1, 0.1, 0xb0563f)
    }),
    litter: built(() => { // curtains half drawn, a fringe along the roof
      box(0, 1.25, 0, 0.92, 0.1, 1.84, wood)
      box(0, 1.33, 0, 0.98, 0.05, 1.9, gold)
      box(0, 1.4, 0, 0.8, 0.12, 1.66, ivory)
      box(0, 1.54, -0.68, 0.7, 0.24, 0.24, 0x7a3560, 0, 0, 0.3) // cushions
      for (const sx of [-0.43, 0.43]) for (const sz of [-0.85, 0.85]) { box(sx, 1.7, sz, 0.055, 0.7, 0.055, wood); cyl(sx, 2.21, sz, 0.05, 0.12, gold, 5, 0.1) }
      box(0, 2.07, 0, 1.02, 0.06, 1.95, gold)
      for (const s of sides) quad([s * 0.51, 2.1, 0.97 * s], [s * 0.51, 2.1, -0.97 * s], [0, 2.3, -0.6 * s], [0, 2.3, 0.6 * s], wine)
      for (const s of sides) tri([-0.51 * s, 2.1, 0.97 * s], [0.51 * s, 2.1, 0.97 * s], [0, 2.3, 0.6 * s], 0x8f2430)
      for (const s of sides) {
        for (let k = 0; k < 9; k++) box(s * 0.505, 2, (k - 4) * 0.21, 0.025, 0.11, 0.19, k % 2 ? gold : wine)
        for (const e of sides) for (let k = 0; k < 4; k++) box(s * (0.455 + (k % 2) * 0.03), 1.67, e * (0.8 - k * 0.1), 0.05, 0.62, 0.1, k % 2 ? 0x8f2430 : wine)
        box(s * 0.49, 1.26, 0, 0.08, 0.08, 3.94, wood)
        for (const e of sides) box(s * 0.49, 1.26, e * 1.95, 0.11, 0.11, 0.1, gold)
      }
      for (let k = 0; k < 5; k++) for (const e of sides) box((k - 2) * 0.2, 2, e * 0.965, 0.18, 0.11, 0.025, k % 2 ? gold : wine)
      for (let k = 0; k < 6; k++) box((k - 2.5) * 0.145, 1.67, -0.87 - (k % 2) * 0.02, 0.145, 0.62, 0.03, k % 2 ? 0x8f2430 : wine)
    }),
    disc: built(() => { // solid: three boards held by two battens
      cyl(0, 0, 0, 0.62, 0.13, iron, 14, 1, pi / 2)
      cyl(0, 0, 0, 0.585, 0.15, wood, 14, 1, pi / 2)
      for (const y of [-0.21, 0.21]) box(0, y, 0, 0.155, 0.025, 1.05, shadow)
      for (const z of [-0.27, 0.27]) box(0, 0, z, 0.19, 0.92, 0.1, 0x8a4a30)
      cyl(0, 0, 0, 0.15, 0.3, dark, 8, 0.9, pi / 2)
    }),
    spoke: built(() => wheel(0.5, 0.045, 8, 0.085, 0.1)),
    small: built(() => wheel(0.32, 0.035, 6, 0.06, 0.065)),
  }
}

export function trafficView(scene, { phone = innerWidth < 720 } = {}) {
  // No traffic in the Cacus fire pit or through the balneum's rooms.
  const quiet = (x, z) => atWorkshop(x, z) || Math.hypot(x - arena.x, z - arena.z) < 34 || (Math.abs(x - bathOrigin.x) < 15 && z > bathOrigin.z - 28 && z < bathOrigin.z + 8)
  const net = network({ check: (x, z) => walkable(Math.round(x), Math.round(z)) && !quiet(x, z) })
  const sim = traffic({ net, caps: phone ? CAPS.phone : CAPS.desktop })
  const max = Object.fromEntries(Object.entries(phone ? CAPS.phone : CAPS.desktop).map(([k, n]) => [k, Math.ceil(n * CROWD_MOST)])) // (room for the slider's most)
  const pools = new Map()
  function pool(key, geo, n, mat = rigid) {
    const m = new T.InstancedMesh(geo, mat, n)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.frustumCulled = false
    m.castShadow = false
    m.receiveShadow = true
    m.count = 0
    m.visible = false
    scene.add(m)
    pools.set(key, { m, n: 0 })
  }
  // Walkers: kind -> list of looks, each three poses.
  const looks = {
    citizen: [walker('passer'), walker('walker')],
    amphora: [walker('porter', (a) => a.limbs[2].rotation.set(-2.46, 0, 0.5), shoulderJar)],
    // A short swing along the handles lets the same porter walk empty-handed.
    porter: [walker('porter', (a, stride) => {
      a.limbs[0].rotation.x = -0.32 - stride * 0.32
      a.limbs[2].rotation.x = -0.32 + stride * 0.32
    })],
    soldier: [walker('soldier')],
    vendor: [walker('vendor')],
    toga: [walker('eques'), walker('veteran')],
    woman: [walker('nia')],
    bearer: [bearerPair()],
  }
  const footCap = max.foot + max.wheeled * 6
  for (const [kind, list] of Object.entries(looks))
    list.forEach((poses, li) => poses.forEach((g, pi2) => pool(kind + li + ':' + pi2, g, kind === 'citizen' ? footCap : kind === 'bearer' ? max.wheeled * 6 : Math.ceil(max.foot * 0.6))))
  const W = max.wheeled
  // Vehicles.
  const ox = beast(true),
    mule = beast(false)
  ox.forEach((g, i) => pool('ox:' + i, g, W * 2))
  mule.forEach((g, i) => pool('mule:' + i, g, W * 2))
  const parts = vehicles()
  for (const k in parts) pool(k, parts[k], ['disc', 'spoke', 'small'].includes(k) ? W * 2 : W)
  // Berners: one pool per baked pose, shared by the roaming dogs and the cart dogs.
  const pack = roamers({ open: (x, z) => walkable(Math.round(x), Math.round(z)) && !shopAt({ x, z }) && !quiet(x, z), avoid: avoidList(sites, places) })
  const dogCap = pack.dogs.length + W
  const dog = bernerPoses()
  dog.walk.forEach((g, i) => pool('dog:walk' + i, g, dogCap))
  dog.sniff.forEach((g, i) => pool('dog:sniff' + i, g, pack.dogs.length))
  pool('dog:stand', dog.stand, dogCap)
  pool('dog:sit', dog.sit, pack.dogs.length)
  pool('dog:far', dog.far, dogCap)
  pool('dog:tail', bernerTail(), dogCap)
  pool('milkcart', milkCart(), W)
  const shade = new T.MeshBasicMaterial({ map: kit.shade, transparent: true, depthWrite: false })
  const flat = new T.PlaneGeometry(1, 1).rotateX(-pi / 2)
  pool('shadow', flat, footCap + W * 3 + pack.dogs.length, shade)

  const M = new T.Matrix4(),
    L = new T.Matrix4(),
    R = new T.Matrix4(),
    q = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    v = new T.Vector3(),
    s = new T.Vector3()
  function put(key, matrix) {
    const P = pools.get(key)
    if (!P || P.n >= P.m.instanceMatrix.count) return
    P.m.setMatrixAt(P.n++, matrix)
  }
  function base(a, y = 0, scale = 1) {
    q.setFromAxisAngle(up, a.yaw)
    v.set(a.x, elevation(a.x, a.z) + lift(a.x, a.z) + y, a.z)
    s.setScalar(scale)
    return M.compose(v, q, s)
  }
  // A part at a local offset (x across, y, z forward), optionally a rolling wheel.
  function part(key, x, y, z, roll = 0, scale = 1) {
    L.makeTranslation(x, y, z)
    if (roll) L.multiply(R.makeRotationX(roll))
    if (scale !== 1) L.scale(s.setScalar(scale))
    put(key, L.premultiply(M))
  }
  // The dog's tail at its mount, wagging about Y and lifted about X.
  function tail(mount, wag) {
    L.makeRotationY(wag).multiply(R.makeRotationX(mount.lift || 0))
    L.setPosition(mount.x, mount.y, mount.z)
    put('dog:tail', L.premultiply(M))
  }
  function wheels(key, x, z, roll, radius, sides) {
    const angle = wheelAngle(roll, radius)
    const height = wheelHeight(angle, radius, sides)
    part(key, -x, height, z, angle)
    part(key, x, height, z, angle)
  }
  function shadowAt(x, z, w, d, yaw) {
    q.setFromAxisAngle(up, yaw)
    // The shadow material follows the terrain in its vertex shader already.
    v.set(x, lift(x, z) + 0.072, z)
    s.set(w, 1, d)
    put('shadow', M.compose(v, q, s))
  }
  // Pool names, made once: walker key[kind][look][pose].
  const keys = {}
  for (const [kind, list] of Object.entries(looks)) keys[kind] = list.map((_, li) => [0, 1, 2].map((pz) => kind + li + ':' + pz))
  const oxKeys = ox.map((_, i) => 'ox:' + i)
  const muleKeys = mule.map((_, i) => 'mule:' + i)
  let last = 0,
    hour = trafficHour(),
    hourClock = 0
  const loc = new T.Vector3()
  function update(p, t, dt, busy, intercept, indoor = false) {
    if (indoor) {
      for (const P of pools.values()) P.m.visible = false
      last = 0
      return
    }
    const now = performance.now()
    const frameMs = last ? now - last : null
    last = now
    hourClock -= dt
    if (hourClock <= 0) {
      hourClock = 30
      hour = trafficHour()
    }
    sim.step(dt, p, { hour, busy, frameMs })
    for (const P of pools.values()) P.n = 0
    for (const a of sim.agents) {
      const dx = a.x - p.x,
        dz = a.z - p.z
      const d = Math.hypot(dx, dz)
      if (d > 72 * sight.folk) continue
      const near = d < 40 * sight.full
      const scale = 0.86 + (a.variant % 3) * 0.05
      if (a.foot) {
        if (intercept(a.x, a.z)) continue
        const k = keys[a.kind]
        base(a, 0.067, scale)
        put(k[a.variant % k.length][walkPose(a.phase, near, scale)], M)
        if (near) shadowAt(a.x, a.z, 1.6 * scale, 1.2 * scale, a.yaw)
        continue
      }
      if (intercept(a.x, a.z, a.w)) continue
      base(a, 0.067, a.kind === 'bernercart' ? BIG : 1)
      const step = beastPose(a.phase, near, a.kind === 'oxcart')
      const pace = walkPose(a.phase, near, 1, 3.4)
      if (a.kind === 'oxcart') {
        part('plaustrum', 0, 0, -1.2)
        wheels('disc', 1.02, -1.2, a.roll, 0.62, 12)
        for (const sx of [-0.55, 0.55]) part(oxKeys[step], sx, 0, 1.72)
        part(keys.citizen[0][pace], 1.35, 0, 2.6)
        if (near) shadowAt(a.x, a.z, 3.2, 6.2, a.yaw)
      } else if (a.kind === 'mulecart') {
        part('carrus', 0, 0, -1)
        wheels('spoke', 0.85, -1, a.roll, 0.5, 14)
        part(muleKeys[step], 0, 0, 1.75)
        part(keys.citizen[1][pace], -1.1, 0, 1.3)
        if (near) shadowAt(a.x, a.z, 2.6, 5, a.yaw)
      } else if (a.kind === 'handcart') {
        part('handcart', 0, 0, 0.35)
        wheels('small', 0.56, 0.4, a.roll, 0.32, 10)
        part(keys.porter[0][pace], 0, 0, -1.0)
        if (near) shadowAt(a.x, a.z, 1.8, 2.8, a.yaw)
      } else if (a.kind === 'bernercart') {
        // The dog leads; the cart, harness and milk are one rigid piece behind it.
        const z0 = a.len / 2 / BIG - cartLayout.nose
        const dist = (a.roll * 0.55) / BIG
        part(near ? 'dog:walk' + dogPose(dist, true) : 'dog:far', 0, 0, z0)
        if (near) {
          const m = tailMount.walk
          L.makeRotationY(tailWag(t + a.seq, 'walk')).multiply(R.makeRotationX(m.lift || 0))
          L.setPosition(m.x, m.y, m.z + z0)
          put('dog:tail', L.premultiply(M))
        }
        part('milkcart', 0, 0, z0)
        wheels('small', cartLayout.wheelX, z0 + cartLayout.wheelZ, dist / 0.55, 0.32, 10)
        if (near) shadowAt(a.x, a.z, 1.6, a.len + 0.4, a.yaw)
      } else if (a.kind === 'litter') {
        part('litter', 0, 0.23, 0)
        part(keys.bearer[0][pace], 0, 0, 1.43)
        part(keys.bearer[0][pace], 0, 0, -1.43)
        if (near) shadowAt(a.x, a.z, 2.2, 3.6, a.yaw)
      }
    }
    // The roaming Berners, thinned with the traffic when the city is in flight.
    pack.density = sim.density
    pack.step(dt, p)
    for (const d of pack.dogs) {
      if (!pack.out(d)) continue
      const dd = Math.hypot(d.x - p.x, d.z - p.z)
      if (dd > 72 || intercept(d.x, d.z, 0.8)) continue
      q.setFromAxisAngle(up, d.yaw)
      v.set(d.x, elevation(d.x, d.z) + lift(d.x, d.z) + 0.067, d.z)
      s.setScalar(BIG * (0.96 + d.variant * 0.04))
      M.compose(v, q, s)
      if (dd >= 40) {
        put('dog:far', M)
        continue
      }
      const pose = d.state === 'walk' ? 'walk' : d.state
      put(pose === 'walk' ? 'dog:walk' + dogPose(d.walked / BIG, true) : pose === 'sniff' ? 'dog:sniff' + (Math.floor(t * 3.2 + d.i) & 1) : 'dog:' + pose, M)
      tail(tailMount[pose], tailWag(t + d.i, d.happy > 0 ? 'happy' : pose))
      shadowAt(d.x, d.z, 1, 1.7, d.yaw)
    }
    for (const P of pools.values()) {
      P.m.count = P.n
      P.m.visible = P.n > 0
      if (P.n) P.m.instanceMatrix.needsUpdate = true
    }
    // Lucius is nudged clear by a cart he walks into, onto open ground only.
    const nx = sim.nudge.x,
      nz = sim.nudge.z
    if (nx || nz) {
      const x = p.x + nx,
        z = p.z + nz
      if (walkable(Math.round(x), Math.round(z))) {
        p.x = x
        p.z = z
      }
    }
  }
  const stats = () => ({ ...sim.stats(), hour: +hour.toFixed(2), draws: [...pools.values()].filter((P) => P.n).length })
  // Test probe: Berner instances drawn last frame.
  const berners = () => {
    let dogs = 0
    for (const [k, P] of pools) if (k.startsWith('dog:') && k !== 'dog:tail') dogs += P.n
    return { dogs, carts: pools.get('milkcart').n, tails: pools.get('dog:tail').n }
  }
  return { update, sim, stats, pack, berners }
}
