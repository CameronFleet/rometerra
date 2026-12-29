// Draws the bigger city's stairs, terrace walls, cliffs and greenery (hill-kit.js says what stands where) through
// town-batch.js, in arrays of their own beside the houses'. Everything stands at its true height. A wall, a cliff, a stair or a plant that
// comes before Lucius fades by itself, as a house does (view.js). The near versions are fetched once the game is running.
import { modelOf, oneByOne } from '../streaming/packed.js'
import * as T from 'three'
import { atGate, sight } from '../graphics/detail.js'
import { PLAN } from '../city/city-plan.js'
import { plan, take } from '../../models/hills-far.js'
import { room } from './town-mesh.js'
import { Town, Entry } from './town-batch.js'
import { hiddenFrom } from '../landmarks/great-view.js'
import { updateKits } from './kit-view.js'
import { paintTop, TILE } from '../terrain/ground.js'
import { grain } from '../graphics/look.js'
import { elevation } from '../map/geography.js'
import { greatAt, greats, without } from '../landmarks/great.js'
import { deck } from '../landmarks/landmarks.js'
import { stairThings, wallSteps, plantSteps, cityPlants } from './hill-kit.js'
import { clearPlants } from '../terrain/plants.js'
import { plantGardens, buildGardens, updateGardens } from '../terrain/garden-view.js'
import { bigTrees } from '../terrain/big-trees.js'
const flat = { visible: true }
class Wall extends Entry {}
Object.assign(Wall.prototype, { terrace: true, shade: flat })
let town = null,
  waiting = null
export function* buildTerraces(scene, cut) {
  town = waiting = null
  if (!PLAN) return
  plantGardens() // (first: the big trees keep clear of what stands already)
  const { things: walls, banks, rims } = yield* wallSteps(), flights = stairThings(), plants = [...(yield* plantSteps()), ...(yield* bigTrees(), cityPlants())], things = [...flights, ...walls, ...plants, ...rims]
  clearPlants()
  yield
  if (!things.length) return
  const kit = room(plan), first = take()
  kit.fill('far', first.far)
  kit.fill('mid', first.mid)
  cut.terraces = []
  for (const o of [...walls, ...flights, ...plants, ...rims]) {
    if (!o.box) continue
    const { id, x, z, w, d, h, boxes } = o.box
    o.entry = new Wall('terrace', id, { x, z, w, d, h }, boxes, [o], () => town)
    cut.terraces.push(o.entry)
  }
  yield
  town = new Town({ root: scene, kit, things, near: { most: 240, reach: 110 }, mid: { reach: 300 }, triangles: 220000, name: 'hills', rigid: true, sights: true, dots: 60 })
  yield
  yield* buildGardens(scene, cut)
  strips(scene, banks)
  yield
  raise(banks)
}
// The height of what is drawn as ground: the strips lie over the jump in the ground behind a wall (view.js: the lens).
const banked = new Map(), spot = (x, z) => (x + 4096) * 32768 + (z + 4096) * 2
export const bareGround = (x, z) => Math.max(elevation(x, z), banked.get(spot(Math.round(x * 2) / 2, Math.round(z * 2) / 2)) ?? -1e3)
// The raised floor of a garden there, which garden-view.js draws and nothing fades; from below it isn't drawn. -Infinity where there is none.
export const gardenFloor = (x, z) => { const h = greatAt(x, z)?.kit ? deck(x, z) : 0; return h > 0 ? elevation(x, z) + h : -Infinity }
export const groundTop = (x, z) => Math.max(bareGround(x, z), gardenFloor(x, z))
// How high the railing is that stands on the edge of a garden's raised floor there (gardens.js; it never fades), 0 where there is none.
let rails = null
export function railing(x, z) {
  if (!rails) {
    rails = new Map()
    for (const o of greats) for (const q of o.kit ? o.laid.pieces : []) if (q.k === 'rail') {
      const p = without(o, q.x, q.z), c = Math.cos(q.yaw + o.yaw), s = Math.sin(q.yaw + o.yaw)
      // (Half a metre to either side of it as well: the lens looks every 0.6 m along its line.)
      for (let u = -RAIL.half * q.sx; u < RAIL.half * q.sx + 0.4; u += 0.4) for (const v of [-0.6, -0.3, 0, 0.3, 0.6]) rails.set(spot(Math.round((p.x + u * c + v * s) * 2) / 2, Math.round((p.z - u * s + v * c) * 2) / 2), RAIL.top * q.sy)
    }
  }
  return rails.get(spot(Math.round(x * 2) / 2, Math.round(z * 2) / 2)) ?? 0
}
const RAIL = { half: 2.5, top: 0.95 } // (as gardens-far.js has it)
function raise(banks) {
  banked.clear()
  for (const [a, b, c, d] of banks) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.4), m = Math.ceil(Math.max(Math.hypot(d[0] - a[0], d[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1])) / 0.4)
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const u = i / n, v = j / m, at = (k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v
      const k = spot(Math.round(at(0) * 2) / 2, Math.round(at(1) * 2) / 2)
      banked.set(k, Math.max(banked.get(k) ?? -1e3, at(2) + 0.02))
    }
  }
}
// The narrow strips of ground behind the walls' caps, one mesh to each 96 m square.
function strips(scene, banks) {
  const squares = new Map()
  for (const q of banks) {
    const k = Math.floor(q[0][0] / 96) + ',' + Math.floor(q[0][1] / 96)
    if (!squares.has(k)) squares.set(k, [])
    squares.get(k).push(q)
  }
  const material = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, side: T.DoubleSide }) // (as the ground is: landscape.js)
  grain(material, 3)
  material.defines = { ...material.defines, RIGID_BODY: 1 }
  for (const list of squares.values()) {
    const pos = []
    for (const q of list) {
      const [a, b, c, d] = q.map(([x, z, y]) => [x, y + 0.02, z])
      pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    const uv = new Float32Array((pos.length / 3) * 2)
    for (let i = 0; i < pos.length / 3; i++) (uv[i * 2] = pos[i * 3] / TILE), (uv[i * 2 + 1] = pos[i * 3 + 2] / TILE)
    g.setAttribute('uv', new T.BufferAttribute(uv, 2))
    paintTop(g)
    g.computeVertexNormals()
    const m = new T.Mesh(g, material)
    m.name = 'terrace'
    m.receiveShadow = true
    scene.add(m)
  }
}
// A big pine's crown close to the lens would lie across half the picture, faded or not. So it fades as what stands before him
// does (view.js reads the same `sight`), and the nearer it is, the less is left of it: it melts in a third of a second, and
// comes back 4 m later than it went. From below, at a man's height, it stays. Only big pines (o.big) are asked.
export function calm(o, { x, y, z }, dt) {
  const away = Math.hypot(o.x - x, o.z - z), { low, top, wide } = o.big
  o.close = away < wide + (o.close ? 12 : 8) && y > low - (o.close ? 4.5 : 3.5) && y < top + (o.close ? 5 : 4)
  if (o.close) (o.entry.sight ??= { on: false, hold: 0 }), (o.entry.sight.on = true), (o.entry.sight.hold = 0.3)
  // (Left behind at a jump, half gone: whole again.)
  else if (away > 90 && o.faded) (o.entry.ghost = 1), (o.entry.sight.on = false), (o.faded = false)
  const ghost = o.entry.ghost ?? 1, left = 0.3 * Math.max(0, Math.min(1, (away - 14) / 13)), seen = left + ((ghost - 0.3) / 0.7) * (1 - left)
  o.left = o.faded ? Math.max(seen, (o.left ?? 1) - dt * 3) : 1
  o.hidden = o.faded && o.left < 0.02
  if (o.faded && o.solo) for (const m of o.solo) m.material.opacity = o.left
}
// Once a frame, just before the city is drawn.
export function updateHills(camera, now, dt, lamp, still, haze = 400) {
  updateGardens(camera, now, dt, lamp, still, haze)
  updateKits(camera, now, dt, lamp, still, haze)
  if (!town) return
  if (town.wants()) (waiting = null)
  if (!atGate()) waiting ??= setTimeout(() =>
    oneByOne(() => modelOf('./hills-near.js')
      .then((m) => {
        const packed = m.take()
        if (packed) town.fill('near', packed)
      })
      .catch(() => setTimeout(() => (waiting = null), 20000))), 1000)
  town.out = Math.min(haze, sight.out)
  for (const o of town.squares.near(camera.position.x, camera.position.z, 120, 'close')) if (o.entry) (o.faded = (o.entry.ghost ?? 1) < 0.999), o.big && calm(o, camera.position, dt)
  town.behind = PLAN && hiddenFrom(camera.position)
  town.update(camera, now, dt, lamp, still)
}
export const hillsState = () => town && { ...town.drawn, all: town.things.length, parts: town.things.reduce((a, o) => a + o.parts.length, 0), full: town.ready === 2 }
