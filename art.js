import { atOnce } from './turns.js'
import { sight } from './detail.js'
import { city as metre, plain, SCALE } from './extent.js'
import { shareSteps } from './thrift.js'
import { horse } from './horse-model.js'
import { obelisk } from './campus.js'
import {groundMatrix} from './roads.js'
import { bounds, elevation, even, flagStone, FLAGGED, level, bridgehead, ramparts, segments, servian } from './geography.js'
import { pattern, globalPoint } from './architecture.js'
import { shrines, BESIDE } from './monuments.js'
import { round, YAW } from './city-turn.js'
import { landscape } from './landscape.js'
import { buildLandmarks } from './landmark-view.js'
import { buildHomeGate } from './home-gate-view.js'
import { buildGreats } from './great-view.js'
import { great, strolls } from './great.js'
import { buildHouses, chalkHouses } from './houses-view.js'
import { PLAN, onSquare } from './city-plan.js'
import { basesOf, drawBases } from './level-base.js'
import { rockBefore } from './hill-kit.js'
import { poolSteps, poolSize } from './crowd-pool.js'
import { answers } from './written.js'
import { viae as paved } from './viae.js'
import { buildTerraces } from './hill-view.js'
import { kitOf, ask, buildKits, bathHall, bigHall, hallOf } from './kit-view.js'
import { KEEPER, stallAt } from './kit-street.js'
import { yards } from './yards.js'
import { grow, plant, rootIn, bed } from './plants.js'
import { sprout } from './sprouts.js'
import { homeOf } from './houses.js'
import { landmarkAt, deck } from './landmarks.js'
import { designOf, partOf, streetOn } from './folk.js'
import { KEEPERS } from './folk-street.js'
import './folk-cast.js'
import './folk-roles.js'
import * as lucius from './folk-lucius.js'
import { bench as folkBench } from './folk-bench.js'
import { paintOf } from './folk-kit.js'
import { passersBy, keeperLook, castShops } from './folk-crowd.js'
import * as T from 'three'
import { packGeometry } from './pack.js'
import { drapeSteps } from './drape.js'
import * as bench from './dense.js'
import { bakedPiece } from './stream-baked.js'
import { things, STREET_FOUNTAIN } from './marks.js'
import { shrines as compita, draw as drawShrine } from './compita.js'
import { shops as allShops, bathOrigin, objects, sites, walkable as openGround, venues, zones, shopAt, nearStreet, hiddenRamparts, gateSites, gateWalls, blockProp, freeLot, atWorkshop, wasStall } from './world.js'
import { roomAt } from './camera.js'
import { viae, roadwayAt } from './viae.js'
import { padAt } from './junctions.js'
import { nearStair, onStair } from './stairs.js'
export const ARCH_OPEN = 4.6 // the free-standing arch model's opening (m)
// The road an arch at (x, z) stands on (within 14 m): where on its centre line, its heading, the arch's scale.
export function archSite(x, z) {
  const head = bridgehead(x, z, 22)
  if (head) {
    const out = { ...head, road: 10.8, scale: Math.max(1, (10.8 + 1.6) / ARCH_OPEN), moved: 0 }
    placedArches.push(out)
    return out
  }
  let best = null
  for (const v of viae)
    for (const q of v.segs) {
      const t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz))
      const px = q.x + q.dx * t,
        pz = q.z + q.dz * t
      const d = Math.hypot(px - x, pz - z)
      if (d < 14 && (!best || d < best.d)) best = { d, x: px, z: pz, yaw: Math.atan2(q.dx, q.dz), road: 2 * v.half }
    }
  if (best) best.scale = Math.max(1, Math.min(3.2, (best.road + 1.6) / ARCH_OPEN))
  return best && settle(best)
}
// An arch never stands in a junction, with a pier on another street, or on top of another arch: it slides
// along its own street (up to 40 m either way) to the nearest clear spot.
const placedArches = []
function settle(site) {
  const fx = Math.sin(site.yaw),
    fz = Math.cos(site.yaw)
  const lx = Math.cos(site.yaw),
    lz = -Math.sin(site.yaw)
  const span = 3.3 * site.scale,
    depth = 1.6 * site.scale
  let strict = true
  const ok = (x, z) =>
    (!strict || !padAt(x, z, depth + 1)) &&
    [-1, 1].every((s) => !roadwayAt(x + lx * s * (span + 1.2 * site.scale), z + lz * s * (span + 1.2 * site.scale))) &&
    placedArches.every((o) => Math.hypot(o.x - x, o.z - z) > span + 3.3 * o.scale + 10)
  for (const pass of [true, false])
  for (let d = 0; d <= 40; d += 1)
    for (const s of d ? [1, -1] : [1]) {
      strict = pass
      const x = site.x + fx * d * s,
        z = site.z + fz * d * s
      // Stay on the street: the spot must still be on its centre line's roadway.
      if (d && !roadwayAt(x, z)) continue
      if (ok(x, z)) {
        const out = { ...site, x, z, moved: d }
        placedArches.push(out)
        return out
      }
    }
  return null // nowhere clear on this street: the arch keeps its own place, off the road
}
// Every arch on the plan, placed once (in plan order) so none stands on another.
export const archSites = new Map()
// (One with ground of its own in the bigger city's plan stands there, its opening as wide as the plan has it.)
// (Where that puts a pier in a roadway, on a crossing or in a house, it stands a little further along its street: BESIDE, monuments.js.)
for (const [id, [x, z, yaw, half]] of Object.entries(BESIDE)) {
  const site = { x, z, yaw, road: 2 * half, scale: Math.max(1, (2 * half + 0.7) / ARCH_OPEN) }
  archSites.set(id, site)
  placedArches.push(site)
}
for (const m of shrines) if (m.own?.opening && !BESIDE[m.id]) {
  const site = { x: m.x, z: m.z, yaw: m.own.yaw, road: m.own.opening, scale: m.own.opening / ARCH_OPEN }
  archSites.set(m.id, site)
  placedArches.push(site)
}
for (const m of shrines) if (/Arcus|Porta |Septizodium/.test(m.name) && !m.landmark && !m.own && !m.gone && !BESIDE[m.id]) archSites.set(m.id, archSite(m.x, m.z))
// Nobody walks through the stone: the ground under both piers is closed, whole metres whose middle lies in them, and never
// one of the roadway. (After this main.js seals what it cuts off and sets a save made there on free ground.)
export const PIERS = { porta: [3.5, 2.6, 3.3], arch: [3.3, 2.4, 3] } // from the middle to a pier's middle, its width, its depth
export const pierOf = (m) => (/(^|· )Porta /.test(m.name) ? PIERS.porta : PIERS.arch)
export const inPier = (m, site, x, z) => {
  const [out, w, d] = pierOf(m), s = site.scale, c = Math.cos(site.yaw), n = Math.sin(site.yaw), a = x - site.x, b = z - site.z
  return Math.abs(Math.abs(a * c - b * n) - out * s) <= (w * s) / 2 && Math.abs(a * n + b * c) <= (d * s) / 2
}
function closeUnder(m, site) {
  const r = Math.ceil(6 * site.scale)
  for (let x = Math.round(site.x) - r; x <= site.x + r; x++) for (let z = Math.round(site.z) - r; z <= site.z + r; z++)
    if (inPier(m, site, x, z) && !roadwayAt(x, z)) blockProp(x, z, 0.2, 0.2)
}
if (PLAN) for (const m of shrines) if (archSites.get(m.id)) closeUnder(m, archSites.get(m.id))
// Wall pieces never crowd an arch: any rampart bay inside an arch's footprint (with a margin) is left out.
for (const m of shrines)
  if (/Arcus|Porta |Septizodium/.test(m.name)) {
    const site = archSites.get(m.id)
    if (!site) continue
    const reach = 4.6 * site.scale + 6
    let hid = 0
    for (const r of ramparts) if (Math.hypot(r.x - site.x, r.z - site.z) < reach) hiddenRamparts.add(r), hid++
    // An arch that stands in the wall's line is its gate: the wall runs on into both piers (as world.js does
    // for the gates of the circuit), with no stub or gap beside it.
    if (!hid && !ramparts.some((r) => !hiddenRamparts.has(r) && Math.hypot(r.x - site.x, r.z - site.z) < reach + 14)) continue
    const lx = Math.cos(site.yaw),
      lz = -Math.sin(site.yaw)
    const pier = (3.3 + 1) * site.scale
    for (const side of [-1, 1]) {
      const px = site.x + lx * side * pier,
        pz = site.z + lz * side * pier
      let end = null
      for (const r of ramparts) {
        if (hiddenRamparts.has(r) || Math.hypot(r.x - site.x, r.z - site.z) > reach + 20) continue
        if (((r.x - site.x) * lx + (r.z - site.z) * lz) * side <= 0) continue
        const rx = Math.cos(r.yaw),
          rz = -Math.sin(r.yaw)
        for (const s of [-1, 1]) {
          const ex = r.x + (rx * s * r.width) / 2,
            ez = r.z + (rz * s * r.width) / 2
          const d = Math.hypot(ex - px, ez - pz)
          if (!end || d < end.d) end = { x: ex, z: ez, d }
        }
      }
      if (!end || end.d < 0.3 || end.d > 24) continue
      // Never across a street.
      let road = false
      for (let t = 0; t <= end.d && !road; t += 1) road = roadwayAt(px + ((end.x - px) * t) / end.d, pz + ((end.z - pz) * t) / end.d)
      if (road) continue
      const run = { x: (px + end.x) / 2, z: (pz + end.z) / 2, yaw: Math.atan2(-(end.z - pz), end.x - px), width: end.d + 0.6 }
      gateWalls.push(run)
      blockProp(run.x, run.z, run.width, 3, run.yaw)
    }
  }
// Where the street crowd may walk (20 Dec, Cameron: "in some buildings people float"): open walkable ground,
// never inside a shop, a hall or temple you can enter (their floors and roofs are not the street's ground:
// the crowd walked through the Palatium's footprint and showed above its roof), the baths or a rival's pitch.
export const crowdGround = (x, z) =>
  !(Math.abs(x - bathOrigin.x) < 13 && z > bathOrigin.z - 26 && z < bathOrigin.z + 6) &&
  walkable(x, z) &&
  !atWorkshop(x, z) &&
  !shopAt({ x, z }) &&
  !landmarkAt(x, z) &&
  !roomAt({ x, z }) &&
  !zones.some((q) => Math.hypot(q.x - x, q.z - z) < 5) &&
  !(PLAN && bank(x, z))
// On the bigger map nobody strolls about on a steep bank of grass (the stairs beside it are for that).
function bank(x, z) {
  const fall = Math.max(Math.abs(elevation(x + 1, z) - elevation(x - 1, z)), Math.abs(elevation(x, z + 1) - elevation(x, z - 1))) / 2
  return fall > 0.25 && !onStair(x, z) && !roadwayAt(x, z)
}
const pi = Math.PI,
  tau = 2 * pi
let seed = 29
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const pick = (a) => a[Math.floor(rand() * a.length)]
const stone = 0xf5dfbc,
  ivory = 0xfff1ce,
  trim = 0xd3ab80,
  shadow = 0x9e6a50,
  brick = 0xcc643c,
  red = 0xb62522,
  wine = 0x801d22,
  gold = 0xffbf45,
  wood = 0x844128,
  dark = 0x492421,
  leaf = [0x739340, 0x527939, 0x90a33d, 0x405e36, 0xb1b947]
const material = new T.MeshStandardMaterial({
  vertexColors: true,
  flatShading: true,
  roughness: 1,
  side: T.DoubleSide,
})
// A shop's inside is seen from within only: a lens behind its wall looks through it (room-kit.js).
const indoors = material.clone()
indoors.side = T.FrontSide
indoors.shadowSide = T.DoubleSide
// Sample the ground once at the root, before cloning limbs into instance buffers.
const rigid=material.clone()
// A whole building set on the ground at its middle, its floor's height, not each corner on the ground below it (level-base.js).
export const levelled=material.clone()
levelled.defines={...material.defines,LEVEL_BODY:1}
// (three's own copy of a material forgets its defines; a building gets a copy of its own as soon as it fades.)
levelled.clone=function(){const m=T.MeshStandardMaterial.prototype.clone.call(this);m.defines={...this.defines};m.clone=levelled.clone;return m}
const levelShadow=new T.MeshDepthMaterial({side:T.DoubleSide})
levelShadow.defines={LEVEL_BODY:1}
rigid.defines={...material.defines,RIGID_BODY:1}
// People keep a little light of their own at night in Ostia (M3), where the lamps stand far apart: 0 everywhere else.
export const peopleLift={value:0}
export function lifted(m){
 m.onBeforeCompile=function(shader,renderer){
 T.Material.prototype.onBeforeCompile.call(this,shader,renderer)
 shader.uniforms.lift=peopleLift
 shader.fragmentShader=shader.fragmentShader
 .replace('#include <common>','#include <common>\nuniform float lift;')
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vec3(.8,.92,1.3)*lift;')
 }
 return m
}
lifted(rigid)
const anchor=new T.Vector3()
function stand(g){
 g.traverse(m=>{if(m.material===material)m.material=rigid})
 g.updateMatrix=function(){
 T.Object3D.prototype.updateMatrix.call(this)
 anchor.copy(this.position)
 if(this.parent)anchor.applyMatrix4(this.parent.matrixWorld)
 groundMatrix(this.matrix,anchor.x,anchor.z)
 }
 return g
}
let pos = [],
  colors = []
// M3 trim: while the city itself is built its pieces go to dense.js (shared corners, typed arrays); people, animals
// and whatever is made later still use the two lists above.
let dense = false
const placed = () => (dense ? bench.corners() * 3 : pos.length) // floats so far
const floats = () => (dense ? bench.positions() : pos)
const shapes = new Map(),
  welded = new Map()
// The sun's shadow box (view.js: 372 by 480 m about the Forum, seen from (-172, 285, 130)), with room for the hills and
// the tallest roofs: is a round plot wholly outside it?
export const sunless = (x, z, r) => Math.abs(0.603 * x + 0.798 * z) - r > 190 || Math.abs(0.636 * x - 0.48 * z) - r > 300
const corner = new T.Vector3(),
  turn = new T.Quaternion(),
  euler = new T.Euler(),
  tints = new Map()
const tint = (hex) => {
  if (typeof hex !== 'number') return new T.Color(hex)
  if (!tints.has(hex)) tints.set(hex, new T.Color(hex))
  return tints.get(hex)
}
// While this is on, nothing is drawn: the old plants still take their random numbers, so that nothing after them moves (plants.js draws the new ones).
let mute = false,
  muted = 0 // shapes not drawn so far
export const seen = { shape: null } // tests/plants.test.js looks on here at every shape as it is drawn
function shape(id, make, x, y, z, w, h, d, color, rz = 0, ry = 0, rx = 0) {
  if (mute) return void muted++
  seen.shape?.(id, x, y, z, w, h, d, color)
  if (!shapes.has(id)) {
    const g = make()
    shapes.set(id, (g.index ? g.toNonIndexed() : g).getAttribute('position'))
  }
  const p = shapes.get(id).array,
    c = tint(color),
    v = corner,
    turned = rx || ry || rz
  if (turned) turn.setFromEuler(euler.set(rx, ry, rz, 'YXZ')) // once, not at every corner
  if (dense) {
    if (!welded.has(id)) welded.set(id, bench.weld(p))
    return bench.part(welded.get(id), x, y, z, w, h, d, c, turned ? turn : null)
  }
  for (let i = 0; i < p.length; i += 3) {
    v.set(p[i] * w, p[i + 1] * h, p[i + 2] * d)
    if (turned) v.applyQuaternion(turn)
    pos.push(x + v.x, y + v.y, z + v.z)
    colors.push(c.r, c.g, c.b)
  }
}
// Closed radial bay. Adjacent bays share the exact rim points even on an ellipse.
function wedge(points, y, height, color) {
  if (mute) return void muted++
  const c = new T.Color(color)
  const corners = points.map(([x, z], i) => [x, Array.isArray(y) ? y[i] : y, z])
  const [[x, , z], [u, , v], [a, , b]] = corners
  if ((u - x) * (b - z) > (v - z) * (a - x)) corners.reverse()
  const top = corners.map(([x, y, z]) => [x, y + height, z])
  if (dense) {
    bench.bay(corners, top, c, !Array.isArray(y))
    return
  }
  function face(a, b, c1, d) {
    pos.push(...a, ...b, ...c1, ...a, ...c1, ...d)
    for (let i = 0; i < 6; i++) colors.push(c.r, c.g, c.b)
  }
  face(...top)
  face(...corners.slice().reverse())
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    face(corners[i], corners[j], top[j], top[i])
  }
}
// B5: two walls sharing one plane flicker. While a building is drawn (`apart()` to `together()`), each square box is
// checked against those before it: a face in the same plane as another colour's, overlapping it, moves out 1.5 cm.
let planes = null
const apart = () => (planes = new Map())
const together = () => (planes = null)
const GAP = 0.015
function part(b, color) {
  // b: [x0, x1, y0, y1, z0, z1]
  for (let k = 0; k < 6; k++) {
    if (k === 2) continue // never seen from below
    const axis = k >> 1,
      out = k & 1 ? 1 : -1,
      [p, q] = axis === 0 ? [2, 4] : axis === 1 ? [0, 4] : [0, 2]
    for (let tries = 0; tries < 5; tries++) {
      const cell = Math.round(b[k] * 100)
      let hit = false
      for (let n = -1; n < 2 && !hit; n++)
        for (const o of planes.get((cell + n) * 8 + k) || [])
          if (o.color !== color && Math.abs(o.b[k] - b[k]) < 0.01) {
            const u = Math.min(o.b[p + 1], b[p + 1]) - Math.max(o.b[p], b[p]),
              v = Math.min(o.b[q + 1], b[q + 1]) - Math.max(o.b[q], b[q])
            if (u > 0.03 && v > 0.03 && u * v > 0.05) {
              hit = true
              break
            }
          }
      if (!hit) break
      b[k] += out * GAP
    }
  }
  const entry = { b, color }
  for (let k = 0; k < 6; k++) {
    if (k === 2) continue
    const key = Math.round(b[k] * 100) * 8 + k
    planes.has(key) ? planes.get(key).push(entry) : planes.set(key, [entry])
  }
}
const unitBox = () => new T.BoxGeometry()
function box(x, y, z, w, h, d, color, rz = 0, ry = 0, rx = 0) {
  if (planes && !rz && !ry && !rx && w > 0 && h > 0 && d > 0) {
    const b = [x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2]
    part(b, color)
    x = (b[0] + b[1]) / 2
    w = b[1] - b[0]
    y = (b[2] + b[3]) / 2
    h = b[3] - b[2]
    z = (b[4] + b[5]) / 2
    d = b[5] - b[4]
  }
  shape('box', unitBox, x, y, z, w, h, d, color, rz, ry, rx)
}
// M3: on the open ground, a box that stands on it or lies in it has no underside (nobody can see it).
const openBox = () => {
  const g = new T.BoxGeometry().toNonIndexed(),
    n = g.attributes.normal,
    p = g.attributes.position
  const keep = []
  for (let i = 0; i < p.count; i++) if (n.getY(i) > -0.5) keep.push(p.getX(i), p.getY(i), p.getZ(i))
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(keep, 3))
}
function slab(x, y, z, w, h, d, color, rz = 0, ry = 0, rx = 0) {
  if (rz || rx || y - h / 2 > 0.06) return box(x, y, z, w, h, d, color, rz, ry, rx)
  shape('slab', openBox, x, y, z, w, h, d, color, 0, ry)
}
// A gable: a triangle w wide and h high, d deep along z, standing on y (its foot, not its middle).
const wedgeShape = () => {
  const g = new T.BufferGeometry()
  const L = [-0.5, 0], R = [0.5, 0], P = [0, 1]
  const tri = (...v) => v.flat()
  const f = (q) => [...q, 0.5], b = (q) => [...q, -0.5]
  g.setAttribute('position', new T.Float32BufferAttribute(tri(f(L), f(R), f(P), b(R), b(L), b(P), f(R), b(R), b(P), f(R), b(P), f(P), b(L), f(L), f(P), b(L), f(P), b(P), b(L), b(R), f(R), b(L), f(R), f(L)), 3))
  return g
}
const prism = (x, y, z, w, h, d, c, ry = 0) => shape('prism', wedgeShape, x, y, z, w, h, d, c, 0, ry)
const rock = (x, y, z, w, h, d, c, r = 0, angle = 0) =>
  shape('rock', () => new T.DodecahedronGeometry(1), x, y, z, w, h, d, c, r, angle)
function cyl(x, y, z, r, h, c, n = 12, ratio = 1, rot = 0, angle = 0, tilt = 0) {
  shape(n + ':' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, n), x, y, z, r, h, r, c, rot, angle, tilt)
}
// Turn +Z onto the track or across a stall and keep the lot in one batch.
function yardHorse(x, y, z, coat, team = 0) {
  const [[g]] = horse(coat, { cart: !!team, frame: team ? 2 : -1, trot: !!team })
  if (mute) return void muted++
  const { position: p, color: c } = g.attributes
  const facing = team || 1
  if (dense) {
    for (let i = 0; i < p.count; i += 3)
      bench.loose([0, 1, 2].flatMap((k) => [x + facing * p.getZ(i + k), y + p.getY(i + k), z - facing * p.getX(i + k)]), { r: c.getX(i), g: c.getY(i), b: c.getZ(i) }, false)
    return
  }
  for (let i = 0; i < p.count; i++) {
    pos.push(x + facing * p.getZ(i), y + p.getY(i), z - facing * p.getX(i))
    colors.push(c.getX(i), c.getY(i), c.getZ(i))
  }
}
// One flat triangle of points [x, z, y] facing up or out (landscape.js).
function solid(points, color) {
  if (mute) return void muted++
  const c = new T.Color(color)
  if (dense) return bench.loose([points[0], points[2], points[1]].flatMap(([x, z, y]) => [x, y, z]), c)
  for (const [x, z, y] of [points[0], points[2], points[1]]) pos.push(x, y, z), colors.push(c.r, c.g, c.b)
}
// Triangles by hand: corners [x, y, z], seen from outside counter-clockwise.
const tri = (a, b, c, col) => solid([a, c, b].map(([x, y, z]) => [x, z, y]), col)
const quad = (a, b, c, d, col) => (tri(a, b, c, col), tri(a, c, d, col))
// A body from rings along it, hind end first: [y, z, half width, half height, lean]; col: one colour, or one for each stretch.
function loft(rings, col, n = 8) {
  const P = rings.map(([y, z, w, h, lean = 0]) => Array.from({ length: n }, (_, k) => { const a = ((k + 0.5) / n) * 2 * pi; return [Math.cos(a) * w, y + Math.sin(a) * h * Math.cos(lean), z - Math.sin(a) * h * Math.sin(lean)] }))
  const of = (k) => (Array.isArray(col) ? col[Math.min(k, col.length - 1)] : col)
  for (let k = 0; k + 1 < P.length; k++) for (let m = 0; m < n; m++) quad(P[k][m], P[k][(m + 1) % n], P[k + 1][(m + 1) % n], P[k + 1][m], of(k))
  for (let m = 1; m + 1 < n; m++) tri(P[0][0], P[0][m + 1], P[0][m], of(0)), tri(P.at(-1)[0], P.at(-1)[m], P.at(-1)[m + 1], of(P.length))
}
// A wheel of radius r about the x axis: a rim of `n` felloes with an iron tyre, spokes, a hub.
function wheel(r, w, spokes, rim, hub) {
  const n = r > 0.4 ? 14 : 10, q = r - rim, at = (k, R, x) => [x, Math.sin((k / n) * 2 * pi) * R, Math.cos((k / n) * 2 * pi) * R]
  for (let k = 0; k < n; k++) {
    quad(at(k, r, w), at(k, r, -w), at(k + 1, r, -w), at(k + 1, r, w), 0x4a4540)
    quad(at(k + 1, q, w), at(k + 1, q, -w), at(k, q, -w), at(k, q, w), shadow)
    const c = k % 2 ? wood : 0x8a4a30
    quad(at(k, q, w), at(k, r, w), at(k + 1, r, w), at(k + 1, q, w), c)
    quad(at(k + 1, q, -w), at(k + 1, r, -w), at(k, r, -w), at(k, q, -w), c)
  }
  for (let j = 0; j < spokes / 2; j++) box(0, 0, 0, w * 0.9, 0.055, q * 1.93, trim, 0, 0, (j * 2 * pi) / spokes)
  cyl(0, 0, 0, hub, w * 3.4, wood, 7, 0.85, pi / 2)
}
// City walls and old gates: squared tufa blocks with staggered joints, from one small texture instead of geometry.
let ashlarMat
function ashlar(m) {
  ashlarMat ??= (() => {
    const map = surface((c, n) => {
      c.fillStyle = '#a89c86'
      c.fillRect(0, 0, n, n)
      const rows = 8,
        h = n / rows
      for (let j = 0; j < rows; j++)
        for (let i = -1; i < 4; i++) {
          const w = n / 4,
            t = ((i * 5 + 5 + j * 3) % 7) / 7,
            v = 226 + Math.round(t * 29)
          c.fillStyle = `rgb(${v},${v - 3},${v - 10 + ((i + j) % 3) * 4})`
          for (const o of [0, n]) c.fillRect((i + (j % 2) / 2) * w + 2 + o, j * h + 2, w - 3, h - 3)
        }
    }, 512)
    map.wrapS = map.wrapT = T.RepeatWrapping
    const mat = material.clone()
    mat.map = map
    return mat
  })()
  const p = m.geometry.attributes.position,
    q = m.geometry.attributes.normal,
    uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(q.getX(i)),
      ny = Math.abs(q.getY(i)),
      nz = Math.abs(q.getZ(i))
    uv[i * 2] = (nx > nz && nx > ny ? p.getZ(i) : p.getX(i)) / 5
    uv[i * 2 + 1] = (ny > nx && ny > nz ? p.getZ(i) : p.getY(i)) / 5
  }
  m.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
  m.material = ashlarMat
  return m
}
// Open ground, but not where a stall of yards.js stood that has gone: what is placed here keeps its place.
const walkable = (x, z) => openGround(x, z) && !wasStall(x, z)
export const freed = [] // [from, before]: numbers kept free for figures that aren't built any more (their baked pieces lie unused)
const passed = () => freed.push([pieces, ++pieces]) // (a kit draws this one)
let own = false // while a shop's room is made: its copies all over the city share its shapes, so they are never the distant versions, which are filled in only near the first room
let pieces = 0 // the city's meshes are numbered as they are built, for the baked ones (stream-baked.js)
function batch(parent, x = 0, y = 0, z = 0, mat = material) {
  const piece = dense ? pieces++ : -1,
    built = dense ? bench.corners() : 0
  const geom = dense ? (!own && bakedPiece(piece, bench)) || bench.finish() : new T.BufferGeometry()
  if (!dense) {
    geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geom.computeVertexNormals()
    packGeometry(geom) // M3: bytes for normals and colours, before the next batch is built
  }
  const m = new T.Mesh(geom, mat)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  if (dense) return Object.assign(m.userData, { piece, built }), m
  pos = []
  colors = []
  return m
}
function surface(draw, size = 256) {
  // Geometry can be built without a canvas in Node.
  if (typeof document === 'undefined') return new T.Texture()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d'), size)
  const tx = new T.CanvasTexture(canvas)
  tx.colorSpace = T.SRGBColorSpace
  return tx
}
const shade = surface((ctx, n) => {
  const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
  g.addColorStop(0, '#36152799')
  g.addColorStop(0.65, '#481c273d')
  g.addColorStop(1, '#51283300')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, n, n)
})
const spotMat = new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false })
const plane = new T.PlaneGeometry()
// Use the street material so the first drop needs no new shader program.
export function purse(scene) {
  rock(0, 0, 0, 0.42, 0.36, 0.37, 0xda8b36)
  cyl(0, 0.32, 0, 0.14, 0.18, wood, 8)
  cyl(0, 0.4, 0, 0.19, 0.07, gold, 8)
  cyl(0, 0.48, 0, 0.25, 0.14, 0xc97533, 8, 0.65)
  for (const side of [-1, 1]) rock(side * 0.19, 0.23, 0, 0.11, 0.094, 0.12, gold)
  const pouch = batch(scene)
  pouch.castShadow = false
  return stand(pouch)
}
// Wider than this, a soft shadow is only a dark sheet over the ground (both circuses had one): the building's own
// cast shadow does the work, and the sheet is left empty.
export const WIDEST = 32
const nothing = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([], 3))
export function spot(group, x, z, w, d, yaw = 0) {
  const m = new T.Mesh(Math.max(w, d) > WIDEST ? nothing : plane, spotMat)
  m.rotation.order = 'YXZ'
  m.rotation.y = yaw
  m.rotation.x = -pi / 2
  m.scale.set(w, d, 1)
  m.position.set(x, 0.054, z)
  group.add(m)
  return m
}
const banner = surface((c, n) => {
  c.scale(n / 256, n / 256)
  c.fillStyle = '#af1820'
  c.fillRect(0, 0, 256, 256)
  c.fillStyle = '#ffcb57'
  for (const x of [7, 243]) c.fillRect(x, 0, 5, 256)
  c.font = 'bold 57px Georgia'
  c.textAlign = 'center'
  c.fillText('SPQR', 128, 175)
  c.fillRect(32, 193, 192, 3)
  for (const side of [-1, 1])
    for (let j = 0; j < 7; j++) {
      const a = 0.36 + j * 0.4
      c.beginPath()
      c.ellipse(128 + side * 54 * Math.sin(a), 68 + 42 * Math.cos(a), 19, 8, side * (0.32 - a), 0, tau)
      c.fill()
    }
  c.fillRect(30, 223, 196, 7)
})
const bannerMat = new T.MeshStandardMaterial({ map: banner })
function flag(g, x, y, z, w = 1.25, h = 2.55) {
  box(x, y, z, w + 0.44, 0.09, 0.11, gold)
  for (const s of [-1, 1]) rock(x + s * (w / 2 + 0.24), y, z, 0.105, 0.105, 0.105, gold)
  // Two cloths back to back, so SPQR reads the right way round from behind too.
  const m = new T.Mesh(plane, bannerMat)
  m.position.set(x, y - h / 2, z)
  m.scale.set(w, h, 1)
  m.castShadow = true
  const back = m.clone()
  back.rotation.y = pi
  back.castShadow = false
  g.add(m, back)
  for (let i = -3; i <= 3; i++)
    box(x + (i * w) / 7, y - h - 0.05, z, w / 7, 0.18, 0.05, i % 2 === 0 ? gold : red)
}
function column(x, z, y, h, r) {
  for (const [v, a, b, c] of [
    [0.12, 1.44, 0.24, stone],
    [0.3, 1.22, 0.15, ivory],
    [0.45, 1.11, 0.14, trim],
    [h - 0.5, 1.1, 0.14, trim],
    [h - 0.32, 1.29, 0.21, ivory],
    [h - 0.12, 1.5, 0.21, stone],
  ])
    cyl(x, y + v, z, r * a, b, c, 12)
  cyl(x, y + h / 2, z, r, h - 0.72, ivory, 16, 0.92)
  for (let i = 0; i < 12; i++) {
    const t = (i * pi) / 6
    cyl(x + Math.cos(t) * r * 0.92, y + h / 2, z + Math.sin(t) * r * 0.92, r * 0.09, h - 0.9, stone, 5)
  }
}
function roof(w, d, y) {
  const rise = w * 0.23,
    a = Math.atan(0.46)
  for (let s of [-1, 1]) {
    box((s * w) / 4, y + rise / 2, 0, w * 0.56, 0.28, d, brick, -s * a)
    for (let z = -d / 2; z < d / 2; z += 0.26)
      box(
        (s * w) / 4,
        y + rise / 2 + 0.14,
        z,
        w * 0.56,
        0.08,
        0.105,
        pick([0xe37c47, 0xc55230, 0xcf5935]),
        -s * a,
      )
  }
  // The gable ends: one smooth triangle on a low course (they were stepped blocks, and read as stairs).
  box(0, y - 0.13, 0, w - 0.1, 0.21, d - 0.45, stone)
  prism(0, y - 0.03, 0, w - 0.1, rise, d - 0.45, stone)
  box(0, y + rise + 0.16, 0, 0.27, 0.2, d + 0.18, 0xf18c53)
}
function temple(g) {
  for (let i = 0; i < 18; i++)
    box(0, (i + 0.5) / 12, -i * 0.063, 12 - i * 0.048, 0.084, 10 - i * 0.126, i % 2 ? stone : ivory)
  box(0, 4.2, -2.35, 9, 5.4, 5, 0xe9ba88)
  box(0, 3.78, 0.18, 3.2, 4.6, 0.2, wood)
  for (let i = -1; i <= 1; i++) box(i * 1.55, 3.8, 0.3, 0.09, 4.55, 0.12, gold)
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 2.16
    column(x, 2.1, 1.48, 5.55, 0.42)
    if (i === 0 || i === 5) for (let j = 1; j <= 3; j++) column(x, 2.1 - j * 2.2, 1.48, 5.55, 0.42)
  }
  for (let i = 0; i < 5; i++)
    box(
      0,
      7.12 + i * 0.18,
      -1.12,
      12.9 + (i % 2) * 0.45,
      0.19,
      7.95 + (i % 2) * 0.4,
      [trim, ivory, red, wine, stone][i],
    )
  for (let x = -6.3; x < 6.5; x += 0.38) box(x, 7.86, 3.1, 0.2, 0.23, 0.33, ivory)
  roof(14, 9, 8.2)
  for (let s of [-1, 1]) {
    box(s * 3.47, 9.79, 3.37, 7.8, 0.32, 0.4, ivory, -s * 0.431)
    flag(g, s * 4.32, 6.83, 2.62, 1.22, 3.55)
    for (let i = 0; i < 4; i++)
      rock(s * (1.2 + 0.86 * i), 9.16 - 0.13 * i, 3.26, 0.52, 0.68 - 0.12 * i, 0.26, trim)
  }
  cyl(0, 9.48, 3.39, 0.88, 0.2, trim, 24, 1, 0, 0, pi / 2)
  cyl(0, 9.48, 3.51, 0.68, 0.18, gold, 20, 1, 0, 0, pi / 2)
}
function house(w, d, v) {
  const h = [6, 7.6, 5.8][v]
  box(0, h / 2, 0, w, h, d, [0xe9a568, 0xefce93, 0xffdeb2][v])
  box(0, 0.72, 0, w + 0.05, 1.44, d + 0.05, [red, 0xb45236, 0x39817c][v])
  for (const y of [1.42, 3.44, h]) box(0, y, 0, w + 0.2, 0.18, d + 0.2, ivory)
  for (let s of [-1, 1]) {
    for (let i = -w / 2 + 1; i < w / 2; i += 2) {
      box(i, h - 1.5, (s * d) / 2, 0.88, 1.5, 0.12, dark)
      box(i, h - 2.26, s * (d / 2 + 0.06), 1.12, 0.17, 0.36, stone)
      for (let j = -1; j <= 1; j++) box(i + j * 0.28, h - 1.5, s * (d / 2 + 0.07), 0.06, 1.55, 0.09, wood)
    }
    for (let z = -d / 2 + 1; z < d / 2; z += 2) {
      box((s * w) / 2, h - 1.5, z, 0.12, 1.5, 0.88, dark)
      box(s * (w / 2 + 0.06), h - 2.26, z, 0.36, 0.17, 1.12, stone)
    }
    box(0, 1.55, (s * d) / 2, 2, 3.1, 0.21, wood)
    box(0, 3.1, (s * d) / 2, 2.5, 0.26, 0.6, stone)
  }
  roof(w + 0.85, d + 0.9, h + 0.24)
}
function arch(g) {
  for (let s of [0, 6]) {
    box(s, 3, 0, 1.85, 6, 3, stone)
    for (let y of [0.25, 0.65, 4.1, 5.9]) box(s, y, 0, 2.16, 0.32, 3.3, ivory)
    for (let x of [-0.72, 0.72]) column(s + x, 1.49, 0.5, 3.6, 0.18)
  }
  for (let i = 0; i <= 16; i++) {
    const t = (pi * i) / 16
    box(3 + 2.5 * Math.cos(t), 4 + 2.5 * Math.sin(t), 0, 0.51, 0.94, 3.11, i % 2 ? ivory : stone, t - pi / 2)
  }
  box(3, 7, 0, 8, 1.38, 3, stone)
  box(3, 7.74, 0, 8.5, 0.28, 3.43, ivory)
  box(3, 7.04, 1.53, 4, 0.74, 0.08, trim)
  for (let i = 0; i < 11; i++) box(1.5 + i * 0.3, 7, 1.59, 0.12, 0.35, 0.07, gold)
  for (let x of [0, 6]) flag(g, x, 5.77, 1.71, 0.96, 2.5)
}
function vase(x, y, z, r, col = brick) {
  cyl(x, y + 0.55 * r, z, 0.6 * r, 1.1 * r, col, 10, 1.65)
  cyl(x, y + 1.38 * r, z, r, 0.56 * r, col, 10, 0.67)
  cyl(x, y + 1.7 * r, z, 0.8 * r, 0.18 * r, shadow, 10)
  cyl(x, y + 1.8 * r, z, 0.65 * r, 0.04 * r, dark, 10)
  cyl(x, y + r, z, r, 0.16 * r, trim, 10)
}
function flowers() {
  vase(0, 0, 0, 0.5)
  const was = mute // (a kit's pot: nothing is drawn, and nothing planted)
  if (grow && !was) (mute = true), grow('bouquet', 0, 0.86, 0)
  for (let i = 0; i < 21; i++) {
    const a = rand() * tau,
      r = rand() * 0.54
    rock(r * Math.cos(a), 1, r * Math.sin(a), 0.24, rand() * 0.43 + 0.18, 0.25, pick(leaf), rand() - 0.5)
    rock(
      r * Math.cos(a),
      1.31 + rand() * 0.23,
      r * Math.sin(a),
      0.12,
      0.11,
      0.12,
      pick([0xf93525, 0xffb722, 0xff734b, 0xfff3cd]),
    )
  }
  mute = was
}
function tree(kind) {
  if (kind === 'cypress') {
    let h = 4 + rand() * 2
    cyl(0, 1, 0, 0.2, 2, wood)
    for (let i = 0; i < 5; i++) {
      let r = 0.82 - i * 0.115
      rock(
        0,
        1.65 + (i * h) / 5,
        0,
        r,
        h * 0.32,
        r,
        [0x193d32, 0x254c32, 0x2a5834, 0x406d36, 0x608538][i],
        0.05 * i,
        rand(),
      )
    }
  } else {
    const olive = kind === 'olives',
      h = olive ? 2 : 5 + rand()
    cyl(0, h / 2, 0, 0.33, h, wood, 8, 0.69, 0.07)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = olive ? 1 : 2.45,
        x = r * Math.cos(a),
        z = r * Math.sin(a)
      cyl(x * 0.42, h, z * 0.42, 0.16, r * 1.3, wood, 7, 0.5, -0.98, -a)
      rock(
        x * 0.73,
        h + 0.7 + rand() * 0.72,
        z * 0.73,
        r * 0.82,
        r * 0.57,
        r * 0.8,
        pick(olive ? [0x849747, 0x637c41, 0xb7bb58] : leaf),
        rand() * 0.3,
        a,
      )
      if (olive)
        for (let j = 0; j < 6; j++)
          rock(x + rand() - 0.5, h + 0.35 + rand(), z + rand() - 0.5, 0.09, 0.14, 0.08, dark)
    }
  }
}
function stall(v) {
  const col = [red, 0x237c7a, 0xe18a24][v]
  for (let s of [-1, 1]) for (let t of [-1, 1]) cyl(s * 1.86, 1.64, t * 1.29, 0.078, 3.3 - t * 0.42, wood, 8)
  box(0, 1, 0, 4.1, 0.16, 2.55, wood)
  box(0, 0.51, 0, 3.84, 1, 2.36, col)
  for (let i = -5; i <= 5; i++) {
    let c = i % 2 ? col : ivory
    box(i * 0.41, 3.33, 0, 0.414, 0.088, 3.39, c, 0, 0, 0.24)
    box(i * 0.41, 2.77, 1.64, 0.414, 0.36, 0.09, c)
    rock(i * 0.41, 2.59, 1.64, 0.225, 0.17, 0.06, c)
  }
  for (let x of [-1.42, 0, 1.42]) {
    box(x, 1.13, 0.29, 1.24, 0.25, 1.63, 0xad6030)
    for (let j = 0; j < 24; j++)
      rock(
        x + rand() - 0.5,
        1.34 + rand() * 0.27,
        rand() * 1.28 - 0.35,
        0.159,
        0.16,
        0.16,
        pick(x < 0 ? [0xffb219, 0xff8923] : x > 0 ? [0x86ae35, 0xc3c94e] : [red, 0xeb3520]),
      )
  }
  vase(-1.6, 0, 1.51, 0.31)
}
function fountain() {
  box(0, 0.32, 0, 4.24, 0.62, 3.44, trim)
  box(0, 0.64, 0, 4, 0.08, 3.2, 0x279897)
  for (const d of [-1, 1]) {
    box(2 * d, 0.73, 0, 0.32, 0.48, 3.78, ivory)
    box(0, 0.73, d * 1.72, 3.72, 0.48, 0.34, stone)
  }
  box(0, 1.3, -1.68, 1.26, 1.84, 0.43, stone)
  box(0, 2.22, -1.68, 1.48, 0.16, 0.62, ivory)
  rock(0, 1.64, -1.41, 0.32, 0.32, 0.22, 0x947040)
  cyl(0, 1.58, -1.12, 0.092, 0.48, gold, 10, 1, 0, 0, pi / 2)
  cyl(0, 1.15, -0.89, 0.055, 0.88, 0x9ef5ed)
  for (let i = -4; i <= 4; i++) box(i * 0.37, 0.69, 0.64 * Math.sin(i), 0.25, 0.02, 0.055, 0xb3eae3)
}
function feature(g, o) {
  const { kind: k, w, d, variant: v } = o
  switch (k) {
    case 'juturna':
      fountain()
      break
    case 'mundus':
    case 'maxima':
      for (let i = 0; i < 4; i++)
        cyl(0, 0.24 + i * 0.35, 0, w * (0.48 - i * 0.06), 0.45, i % 2 ? trim : stone, 8)
      if (k === 'maxima') for (let i = -1; i <= 1; i++) rock(i, 1.7, 0, 0.52, 0.72, 0.38, i ? red : gold)
      break
    case 'castor':
    case 'moneta':
    case 'records':
    case 'consentes':
    case 'concord':
    case 'atrium':
    case 'publica': {
      const h = k === 'records' ? 14 : k === 'castor' ? 10 : k === 'atrium' ? 6 : 8
      for (let i = 0; i < 5; i++) box(0, i * 0.21 + 0.11, 0, w - i * 0.31, 0.22, d - i * 0.28, stone)
      box(0, h / 2 + 1, -1.7, w - 2, h, d - 5, k === 'atrium' ? wine : stone)
      const n = Math.floor(w / 3)
      for (let i = 0; i <= n; i++) {
        const x = (w - 2.3) * (i / n - 0.5)
        column(x, d / 2 - 1, 1, h, 0.44)
        box(x, h * 0.49 + 1, d / 2 - 4.13, 1.7, h * 0.64, 0.33, wood)
        if (k === 'records') box(x, h * 0.91 + 1, d / 2 - 4.12, 1.32, 1.7, 0.35, dark)
      }
      box(0, h + 1.02, 0, w, 0.72, d, trim)
      box(0, h + 1.5, 0, w, 0.28, d, wine)
      roof(w, d, h + 1.66)
      break
    }
    case 'vesta':
      cyl(0, 0.55, 0, 5.9, 1.1, stone, 24)
      cyl(0, 4.2, 0, 3.24, 6.5, ivory, 24)
      box(0, 2.99, 3.24, 2.1, 4, 0.14, wood)
      for (let j = 0; j < 16; j++) {
        let a = (j * pi) / 8 + 0.19
        column(4.78 * Math.sin(a), 4.78 * Math.cos(a), 1, 6.3, 0.34)
      }
      cyl(0, 7.5, 0, 5.5, 0.71, trim, 24)
      cyl(0, 9, 0, 5.94, 2.6, brick, 24, 0.16)
      cyl(0, 10.45, 0, 1, 0.42, gold)
      break
    case 'regia':
      box(0, 3, -1, 15, 6, 9, ivory)
      for (let i = -3; i <= 3; i++) column(i * 2.29, 4.6, 0, 6, 0.42)
      for (let i of [-5, 0, 5]) box(i, 2, 3.55, 2.44, 4, 0.3, wood)
      box(0, 6, 0, 16, 0.65, 11, wine)
      roof(16, 12, 6.4)
      break
    case 'argent':
      stall(1)
      box(0, 1, 2.2, 7, 2, 1.32, wood)
      for (let i = -4; i <= 4; i++) cyl(i * 0.66, 2.14, 2.15, 0.25, 0.26, gold)
      sign(g, 'ARGENTVM', 0, 4.3, 1.9, 6, 1.15)
      break
    case 'porticus':
      for (const side of [-1, 1]) {
        for (let i = -9; i <= 9; i++) column(i * 3.14, side * 23, 0, 8, 0.52)
        for (let i = -6; i <= 6; i++) column(side * 28, i * 3.22, 0, 8, 0.52)
        box(0, 8.2, side * 23, 60, 0.7, 6, brick)
        box(side * 28, 8.2, 0, 5, 0.7, 46, brick)
        for (let i = -2; i <= 2; i++) {
          if (grow) { grow('plane', i * 9, 0, side * 14, { s: 0.85, yaw: i + side }); continue }
          cyl(i * 9, 3, side * 14, 0.31, 6, wood)
          rock(i * 9, 6, side * 14, 3, 3.45, 3, leaf[1])
        }
      }
      box(0, 0.22, 0, 33, 0.45, 9, stone)
      box(0, 0.46, 0, 32, 0.08, 8, 0x3a9b98)
      break
    case 'saturn':
      temple(g)
      break
    case 'curia':
      house(5.5, 5, 0)
      for (let i = -2; i <= 2; i++) box(0, 0.15 * (3 - i), 2.6 - 0.15 * i, 5.7, 0.26, 1.1, stone)
      for (let x of [-2, 2]) flag(g, x, 5, 2.63, 1, 2.6)
      break
    case 'rostra':
      // B20: the speakers' platform. A curved front of tufa hung with six bronze ship's rams, a rail and steps behind.
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.2,
          x = Math.sin(a) * 2.35,
          z = Math.cos(a) * 2.35 - 1.5
        box(x, 0.62, z - 0.5, 0.5, 1.24, 1, i % 2 ? 0xcfc3a4 : 0xc3b692, 0, a)
        box(x, 0.1, z - 0.46, 0.52, 0.2, 1.06, trim, 0, a)
        box(x, 1.2, z - 0.46, 0.52, 0.1, 1.08, ivory, 0, a)
        if (i < 4) {
          const m = a + 0.1,
            u = Math.sin(m) * 2.3,
            v = Math.cos(m) * 2.3 - 1.5
          box(u, 1.66, v, 0.5, 0.045, 0.045, gold, 0, m) // the rail
          cyl(u, 1.44, v, 0.028, 0.46, gold, 6)
        }
      }
      box(0, 0.6, -0.35, 3.2, 1.2, 1.3, 0xc3b692)
      box(0, 1.2, -0.35, 3.3, 0.1, 1.4, ivory)
      for (let i = 0; i < 5; i++) box(0, 0.12 + i * 0.24, -1.6 + i * 0.13, 1.5, 0.24, 0.3, i % 2 ? trim : stone)
      for (const i of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]) {
        const a = i * 0.27,
          x = Math.sin(a) * 2.45,
          z = Math.cos(a) * 2.45 - 1.5
        box(x, 0.72, z, 0.2, 0.26, 0.5, 0x8d6a35, 0, a) // the ram's stock...
        for (const y of [-0.1, 0, 0.1]) box(x + Math.sin(a) * 0.32, 0.72 + y, z + Math.cos(a) * 0.32, 0.26 - Math.abs(y), 0.05, 0.34, 0xb98a3f, 0, a) // ...and its three bronze blades
      }
      break
    case 'aemilia':
    case 'works':
      box(0, 0.22, 0, w, 0.45, d, stone)
      for (let x = -3; x <= 3; x += 1.5) {
        if (k === 'aemilia') column(x, 1.4, 0.45, 4, 0.27)
        else {
          box(x, 1.6, 0, 0.14, 3.2, 0.14, wood)
          cyl(x, 0.87, 1, 0.33, 0.86, ivory)
        }
      }
      if (k === 'aemilia') {
        box(0, 2.54, -0.87, w, 4.21, 2.18, stone)
        box(0, 4.65, 0, w + 0.5, 0.52, 4.36, ivory)
        roof(8.44, 4.5, 4.9)
      } else for (let y of [1, 2, 3]) box(0, y, 0, w, 0.12, 0.23, wood)
      break
    case 'sacra':
      cyl(0, 1, 0, 0.44, 2, ivory)
      rock(0, 2.19, 0, 0.46, 0.39, 0.46, gold)
      break
    case 'capitol':
    case 'palatine':
    case 'aventine': {
      const h = k === 'capitol' ? 4.7 : 3.4
      for (let i = 0; i < 6; i++)
        box(
          0,
          (h * (i + 0.5)) / 6,
          0,
          w + 0.5 - i * 0.38,
          h / 6,
          d + 0.18 - i * 0.38,
          i === 5 ? 0x849747 : i % 2 ? trim : 0xb88658,
        )
      for (let i = 0; i < 32; i++)
        box(0, (h * (i + 0.5)) / 32, d / 2 + 0.325 - i * 0.026, 2, h / 32, 0.138, i % 2 ? ivory : stone)
      const width = Math.min(w - 1, 6)
      box(0, h + 1.86, -0.9, width, 3.72, 2, stone)
      for (let x of [-0.44, -0.15, 0.15, 0.44]) column(x * width, 1, h, 3.7, 0.23)
      roof(width + 0.5, 4.7, h + 3.79)
      box(0, h + 1.47, 0.14, 1.63, 2.95, 0.19, wood)
      for (let side of [-1, 1]) {
        if (k === 'capitol') flag(g, side * 1.48, h + 3.67, 1.4, 0.87, 2.21)
        else {
          box(side * 2.1, h + 1.85, 0.14, 0.84, 1.39, 0.19, dark)
          box(side * 2.1, h + 1.13, 0.24, 1, 0.21, 0.41, brick)
          if (k === 'palatine') box(side * 3.52, h + 1, -0.2, 1.11, 2, 2.1, 0xd37148)
        }
      }
      for (let x of [-1, 1]) rock(x * (w / 2 - 0.8), h + 1.22, 1, 0.68, 2, 0.73, 0x3d6839)
      break
    }
    case 'circus':
      box(0, 0.07, 0, 29, 0.12, 8, 0xedbc70)
      box(0, 0.3, 0, 20, 0.44, 0.76, trim)
      for (let team of [-1, 1]) {
        const start = placed()
        const x = team * 4,
          z = team * 1.81
        for (let lane of [-0.38, 0.38]) {
          yardHorse(x, 0, z + lane, lane < 0 ? 'bay' : 'chestnut', team)
        }
        const bx = x - 1.68 * team
        box(bx, 0.68, z, 1, 0.65, 1.25, team === 1 ? red : 0x296c89)
        for (let j of [-1, 1]) cyl(bx, 0.58, z + j * 0.67, 0.44, 0.12, wood, 12, 1, 0, 0, pi / 2)
        rock(bx, 1.27, z, 0.28, 0.57, 0.29, ivory)
        rock(bx, 1.87, z, 0.24, 0.24, 0.24, wood)
        // Preserve the size of people and teams on a much longer track.
        const p = floats()
        for (let i = start; i < placed(); i += 3) {
          p[i] = team * 1.5 + (p[i] - x) * 0.29
          p[i + 1] = 0.13 + p[i + 1] * 0.29
          p[i + 2] = z + (p[i + 2] - z) * 0.29
        }
      }
      for (let side of [-1, 1]) {
        for (let j = 0; j < 5; j++)
          box(0, 0.34 + j * 0.43, side * (3.1 + j * 0.35), 24, 0.36, 0.49, j % 2 ? wood : 0xb37446)
        for (let i = -11; i < 12; i += 2) {
          box(i, 1, 4.47 * side, 0.16, 2, 0.19, wood)
          for (let j = 0; j < 8; j++) {
            const x = i + j * 0.244
            rock(x, 2.33, side * 4.37, 0.097, 0.168, 0.096, [red, stone, 0x257873, gold][(i * j + 67) % 4])
            rock(x, 2.55, side * 4.37, 0.077, 0.085, 0.075, [wood, trim, shadow][(i + j + 45) % 3])
          }
        }
        for (let j = -1; j <= 1; j++)
          cyl(side * (9.4 + j * 0.53), 1.29, 0, 0.31, 1.6, j ? brick : ivory, 10, 0.18)
        for (let j = 0; j < 13; j++) {
          const a = (pi * j) / 12
          box(
            side * (12 + 2.9 * Math.sin(a)),
            0.61,
            3.3 * Math.cos(a),
            0.4,
            1.2,
            0.89,
            wood,
            0,
            side * (a - pi / 2),
          )
        }
      }
      for (let i = -3; i <= 3; i++) rock(i * 0.7, 1, 0, 0.26, 0.4, 0.26, gold)
      break
    case 'island':
      cyl(0, 0.26, 0, 1.8, 0.46, stone)
      for (let j = 0; j < 8; j++)
        column(1.25 * Math.cos((j * pi) / 4), 1.25 * Math.sin((j * pi) / 4), 0.5, 2.64, 0.135)
      cyl(0, 3.43, 0, 1.8, 0.7, brick, 16, 0.1)
      break
    case 'herbs':
    case 'flax':
      box(0, 0.09, 0, 3, 0.12, 2, 0x665336)
      for (let i = 0; i < 93; i++) {
        const x = rand() * 2.8 - 1.4,
          z = rand() * 1.9 - 0.95,
          h = 0.4 + rand() * 0.52
        rock(x, h * 0.5, z, 0.143, h * 0.55, 0.14, pick(leaf))
        rock(x, h, z, 0.115, 0.12, 0.11, k === 'herbs' ? 0xd05a97 : 0x779bee)
      }
      break
    case 'still':
      flowers()
      vase(0.72, 0, 0, 0.45)
      vase(-0.71, 0, 0.2, 0.52)
      break
    case 'loom':
      for (const x of [-1, 1]) box(x, 1.5, 0, 0.13, 3, 0.16, wood)
      for (const y of [0.55, 2.84]) box(0, y, 0, 2.36, 0.18, 0.16, wood)
      for (let i = -6; i <= 6; i++) box(i * 0.14, 1.7, 0, 0.128, 2, 0.075, i % 3 ? ivory : 0x227679)
      break
    case 'arch':
      arch(g)
      break
    case 'temple':
      temple(g)
      break
    case 'house':
      house(w, d, v)
      const j = Math.abs(o.x + o.z)
      sign(g, ['VINVM', 'PANIS', 'OLEVM', 'TABERNA', 'FVLLO'][j % 5], 0, 3.84, d / 2 + 0.18, 3.6, 0.74)
      if (w >= 9)
        sign(g, ['MILO', 'CLODI', 'AVE', 'FELIX'][j % 4], -w * 0.28, 2.1, d / 2 + 0.06, 2.45, 0.63, true)
      break
    case 'basilica':
      house(w, d, 1)
      for (let z = -5; z <= 5; z += 2) column(2.56, z, 0, 4, 0.3)
      box(2.68, 4, 0, 1, 0.36, 12, stone)
      break
    case 'pine':
    case 'cypress':
    case 'olives':
      tree(k)
      break
    case 'standard':
      cyl(0, 2.36, 0, 0.067, 4.72, wood)
      cyl(0, 0.25, 0, 0.32, 0.5, trim)
      rock(0, 4.88, 0, 0.16, 0.29, 0.16, gold)
      flag(g, 0, 4.52, 0.1)
      break
    case 'statue':
      box(0, 0.89, 0, 1.45, 1.76, 1.45, stone)
      for (let y of [0.16, 1.77]) box(0, y, 0, 1.78, 0.32, 1.78, ivory)
      cyl(0, 2.96, 0, 0.6, 2.09, stone, 8, 0.63)
      rock(0, 4.36, 0, 0.35, 0.46, 0.37, ivory)
      rock(0.52, 3.83, 0, 0.63, 0.21, 0.2, stone, 0.51)
      rock(-0.42, 3.37, 0, 0.28, 0.78, 0.36, ivory, 0.12)
      break
    case 'pot':
      flowers()
      break
    case 'stall':
      stall(v)
      break
    case 'water':
      fountain()
      break
    case 'grain':
      box(0, 0.06, 0, 4, 0.1, 2.5, 0x896233)
      for (let i = 0; i < 180; i++) {
        let x = rand() * 4 - 2,
          z = rand() * 2.5 - 1.25,
          h = 0.69 + rand() * 0.55
        box(x, h / 2, z, 0.048, h, 0.045, 0xcba042)
        rock(x, h, z, 0.085, 0.29, 0.085, pick([0xe6a832, 0xffd450, 0xffe781]), rand() - 0.5)
      }
      break
    case 'fish':
      // A6: a jetty out over the river, on posts (-x is the water).
      for (let i = 0; i < 16; i++) box(1 - i * 0.62, 0.3, 0, 0.56, 0.12, 2.4, i % 3 ? 0x8a6040 : 0x7d5638)
      for (const z of [-1.05, 1.05]) {
        box(-3.6, 0.2, z, 9.8, 0.14, 0.16, 0x5c3d29)
        for (const x of [0.8, -2.3, -5.3, -8.2]) {
          cyl(x, 0.45, z, 0.13, 1.7, 0x5c3d29, 7)
          cyl(x, 1.32, z, 0.17, 0.1, 0xb48c5e, 7)
        }
      }
      box(-3.7, 1.05, -1.05, 9, 0.05, 0.05, 0xd0b48a) // a rope along one side
      vase(-1, 0.36, 0.62, 0.3)
      cyl(-3, 0.52, 0.6, 0.34, 0.32, 0xb98d52, 9, 1.15) // the day's catch in a basket
      for (let i = 0; i < 5; i++) rock(-3 + (i - 2) * 0.1, 0.72, 0.6 + ((i * 7) % 3 - 1) * 0.1, 0.09, 0.05, 0.2, 0x9fb7c2, 0, i)
      for (let i = 0; i < 6; i++) box(-6 + i * 0.4, 0.95, -0.95, 0.03, 0.75, 0.03, 0xc7b08a, 0.3 * ((i % 2) - 0.5)) // nets drying
      box(-5, 1.0, -0.98, 2.4, 0.6, 0.02, 0xa8926d)
      break
    case 'clay':
      for (let i = 0; i < 34; i++)
        rock(
          rand() * 2.7 - 1.35,
          0.18,
          rand() * 1.74 - 0.87,
          0.44,
          rand() * 0.62,
          0.42,
          pick([shadow, brick, 0xb34c2a]),
        )
      break
    case 'crates':
      for (let i = 0; i < 3; i++) {
        const x = i === 0 ? -0.5 : 0.5,
          y = i > 1 ? 1.57 : 0.53
        box(x, y, 0, 0.99, 1, 1, 0xad6837)
        for (let j of [-0.4, 0.4]) box(x, y + j, 0, 1.07, 0.15, 1.08, wood)
        box(x, y, 0.51, 0.1, 1.28, 0.05, trim, 0.73)
      }
      break
    case 'kiln':
    case 'oven': {
      const kiln = k === 'kiln'
      cyl(0, 0.58, 0, 1.36, 1.15, trim)
      rock(0, 1.18, 0, 1.42, 1.28, 1.42, kiln ? brick : stone)
      cyl(0, 2.33, 0, 0.46, 1.13, shadow, 8, 0.82)
      cyl(0, 2.93, 0, 0.5, 0.21, brick)
      box(0, 1.15, 1.33, 1.37, 0.85, 0.16, dark)
      for (let i = 0; i < 13; i++)
        rock(rand() - 0.5, 0.97, 1.46, 0.14, rand() * 0.54, 0.14, pick([0xff5a1a, 0xffd451]))
      for (let i = 0; i < 3; i++) vase(-1.29, 0, i * 0.57, 0.33)
      break
    }
    case 'madder':
      // M2: dye beds, low leafy rows with the red roots dug out and drying.
      box(0, 0.09, 0, 3, 0.12, 2, 0x665336)
      for (let i = -3; i <= 3; i++)
        for (const z of [-0.55, 0, 0.55]) rock(i * 0.4, 0.3, z, 0.17, 0.26, 0.16, leaf[(i + 3) % 4])
      for (let i = -2; i <= 2; i++) box(i * 0.5, 0.2, 0.95, 0.4, 0.05, 0.08, 0xa2392a, 0, 0.3 * i)
      break
    case 'myrtle':
      // M2: a clump of dark myrtle bushes with white flowers.
      for (const [x, z, r] of [[-0.6, 0, 0.7], [0.5, -0.3, 0.8], [0.2, 0.6, 0.6]]) {
        cyl(x, 0.3, z, 0.08, 0.6, wood, 6)
        rock(x, 0.6 + r * 0.6, z, r, r * 0.9, r, 0x3f5a32)
        rock(x + 0.2, 0.7 + r, z + 0.2, 0.1, 0.1, 0.1, ivory)
      }
      break
    case 'ash':
      // M2: split ash logs stacked between two stakes.
      for (const x of [-1.4, 1.4]) box(x, 0.6, 0, 0.12, 1.2, 0.12, wood)
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 4 - j; i++) cyl(-0.75 + i * 0.5 + j * 0.25, 0.22 + j * 0.4, 0, 0.2, 2.4, i % 2 ? 0xc9a77a : 0xb08a5e, 7, 1, 0, 0, pi / 2)
      break
    case 'forge': {
      // M2-W4: the Velabrum forge. A brick hearth under a hood with glowing coals, a pair
      // of leather bellows feeding it, an iron anvil on an oak stump with hammer and tongs,
      // a quench trough and a few bars waiting. No random draws (the city's sequence).
      const iron = 0x4a4f58
      box(-0.85, 0.45, -0.25, 1.45, 0.9, 1.35, brick)
      box(-0.85, 0.92, -0.25, 1.5, 0.06, 1.4, trim)
      box(-0.85, 0.97, -0.25, 1.1, 0.06, 1.0, 0x3a2a2a)
      for (const [x, z, c] of [[-1.1, -0.4, 0xff5a1a], [-0.8, -0.1, 0xffd451], [-0.6, -0.45, 0xff7a1a], [-1.0, 0.05, 0xff9a2e], [-0.7, 0.1, 0xff5a1a]])
        rock(x, 1.02, z, 0.13, 0.07, 0.13, c)
      // Four piers meet the corners of the square hood.
      cyl(-0.85, 1.95, -0.35, 0.87, 0.95, brick, 4, 0.36, 0, pi / 4)
      cyl(-0.85, 2.75, -0.35, 0.2, 0.75, shadow, 6)
      for (const x of [-1.43, -0.27]) for (const z of [-0.86, 0.2])
        box(x, 1.22, z, 0.12, 0.54, 0.12, trim)
      // Rest the bellows on a trestle and run the tuyere into the coal bed.
      for (const z of [-0.58, 0.08]) box(-1.95, 0.345, z, 0.44, 0.69, 0.09, wood)
      box(-1.95, 0.715, -0.25, 0.5, 0.05, 0.85, wood)
      box(-1.95, 1, -0.25, 0.5, 0.05, 0.85, wood)
      box(-1.95, 0.86, -0.25, 0.46, 0.25, 0.72, 0x613222)
      cyl(-1.53, 0.946, -0.25, 0.065, 0.56, iron, 6, 0.6, -1.19)
      box(-1.95, 1.065, 0.29, 0.07, 0.07, 0.5, wood, 0, 0, -0.34)
      // A broad face over a narrow waist. The horn tapers away from the stump.
      cyl(0.75, 0.32, 0.2, 0.34, 0.64, wood, 8)
      box(0.75, 0.68, 0.2, 0.48, 0.08, 0.36, iron)
      box(0.75, 0.8, 0.2, 0.34, 0.16, 0.22, iron)
      box(0.75, 0.95, 0.2, 0.62, 0.14, 0.32, iron)
      cyl(1.2, 0.95, 0.2, 0.08, 0.3, iron, 6, 0.1, -pi / 2)
      box(0.59, 1.05, 0.2, 0.07, 0.06, 0.46, wood, 0, 0.5)
      box(0.65, 1.07, 0.31, 0.16, 0.1, 0.1, iron, 0, 0.5)
      for (const s of [-1, 1]) box(0.9, 1.039 + s * 0.004, 0.15, 0.035, 0.03, 0.5, 0x252532, 0, s * 0.25)
      // The bars lean into the lip, clear of the water.
      box(1.45, 0.28, -0.7, 0.55, 0.56, 1.05, wood)
      box(1.45, 0.56, -0.7, 0.45, 0.03, 0.95, 0x3d7f8f)
      for (let i = 0; i < 3; i++) box(1.112, 0.433, -0.95 + i * 0.12, 0.05, 0.9, 0.05, iron, -0.3)
      break
    }
    case 'board':
      for (let x of [-0.67, 0.67]) box(x, 1, 0, 0.13, 2, 0.14, wood)
      box(0, 1.56, 0, 1.81, 1.15, 0.16, wood)
      for (let x of [-0.4, 0, 0.4]) box(x, 1.55, 0.12, 0.32, 0.63, 0.03, ivory, x * 0.34)
      box(0, 2.16, 0, 1.94, 0.17, 0.37, brick)
      break
  }
}
// Weapons point along local +Z. Keeping a separate wrist pivot lets the blade
// stay level through a thrust, the shaft go overhand and the sling wind up.
function armament(type, hand) {
  const steel = 0xb1ccdb
  if (type === 'sling') {
    for (const s of [-1, 1]) box(s * 0.073, 0, 0.64, 0.045, 0.045, 1.3, wood)
    rock(0, 0, 1.28, 0.171, 0.081, 0.23, 0xad512c)
    for (const z of [0.16, 1.12]) box(0, 0, z, 0.19, 0.058, 0.062, gold)
    const sling = batch(hand, 0, -0.298, 0)
    rock(0, 0.08, 1.28, 0.141, 0.14, 0.16, 0x333343)
    sling.bullet = batch(sling)
    // A tapering pair of streaks follows the pouch in its own orbital plane.
    for (let i = 0; i < 34; i++) {
      const angle = -0.132 * (i + 1),
        width = (34 - i) / 34
      box(
        1.28 * Math.sin(angle),
        0,
        1.28 * Math.cos(angle),
        0.174,
        0.097 * width,
        0.13 * width,
        i < 7 ? ivory : gold,
        0,
        angle,
      )
      if (i < 19)
        box(
          1.08 * Math.sin(angle),
          0,
          1.08 * Math.cos(angle),
          0.144,
          0.032 * width,
          0.042 * width,
          ivory,
          0,
          angle,
        )
    }
    sling.arc = batch(sling)
    sling.arc.visible = false
    return sling
  } else if (['pilum', 'hasta', 'trident'].includes(type)) {
    if (type === 'pilum') {
      // Leave the point at the throw animation's contact distance.
      cyl(0, 0, 0.075, 0.041, 1.79, wood, 6, 1, 0, 0, pi / 2)
      box(0, 0, 0.98, 0.114, 0.106, 0.24, 0x723722)
      for (const z of [0.92, 1.04]) box(0, 0, z, 0.12, 0.112, 0.025, 0x474651)
      cyl(0, 0, 1.6, 0.023, 1.04, steel, 6, 1, 0, 0, pi / 2)
      cyl(0, 0, 2.2, 0.074, 0.19, 0x506071, 4, 0, 0, 0, pi / 2)
      return batch(hand, 0, -0.298, 0)
    }
    const shaft = type === 'hasta' ? 1.74 : 1.28
    box(0, 0, (shaft - 0.82) / 2, 0.09, 0.092, shaft + 0.82, wood)
    box(0, 0, -0.8, 0.099, 0.095, 0.185, steel)
    for (const z of [-0.2, 0.2, shaft - 0.13]) box(0, 0, z, 0.114, 0.11, 0.09, gold)
    if (type === 'trident') {
      for (let j = -1; j <= 1; j++) box(0.16 * j, 0, 1.61, 0.065, 0.069, 0.7 - 0.14 * Math.abs(j), gold)
      box(0, 0, 1.31, 0.38, 0.089, 0.09, gold)
    } else {
      // Broad forged leaf and bronze socket.
      cyl(0, 0, 1.68, 0.092, 0.24, gold, 8, 0.81, 0, 0, pi / 2)
      cyl(0, 0, 1.89, 0.083, 0.24, steel, 6, 2.65, 0, 0, pi / 2)
      cyl(0, 0, 2.24, 0.22, 0.48, steel, 6, 0.025, 0, 0, pi / 2)
    }
  } else if (type === 'gladius' || type === 'pugio') {
    // M2: the gladius hispaniensis, a waisted blade (wide at the shoulders, narrower at
    // the middle, swelling again) with a long point; the pugio, a broad leaf with a
    // midrib, a waisted grip and a disc pommel.
    const dagger = type === 'pugio'
    const blade = dagger
      ? [[0.22, 0.1], [0.36, 0.078], [0.54, 0.096], [0.8, 0]]
      : [[0.22, 0.085], [0.54, 0.068], [0.91, 0.082], [1.24, 0]]
    box(0, 0, 0, 0.1, 0.115, dagger ? 0.36 : 0.42, dagger ? wine : wood)
    if (dagger) {
      for (const z of [-0.1, 0.06]) cyl(0, 0, z, 0.072, 0.03, gold, 8, 1, 0, 0, pi / 2)
      cyl(0, 0, -0.2, 0.12, 0.04, gold, 10, 1, 0, 0, pi / 2)
    } else rock(0, 0, -0.26, 0.11, 0.115, 0.11, gold)
    box(0, 0, 0.19, dagger ? 0.27 : 0.3, 0.12, 0.08, gold)
    // Both edges meet the raised midrib at one point.
    for (let i = 1; i < blade.length; i++) {
      const [a, w] = blade[i - 1], [b, v] = blade[i]
      for (const side of [-1, 1]) for (const face of [-1, 1]) {
        const ridge = [0, face * 0.036, a], tip = [0, v ? face * 0.036 : 0, b]
        const edge = [side * w, 0, a], next = [side * v, 0, b]
        const points = v ? [ridge, tip, edge, edge, tip, next] : [ridge, tip, edge]
        facet(steel, ...(side === face ? points : points.reverse()))
      }
    }
  } else if (type === 'fulmen') {
    const short = false,
      length = 0.92
    box(0, 0, 0, 0.1, 0.115, 0.51, short ? wine : wood)
    rock(0, 0, -0.26, 0.11, 0.115, 0.11, gold)
    box(0, 0, 0.19, short ? 0.283 : 0.399, 0.134, 0.11, gold)
    box(0, 0, 0.22 + length / 2, 0.167, 0.063, length, type === 'fulmen' ? 0xc73713 : steel)
    box(0, 0, 0.22 + length / 2, 0.038, 0.08, length, type === 'fulmen' ? 0xffdd38 : ivory)
    if(type==='fulmen')for(const i of [-1,1])cyl(i*.14,0,.37,.072,.38,gold,5,.02,0,0,pi/2)
    cyl(0, 0, 0.31 + length, 0.09, 0.19, steel, 4, 0.02, 0, 0, pi / 2)
  } else return null
  return batch(hand, 0, -0.298, 0)
}

function facet(tint, ...points) {
  const c = new T.Color(tint)
  for (const point of points) {
    pos.push(...point)
    colors.push(c.r, c.g, c.b)
  }
}

// Vertical strips as on the drill shield. Both faces share the curved rim.
function scutum(rim = gold, steps = 6) {
  const point = (i, side, inset = 0, back = false) => {
    const a = i * pi / (steps * 2), z = (0.48 - inset) * Math.sin(a)
    return [(back ? 0.265 : 0.33) - 0.84 * z * z, side * (0.78 - inset) * Math.cos(a), z]
  }
  for (let i = -steps; i < steps; i++) {
    for (const back of [false, true]) {
      const inset = back ? 0 : 0.04, tint = back ? wood : i % 2 ? red : 0x9f221e
      const a = point(i, -1, inset, back), b = point(i, 1, inset, back)
      const c = point(i + 1, -1, inset, back), d = point(i + 1, 1, inset, back)
      if (i > -steps) facet(tint, a, back ? c : b, back ? b : c)
      if (i < steps - 1) facet(tint, d, back ? b : c, back ? c : b)
    }
    for (const s of [-1, 1]) {
      const j = s > 0 ? i : i + 1, k = j + s
      const a = point(j, s), b = point(k, s)
      const c = point(j, s, 0.04), d = point(k, s, 0.04)
      const e = point(j, s, 0, true), f = point(k, s, 0, true)
      facet(rim, c, a, b, c, b, d, a, e, f, a, f, b)
    }
  }
  box(0.352, 0, 0, 0.062, 1.5, 0.077, rim)
}
function shield(type, hand) {
  // The horizontal grip is fastened to the boards under the boss.
  box(0, 0, 0, 0.075, 0.078, 0.445, wood)
  for (const s of [-1, 1]) box(0.128, 0, 0.202 * s, 0.292, 0.082, 0.057, wood)
  // The long shield is made from bowed boards. The smaller parma is round.
  if (type === 'scutum') {
    scutum()
  } else {
    cyl(0.22, 0, 0, 0.58, 0.108, gold, 16, 1, pi / 2)
    cyl(0.282, 0, 0, 0.523, 0.056, 0x277476, 16, 1, pi / 2)
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4
      box(0.31, 0.34 * Math.sin(a), 0.34 * Math.cos(a), 0.046, 0.058, 0.239, ivory, 0, 0, -a)
    }
  }
  rock(0.384, 0, 0, 0.114, 0.211, 0.209, gold)
  rock(0.434, 0, 0, 0.109, 0.147, 0.144, 0x906037)
  return batch(hand, 0, -0.25, 0)
}

function fading() {
  const m = lifted(rigid.clone())
  m.defines = { ...rigid.defines } // (three's copy drops them: on a hill he then stood in the air)
  m.forceSinglePass = true
  return m
}
// For ready.js: [a figure's mesh, its material while it fades].
export function figureKinds(root) {
  let some = null
  root.traverse((m) => { if (m.material === rigid) some ??= m })
  if (!some) return []
  const m = fading()
  m.transparent = true
  return [[some, m]]
}
// Ordinary figures use one shared material. Only allocate a private
// copy while a figure first crosses the camera's clearance envelope.
export function fadeFigure(group, show, dt) {
  if (show && !group.fadeMaterial) return
  if (!group.fadeMaterial) {
    group.fadeMaterial = fading()
    group.traverse((m) => {
      if (m.material === rigid) m.material = group.fadeMaterial
    })
  }
  const mat = group.fadeMaterial
  mat.opacity = T.MathUtils.clamp(mat.opacity + dt * (show ? 6 : -12), 0, 1)
  mat.transparent = mat.opacity < 1
  mat.depthWrite = !mat.transparent
  group.visible = mat.opacity > 0
}
// Stagger highlights on a continuous shirt. The belt covers the waist seam.
function hamata(steps = 20) {
  const course = (i, j) => {
    const y = 0.53 + j * 0.088, a = i * tau / steps
    const r = 0.327 + Math.abs(5 - j) * (j < 5 ? 0.015 : 0.02)
    return [r * Math.sin(a), y, r * Math.cos(a)]
  }
  for (let j = 0; j < 10; j++) for (let i = 0; i < steps; i++) {
    const a = course(i, j), b = course(i + 1, j)
    const c = course(i, j + 1), d = course(i + 1, j + 1)
    facet((i + j) % 2 ? 0x87959c : 0x6d7c84, a, b, c)
    facet(0x788890, c, b, d)
    if (!j) facet(0x53616b, a, [0, 0.53, 0], b)
    if (j === 9) facet(0x788890, c, d, [0, 1.41, 0])
  }
  // Doubled shoulders fold down to a bronze hook across the chest.
  for (const s of [-1, 1]) {
    rock(s * 0.32, 1.43, 0, 0.25, 0.116, 0.43, 0x9cadb4)
    box(s * 0.21, 1.344, 0.335, 0.23, 0.24, 0.086, 0x94a6ad, s * 0.18, s * 0.53)
    box(s * 0.19, 1.229, 0.351, 0.228, 0.03, 0.086, 0x55656e, s * 0.18, s * 0.53)
    cyl(s * 0.148, 1.29, 0.414, 0.046, 0.05, gold, 6, 1, 0, 0, pi / 2)
  }
  box(0, 1.29, 0.415, 0.296, 0.038, 0.033, gold)
}

export function person(...args) {
  const was = dense
  dense = false // his limbs are cloned, merged and repainted: plain lists
  try {
    const a = figure(...args)
    a.g.userData.who = String(args[0])
    return a
  } finally {
    dense = was
  }
}
// Somebody with a design of his own (folk.js), in the same pieces, on the same joints and with the same result as figure().
function designed(design, id, kit, flex) {
  const g = new T.Group(), body = new T.Group(), rig = flex ? new T.Group() : g
  if (flex) g.add(rig)
  rig.add(body)
  const chance = id === 'citizen' && [pick([0xb6553c, 0x458ba1, 0xf3d298, 0xfbf0cf]), pick([wine, 0xc18132, 0x345645])]
  if (id !== 'looter' && id !== 'mettius') for (let i = 0; i < 14; i++) rand() // (as many as the old hair took: the rest of the city stays as it is)
  const paint = design.paint && { ...design.paint }
  if (chance) [paint.cloth, paint.trim] = chance
  if (paint && kit.dye) for (const [from, to] of kit.dye) for (const k in paint) if (design.paint[k] === from) paint[k] = to // (a quest dyes his clothes)
  const wrap = { gloves: 0x55322a, indigo: 0x313785, prize: gold, linen: ivory }[kit.weapon]
  const b = folkBench(paint ? (p, q, r, col) => tri(p, q, r, paintOf(col, paint)) : tri)
  design.body(b)
  if (flex) batch(body), b.raise(-1.52)
  design.head(b)
  b.raise(0)
  let head = null
  if (flex) (head = batch(body, 0, 1.52, 0)), (head.name = 'head')
  else batch(body)
  const limbs = [], joints = []
  let weapon
  const fore = (s) => { design.fore(b, s); if (wrap) b.tube([[-0.61, 0.104, 0.104], [-0.56, 0.112, 0.112], [-0.44, 0.106, 0.106], [-0.43, 0.09, 0.09]], 8, (k, i) => (k === 1 && i % 2 ? dimmed(wrap) : wrap)), b.ball(0, -0.645, 0.01, 0.115, 0.105, 0.125, wrap, 7, 4) } // (his fists bound up)
  for (const s of [-1, 1]) {
    b.lean(s * (design.lean || 0))
    const arm = batchOf(() => (design.upper(b, s), flex || fore(s)), body, s * design.arm, design.shoulder)
    if (flex) b.raise(0.345), (joints[limbs.length] = batchOf(() => fore(s), arm, 0, -0.345)), b.raise(0)
    if (flex && s < 0 && kit.weapon) weapon = armament(kit.weapon, joints[0])
    limbs.push(arm)
    b.lean(0)
    const leg = batchOf(() => (design.thigh(b, s), flex || design.shin(b, s)), rig, s * design.leg, 0.66)
    if (flex) b.raise(0.298), (joints[limbs.length] = batchOf(() => design.shin(b, s), leg, 0, -0.298)), b.raise(0)
    limbs.push(leg)
  }
  g.scale.setScalar(design.scale)
  g.traverse((m) => (m.castShadow = false))
  stand(g).userData.figure = true
  return { g, body, head: head || undefined, rig, limbs, joints, weapon, buckler: undefined, mantle: undefined, held: kit.weapon, main: false, step: design.step }
}
const dimmed = (hex) => ((hex >> 1) & 0x7f7f7f) + ((hex >> 2) & 0x3f3f3f)
const batchOf = (draw, parent, x, y) => (draw(), batch(parent, x, y, 0))
function figure(
  id,
  cloak = false,
  kit = {},
  flex = id === 'hero' || id === 'clodian' || id === 'milonian',
) {
  const [name, part] = partOf(id)
  id = name
  const design = part || designOf(id, kit.old)
  if (design && !kit.armour && !kit.shield && !kit.head) return designed(design, id, kit, flex || !!kit.bearer) // (a bearer bends his elbow round the pole)
  const g = new T.Group(),
    body = new T.Group()
  const main = id === 'hero',
    levy = id === 'levy' || id === 'levy-gate' || id === 'picket', // M2 (W6): Caesar's picket
    helmet = levy || kit.head === 'montefortino',
    coolus = kit.head === 'coolus', // M2: the tier-3 bronze Coolus helmet
    clerk = id === 'aquila' || id === 'aquila-saturn',
    hood = kit.head === 'lemhood' || id === 'looter',
    shroud = kit.cape === 'lemshroud',
    plate = kit.armour === 'pectorale',
    veiled = id === 'vestal' || id === 'priest',
    woman = ['flavia', 'nia', 'livia', 'vestal', 'vendor', 'gellia'].includes(id)
  const [dyed, sash, hair, skin] = {
    praetor: [ivory, 0x72254a, 0xa6a09a, 0xc7855c],
    priest: [ivory, stone, 0x79706a, 0xb9714b],
    eques: [stone, 0x6d2752, dark, 0xa86745],
    porter: [0xb1976d, 0x7f573c, 0x5c341f, 0xcd8554],
    fuller: [0x567868, ivory, 0x322622, 0x944631],
    vendor: [0xf1b946, 0x9f3a27, dark, 0xc28256],
    vestal: [ivory, 0x7e2447, 0x452e28, 0xcd8757],
    soldier: [wine, 0x9f7f41, dark, 0xbd7452],
    veteran: [stone, 0x92826a, 0x999286, 0x9f5538],
    arena: [0x85402e, 0xd78c39, 0x3c231b, 0xb66f42],
    runner: [0x387b87, 0xe5c38a, 0x803c25, 0xea976b],
    clodian: [0xb22c1d, 0xf49044, 0x431f17, 0xbe7549],
    milonian: [0x303b79, 0x7297bf, 0x32180e, 0x9b5532],
    hero: [
      {
        [kit.dyed && kit.armour]: kit.dyed, vest: 0xf1ad56, hide: 0x8d4334, bronze: 0xb07832, imperial: 0xc88c38, mail: 0x788890, pectorale: 0x923b32,
      }[kit.armour] ||
        (kit.armour ? ivory : 0xc5996c),
      kit.dyed ? 0x7a4a2c : shroud ? 0xb9c8e2 : cloak ? 0x763197 : 0x37767b,
      0x432321,
      0xe2925f,
    ],
    flavia: [ivory, 0x158987, 0x582622, 0xdb865b],
    nia: [0x257883, 0xf5af34, dark, 0x9b5435],
    gaius: [brick, 0x5b3230, 0x53433a, 0xab6041],
    titus: [0xdaa031, red, dark, 0xc4794e],
    livia: [0xf9d192, 0x99394d, 0xe4cbac, 0xdca57a],
    rufus: [0x4c6978, wine, wood, 0xda8555],
    // M1 W6a: the opening's cast (Aquila's house, the treasury, the gate, the city in flight).
    hilarus: [0x8a7a62, 0x4a3a2a, 0x2a1d17, 0x8f5432],
    rex: [ivory, 0x6a1f4f, 0xb9b2a8, 0xd39069],
    aquila: [0xe9e1cc, 0x3d4f5c, 0x77706a, 0xc98a62],
    'aquila-saturn': [0xe9e1cc, 0x3d4f5c, 0x77706a, 0xc98a62],
    murrius: [0xc4762e, 0x6b8a3a, 0x3a2a20, 0xd99a6c],
    mettius: [0x7a5a3c, 0x2f2f2f, 0x2a1a12, 0xb5703f],
    septimus: [wine, 0x9f7f41, 0x8d8780, 0xb36a43],
    levy: [wine, 0x9f7f41, dark, 0xbd7452],
    'levy-gate': [wine, 0x9f7f41, dark, 0xc98058],
    gellia: [0xb85a3a, 0xe8c070, dark, 0xd08a5e],
    looter: [0x4a4440, 0x2b2522, dark, 0xa8673f],
    knot: [0x6d8a99, 0xc18132, 0x3a2a20, 0xc97c54],
    picket: [0xa8322a, 0x9f7f41, dark, 0xb8714a], // M2 (W6)
    caesar: [0xc39a4c, 0xa31f1b, 0x4e4338, 0xc4865c], // M2 (W6): bronze cuirass, red cloak, thin dark hair
  }[id] || [pick([0xb6553c, 0x458ba1, 0xf3d298, 0xfbf0cf]), pick([wine, 0xc18132, 0x345645]), dark, 0xc97c54]
  const own = main && streetOn(), draw = own && folkBench(tri), geared = kit.head && kit.head !== 'bare' // own: Lucius as folk-lucius.js draws him (?folk=old: as he was)
  const bare = kit.armour === 'bare', cloth = bare ? skin : dyed // (a gladiator: gladiator-kit.js puts the rest on him)
  const rig = flex ? new T.Group() : g
  if (flex) g.add(rig)
  rig.add(body)
  cyl(0, 1.49, 0, 0.198, 0.324, skin, 8)
  const stout = id === 'murrius'
  const caesar = id === 'caesar' // M2 (W6): a distinctive Caesar (paludamentum, muscled cuirass, receding hair)
  const plain = (bare && !main) || id === 'vestal' || plate || levy || clerk || caesar || id === 'rex' || id === 'hilarus' || id === 'looter' || kit.armour === 'mail' // M2: no sash over the hamata
  if (id === 'vestal') cyl(0, 0.9, 0, 0.34, 0.74, cloth, 12)
  else if (own && !bare && kit.armour !== 'mail') lucius.tunic(draw, cloth, plain ? undefined : sash)
  else if (kit.armour !== 'mail') cyl(0, 0.9, 0, stout ? 0.51 : 0.39, 0.74, cloth, 10, stout ? 0.93 : 0.83)
  if (levy) {
    cyl(0, 1.22, 0, 0.35, 0.39, 0x74848b, 10, 1.22)
    cyl(0, 0.78, 0, 0.402, 0.25, 0x74848b, 10, 0.9)
    for (const s of [-1, 1]) box(s * 0.225, 1.37, 0.28, 0.19, 0.22, 0.18, 0x96a5ad, s * 0.21, s * 0.52)
    box(0, 1.31, 0.386, 0.34, 0.048, 0.052, gold)
  } else if (kit.armour !== 'mail' && !(own && !bare)) cyl(0, 1.27, 0, stout ? 0.49 : 0.328, 0.29, cloth, 10, stout ? 0.92 : 1.3)
  cyl(0, 0.96, 0, stout ? 0.51 : levy ? 0.377 : 0.359, 0.144, wood, 12)
  if (!plain && !own) cyl(0, 0.604, 0, stout ? 0.518 : 0.394, 0.056, sash, 10)
  if (id !== 'hilarus' && id !== 'looter') box(0, 0.98, stout ? 0.51 : levy ? 0.378 : 0.35, 0.16, 0.12, 0.04, gold)
  if (id === 'vestal') cyl(0, 0.48, 0, 0.451, 0.84, cloth, 12, 0.765)
  else if (woman) cyl(0, 0.43, 0, 0.435, 0.74, cloth, 12, 0.81)
  if (!plain && own) lucius.collar(draw, sash, shroud ? 0x48536c : gold, !['bronze', 'imperial'].includes(kit.armour))
  else if (!plain) {
    rock(0, 1.43, 0, 0.5, 0.19, 0.41, sash)
    if (stout) rock(0.057, 1.262, 0.433, 0.112, 0.421, 0.086, sash, -0.89)
    else box(0.05, 1.26, 0.335, 0.178, 0.63, 0.056, sash, -0.89)
    rock(-0.24, 1.42, stout ? 0.44 : 0.35, 0.086, 0.09, 0.056, shroud ? 0x48536c : gold)
  }
  if (bare) for (const s of [-1, 1]) rock(s * 0.145, 1.335, 0.265, 0.165, 0.125, 0.115, skin), rock(s * 0.075, 1.13, 0.3, 0.085, 0.075, 0.06, skin)
  if (clerk) {
    // A framed wax tablet and a diagonal stylus.
    for (const s of [-1, 1]) box(0.17 * s, 1.24, 0, 0.052, 0.42, 0.748, sash)
    box(-0.3, 0.94, 0.37, 0.46, 0.57, 0.1, 0xb97138, 0.18)
    box(-0.3, 0.94, 0.425, 0.37, 0.47, 0.02, 0x3d2722, 0.18)
    box(-0.3, 0.94, 0.45, 0.04, 0.47, 0.037, ivory, -0.48)
  }
  if (stout) {
    rock(0.29, 0.84, 0.47, 0.227, 0.23, 0.195, 0x722f24)
    cyl(0.29, 1.04, 0.47, 0.084, 0.14, wood, 7, 1.55)
    cyl(0.29, 1.01, 0.47, 0.116, 0.052, gold, 7)
  }
  if (id === 'mettius') {
    cyl(0, 1.26, 0, 0.63, 0.54, 0x995136, 10, 0.54)
    box(0, 1.24, 0.49, 0.078, 0.56, 0.044, dark, 0, 0, -0.5)
  }
  if (id === 'looter') {
    rock(0.34, 1.05, -0.42, 0.43, 0.51, 0.38, 0xbe9055, -0.28)
    cyl(0.48, 1.51, -0.35, 0.095, 0.24, trim, 7, 1.96, -0.31)
    cyl(0.46, 1.46, -0.35, 0.152, 0.068, wood, 7, 1, -0.31)
    box(0.29, 1.23, 0.29, 0.118, 0.69, 0.07, 0xad7740, -0.54)
  }
  if (id === 'gellia') {
    cyl(0, 0.82, 0.53, 0.325, 0.36, 0xc78749, 9, 1.32)
    cyl(0, 0.99, 0.53, 0.45, 0.072, wood, 9)
    rock(0, 1.02, 0.53, 0.43, 0.142, 0.42, 0xe4a43c)
    for (let i = -2; i <= 2; i++)
      shape('pea', () => new T.IcosahedronGeometry(), i * 0.14, 1.13 - 0.014 * i * i, i % 2 ? 0.65 : 0.49,
        0.097, 0.094, 0.1, i % 2 ? gold : 0xffdf86)
  }
  if (id === 'rufus') {
    box(0, 1, -0.35, 0.86, 1.13, 0.15, sash, 0, 0, 0.22)
    box(0, 0.45, -0.48, 0.88, 0.074, 0.155, gold)
  }
  // Only articulated rigs get a separate neck pivot. The instanced
  // street crowd keeps its single head-and-torso batch.
  const headPos = [],
    headColors = []
  let neckStart = pos.length
  function collectHead() {
    if (!flex) return
    headPos.push(...pos.splice(neckStart))
    headColors.push(...colors.splice(neckStart))
  }
  const lean = caesar ? 0.86 : 1 // Caesar's long, lean face
  if (own) lucius.head(draw, skin, hair, { ears: !hood && !helmet && !coolus, locks: !kit.head && !hood, under: geared && !hood, close: kit.head === 'bare' })
  else rock(0, 1.826, 0, 0.422 * lean, caesar ? 0.5 : 0.47, 0.408, skin)
  for (let s of [-1, 1]) {
    if (own) continue
    if (!hood && !helmet && !coolus) rock(s * 0.394 * lean, 1.815, 0, 0.081, 0.123, 0.093, skin)
    box(s * 0.157, 1.845, 0.373, 0.063, 0.103, 0.034, dark)
    box(s * 0.163, 1.95, 0.36, 0.141, 0.039, 0.046, hair, 0.14 * s)
    if (!hood && !helmet && !coolus && !caesar && !veiled) {
      const y = id === 'mettius' || kit.head === 'leathercap' ? 1.96 : 1.996
      rock(s * 0.344, y, 0.084, 0.107, 0.194, 0.228, hair)
    }
  }
  if (!own) rock(0, 1.78, 0.398, 0.074, 0.086, 0.077, skin)
  if (caesar) {
    // Receding hairline: hair only at the back and over the ears, the thin top combed forward (Suetonius,
    // Iul. 45). No laurel wreath: the right to wear it at all times came in 45-44 BC, not in 49 (M2-W9).
    rock(0, 1.98, -0.2, 0.4, 0.26, 0.24, hair)
    for (const s of [-1, 1]) rock(s * 0.33, 1.93, -0.05, 0.08, 0.16, 0.2, hair)
    for (const s of [-1, 0, 1]) box(s * 0.1, 2.1, 0.1 - Math.abs(s) * 0.03, 0.07, 0.03, 0.34, hair, 0.12, s * 0.08)
  } else if (!kit.head && !levy && !hood && id !== 'mettius' && id !== 'soldier') {
    // Hide the fringe under the veil without changing the city's random sequence.
    if (own) for (let i = 0; i < 14; i++) rand()
    else if (veiled) {
      rock(0, 2.02, -0.036, 0.415, 0.24, 0.42, hair)
      for (let i = 0; i < 14; i++) rand()
    } else {
      rock(0, 2.096, -0.032, 0.47, 0.317, 0.469, hair)
      for (let i = 0; i < 7; i++)
        rock(
          0.13 * (i - 3),
          2.13 + rand() * 0.074,
          0.31 - 0.022 * (i - 3) ** 2,
          0.127,
          0.134 + rand() * 0.054,
          0.142,
          hair,
        )
    }
  }
  if (woman && id !== 'vestal') rock(0, 2.19, -0.32, 0.32, 0.36, 0.34, hair)
  if (id === 'titus' || id === 'gaius') rock(0, 1.64, 0.22, 0.35, 0.31, 0.26, hair)
  if (woman && id !== 'vestal') {
    cyl(0, 2.097, 0, 0.46, 0.056, main ? gold : sash, 16)
    for (let i = -3; i <= 3; i++)
      rock(i * 0.12, 2.135, 0.437 - i * i * 0.019, 0.066, 0.11, 0.044, main ? gold : sash, i * 0.32)
  }
  collectHead()
  if (caesar) {
    // Muscled cuirass (chest and belly modelled in the bronze), leather strips at the waist and shoulders,
    // the general's red cloak, the paludamentum, pinned on the left shoulder and falling behind.
    for (const s of [-1, 1]) {
      rock(s * 0.15, 1.34, 0.33, 0.17, 0.13, 0.1, 0xd4ac5a)
      rock(s * 0.37, 1.42, 0.02, 0.16, 0.13, 0.17, 0x7a3a22)
    }
    for (let r = 0; r < 2; r++) for (const s of [-1, 1]) box(s * 0.08, 1.12 - r * 0.13, 0.33, 0.12, 0.09, 0.04, 0xcfa553)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      box(Math.sin(a) * 0.4, 0.7, Math.cos(a) * 0.4, 0.16, 0.36, 0.04, 0x7a3a22, 0, a)
    }
    box(0, 0.98, 0.37, 0.4, 0.07, 0.05, sash) // the red sash of command
    box(0, 0.95, -0.4, 0.86, 1.25, 0.09, sash, 0.05)
    rock(0.34, 1.4, -0.08, 0.3, 0.2, 0.34, sash) // over his left shoulder
    cyl(0.33, 1.46, 0.29, 0.1, 0.05, gold, 10, 1, 0, 0, Math.PI / 2) // the brooch
  }
  if (id === 'rex') {
    // Keep the broad tunic stripe visible above the fold of the toga.
    cyl(0, 0.68, 0, 0.466, 0.98, ivory, 10, 0.9)
    box(-0.155, 1.24, 0, 0.161, 0.46, 0.793, sash)
    rock(0.016, 1.005, 0.29, 0.61, 0.19, 0.24, stone, 0.44)
    rock(0.024, 1.084, 0.295, 0.61, 0.132, 0.238, ivory, 0.44)
    rock(0.372, 1.13, 0, 0.267, 0.58, 0.493, ivory, -0.14)
    rock(0, 1.04, -0.27, 0.564, 0.274, 0.23, stone, 0.44)
  }
  if (['praetor', 'priest', 'veteran', 'eques'].includes(id)) {
    // Curved fall of wool across the chest, with a deep fold at the left shoulder.
    const edge = id === 'praetor' ? 0x742346 : 0xe1bb89
    cyl(0, 0.68, 0, 0.448, 0.94, ivory, 12, 0.91)
    for (let i = 0; i < 3; i++) {
      rock(-0.04, 1.14 - i * 0.15, 0.22, 0.565, 0.202, 0.278, i === 2 ? edge : ivory, 0.39)
      rock(-0.04, 1.15 - i * 0.15, 0.252, 0.55, 0.169, 0.27, i === 1 ? 0xedd3ae : stone, 0.39)
    }
    rock(0.36, 1.14, 0, 0.21, 0.61, 0.46, ivory, -0.13)
    box(0.47, 0.97, 0.32, 0.085, 1.02, 0.115, edge, -0.11)
    if (id === 'eques') for (const x of [-0.18, 0.18]) box(x, 1.39, 0.337, 0.04, 0.32, 0.043, sash)
  }
  if (veiled) {
    shape('skullcap', () => new T.SphereGeometry(1, 12, 4, 0, tau, 0, pi / 2),
      0, 2.17, -0.032, 0.516, 0.335, 0.515, ivory)
    rock(0, 1.8, -0.3, 0.534, 0.62, 0.29, stone)
    for (let side of [-1, 1]) box(0.44 * side, 1.839, 0.03, 0.17, 0.73, 0.44, ivory, 0.12 * side)
    if (id === 'priest') cyl(0, 2.104, -0.032, 0.515, 0.15, ivory, 12)
    if (id === 'vestal') {
      // A wool fillet under the purple-edged veil, with two long white ties.
      cyl(0, 2.1, 0, 0.514, 0.14, ivory, 12)
      cyl(0, 2.19, 0, 0.52, 0.046, sash, 12)
      for (const side of [-1, 1]) {
        box(0.44 * side, 1.82, 0.268, 0.166, 0.74, 0.05, sash, 0.12 * side)
        box(0.39 * side, 1.702, 0.319, 0.073, 0.79, 0.06, ivory, 0.08 * side)
        box(0.19 * side, 1.395, 0.364, 0.39, 0.13, 0.093, ivory, 0.24 * side, 0.29 * side)
      }
      rock(0, 1.39, 0.455, 0.09, 0.1, 0.045, gold)
    }
  }
  if (id === 'soldier') {
    cyl(0, 1.23, 0, 0.378, 0.42, 0x716861, 12)
    for (let i = 0; i < 4; i++) cyl(0, 1.12 + i * 0.077, 0, 0.382, 0.029, 0xa59c87)
    box(0, 0.98, -0.38, 0.87, 1.12, 0.12, wine, 0, 0, 0.15)
    neckStart = pos.length
    cyl(0, 2.15, 0, 0.5, 0.32, 0xa77d39, 14, 0.79)
    cyl(0, 2.02, 0, 0.53, 0.073, gold)
    rock(0, 2.36, 0, 0.1, 0.14, 0.1, 0x865323)
    collectHead()
  }
  if (id === 'arena') {
    cyl(0, 1.26, 0, 0.39, 0.49, skin, 10, 1.15)
    cyl(0, 0.95, 0, 0.41, 0.21, wood)
    for (let i = -2; i <= 2; i++) box(i * 0.116, 0.96, 0.41 - i * i * 0.016, 0.06, 0.06, 0.04, gold)
  }
  if (id === 'vendor') {
    cyl(0, 1.02, 0.59, 0.405, 0.24, wood, 12, 1.24)
    for (let i = -2; i <= 2; i++) rock(i * 0.14, 1.16, 0.61, 0.1, 0.13, 0.11, i % 2 ? 0x733743 : 0x939b41)
  }
  if ((main && kit.armour === 'tunic' && kit.cape !== 'cingulum') || id === 'porter' || id === 'runner') {
    box(0.12, 1.19, 0.37, 0.114, 0.83, 0.06, wood, -0.75)
    box(-0.22, 0.88, 0.42, 0.49, 0.39, 0.22, 0x965131)
    box(-0.22, 0.99, 0.54, 0.51, 0.14, 0.035, 0xb97443)
    if (id === 'porter') vase(0, 0.83, -0.54, 0.31)
  }
  neckStart = pos.length
  if (id === 'clodian' || id === 'milonian') {
    cyl(0, 2.08, 0, 0.48, 0.13, cloth, 12)
    rock(0.42, 2, -0.15, 0.11, 0.21, 0.1, cloth, 0.3)
    if (id === 'milonian') rock(0, 1.6, 0.24, 0.36, 0.35, 0.26, hair)
  }
  if (helmet || kit.head === 'leathercap' || id === 'mettius') {
    const rider = id === 'mettius'
    const r = helmet ? 0.505 : 0.464
    shape('skullcap', () => new T.SphereGeometry(1, 12, 4, 0, tau, 0, pi / 2),
      0, 2.04, 0, r, helmet ? 0.421 : 0.31, r, helmet ? 0xc1843a : rider ? 0xc18b53 : 0x845032)
    cyl(0, 2.04, 0, rider ? 0.708 : r + 0.013, 0.078, helmet ? 0xe5a94b : rider ? 0xc18b53 : 0x583122, 12)
    if (helmet) {
      // Crest button, sloping nape flange and hinged cheek pieces.
      cyl(0, 2.5, 0, 0.084, 0.148, 0xb77834, 8, 1.39)
      cyl(0, 2.576, 0, 0.114, 0.045, 0xf4b955, 8, 0.77)
      shape('nape', () => new T.CylinderGeometry(0.87, 1, 1, 10),
        0, 2.001, -0.318, 0.448, 0.08, 0.349, 0xc98c40, 0, 0, -0.27)
      // One flat plate per temple. Lay out the bosses in the plane of the plate.
      const cheek = () => {
        const outline = new T.Shape()
        outline.moveTo(-0.14, 0.2)
        outline.lineTo(0.14, 0.2)
        outline.lineTo(0.14, -0.04)
        outline.lineTo(0.081, -0.17)
        outline.lineTo(0, -0.203)
        outline.lineTo(-0.081, -0.17)
        outline.lineTo(-0.14, -0.04)
        return new T.ExtrudeGeometry(outline, { depth: 0.038, bevelEnabled: false }).translate(0, 0, -0.019)
      }
      const boss = () => new T.SphereGeometry(1, 8, 2, 0, tau, 0, pi / 2)
      const angle = 1.1, nx = Math.sin(angle), nz = Math.cos(angle)
      for (const s of [-1, 1]) {
        shape('cheek', cheek, s * 0.384, 1.809, 0.196, 1, 1, 1, 0xba7732, 0, s * angle)
        box(s * 0.389, 1.986, 0.199, 0.258, 0.053, 0.057, 0xe5a94b, 0, s * angle)
        for (const [u, y] of [[-0.069, 1.867], [0.069, 1.867], [0, 1.729]])
          shape('cheekBoss', boss, s * (0.384 + 0.019 * nx + u * nz), y, 0.196 + 0.019 * nz - u * nx,
            0.062, 0.014, 0.062, 0xedac49, 0, s * angle, pi / 2)
      }
    }
  } else if (hood) {
    // Fold the cloth back from the brow, leaving the eyes in the opening.
    const wool = id === 'looter' ? 0x39343a : 0xb9c8e2
    const edge = id === 'looter' ? 0x594944 : 0xd8e2f2
    const arches = [
      [[0.28, 1.42, 0.28], [0.27, 1.83, 0.29], [0.19, 2, 0.34], [0, 2.05, 0.36]],
      [[0.36, 1.36, 0.43], [0.31, 1.86, 0.44], [0.21, 2.04, 0.47], [0, 2.12, 0.5]],
      ...(id === 'looter' ? [
        [[0.57, 1.41, 0.29], [0.47, 1.93, 0.33], [0.32, 2.22, 0.36], [0, 2.36, 0.4]],
        [[0.62, 1.4, -0.08], [0.54, 1.94, -0.05], [0.39, 2.33, -0.07], [0, 2.51, -0.11]],
        [[0.43, 1.38, -0.38], [0.42, 1.9, -0.39], [0.29, 2.27, -0.4], [0, 2.37, -0.48]],
        [[0, 1.35, -0.5], [0, 1.88, -0.55], [0, 2.22, -0.54], [0, 2.32, -0.52]],
      ] : [
        // Round the crown over the skull and flare the cloth out at the shoulders.
        [[0.54, 1.39, 0.27], [0.439, 1.85, 0.31], [0.3, 2.14, 0.35], [0, 2.27, 0.37]],
        [[0.628, 1.38, -0.061], [0.479, 1.78, -0.02], [0.357, 2.204, 0], [0, 2.352, 0.031]],
        [[0.449, 1.352, -0.429], [0.349, 1.746, -0.327], [0.271, 2.112, -0.311], [0, 2.286, -0.242]],
        [[0, 1.268, -0.552], [0, 1.72, -0.447], [0, 2.063, -0.402]],
      ]),
    ]
    for (let i = 1; i < arches.length; i++) {
      const a = arches[i - 1], b = arches[i]
      const tint = new T.Color(i === 2 ? edge : wool)
      for (let j = 0; j < 3; j++) {
        // The last panel closes in a single triangle at the back of the crown.
        const panel = b[j + 1] ? [a[j], b[j], b[j + 1], a[j], b[j + 1], a[j + 1]] : [a[j], b[j], a[j + 1]]
        for (const s of [-1, 1])
          for (const [x, y, z] of panel) {
            pos.push(s * x, y, z)
            colors.push(tint.r, tint.g, tint.b)
          }
      }
    }
  } else if (coolus) {
    // M2: Coolus (Mannheim type): a low, round bronze bowl with a crest knob, a brow
    // band, a broad flat neck guard straight out at the back and small cheek pieces.
    const bronze = 0xb8782f,
      bright = 0xe2a84c
    shape('skullcap', () => new T.SphereGeometry(1, 12, 4, 0, tau, 0, pi / 2),
      0, 1.98, 0, 0.49, 0.43, 0.49, bronze)
    cyl(0, 1.985, 0, 0.5, 0.055, bright, 12)
    box(0, 2.0, 0.47, 0.44, 0.045, 0.05, bright, 0, 0, 0.35)
    box(0, 1.95, -0.52, 0.66, 0.035, 0.3, bronze, 0, 0, -0.22)
    box(0, 1.915, -0.67, 0.66, 0.045, 0.035, bright)
    cyl(0, 2.45, 0, 0.055, 0.12, bright, 8)
    rock(0, 2.53, 0, 0.07, 0.06, 0.07, bright)
    for (const s of [-1, 1]) {
      box(s * 0.405, 1.8, 0.16, 0.045, 0.34, 0.27, bronze, 0, -s * 0.42)
      rock(s * 0.41, 1.84, 0.2, 0.04, 0.04, 0.04, bright)
    }
  } else if (kit.head && kit.head !== 'bare') { // (bare: no hair and no helmet, for gladiator-kit.js)
    const helm = kit.head === 'galea'
    cyl(0, 2.209, 0, 0.54, 0.443, helm ? 0xa6642e : red, 14, 0.78)
    cyl(0, 2.01, 0, 0.567, 0.08, helm ? gold : ivory)
    if (helm) {
      rock(0, 2.39, -0.041, 0.421, 0.113, 0.431, gold)
      for (let j = -4; j <= 4; j++)
        box(
          0,
          2.57 - 0.01 * j * j,
          j * 0.125 - 0.062,
          0.156,
          0.346,
          0.134,
          j % 2 ? wine : red,
          0,
          0,
          -j * 0.157,
        )
      for (const s of [-1, 1]) {
        box(s * 0.381, 1.79, 0.249, 0.114, 0.436, 0.212, 0xc48a41, 0, -s * 0.476)
        rock(s * 0.422, 1.88, 0.277, 0.061, 0.063, 0.072, gold)
      }
    }
  }
  collectHead()
  if (plate) {
    rock(0, 1.397, 0, 0.463, 0.118, 0.384, shroud ? sash : cloth)
    for (const s of [-1, 1]) {
      box(s * 0.218, 1.426, 0, 0.094, 0.091, 0.75, 0x613422)
      box(s * 0.202, 1.364, 0.379, 0.094, 0.213, 0.09, 0x613422, -s * 0.23)
      box(s * 0.176, 1.225, -0.329, 0.094, 0.484, 0.091, 0x613422, -s * 0.23)
    }
    box(0, 1.225, 0.395, 0.444, 0.444, 0.076, 0xf5b74d)
    box(0, 1.225, 0.435, 0.366, 0.366, 0.032, 0xb46b2b)
    if (kit.cape !== 'phalerae') cyl(0, 1.225, 0.463, 0.112, 0.07, 0xeaa446, 8, 0.62, 0, 0, pi / 2)
  }
  if (kit.armour === 'mail') hamata()
  if (kit.armour === 'imperial' || kit.armour === 'bronze') {
    for (const s of [-1, 1])
      rock(s * 0.181, 1.303, 0.27, 0.245, 0.182, 0.247, kit.armour === 'imperial' ? gold : 0xc28339)
    if (kit.armour === 'imperial')
      for (let j = -3; j <= 3; j++)
        box(0.127 * j, 0.69, 0.402 - 0.02 * j * j, 0.102, 0.408, 0.078, j % 2 ? wine : gold)
  }
  const woven = kit.cape === 'sagum' || kit.cape === 'clinker'
  if (woven) {
    // Folded wool sweeps across the collar to a pin on the right shoulder.
    for (const side of [-1, 1]) rock(side * 0.338, 1.467, 0.025, 0.269, 0.157, 0.465, 0x792d77)
    box(0, 1.39, 0.425, 0.71, 0.164, 0.087, 0x983480, 0, 0, 0.13)
    rock(-0.291, 1.408, 0.495, 0.124, 0.124, 0.058, gold)
    rock(-0.291, 1.408, 0.548, 0.063, 0.063, 0.033, 0x912250)
  }
  // Round 13: drill phalerae, bronze discs on a leather harness over the chest.
  if (kit.cape === 'phalerae') {
    const z = plate ? 0.462 : 0.37
    if (!plate) for (const s of [-1, 1]) box(s * 0.16, 1.28, 0.33, 0.05, 0.5, 0.04, 0x5d2621, s * 0.35)
    for (const [x, y] of [[-0.15, 1.36], [0.15, 1.36], [0, 1.22], [-0.13, 1.08], [0.13, 1.08]]) {
      cyl(x, y, z, 0.07, 0.03, gold, 10, 1, 0, 0, pi / 2)
      cyl(x, y, z + 0.015, 0.035, 0.02, 0xc28339, 8, 1, 0, 0, pi / 2)
    }
  }
  if (kit.cape === 'cingulum') {
    cyl(0, 0.937, 0, 0.402, 0.178, 0x5d2621)
    for (let j = -3; j <= 3; j++) {
      box(j * 0.114, 0.933, 0.422 - j * j * 0.018, 0.092, 0.119, 0.061, gold)
      if (Math.abs(j) < 3) {
        box(j * 0.091, 0.689, 0.449 - j * j * 0.012, 0.077, 0.387, 0.065, wood)
        for (let k = 0; k < 3; k++)
          box(j * 0.091, 0.555 + k * 0.127, 0.486 - j * j * 0.012, 0.049, 0.046, 0.028, gold)
      }
    }
  }
  batch(body)
  let head
  if (flex) {
    pos = headPos
    colors = headColors
    for (let i = 1; i < pos.length; i += 3) pos[i] -= 1.52
    head = batch(body, 0, 1.52, 0)
    head.name = 'head'
  }
  if (kit.weapon === 'gladius' || kit.weapon === 'fulmen') {
    // Empty leather scabbard, suspended at the right hip with a brass chape.
    box(0, 0, -0.51, 0.105, 0.177, 1.02, 0x692e22)
    for (const z of [-0.03, -0.24, -0.91, -1.01]) box(0, 0, z, 0.135, 0.196, 0.058, gold)
    const sheath = batch(body, -0.524, 0.97, 0.06)
    sheath.name = 'scabbard'
    if (kit.weapon === 'gladius') {
      sheath.position.set(-0.394, 0.98, -0.052)
      sheath.scale.set(0.81, 0.86, 0.84)
      sheath.rotation.x = -1.35
    } else sheath.rotation.x = -0.72
  }
  let mantle
  if (main && shroud) {
    // A continuous pleated sheet. Split only the lower edge, with torn notches
    // of varying depths between the folds. Heights are measured from the ground.
    const hem = [0.52, 0.462, 0.481, 0.368, 0.324, 0.388, 0.415, 0.289, 0.246, 0.284, 0.386, 0.465, 0.418, 0.543, 0.582]
    const tears = { 2: 0.69, 5: 0.57, 7: 0.45, 10: 0.681, 13: 0.64 }
    const fold = (i, y) => {
      const u = (i - 7) / 7
      const drop = 1.48 - y
      // Tuck the top edge inside the collar even when the hood is unequipped.
      if (drop === 0) return [0.33 * u, 0, 0.143 + 0.082 * u * u]
      const ridge = i % 2 ? 0.016 : -0.018
      return [u * (0.392 + 0.127 * drop) + 0.036 * drop * drop, -drop,
        0.107 * u * u + ridge + 0.032 - 0.142 * drop]
    }
    const wool = new T.Color()
    function panel(a, b, c) {
      pos.push(...a, ...b, ...c)
      for (let i = 0; i < 3; i++) colors.push(wool.r, wool.g, wool.b)
    }
    for (let i = 0; i < hem.length - 1; i++) {
      wool.set(i % 2 ? 0xcddaf0 : 0xadbcd8)
      let left = fold(i, 1.48), right = fold(i + 1, 1.48)
      for (const y of [1.34, 0.79]) {
        const a = fold(i, y), b = fold(i + 1, y)
        panel(left, right, a)
        panel(a, right, b)
        left = a
        right = b
      }
      const a = fold(i, hem[i]), b = fold(i + 1, hem[i + 1])
      const l = tears[i] ? fold(i, tears[i]) : a
      const r = tears[i + 1] ? fold(i + 1, tears[i + 1]) : b
      panel(left, right, l)
      panel(l, right, r)
      if (tears[i]) {
        a[0] += 0.015
        panel(l, r, a)
      }
      if (tears[i + 1]) {
        b[0] -= 0.016
        panel(l, r, b)
      }
    }
    mantle = batch(body, 0, 1.48, -0.41)
  } else if (main && !kit.bare && (!plate || cloak || woven)) { // (bare: nothing on his back, in the water)
    const colour = woven ? (kit.cape === 'clinker' ? 0x321831 : 0x772670) : sash,
      h = woven ? 1.284 : 1.051
    if (own) lucius.cape(draw, colour, gold, h, woven ? { stripe: kit.cape === 'clinker' ? 0xff6413 : 0xba5599, border: gold } : { stripe: 0x549895 })
    else for (let j = -3; j <= 3; j++) {
      const z = 0.011 * j * j
      box(0.121 * j, -h * 0.5, z, 0.13, h, 0.09, colour)
      box(0.121 * j, 0.042 - h, z - 0.01, 0.128, 0.055, 0.094, gold)
      if (j % 2)
        box(0.121 * j, -h * 0.5, z - 0.05, 0.048, h - 0.16, 0.054, woven ? (kit.cape === 'clinker' ? 0xff6413 : 0xba5599) : 0x549895)
    }
    if (woven) {
      if (!own) for (const side of [-1, 1]) box(side * 0.41, -h * 0.5, 0.04, 0.048, h, 0.06, gold)
      box(0, -0.41, -0.11, 0.26, 0.26, 0.044, gold, 0, 0, pi / 4)
      box(0, -0.41, -0.14, 0.14, 0.14, 0.044, wine, 0, 0, pi / 4)
    }
    mantle = batch(body, 0, 1.48, -0.41)
  }
  const limbs = [],
    joints = []
  let weapon, buckler
  for (let s of [-1, 1]) {
    if (own) lucius.upper(draw, skin, cloth, bare)
    else rock(0, -0.125, 0, 0.177, 0.212, 0.201, cloth), cyl(0, -0.247, 0, 0.129, 0.238, skin, 8)
    const arm = flex || kit.bearer === s ? batch(body, s * 0.467, 1.385, 0) : null
    const y = arm ? 0 : -0.345
    const wrap = { gloves: 0x55322a, indigo: 0x313785, prize: gold, linen: ivory }[kit.weapon]
    if (!flex && (id === 'gellia' || (clerk && s < 0))) {
      // Bend the forearms around the basket or tablet.
      cyl(0, y - 0.102, 0.153, 0.115, 0.409, skin, 8, 0.9, 0, 0, -1.03)
      rock(0, y - 0.196, clerk ? 0.293 : 0.382, 0.139, 0.129, 0.148, skin)
    } else if (own && !kit.hands) lucius.fore(draw, y, s, skin, wrap || wood, { fist: wrap })
    else {
      cyl(0, y - 0.114, 0, 0.119, 0.267, skin, 8, 0.96)
      cyl(0, y - 0.171, 0, 0.136, 0.157, kit.hands ? 0x8b492b : wrap || wood, 8)
      if (kit.hands) for (const yy of [-0.245, -0.086]) cyl(0, yy, 0, 0.144, 0.035, gold, 8)
      rock(0, y - 0.296, 0, 0.146, 0.144, 0.151, wrap || skin)
    }
    if (s < 0 && !kit.carry && (levy || id === 'hilarus' || id === 'septimus')) {
      const h = levy ? 2.48 : id === 'hilarus' ? 1.92 : 1.33
      const grip = y - 0.296
      const middle = h / 2 - 0.65
      // Extend just the butt of the sentry's spear down to the sandals.
      const drop = levy ? 0.071 : 0
      cyl(-0.062 - (middle - drop / 2) * 0.126, grip + middle - drop / 2, 0.104, 0.052, h + drop, wood, 7, 1, 0.126)
      const x = -0.062 - (h - 0.65) * 0.126
      if (levy) {
        cyl(x, grip + h - 0.68, 0.104, 0.071, 0.19, 0x646375, 6, 1, 0.126)
        cyl(x - 0.022, grip + h - 0.47, 0.104, 0.117, 0.34, 0xc3cdda, 5, 0, 0.126)
      } else rock(x, grip + h - 0.66, 0.104, 0.09, 0.132, 0.09, 0x603323)
    }
    if (s > 0 && levy) {
      // A coarser cut of the same bowed boards, turned out from the left fist.
      box(0.083, y - 0.27, 0.17, 0.09, 0.11, 0.36, wood, 0, 0.45)
      const start = pos.length
      scutum(0xd59a46, 4)
      rock(0.41, 0, 0, 0.157, 0.185, 0.19, 0xa9b7bf)
      const v = new T.Vector3(), axis = new T.Vector3(0, 1, 0)
      for (let i = start; i < pos.length; i += 3) {
        v.fromArray(pos, i).multiplyScalar(0.88).applyAxisAngle(axis, 0.45 - pi / 2)
        v.x += 0.06
        v.y += y - 0.225
        v.z += 0.115
        v.toArray(pos, i)
      }
    }
    if (s > 0 && id === 'septimus') {
      const lamp = y - 0.636
      box(0.105, lamp + 0.225, 0.065, 0.052, 0.244, 0.05, dark)
      cyl(0.105, lamp, 0.065, 0.158, 0.31, 0xffc54b, 6)
      for (const side of [-1, 1]) {
        cyl(0.105, lamp + side * 0.16, 0.065, 0.19, 0.071, 0x66382b, 6)
        box(0.105 + side * 0.136, lamp, 0.124, 0.046, 0.32, 0.061, dark)
      }
    }
    if (s < 0 && kit.ring === 'lemring') {
      cyl(0, y - 0.313, 0, 0.15, 0.07, 0x494956, 8)
      rock(-0.114, y - 0.314, 0.107, 0.074, 0.098, 0.068, 0x1b1521, -0.56)
    } else if (kit.ring && s < 0) {
      cyl(0, y - 0.313, 0, 0.149, 0.068, gold, 8)
      rock(-0.115, y - 0.313, 0.094, 0.078, 0.076, 0.077, kit.ring === 'eagle' ? 0x235c72 : red)
    }
    if (arm) {
      if (own) draw.ball(0, 0, 0, 0.116, 0.12, 0.122, skin, 8, 4) // his elbow
      else if (flex) rock(0, 0, 0, 0.133, 0.139, 0.132, skin)
      const hand = batch(arm, 0, -0.345, 0)
      joints[limbs.length] = hand
      if (s < 0) weapon = armament(kit.weapon, hand)
      if (s > 0 && kit.shield) buckler = shield(kit.shield, hand)
    }
    limbs.push(arm || batch(body, s * (stout ? 0.534 : 0.43), 1.38, 0))
    cyl(0, -0.155, 0, 0.135, 0.324, skin, 8)
    const thigh = flex ? batch(rig, s * 0.178, 0.66, 0) : null
    const k = flex ? 0 : -0.298
    const sandals = own && !kit.feet && !bare
    if (sandals) lucius.shin(draw, k, skin, dark, wood)
    const shoe = id === 'rex' ? 0xa93229 : id === 'mettius' ? 0x573223 : kit.feet ? wood : skin
    if (!sandals) cyl(0, k - 0.129, 0, 0.122, 0.268, shoe, 8), box(0, k - 0.251, 0.056, 0.257, 0.131, 0.398, shoe), box(0, k - 0.315, 0.061, 0.271, 0.064, 0.415, bare ? skin : dark) // (gladiators: bare feet)
    if (id === 'mettius') cyl(0, k - 0.026, 0, 0.154, 0.106, wood, 8)
    else if (id !== 'rex' && !bare && !sandals)
      for (const z of [0.046, 0.155]) box(0, k - 0.229, z, 0.269, 0.141, 0.055, kit.feet ? trim : wood)
    if (kit.feet) box(0, k - 0.279, 0.211, 0.267, 0.084, 0.129, 0x613427)
    if (kit.legs) {
      cyl(0, k - 0.065, 0, 0.151, 0.269, 0xba7931, 8)
      box(0, k - 0.068, 0.142, 0.074, 0.268, 0.053, gold)
      rock(0, k + 0.039, 0.09, 0.14, 0.144, 0.108, gold)
    }
    if (flex) {
      if (own) draw.ball(0, 0.01, 0.004, 0.128, 0.13, 0.134, skin, 8, 4) // his knee
      else rock(0, 0.017, 0.012, 0.139, 0.133, 0.142, skin)
      joints.push(batch(thigh, 0, -0.298, 0))
    }
    limbs.push(thigh || batch(g, s * 0.178, 0.66, 0))
  }
  // Static portraits and the vaults bake the rig before its first animated frame.
  if (main && weapon && ['pilum', 'gladius', 'pugio'].includes(kit.weapon)) {
    limbs[0].rotation.set(-0.3, 0, -0.19)
    joints[0].rotation.x = -0.42
    weapon.rotation.set(kit.weapon === 'pilum' ? -0.54 : 0.14, -0.22, 0)
  }
  if (main && buckler && kit.shield === 'scutum') {
    limbs[2].rotation.set(-0.52, 0, 0.11)
    joints[2].rotation.x = -0.67
    buckler.quaternion.copy(limbs[2].quaternion).multiply(joints[2].quaternion).invert()
      .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -1.21))
  }
  g.scale.setScalar(main || id === 'arena' ? 1 : 0.92)
  g.traverse((m) => (m.castShadow = false))
  stand(g).userData.figure = true // (somebody, not a building: tools/stream-bake.js leaves him alone)
  return { g, body, head, rig, limbs, joints, weapon, buckler, mantle, held: kit.weapon, main }
}

// Someone more than 42 m away stands still (streetLife, below): there his body, arms and legs are drawn as one piece, in the
// pose he has, instead of five. `aside`: his limbs, put away for so long.
// Draw the first n of these, and send the graphics card those n places only, not the whole list with room for everybody. (All of it in
// every frame was 1.5 MB, some 90 MB a second: when the card's side was busy that piled up in the page, to nearly 3 GB, 26 Dec 2026.)
export function sendUsed(inst, n) {
  inst.count = n
  inst.instanceMatrix.clearUpdateRanges()
  if (!n) return
  inst.instanceMatrix.addUpdateRange(0, n * 16)
  inst.instanceMatrix.needsUpdate = true
}
export const still = { budget: 0 } // how many may still be made in this frame
function whole(a) {
  const g = a.body.parent, list = []
  g.updateWorldMatrix(true, true)
  const back = new T.Matrix4().copy(g.matrixWorld).invert(), to = new T.Matrix4(), turn = new T.Matrix3(), v = new T.Vector3()
  g.traverseVisible((m) => m.isMesh && !m.userData.depthTwin && list.push(m))
  const alike = g.userData.look // (folk-crowd.js: one shape for everybody who looks like him)
  if (alike && ones.has(alike)) return oneOf(ones.get(alike), list[0])
  // (a loaded building's keepers are on the graphics card only: they stay in pieces)
  if (!list.length || list.some((m) => Object.values(m.geometry.attributes).some((q) => !q.getX) || (m.geometry.index && !m.geometry.index.getX) || Array.isArray(m.material) || !m.geometry.attributes.color || !m.geometry.attributes.normal || m.material.map)) return null
  let n = 0, corners = 0
  for (const { geometry: q } of list) (n += q.attributes.position.count), (corners += (q.index || q.attributes.position).count)
  const at = new Float32Array(n * 3), normal = new Int8Array(n * 4), colour = new Uint8Array(n * 4), index = new Uint16Array(corners)
  let o = 0, k = 0
  for (const m of list) {
    const { position: P, normal: N, color: C } = m.geometry.attributes, I = m.geometry.index
    turn.getNormalMatrix(to.multiplyMatrices(back, m.matrixWorld))
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(to).toArray(at, (o + i) * 3)
      v.fromBufferAttribute(N, i).applyMatrix3(turn).normalize()
      const j = (o + i) * 4
      normal[j] = Math.round(v.x * 127), normal[j + 1] = Math.round(v.y * 127), normal[j + 2] = Math.round(v.z * 127)
      colour[j] = Math.round(C.getX(i) * 255), colour[j + 1] = Math.round(C.getY(i) * 255), colour[j + 2] = Math.round(C.getZ(i) * 255)
    }
    for (let i = 0, c = (I || P).count; i < c; i++) index[k++] = o + (I ? I.getX(i) : i)
    o += P.count
  }
  const shape = new T.BufferGeometry(), numbers = (list, size) => new T.InterleavedBufferAttribute(new T.InterleavedBuffer(list, 4), size, 0, true)
  shape.setAttribute('position', new T.BufferAttribute(at, 3))
  shape.setAttribute('normal', numbers(normal, 3))
  shape.setAttribute('color', numbers(colour, 3))
  shape.setIndex(new T.BufferAttribute(index, 1))
  if (alike) ones.set(alike, shape)
  return oneOf(shape, list[0])
}
const ones = new Map()
function oneOf(shape, like) {
  const one = new T.Mesh(shape, rigid)
  one.receiveShadow = like.receiveShadow
  one.matrixAutoUpdate = false
  return one
}
// far: draw him in one piece. One or two a frame are made, the first time they are wanted.
export function inOne(a, far) {
  if (!!a.aside === far) return
  const g = a.body.parent
  if (far) {
    if (a.one === undefined) {
      if (still.budget-- <= 0) return
      a.one = whole(a)
      if (a.one) g.add(a.one)
    }
    if (!a.one) return
    a.aside = g.children.filter((m) => m !== a.one && m.visible)
    for (const m of a.aside) m.visible = false
  } else {
    for (const m of a.aside) m.visible = true
    a.aside = null
  }
  a.one.visible = far
}

// The people of the shops and halls, some six hundred, each dressed by chance: built like the city itself (dense.js).
// Only for plain figures, with no kit and no moving elbows, knees or neck.
// (With looks of their own they come from folk-street.js, by turns; the rest are as they were baked.)
let hallsSet = 0
const local = (id) => (streetOn() && KEEPERS['hall ' + id] ? keeper('hall ' + id, false, hallsSet++, id) : figure(id, false, { old: true }))
// Somebody behind a counter or before it (folk-street.js): the same pieces as a plain figure, in shapes shared with all who look like him.
// (He takes the piece numbers and the chances a plain figure took: the rest of the city stays as it is.)
function keeper(room, guest, n, was) {
  const g = new T.Group(), body = new T.Group(), limbs = []
  freed.push([pieces, (pieces += 5)])
  if (was === 'citizen') for (let i = 0; i < 2; i++) rand()
  for (let i = 0; i < 14; i++) rand()
  g.add(body)
  const mesh = (parent) => { const m = new T.Mesh(nothing, rigid); m.receiveShadow = true; parent.add(m); return m }
  mesh(body)
  for (let i = 0; i < 4; i++) limbs.push(mesh(i % 2 ? g : body))
  dress(g, body, limbs, room, guest, n)
  stand(g).userData.figure = true
  return { g, body, limbs }
}
function dress(g, body, limbs, room, guest, n) {
  const { d, shapes, key } = keeperLook(room, guest, n)
  g.scale.setScalar(d.scale)
  g.userData.look = key
  body.children.find((m) => m.isMesh && !limbs.includes(m)).geometry = shapes[0]
  limbs.forEach((m, i) => { const s = i < 2 ? -1 : 1; m.geometry = shapes[i + 1]; i % 2 ? m.position.set(s * d.leg, 0.66, 0) : m.position.set(s * d.arm, d.shoulder, 0) })
}
// Turf crews reuse a small set of rigs. Clone the hierarchy for independent
// joints, sharing every BufferGeometry and the vertex-colour material.
const crew = new Map()
export function fighter(id, weapon = '') {
  const key = id + ':' + weapon
  if (!crew.has(key)) {
    const a = person(id, false, { weapon }, true)
    a.rig.name = 'skeleton'
    a.body.name = 'body'
    a.limbs.forEach((m, i) => (m.name = 'limb' + i))
    a.joints.forEach((m, i) => (m.name = 'joint' + i))
    crew.set(key, a.g)
  }
  const g = stand(crew.get(key).clone())
  return {
    g,
    rig: g.getObjectByName('skeleton'),
    body: g.getObjectByName('body'),
    head: g.getObjectByName('head'),
    limbs: [0, 1, 2, 3].map((i) => g.getObjectByName('limb' + i)),
    joints: [0, 1, 2, 3].map((i) => g.getObjectByName('joint' + i)),
  }
}
const signs = new Map()
function sign(g, text, x, y, z, width, height, graffiti = false) {
  if (!signs.has(text)) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 104
    const c = canvas.getContext('2d')
    if (!graffiti) {
      c.fillStyle = '#67231c'
      c.fillRect(0, 0, 512, 104)
      c.strokeStyle = '#d69551'
      c.lineWidth = 4
      c.strokeRect(5, 5, 502, 94)
    }
    c.fillStyle = text === 'SATIS' ? '#fff7dc' : graffiti ? '#822419' : '#ffe0a7'
    c.font = graffiti ? 'italic bold 74px Georgia' : 'bold 64px Georgia'
    c.textAlign = 'center'
    c.fillText(text, 256, 76, 490)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    signs.set(text, new T.MeshBasicMaterial({ map, alphaTest: 0.36 }))
  }
  const m = new T.Mesh(plane, signs.get(text))
  m.scale.set(width, height, 1)
  m.position.set(x, y, z)
  g.add(m)
}
function theatre(g, scene, cut, picks) {
  for (let section = 0; section < 9; section++) {
    // The orchestra opens to the east. Each tier is made of individual stone wedges.
    for (let i = 0; i < 26; i++) {
      const r = 12.45 + i,
        h = 0.73 + i * 0.7
      for (let j = section * 6; j < (section + 1) * 6; j++) {
        const a = pi * ((j + 0.5) / 54 - 0.5)
        const x = 4 - r * Math.cos(a),
          z = r * Math.sin(a)
        box(x, h / 2, z, 1.04, h, r * 0.059, j % 9 === 4 ? trim : i % 4 === 0 ? ivory : stone, 0, a)
        if (j % 9 !== 4 && rand() < 0.23) {
          cyl(x, h + 0.46, z, 0.39, 0.9, pick([wine, stone, brick, ivory, 0x367371]), 7, 0.72)
          rock(x, h + 1.16, z, 0.29, 0.32, 0.29, j % 3 ? 0xc57b56 : 0x975032)
          rock(x, h + 1.34, z, 0.316, 0.22, 0.32, j % 4 ? dark : wood)
          for (const side of [-1, 1]) {
            const u = x + side * 0.34 * Math.sin(a),
              v = z + side * 0.34 * Math.cos(a)
            cyl(u, h + 0.61, v, 0.096, 0.44, 0xb26b42, 6)
          }
        }
      }
    }
    for (let i = 0; i <= 24; i++) {
      if (Math.min(8, Math.floor((i * 9) / 24)) !== section) continue
      const a = pi * (i / 24 - 0.5)
      const x = 4 - 37 * Math.cos(a),
        z = 37 * Math.sin(a)
      column(x, z, 18.2, 6, 0.39)
      box(x, 24.35, z, 3, 0.5, 5.1, brick, 0, a)
    }
    if (section === 4) {
      for (let i = -2; i <= 2; i++) column(-31, i * 2, 16.83, 11.77, 0.52)
      box(-32, 29, 0, 10, 0.86, 12, ivory)
      box(-32, 30, 0, 11, 1.2, 13, brick)
    }
    const bank = new T.Group()
    bank.position.copy(g.position)
    scene.add(bank)
    const bowl = batch(bank)
    bowl.geometry.scale(0.57, 0.77, 0.62)
    bowl.name = 'theatre'
    picks.push(bowl)
    bowl.geometry.computeBoundingBox()
    const bounds = bowl.geometry.boundingBox,
      center = bounds.getCenter(new T.Vector3()).add(g.position),
      size = bounds.getSize(new T.Vector3())
    cut.push({
      g: bank,
      k: 'theatre',
      x: center.x,
      z: center.z,
      w: size.x,
      d: size.z,
      h: size.y,
      mesh: bowl,
      shade: spot(scene, center.x, center.z, size.x, size.z),
    })
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = side * (10 + i * 6)
      column(13, z, 0, 12, 0.75)
      box(13, 12, z, 4, 0.7, 6.2, ivory)
      box(13, 12.65, z, 4.5, 0.6, 6.2, brick)
    }
  }
  box(21, 0.85, 0, 9, 1.7, 66, wood)
  box(24, 8, 0, 1, 16, 66, wine)
  for (let i = -7; i <= 7; i++) {
    column(19, i * 4.35, 1.7, 10, 0.59)
    column(20, i * 4.35, 12, 5, 0.36)
  }
  for (const y of [12, 17.3]) box(21, y, 0, 8, 0.62, 67, stone)
  const stage = new T.Group()
  stage.position.copy(g.position)
  scene.add(stage)
  const mesh = batch(stage)
  mesh.geometry.scale(0.57, 0.77, 0.62)
  cut.push({
    g: stage,
    k: 'stage',
    x: g.position.x + 12,
    z: g.position.z,
    w: 12,
    d: 42,
    h: 18,
    mesh,
    shade: spot(scene, g.position.x + 12, g.position.z, 10, 42),
  })
}
let casting = null, stallsSet = 0
const keepers = (shop) => (casting ??= castShops(allShops)).get(shop) ?? 0
// `rooms`: only what is inside (the house round it is drawn by houses-view.js). It is the room's hull: what the lens keeps out of,
// and the numbers the baked pieces go by. What is seen of it is drawn by room-kit.js while he is in it.
function taberna(g, shop, scene, cut, picks, rooms = false) {
  const { x, z, w, d, item } = shop
  const accent = { bread: brick, olives: 0x43775a, fish: 0x236583, herbs: wine }[item]
  const temple = shop.name === 'Temple',
    inn = shop.name === 'Tavern',
    flats = shop.name === 'Insula'
  const tint = accent ?? (temple ? wine : inn ? brick : flats ? 0x37636a : 0x325666)
  const front = new T.Group()
  front.position.copy(g.position)
  front.rotation.y = g.rotation.y
  scene.add(front)
  const base = flats ? 16.16 : 10.16
  const floors = plain(x) > 57 && plain(z) < 42 && !temple ? (flats ? 1 : 2) : 0
  if (!rooms) facade()
  // Street facade, awning and living quarters lift away at the threshold.
  function facade() {
  for (const side of [-1, 1]) {
    column(side * 2.34, d / 2 + 0.3, 0, 4.65, 0.31)
    vase(side * 3.23, 0, d / 2 + 0.56, 0.52)
  }
  box(0, 7.4, 0, w, 5.4, d, stone)
  for (const y of [4.7, 5.1, 10]) box(0, y, 0, w + 0.45, 0.23, d + 0.45, trim)
  for (let i = -2; i <= 2; i++) {
    box(2 * i, 7.55, d / 2, 0.96, 1.9, 0.1, dark)
    box(2 * i, 6.52, d / 2 + 0.11, 1.4, 0.16, 0.5, ivory)
    for (const side of [-1, 1]) box(i * 2 + side * 0.61, 7.55, d / 2 + 0.18, 0.34, 1.92, 0.22, wood)
  }
  // B24: the sides and back were bare plaster. Shuttered windows, a string course and a painted foot all round.
  for (const side of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      box(side * (w / 2 + 0.02), 7.55, i * d * 0.29, 0.1, 1.7, 0.9, dark)
      box(side * (w / 2 + 0.1), 6.6, i * d * 0.29, 0.34, 0.16, 1.3, ivory)
      box(side * (w / 2 + 0.1), 7.55, i * d * 0.29 + (i || 1) * 0.62, 0.16, 1.74, 0.34, wood)
    }
    box(side * w * 0.27, 7.55, -d / 2 - 0.02, 0.96, 1.7, 0.1, dark)
    box(side * w * 0.27, 6.6, -d / 2 - 0.1, 1.4, 0.16, 0.34, ivory)
    for (const j of [-1, 1]) box(side * w * 0.27 + j * 0.62, 7.55, -d / 2 - 0.1, 0.34, 1.74, 0.16, wood)
  }
  if (temple) {
    for (const side of [-1, 1]) {
      column(side * 2.65, d / 2 + 0.81, 0, 9.4, 0.42)
      box(side * w * 0.25, 10.96, d / 2 + 0.77, w * 0.58, 0.38, 1, ivory, -side * 0.36)
    }
    box(0, 9.66, d / 2 + 0.75, w + 1, 0.56, 1.38, ivory)
    cyl(0, 10.76, d / 2 + 0.69, 0.68, 0.21, gold, 12, 1, 0, 0, pi / 2)
  } else if (flats) {
    box(0, 13, 0, w, 6, d, 0xe6ae78)
    for (let j = -2; j <= 2; j++) box(j * 1.63, 13, d / 2, 0.82, 1.8, 0.15, wood)
    box(0, 11.86, d / 2 + 0.68, w, 0.2, 1.65, wood)
    for (let i = 0; i < 13; i++) box(((i - 6) * w) / 13, 12.44, d / 2 + 1.42, 0.1, 1.17, 0.16, wood)
    box(0, 13, d / 2 + 1.42, w, 0.12, 0.16, wood)
  } else if (!item && !inn) {
    for (const side of [-1, 1]) flag(front, side * 3.1, 6.92, d / 2 + 0.53, 1.7, 3.25)
  } else
    for (let j = -4; j <= 4; j++) {
      const color = j % 2 ? ivory : tint
      box(j * 0.69, 4.33, d / 2 + 0.95, 0.7, 0.14, 2, color, 0, 0, 0.24)
      box(j * 0.69, 3.88, d / 2 + 1.91, 0.7, 0.52, 0.12, color)
    }
  sign(front, { INSVLA: 'FELICVLA', DOMVS: 'SALVE LVCRVM', AEDES: 'LARIBVS SACR' }[shop.sign] || shop.sign, 0, 5.81, d / 2 + 0.26, 4.6, 1.03)
  if (flats || inn || shop.item === 'herbs') {
    const lineY = flats ? 11.28 : 8.14
    for (let j = -3; j <= 3; j++) {
      const y = lineY + 0.048 * j * j
      box(j, y, d / 2 + 1.76, 1.05, 0.044, 0.05, wood, j * 0.09)
      if (j % 2) {
        const dye = j === -3 ? ivory : j === 1 ? wine : j === 3 ? 0xe29934 : 0x3c888b
        box(j, y - 0.67, d / 2 + 1.76, 0.97, 1.34, 0.064, dye, 0, 0, 0.07 * j)
        box(j, y - 1.17, d / 2 + 1.8, 0.99, 0.12, 0.12, trim, 0, 0, 0.07 * j)
      }
    }
  }
  for (let level = 0; level < floors; level++) {
    const h = base + level * 3.86
    box(0, h + 1.9, 0.36, w + 0.48, 3.87, d + 0.74, level ? 0xc08662 : 0xad6544)
    box(0, h + 0.16, 0.87, w + 0.82, 0.32, d + 1.9, wood)
    for (let j = -2; j <= 2; j++) {
      box(j * 1.85, h + 1.89, d / 2 + 0.77, 0.9, 1.64, 0.14, dark)
      box(j * 1.85, h + 1.12, d / 2 + 0.92, 1.24, 0.13, 0.52, trim)
    }
  }
  roof(w + 1, d + 2, base + floors * 3.86)
  const outside = batch(front)
  outside.userData.shop = shop
  picks.push(outside)
  }
  // The shop's inhabited floor has its own ceiling and door jambs.
  for (const side of [-1, 1]) {
    const from = (shop.bay || 0) + side * 2, to = (side * w) / 2, u = shop.bay ? (from + to) / 2 : side * (w / 4 + 1), wide = shop.bay ? Math.max(0.05, Math.abs(to - from)) : w / 2 - 2
    box(u, 2.35, d / 2, wide, 4.7, 0.62, stone)
    box(u, 0.65, d / 2, wide, 1.3, 0.66, tint)
  }
  box(0, 4.75, 0, w, 0.24, d, stone)
  for (let i = -1; i <= 1; i++) box(0, 4.55, i * d * 0.34, w, 0.25, 0.24, wood)
  const mesh = batch(front)
  mesh.userData.shop = shop
  picks.push(mesh)
  const yaw = shop.yaw || 0
  cut.push({
    g: front,
    k: 'taberna',
    mesh,
    door: true,
    x,
    z,
    w,
    d,
    yaw,
    h: base + 3 + floors * 3.86,
    shade: rooms ? { visible: true } : spot(scene, x + Math.sin(yaw) * (d / 2), z + Math.cos(yaw) * (d / 2), w, 1, yaw),
  })
  for (const side of [-1, 1]) {
    box((side * w) / 2, 2.4, 0, 0.48, 4.8, d, stone)
    box((side * w) / 2, 0.84, 0, 0.54, 1.68, d, tint)
  }
  box(0, 2.4, -d / 2, w, 4.8, 0.6, tint)
  box(0, 0.02, 0, w, 0.093, d, ivory)
  if (!item) {
    for (let j = -3; j <= 3; j++) box(j, 0.083, 1, 0.55, 0.03, 0.55, tint, 0, pi / 4)
    if (temple) {
      for (const side of [-1, 1]) {
        column(side * 3, -2.92, 0, 4.4, 0.37)
        vase(side * 2.4, 0, -2.54, 0.56)
      }
      box(0, 0.68, -2.95, 2.4, 1.36, 1.45, stone)
      box(0, 1.4, -2.95, 2.7, 0.2, 1.72, gold)
      statue(0, 1.5, -2.95, 2.5, ivory) // the god of the house, not a pawn
    } else {
      for (const side of [-1, 1]) {
        box(side * 2.54, 0.46, -2.95, 2.64, 0.92, 1.48, wood)
        box(side * 2.54, 0.98, -2.95, 2.79, 0.22, 1.58, inn ? trim : flats ? ivory : wine)
        if (inn) for (let j = -1; j < 2; j++) vase(side * 2.54 + j * 0.79, 1.1, -2.95, 0.31)
        else rock(side * 3.4, 1.19, -2.95, 0.54, 0.31, 0.66, stone)
      }
      if (!flats && !inn) {
        box(0, 0.13, -3, 1.94, 0.25, 1.7, trim)
        box(0, 0.26, -3, 1.7, 0.04, 1.46, 0x37a6a6)
      }
    }
  } else {
    box(0, 0.62, -2.8, w - 1, 1.24, 1.5, tint)
    box(0, 1.25, -2.8, w - 0.84, 0.23, 1.68, stone)
    for (let j = -4; j <= 4; j++) {
      if (item === 'bread') rock(j, 1.55, -2.62, 0.47, 0.23, 0.42, 0xdf9447)
      else if (item === 'fish') rock(j, 1.49, -2.71, 0.32, 0.16, 0.57, 0x78a5ad, 0, 0.35)
      else vase(j, 1.36, -2.7, 0.36, j % 2 ? brick : trim)
      box(j, 0.077, 1, 0.51, 0.012, 0.51, tint, 0, pi / 4)
    }
  }
  if (item === 'bread') {
    box(2.1, 1.69, -4.1, 2.6, 3.1, 1.2, brick)
    rock(2.1, 1.92, -3.45, 0.81, 0.89, 0.23, dark)
    for (let i = 0; i < 4; i++)
      rock(1.66 + i * 0.29, 1.67, -3.19, 0.18, 0.23 + i * 0.061, 0.22, i % 2 ? gold : red)
  }
  if (inn || flats || (!item && !temple)) {
    for (const x of [-3.4, 3.4]) {
      cyl(x, 0.41, 0.52, 0.51, 0.8, wood)
      cyl(x, 0.87, 0.52, 0.85, 0.15, trim)
      vase(x, 0.96, 0.52, 0.26, brick)
      box(x - 0.36, 0.975, 0.75, 0.39, 0.06, 0.36, ivory)
    }
  }
  const rear = batch(g)
  sign(g, shop.sign, 0, 3.66, -d / 2 + 0.35, 3.65, 0.84)
  const was = temple ? 'priest' : inn ? 'vendor' : flats ? 'fuller' : item ? 'citizen' : 'eques'
  const clerk = streetOn() && !temple ? keeper(shop.name, false, keepers(shop), was) : local(was)
  clerk.g.position.set(item ? -2.15 : 1.42, item ? 0.26 : 0.06, item ? -3.88 : -1.45)
  clerk.g.rotation.y = 0.46
  g.add(clerk.g)
  clerk.g.position.y = item ? 0.7 : 0.09
  clerk.g.position.z = item ? -3.46 : -1.72
  workers.push({ a: clerk, x, z, job: shop.name })
  // Body and limb nodes are addressed by name when cloning the template.
  clerk.body.name = 'torso'
  clerk.limbs.forEach((l, i) => (l.name = 'hand' + i))
  clerk.g.userData.person = shop.name
  if (inn || flats) {
    const guest = streetOn() ? keeper(shop.name, true, keepers(shop), inn ? 'veteran' : 'citizen') : local(inn ? 'veteran' : 'citizen')
    guest.g.position.set(-2.36, 0.08, 0.64)
    guest.g.rotation.y = -1.63
    g.add(guest.g)
    // (Known as somebody, and by his parts, like the keeper: his doubles used to be left out, stiff and with no ground under them.)
    guest.body.name = 'torso'
    guest.limbs.forEach((l, i) => (l.name = 'hand' + i))
    guest.g.userData.person = 'guest'
    workers.push({ a: guest, x, z, job: 'guest' })
  }
  if ((flats || inn) && !rooms) {
    sign(front, 'SATIS', -3, 2.12, d / 2 + 0.35, 1.51, 0.61, true)
    chalk.push(front.children.at(-1))
  }
  rear.userData.shop = shop
  picks.push(rear)
  cut.push({ g, k: 'taberna', x, z, w, d, yaw, h: 5, mesh: rear, shade: rooms ? { visible: true } : spot(scene, x, z, w, d, yaw), shell: true })
}
// Bronze dedicants, painted cult statues and gilded figures against the sky.
let statues = 0
function statue(x, y, z, h, c = 0x458171) {
  const n = h / 4
  const bead = (a, b, d, w, l, r, t, roll = 0) =>
    rock(x + a * n, y + b * n, z + d * n, w * n, l * n, r * n, t, roll)
  const slab = (a, b, d, w, l, r, t, roll = 0) =>
    box(x + a * n, y + b * n, z + d * n, w * n, l * n, r * n, t, roll)
  slab(0, 0.11, 0, 1.65, 0.22, 1.18, trim)
  slab(0, 0.25, 0, 1.35, 0.13, 1.09, gold)
  cyl(x, y + 1.04 * n, z, 0.64 * n, 1.47 * n, c, 9, 0.66)
  for (let i = -2; i <= 2; i++) slab(i * 0.197, 1, 0.51, 0.074, 1.22, 0.09, i ? c : gold, i * 0.059)
  bead(0, 2.17, 0, 0.64, 0.78, 0.44, c)
  slab(0, 2.22, 0.41, 1.26, 0.22, 0.15, c === gold ? red : gold, 0.66)
  bead(0, 3.23, 0, 0.38, 0.53, 0.37, c)
  bead(0, 3.58, -0.04, 0.46, 0.32, 0.405, c)
  slab(0, 3.49, 0.12, 0.84, 0.1, 0.67, gold)
  bead(0, 3.19, 0.37, 0.08, 0.12, 0.1, c)
  // B22: the same spear-carrier stood everywhere. Four poses, in turn round the city.
  // The great cult statues are gods, never a small winged Victory.
  const pose = h >= 4.5 ? [0, 3, 1][statues++ % 3] : statues++ % 4
  if (pose === 1) {
    // An orator in a toga: one arm raised, a scroll in the other hand.
    bead(0.8, 2.75, 0.1, 0.2, 0.6, 0.2, c, -0.75)
    bead(1.12, 3.25, 0.16, 0.15, 0.3, 0.15, c, -0.4)
    bead(-0.76, 2.2, 0.1, 0.22, 0.55, 0.22, c, -0.35)
    slab(-0.86, 1.78, 0.42, 0.14, 0.5, 0.14, gold, 0.5)
    slab(-0.2, 1.7, 0.4, 0.24, 1.9, 0.18, c, -0.45)
    return
  }
  if (pose === 2) {
    // Victory: two folded wings that rise behind the shoulders, and a wreath held out in one hand.
    for (const side of [-1, 1]) {
      bead(side * 0.62, 2.7, -0.42, 0.34, 0.95, 0.16, c, -side * 0.32)
      bead(side * 0.8, 2.15, -0.46, 0.28, 1.15, 0.13, c, -side * 0.12)
      bead(side * 0.6, 3.3, -0.4, 0.24, 0.4, 0.13, gold, -side * 0.5)
    }
    bead(-0.72, 2.2, 0.1, 0.2, 0.55, 0.2, c, -0.35)
    bead(0.78, 2.62, 0.16, 0.2, 0.55, 0.2, c, -0.8)
    for (let i = 0; i < 10; i++) bead(1.12 + Math.cos(i * 0.628) * 0.27, 3.12 + Math.sin(i * 0.628) * 0.27, 0.22, 0.13, 0.13, 0.1, gold)
    return
  }
  if (pose === 3) {
    // A god at ease: a cloak over the shoulder, a bowl in one hand, a short sceptre in the other.
    bead(0.74, 2.2, 0.08, 0.22, 0.58, 0.22, c, 0.5)
    slab(0.98, 1.72, 0.3, 0.08, 1.25, 0.08, gold, 0.2)
    bead(-0.74, 2.24, 0.1, 0.22, 0.5, 0.22, c, -0.55)
    bead(-0.96, 1.94, 0.42, 0.28, 0.1, 0.28, gold)
    slab(-0.42, 1.9, -0.3, 0.7, 2.1, 0.16, c === gold ? red : gold, 0.12)
    return
  }
  for (const side of [-1, 1]) {
    bead(side * 0.73, 2.32, 0, 0.23, 0.56, 0.22, c, side * 0.61)
    bead(side * 0.98, side > 0 ? 2.75 : 1.81, 0.06, 0.18, 0.54, 0.19, c, -0.21)
  }
  slab(1.08, 2.03, 0.08, 0.06, 3.71, 0.06, gold)
  bead(1.08, 3.93, 0.08, 0.135, 0.27, 0.135, gold)
}
// One repeating tile, mapped to the processional pavement. Keep the
// compass inlays and border strips above it and the floor collider below.
function sectile(g, kind, d) {
  const map = surface((ctx, n) => {
    ctx.fillStyle = '#f6dbad'
    ctx.fillRect(0, 0, n, n)
    ctx.translate(n / 2, n / 2)
    const band = (r, color, sides, angle = 0) => {
      ctx.beginPath()
      for (let i = 0; i < sides; i++) {
        const a = (i * 2 * pi) / sides + angle
        ctx.lineTo(r * Math.cos(a), r * Math.sin(a))
      }
      ctx.closePath()
      ctx.fillStyle = color
      ctx.fill()
      ctx.strokeStyle = '#bf915d'
      ctx.lineWidth = 1.8
      ctx.stroke()
    }
    const dark = kind === 'caracalla' ? '#742936' : '#1c4b65'
    band(126, dark, 4)
    band(115, '#e8b061', 4)
    band(105, '#fff0c8', 4)
    band(76, '#306769', 8, pi / 8)
    band(60, '#fbdf9c', 8, pi / 8)
    band(49, dark, 4, pi / 4)
    band(31, '#ffe4ac', 4)
    for (const x of [-128, 128])
      for (const y of [-128, 128]) {
        ctx.save()
        ctx.translate(x, y)
        band(77, dark, 8, pi / 8)
        band(70, '#edbc79', 8, pi / 8)
        band(61, '#fff4da', 8, pi / 8)
        band(48, '#b3583a', 8, pi / 8)
        band(31, '#fad284', 4)
        ctx.restore()
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(7, Math.round(d / 3.4))
  map.anisotropy = 4
  const pavement = new T.Mesh(
    new T.PlaneGeometry(24, d, 8, 52),
    new T.MeshStandardMaterial({ map, roughness: 0.8 }),
  )
  pavement.rotation.x = -pi / 2
  pavement.position.y = 0.061
  pavement.receiveShadow = true
  g.add(pavement)
}
// The stone base under one (not a numbered piece: nothing of it is baked).
function base(scene, o) {
  const { position, colour } = drawBases(basesOf(o, elevation, rockBefore))
  if (!position.length) return
  const g = new T.BufferGeometry(), c = new T.Color(), rgb = new Float32Array(position.length)
  colour.forEach((hex, i) => c.set(hex).toArray(rgb, 3 * i))
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('color', new T.BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  packGeometry(g)
  const m = new T.Mesh(g, rigid)
  m.name = 'base'
  m.receiveShadow = true
  scene.add(m)
}
function monument(scene, o, cut, picks) {
  const { x, z, w, d, style, yaw, kind } = o
  const [draw, W, D] = pattern(o)
  const stretch = Math.min(1.22, Math.max(0.77, Math.sqrt((w * d) / (W * D))))
  const kit = {
    kind,
    wedge,
    box,
    cyl,
    rock,
    statue,
    stone,
    ivory,
    trim,
    shadow,
    brick,
    red,
    wine,
    gold,
    wood,
    dark,
    leaf,
    grow: hallOf(kind) ? () => {} : grow, // (no trees on a roof that is only seen from inside: kit-bigbaths.js)
    block: () => {},
  }
  bench.share(sunless(x, z, Math.hypot(w, d)))
  apart()
  const kitted = kitOf({ id: kind }) // (as in votives: the old drawing takes its turns, a kit draws the building)
  if (kitted) ask(kitted, { id: kind, plan: o, x, z, yaw, scale: 1, w, d, h: o.h })
  for (const door of [false, true]) {
    const g = new T.Group()
    g.position.set(x, 0.09, z)
    g.rotation.y = yaw
    scene.add(g)
    const was = muted
    if (kitted) mute = true
    draw(kit, style, W, D, door)
    if (door) together()
    if (kitted) {
      mute = false
      if (muted > was) pieces++
    }
    if (grow) rootIn({ x, y: 0.09, z, yaw }, [w / W, stretch, d / D], true)
    if (kitted && !door) keepers(g)
    if (kitted || !placed()) continue
    const mesh = batch(g, 0, 0, 0, PLAN ? levelled : material)
    if (PLAN) mesh.customDepthMaterial = levelShadow
    if (door) mesh.castShadow = false
    mesh.geometry.scale(w / W, stretch, d / D)
    mesh.geometry.computeBoundingBox()
    mesh.name = kind
    mesh.userData.hall = o
    picks.push(mesh)
    const r = Math.abs(Math.cos(yaw)),
      t = Math.abs(Math.sin(yaw))
    cut.push({
      x,
      z,
      g,
      k: kind,
      w: w * r + d * t,
      d: d * r + w * t,
      h: mesh.geometry.boundingBox.max.y,
      mesh,
      door,
      shell: !door,
      plan: o,
      shade: spot(scene, x, z, w * 0.85, d * 0.85),
    })
    bigHall(kind, cut.at(-1)) // (five of the great baths: this is drawn only while he is in there, kit-bigbaths.js the outside)
    if (!door) {
      if (style === 'diocletian' || style === 'caracalla') sectile(g, style, d)
      keepers(g)
    }
  }
  // Who works there.
  function keepers(g) {
    for (const side of [-1, 1])
      for (let i = 0; i < (w > 55 ? 4 : 1); i++) {
        const arena = style === 'colosseum'
        const u = side * (arena ? 10 + i * 2 : 2.5 + (i % 2) * 1.75),
          v = arena
            ? [-13, -10, 6, 9][i]
            : style === 'pantheon' || style === 'temple'
              ? -d * (0.088 + i * 0.06)
              : d * (0.18 - i * 0.1)
        const q = globalPoint(o, u, v)
        if (!walkable(q.x, q.z)) continue
        const job = arena
          ? i === 0
            ? 'soldier'
            : 'arena'
          : ['scribe', 'citizen', 'eques', 'vendor', 'vestal'][Math.abs(x + side + i) % 5]
        const a = local(job)
        a.g.position.set(u, 0.23, v)
        a.g.rotation.y = -side * (1.18 + 0.17 * i)
        g.add(a.g)
        workers.push({ a, x, z, job })
      }
  }
}
// A gate of the old (Servian) circuit that no street runs through stands on the wall's own line.
const oldLine = segments([servian])
function oldGate(x, z) {
  let best = null
  for (const q of oldLine) {
    const t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz)),
      px = q.x + q.dx * t,
      pz = q.z + q.dz * t,
      d = Math.hypot(x - px, z - pz)
    if (d < 16 && (!best || d < best.d)) best = { d, x: px, z: pz, yaw: Math.atan2(-q.dz, q.dx), scale: 1 }
  }
  if (best) for (const s of [-1, 1]) blockProp(best.x + Math.cos(best.yaw) * s * 3.5, best.z - Math.sin(best.yaw) * s * 3.5, 2.2, 2.6, best.yaw)
  return best
}
// What still stands of that wall on each side of the gate: full height at the pier, broken away along its line.
function oldWall(scene, cut, gate) {
  const s = gate.scale,
    lx = Math.cos(gate.yaw),
    lz = -Math.sin(gate.yaw)
  // Follow the plan's own line outwards from the gate, both ways.
  const pts = []
  oldLine.forEach((q) => {
    for (let t = 0; t < q.l; t += 2.4) pts.push([q.x + q.dx * t, q.z + q.dz * t, Math.atan2(-q.dz, q.dx)])
  })
  const spots = []
  for (const [x, z, yaw] of pts) {
    const d = Math.hypot(x - gate.x, z - gate.z)
    if (d < 5.6 * s || d > 22 * s + 4) continue
    if (roadwayAt(x, z) || nearStreet(x, z, 1.5) || !freeLot(x, z, 3, 3) || !walkable(Math.round(x), Math.round(z)) || compita.some((q) => Math.hypot(q.at.x - x, q.at.z - z) < 5)) continue
    const f = 1 - (d - 5 * s) / (18 * s + 4),
      n = Math.abs(Math.round(x * 3 + z * 7)) % 4
    const h = Math.max(0.5, 5.6 * f * (0.72 + n * 0.12))
    if (f < 0.3 && n === 1) continue
    if (!scene) { // (a kit draws them: where, how high, and closed ground as before)
      pieces++
      blockProp(x, z, 2.4, 1.8, yaw)
      spots.push({ x, z, yaw, h, n, f })
      continue
    }
    const g = new T.Group()
    g.position.set(x, 0, z)
    g.rotation.y = yaw
    box(0, h / 2, 0, 2.6, h, 2.2, [0xb8aa86, 0xaea07c, 0xc0b390, 0xa89a78][n])
    if (n % 2) box(0.5, h + 0.25, 0.1, 1.2, 0.5, 1.7, 0xb3a583)
    else rock(1.1, 0.25, 1.6, 0.6, 0.45, 0.5, 0xa89a78)
    const mesh = ashlar(batch(g))
    scene.add(g)
    blockProp(x, z, 2.4, 1.8, yaw)
    cut.push({ g, mesh, x, z, w: 2.6, d: 2.2, yaw, h, k: 'wall', shade: spot(scene, x, z, 3.2, 3, yaw) })
  }
  return spots
}
// A boundary stone: a rough foot, a dressed slab with a round head, two lines cut in its face.
function boundary() {
  const pale = 0xcfc3a4
  rock(0, 0.1, 0, 0.55, 0.2, 0.42, 0xa89a78)
  box(0, 0.75, 0, 0.62, 1.4, 0.3, pale)
  cyl(0, 1.45, 0, 0.31, 0.3, pale, 12, 1, 0, 0, pi / 2)
  for (const y of [0.95, 1.15]) box(0, y, 0.152, 0.4, 0.05, 0.02, 0x8f8468)
}
function votives(scene, picks, cut) {
  for (const mark of shrines) {
    if (mark.gone && ++statues) continue // (its statue's turn still counts, as below)
    // On the bigger map a statue steps aside for the streets and stairs that the plan has put there.
    if (PLAN && !mark.landmark && !mark.stands && !mark.own && !/Arcus|Porta |Septizodium/.test(mark.name)) {
      const fits = (x, z) => !nearStreet(x, z, 1.8) && even(x, z, 6, 6, 0.3) && [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([a, b]) => walkable(Math.round(x + a), Math.round(z + b)))
      for (let k = 0; k < 700 && !fits(mark.x, mark.z); k++) {
        const r = Math.sqrt(k) * 1.1, x = mark.x0 ?? (mark.x0 = mark.x), z = mark.z0 ?? (mark.z0 = mark.z)
        if (fits(x + r * Math.cos(k * 2.4), z + r * Math.sin(k * 2.4))) Object.assign(mark, { x: Math.round(x + r * Math.cos(k * 2.4)), z: Math.round(z + r * Math.sin(k * 2.4)) })
      }
    }
    const thing = things.get(mark.id)
    if (thing) Object.assign(mark, { x: thing.x, z: thing.z })
    if (mark.stands && !thing && ++statues) continue // (nothing here: the place has enough, or no room)
    const { x, z, name, id } = mark
    if (mark.landmark && ++statues) continue // (its statue's turn still counts, so the others keep their poses) its building stands there (landmark-view.js)
    const g = new T.Group()
    g.position.set(x, 0, z)
    const arch = /Arcus|Porta |Septizodium/.test(name)
    // 20 Dec (Cameron): an arch on a road straddles it exactly: centred on the line, square to it, and scaled so
    // the opening (4.6 m) is wider than the road with its footways.
    const porta = (PLAN ? /(^|· )Porta / : /^Porta /).test(name) // (two of them have their number on the plan first)
    const road = arch && (archSites.get(id) || (porta && oldGate(x, z)))
    if (PLAN && arch && !road) closeUnder(mark, { x, z, yaw: mark.own?.yaw || 0, scale: 1 })
    if (road) {
      g.position.set(road.x, 0, road.z)
      g.rotation.y = road.yaw
      g.scale.setScalar(road.scale)
    }
    else if (mark.own) g.rotation.y = mark.own.yaw
    const col = name.includes('Colossus')
    const metal = name.length % 3 ? 0x3b8071 : gold
    // A kit draws it (kit-view.js): the old drawing still takes its turns (statues' poses, numbered pieces), so nothing after it changes.
    const kitted = kitOf(thing ? { id, thing: thing.kind } : mark)
    if (kitted) mute = true
    if (thing) {
      statues++ // (as above)
      g.rotation.y = thing.yaw
      if (thing.kind === 'shrine') drawShrine({ ...kit, ...kit.colours }, 'lares')
      else if (thing.kind === 'fountain') fountain(), g.scale.setScalar(STREET_FOUNTAIN)
      else boundary()
    } else if (porta) {
      // A plain gate of the old city: two tufa piers, one round arch, a walk above (not a gilded triumphal arch).
      const tufa = 0xb8aa86, cap = 0xcfc3a4
      for (const side of [-1, 1]) {
        box(side * 3.5, 3.6, 0, 2.4, 7.2, 3, tufa)
        box(side * 3.5, 0.35, 0, 2.6, 0.7, 3.3, 0xa89a78)
        box(side * 2.42, 4.32, 0, 0.3, 0.3, 3.2, cap)
        for (let i = 0; i < 4; i++) {
          const a = (i + 0.5) * 0.39
          box(side * 2.72 * Math.cos(a), 4.4 + 2.72 * Math.sin(a), 0, 0.92, 1.12, 3.1, i % 2 ? cap : 0xc3b692, side * (a - pi / 2) + (side > 0 ? 0 : 0))
        }
      }
      box(0, 7.35, 0, 0.7, 0.8, 3.2, cap)
      box(0, 8, 0, 9.6, 1.1, 3, tufa)
      box(0, 8.65, 0, 9.9, 0.25, 3.3, cap)
      for (let i = -3; i <= 3; i++) box(i * 1.45, 9.15, 0, 0.85, 0.8, 2.6, 0xc3b692)
    } else if (arch) {
      for (const side of [-1, 1]) {
        box(side * 3.3, 3, 0, 2, 6, 2.6, brick)
        for (const j of [-0.6, 0.6]) cyl(side * 3.3 + j, 3, 1.35, 0.23, 6, ivory)
        for (const h of [0.35, 5.9]) box(side * 3.3, h, 0, 2.4, 0.6, 3, trim)
      }
      box(0, 7, 0, 9, 2, 3, stone)
      // B6: a framed panel of plain stone (it was an empty red plaque).
      for (const s of [-1, 1]) {
        box(0, 7.05, s * 1.5, 6.3, 1.3, 0.1, trim)
        box(0, 7.05, s * 1.55, 5.9, 0.95, 0.1, ivory)
      }
      box(0, 8.2, 0, 9.5, 0.45, 3.3, gold)
      statue(0, 8.4, 0, 3.8, metal)
    } else if (name.includes('Sepulcrum Cestii')) {
      cyl(0, 7, 0, 9, 14, ivory, 4, 0.015, 0, 0.785)
      box(0, 0.4, 0, 13, 0.8, 13, stone)
    } else if (/Columna/.test(name)) {
      box(0, 1, 0, 4, 2, 4, trim)
      cyl(0, 10, 0, 1.13, 16, ivory, 16, 0.85)
      for (let j = 0; j < 16; j++) cyl(0, 2 + j, 0, 1.2 - j * 0.01, 0.19, gold, 16, 1, 0.15)
      cyl(0, 18, 0, 1.78, 0.7, gold)
      statue(0, 18.35, 0, 3, metal)
    } else if (/Templum |Bona Dea|Fortis Fortunae|Hercules Custos|Sacellum/.test(name)) {
      box(0, 0.19, 0, 9, 0.38, 8, stone)
      box(0, 3.12, -3, 8, 5.52, 0.43, wine)
      box(0, 3.36, -2.72, 5, 4.71, 0.23, 0x146475)
      for (const a of [-3.6, -2.1, 2.1, 3.6]) {
        cyl(a, 3.1, 3, 0.33, 5.55, ivory)
        cyl(a, 5.67, 3, 0.47, 0.5, gold)
      }
      box(0, 6, 0, 9, 0.65, 8, red)
      box(0, 6.42, 0, 9.45, 0.21, 8.5, gold)
      for (const s of [-1, 1]) box(2.3 * s, 7.28, 0, 5.2, 0.46, 9, brick, -s * 0.34)
      statue(0, 0.39, 0, 4.65, metal)
    } else if (/Fons|Nymphaeum|Thermae|Castellum|Cloaca|Meta Sudans/.test(name)) {
      cyl(0, 0.44, 0, 4, 0.88, trim, 12)
      cyl(0, 0.9, 0, 3.55, 0.12, 0x339ba7, 12)
      cyl(0, 1.21, 0, 1.23, 1.04, stone)
      statue(0, 1.73, 0, 3.86, metal)
      for (let j = 0; j < 6; j++)
        cyl(2.35 * Math.cos(j * 1.047), 1.62, 2.35 * Math.sin(j * 1.047), 0.13, 1.4, 0xa5ebe0, 6, 0.25, 0.34, -j * 1.047)
    } else {
      const high = name.includes('Obeliscus')
      box(0, 0.42, 0, 2, 0.84, 1.68, brick)
      box(0, 0.91, 0, 2.28, 0.19, 1.91, trim)
      if (high) obelisk(cyl, 0, 1.005, 0, 18, 0xc06943, gold)
      else statue(0, 1, 0, col ? 16 : 3.8, metal)
    }
    if (kitted) {
      mute = false
      passed()
      ask(kitted, { mark, id, ...(thing && { thing: thing.kind }), x: g.position.x, z: g.position.z, yaw: g.rotation.y, scale: g.scale.x, road, stubs: porta && road ? oldWall(null, null, road) : [] })
      continue
    }
    const m = porta ? ashlar(batch(g)) : batch(g)
    m.name = id
    m.userData.mark = mark
    if (porta && road) oldWall(scene, cut, road)
    picks.push(m)
    m.geometry.computeBoundingBox()
    const { max } = m.geometry.boundingBox
    // An arch stands where archSite put it, not at the plan's dot, and throws a small shadow under each pier.
    const s = road ? road.scale : g.scale.x,
      at = g.position
    if (road) for (const side of [-1, 1]) spot(scene, at.x + Math.cos(road.yaw) * side * 3.3 * s, at.z - Math.sin(road.yaw) * side * 3.3 * s, 3.4 * s, 4 * s, road.yaw)
    cut.push({
      g,
      mesh: m,
      k: id,
      x: at.x,
      z: at.z,
      w: max.x * 2 * s,
      d: max.z * 2 * s,
      ...((road || thing) && { yaw: (road || thing).yaw }),
      h: max.y * s,
      shade: spot(scene, x, z, road ? WIDEST * 2 : 4, 3),
    })
    scene.add(g)
  }
}
// The nave runs east-west. Two ranks carry the galleries and an open
// truss above each bay. Keep the centre bay clear opposite the doorway.
function basilica(w, d) {
  const blue = 0x174056,
    jade = 0x21736e
  const bays = [-15, -10, -5, -2.5, 2.5, 5, 10, 15]
  for (const side of [-1, 1]) {
    const z = side * 4.7
    for (const x of bays) {
      column(x, z, 0.09, 7, 0.52)
      cyl(x, 0.87, z, 0.56, 1.13, jade)
      cyl(x, 1.47, z, 0.57, 0.13, gold)
      column(x, z, 8.55, 6.3, 0.39)
      cyl(x, 8.89, z, 0.52, 0.33, gold)
      if (side < 0) continue
      for (const s of [-1, 1]) {
        box(x, 15.57, s * 2.36, 0.36, 0.43, 5.58, wood, 0, 0, s * 0.51)
        box(x, 15.04, s * 3.67, 0.46, 0.51, 1.9, trim)
      }
      box(x, 14.87, 0, 0.51, 0.48, 10.38, wood)
      box(x, 14.59, 0, 0.19, 0.08, 10.38, gold)
      box(x, 15.97, 0, 0.27, 2.14, 0.27, wood)
    }
    box(0, 7.87, side * 7.08, w, 1.29, 5.66, stone)
    box(0, 7.79, side * 4.19, w, 0.64, 0.24, wine)
    for (const y of [7.11, 7.41, 8.18, 8.48, 14.94]) {
      box(0, y, z, w, 0.18, 1.74, y === 7.41 || y === 8.18 ? gold : trim)
    }
    for (let i = -18; i <= 18; i++) {
      box(i, 9, z, 0.18, 0.95, 0.18, ivory)
      box(i, 7.77, side * 4.04, 0.31, 0.31, 0.1, gold, pi / 4)
    }
    box(0, 9.53, z, w, 0.16, 0.38, wood)
    box(0, 15.8, z, w, 1.35, 1.32, blue)
    for (let i = -4; i <= 4; i++) {
      const x = i * 4
      box(x, 11.55, side * (d / 2 - 0.5), 2.55, 4.7, 0.15, trim)
      box(x, 11.55, side * (d / 2 - 0.62), 2.11, 4.33, 0.15, 0xffdf94)
      for (const s of [-1, 0, 1]) box(x + s * 0.59, 11.55, side * (d / 2 - 0.72), 0.1, 4.33, 0.14, wood)
      box(x, 12, side * (d / 2 - 0.72), 2.25, 0.12, 0.14, wood)
    }
    // Mosaic runners and bronze grilles at the gallery ends.
    box(0, 0.106, side * 3.4, w - 0.8, 0.04, 0.46, blue)
    box(0, 0.107, side * 3.03, w - 0.8, 0.04, 0.12, trim)
    for (let j = -18; j <= 18; j++) box(j, 0.14, side * 3.4, 0.24, 0.025, 0.24, gold, 0, pi / 4)
    const end = side * (w / 2 - 0.59)
    box(end, 8, 0, 0.23, 15.9, 9.4, blue)
    for (let i = -3; i <= 3; i++) box(end - side * 0.2, 7.8, i * 1.38, 0.19, 14.7, 0.09, trim)
    for (const s of [-1, 1]) column(side * 17.85, s * 3.72, 0.1, 13.1, 0.54)
    for (const y of [7.26, 13.42]) box(side * 18.1, y, 0, 1.89, 0.35, 9.21, gold)
    cyl(side * 18.4, 10.28, 0, 2, 0.36, gold, 24, 1, pi / 2)
    cyl(side * 18.15, 10.28, 0, 1.68, 0.22, wine, 24, 1, pi / 2)
    for (let i = 0; i < 8; i++) box(side * 17.96, 10.28, 0, 0.2, 0.24, 2.91, gold, 0, 0, (i * pi) / 8)
    box(side * 16.7, 0.44, 0, 3, 0.8, 5.6, trim)
    box(side * 16.7, 0.91, 0, 2.85, 0.18, 5.24, ivory)
    // Turn the cult image inward from the short end of the hall.
    const first = placed()
    statue(0, 1, 0, 5.78, 0x43887d)
    const p = floats()
    for (let j = first; j < placed(); j += 3) {
      const u = p[j]
      p[j] = side * (16.9 - p[j + 2])
      p[j + 2] = side * u
    }
  }
}

function senate(d) {
  const z = -d / 2
  box(0, 7.66, z + 0.95, 8.5, 14.9, 0.33, 0x1e455c)
  for (const side of [-1, 1]) {
    column(side * 4.42, z + 1.76, 0.11, 12.04, 0.55)
    for (let i = 0; i < 3; i++) {
      const x = side * (4.48 + 1.35 * i)
      box(x, 0.39 + i * 0.12, 0, 1, 0.69 + i * 0.24, 14, wood)
      box(x, 0.77 + i * 0.24, 0, 1.19, 0.1, 14, trim)
      for (let j = -3; j <= 3; j++) box(x, 0.86 + i * 0.24, j * 1.97, 0.81, 0.13, 1.68, wine)
    }
    for (let i = 0; i < 4; i++) column(side * 3.54, z + 1.4 + i * 0.61, 0, 2.64 - i * 0.31, 0.21)
  }
  box(0, 12.4, z + 1.5, 11, 0.5, 2, trim)
  box(0, 12.72, z + 1.5, 11.5, 0.19, 2, gold)
  for (let i = 0; i < 3; i++) box(0, 0.23 + i * 0.34, z + 2, 8.5 - i * 0.45, 0.43, 4.82 - i * 0.71, stone)
  statue(0, 1.12, z + 2.48, 7.16, gold)
  cyl(0, 8.3, z + 1.26, 2.47, 0.16, trim, 32, 1, 0, 0, pi / 2)
  cyl(0, 8.3, z + 1.38, 2.14, 0.15, wine, 32, 1, 0, 0, pi / 2)
  for (let j = -4; j <= 4; j++) box(0, 0.087, j * 1.72, 1.21, 0.04, 1.21, j % 2 ? wine : trim, 0, pi / 4)
}

function publicHall(g, o, scene, cut, picks) {
  const { x, z, width: w, depth: d, kind: k } = o
  const bath = k === 'baths',
    nave = k === 'aemilia',
    h = bath ? 11 : nave ? 18 : 16,
    accent = bath ? 0x196563 : wine
  const front = new T.Group()
  front.position.set(x, 0, z)
  scene.add(front)
  for (const side of [-1, 1]) {
    column(side * 3.25, d / 2 + 0.65, 0, h - 1, 0.55)
    column(side * (w / 2 - 1.5), d / 2 + 0.65, 0, h - 1, 0.55)
    flag(front, side * 6, h - 2, d / 2 + 0.63, 2.3, 4.7)
    vase(side * 4.65, 0, d / 2 + 0.97, 0.91)
  }

  box(0, 6.1, d / 2 + 0.6, 7.7, 0.52, 1.6, trim)
  box(0, h - 0.64, d / 2, w + 1, 0.8, 3, ivory)
  // Keep the sloped tiles and their infill entirely above the flat soffit.
  if (k === 'curia') box(0, h + 0.54, 0, w + 0.84, 1.12, d + 1, trim)
  roof(w + 2, d + 3, h + (k === 'curia' ? 1.18 : 0))
  const outside = batch(front)
  outside.castShadow = false
  outside.name = k
  picks.push(outside)
  sign(front, bath ? 'BALNEVM' : k === 'curia' ? 'CVRIA' : 'AEMILIA', 0, 7.5, d / 2 + 0.57, 7.6, 1.58)
  for (const side of [-1, 1]) {
    box(side * (w / 4 + 1.25), h / 2, d / 2, (w - 5) / 2, h, 1, stone)
    box(side * (w / 4 + 1.25), 1.2, d / 2, (w - 5) / 2, 2.4, 1.1, accent)
  }
  box(0, (6 + h) / 2, d / 2, 5, h - 6, 1, stone)
  if (!bath) {
    // A painted timber soffit, with inset rosettes and a continuous entablature.
    const n = Math.round(w / 4),
      m = Math.round(d / 4)
    box(0, h, 0, w, 0.48, d, 0x213b4d)
    for (let i = 0; i <= n; i++) {
      const u = (i / n - 0.5) * w
      box(u, h - 0.47, 0, 0.32, 0.55, d, wood)
      box(u, h - 0.76, 0, 0.17, 0.05, d, gold)
      if (i < n)
        for (let j = 0; j < m; j++) {
          const x = u + w / n / 2,
            z = ((j + 0.5) / m - 0.5) * d
          box(x, h - 0.27, z, w / n - 0.8, 0.12, d / m - 0.8, wine)
          cyl(x, h - 0.39, z, 0.68, 0.19, trim, 8)
          cyl(x, h - 0.53, z, 0.42, 0.15, gold, 8)
        }
    }
    for (let i = 0; i <= m; i++) box(0, h - 0.43, (i / m - 0.5) * d, w, 0.53, 0.31, trim)
    for (const side of [-1, 1]) {
      if (nave) continue
      const u = side * (w / 2 - 4)
      box(u, h - 1, 0, 1.86, 1.4, d, accent)
      box(u, h - 1.6, 0, 2, 0.28, d, trim)
      for (let z = -d / 2 + 2; z < d / 2; z += 2) box(u, h - 0.89, z, 1.91, 0.68, 0.68, gold, 0, 0, pi / 4)
      statue(side * 7.8, 0.1, -d / 2 + 1.8, 5.4, 0x52857b)
    }
  }

  const mesh = batch(front)
  mesh.castShadow = false
  mesh.name = k
  mesh.userData.hall = o
  picks.push(mesh)
  cut.push({
    g: front,
    k,
    x,
    z,
    w,
    d,
    h: h + 6,
    shade: spot(scene, x, z + d / 2, w, 3),
    mesh,
    door: true,
  })
  for (const side of [-1, 1]) {
    box((side * w) / 2, h / 2, 0, 0.86, h, d, stone)
    box((side * w) / 2, 1, 0, 0.94, 2, d, accent)
    if (!bath && !nave)
      for (let j = -d / 2 + 3; j < d / 2; j += 4) column(side * (w / 2 - 4), j, 0, h - 1, 0.68)
    for (let j = -d / 2 + 2; j < d / 2; j += 4) {
      box(side * (w / 2 - 0.5), 4, j, 0.2, 6, 3.6, accent)
      box(side * (w / 2 - 0.63), 4, j, 0.09, 2, 2, gold, 0, 0, pi / 4)
    }
  }
  box(0, h / 2, -d / 2, w, h, 1, stone)
  for (let i = -2; i <= 2; i++) {
    box(i * 4, 5, -d / 2 + 0.6, 3.7, 9, 0.32, accent)
    box(i * 4, 5, -d / 2 + 0.85, 2, 2, 0.2, trim, pi / 4)
  }
  if (nave) basilica(w, d)
  else if (!bath) senate(d)
  if (!bath) {
    box(0, 0.026, 0, w, 0.078, d, stone)
    if (nave)
      for (let i = -8; i <= 8; i++)
        for (let j = -1; j <= 1; j++)
          box(i * 1.85, 0.074, j * 1.85, 1.13, 0.012, 1.13, (i + j) % 2 ? accent : trim, 0, pi / 4, 0)
    if (!nave)
      for (const side of [-1, 1])
        for (let j = -d / 2 + 3; j < d / 2; j += 4) {
          box(side * (w / 2 - 4), 0.55, j, 2, 1.1, 3.5, wood)
          vase(side * (w / 2 - 4), 1.11, j, 0.4)
        }
  }
  if (!bath) {
    for (const side of [-1, 1])
      for (let j = -1; j <= 1; j++) {
        if (nave && j) continue
        const sx = side * (w / 2 - 6),
          sz = j * 4
        box(sx, 0.6, sz, 2.86, 1.16, 1.18, wood)
        box(sx, 1.2, sz, 3, 0.11, 1.29, stone)
        box(sx, 1.29, sz, 1.11, 0.04, 0.75, ivory)
        for (let k = 0; k < 3; k++) cyl(sx + 0.8 + k * 0.13, 1.36, sz, 0.086, 0.87, trim, 8, 1, 0, 0, pi / 2)
      }
  }
  const rear = batch(g)
  if (nave)
    for (const side of [-1, 1]) {
      for (const x of [-12, 8]) {
        const a = local(x < 0 ? 'eques' : 'citizen')
        a.g.position.set(x, 8.57, side * 5.42)
        a.g.rotation.y = side > 0 ? pi : 0
        g.add(a.g)
      }
    }
  if (!bath)
    for (const side of [-1, 1])
      for (let j = -1; j <= 1; j++) {
        const a = local(j ? 'citizen' : 'eques')
        a.g.position.set(side * (w / 2 - 6), 0.1, j * (nave ? 3 : 4) - 0.88)
        g.add(a.g)
        workers.push({ a, x, z, job: 'scribe' })
      }
  rear.userData.hall = o
  rear.name = k
  picks.push(rear)
  cut.push({ g, k, x, z, w, d, h, mesh: rear, shade: spot(scene, x, z, w, d), shell: true })
  if (!bath) return
  // The small bath house: this hall is drawn only round its rooms, while he is in them (kit-baths.js draws the outside).
  const board = new T.Group(), parts = cut.slice(-2)
  if (!bathHall(parts, board)) return
  board.position.set(x, 0, z)
  scene.add(board)
  sign(board, 'BALNEVM', 0, 4.32, d / 2 + 0.02, 3.7, 0.75)
  for (const q of parts) (q.indoor = true), (q.shade.visible = false)
  for (const m of front.children) if (m !== mesh) m.visible = false // (its roof and its old board)
}

const workers = [],
  chalk = []
// For each old plant that stands alone: the new one, how tall it was, how tall the new one is.
const NEW = { pine: ['pineSmallA', 8.4, 8.6], cypress: ['cypressB', 7.2, 7.6], olives: ['oliveA', 4.2, 4.7], herbs: ['herbs', 1, 1], flax: ['flax', 1, 1], madder: ['madder', 0.6, 0.6], myrtle: ['myrtleBed', 1.9, 1.9], grain: ['wheat', 1.3, 1.3] }
export const city = (scene) => atOnce(citySteps(scene))
// The same in steps (turns.js).
export function* citySteps(scene) {
  dense = true
  try {
    return yield* build(scene)
  } finally {
    dense = false
    bench.share(false)
    bench.clear()
    welded.clear()
  }
}
function* build(scene) {
  workers.length = chalk.length = pieces = 0
  stallsSet = hallsSet = 0
  seed = 912
  const cut = [],
    actors = {},
    picks = []
  function pickable(id, g, w, h, d) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false }))
    m.position.set(g.position.x, h * 0.5, g.position.z)
    scene.add(m)
    m.name = id
    picks.push(m)
  }
  // The relief grid also forms the paving substrate. (In the bigger city it lies as the Forum does: city-turn.js.)
  const lie = (mesh) => {
    const [x, z] = round(0, 0)
    mesh.position.x = x
    mesh.position.z = z
    mesh.rotation.y = YAW
  }
  for (let j = FLAGGED.j[0]; j <= FLAGGED.j[1]; j++) {
    yield
    for (let i = FLAGGED.i[0]; i <= FLAGGED.i[1]; i++) {
      const stone = flagStone(i, j)
      if (!stone) continue // (drawn five times this size, below; on a hill the ground itself is seen)
      const { x, z, grass } = stone
      const path = Math.abs(x - 7) < 2 || Math.abs(z + 1) < 1.6 || x < -16
      const c = grass
        ? pick([0x94a94b, 0x9bad50, 0xa9b657])
        : path
          ? pick([0xd5b58f, 0xe8cda1, 0xdfbf94])
          : pick([0xf0d4ac, 0xe9cca4, 0xefd7b6, 0xf5dcb2, 0xe6c6a1])
      const lane = x > 11 && z < 9,
        quay = x < -17
      box(
        x,
        0.003,
        z,
        1.915,
        0.075,
        1.022,
        lane
          ? pick([0xb6886d, 0x986e58, 0x94756a])
          : quay
            ? 0xad957e
            : !grass && Math.abs(x) < 7 && z < 5 && z > -9
              ? ivory
              : c,
      )
      if (lane)
        for (let u = 0; u < 5; u++)
          rock(x + rand() - 0.5, 0.048, z + rand() - 0.5, 0.02 + 0.007 * (u % 3), 0.03, 0.016 + 0.006 * (u % 2), pick([wood, trim, brick]), 0, u) // C8: litter, not paving-size hexagons

      if (grass && PLAN) {
        mute = true
        const [X, Z] = round(x * 5, z * 5)
        if (freeLot(X, Z, 2, 2, 0.5) && !nearStreet(X, Z, 2) && !onSquare(X, Z, 1.5) && walkable(Math.round(X), Math.round(Z))) plant(j % 3 ? 'grass' : 'flowers', X, elevation(X, Z) - 0.05, Z, { s: 0.55, yaw: X + Z })
      }
      if (grass)
        for (let u = 0; u < 12; u++)
          rock(
            x + rand() * 1.89 - 0.94,
            0.1,
            z + rand() - 0.5,
            0.047,
            rand() * 0.23,
            0.064,
            pick(leaf),
            rand(),
          )
      mute = false
      if (rand() < 0.52)
        for (let u = 0; u < 3; u++)
          box(
            x + rand() * 0.6,
            0.046,
            z + rand() * 0.36,
            0.04 + rand() * 0.16,
            0.006,
            0.028,
            grass ? leaf[4] : 0xc8a57e,
            0,
            rand() * 0.45,
          )
    }
  }
  for (let x of [-9.3, 3.04])
    for (let i = -7; i < 8; i++) {
      box(x, 0.046, i, 0.25, 0.006, 0.986, 0xc58661)
      box(x, 0.051, i, 0.13, 0.005, 0.13, stone, 0, 0.785)
    }
  for (let i = 0; i < 22; i++)
    for (let j of [-1, 1])
      box(i * 0.77 - 3, 0.051, i * 0.41 - 1 + 1.46 * j, 0.91, 0.014, 0.14, 0xb56745, 0, -0.49)
  const ground = batch(scene)
  ground.scale.set(5, 1, 5)
  ground.castShadow = false
  lie(ground)
  const joints = surface((c, n) => {
    c.fillStyle = '#e3cbac'
    c.fillRect(0, 0, n, n)
    for (let y = 0; y < 30; y++)
      for (let x = -1; x < 17; x++) {
        const u = (x + (y % 2) * 0.5) * 64,
          v = y * 34.14
        c.fillStyle = pick(['#fff4de', '#fff7e8', '#fff5e3', '#f7ecdc', '#fff9e9'])
        c.fillRect(u + 1, v + 1, 63, 33)
        c.fillStyle = '#ead5bc'
        for (let i = 0; i < 7; i++) c.fillRect(u + rand() * 59, v + rand() * 31, rand() * 4, 1)
      }
  }, 1024)
  joints.wrapS = joints.wrapT = T.RepeatWrapping
  const vertices = ground.geometry.attributes.position,
    uv = []
  for (let i = 0; i < vertices.count; i++) uv.push(vertices.getX(i) / 6, vertices.getZ(i) / 6)
  ground.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  ground.material = material.clone()
  ground.material.map = joints
  for (let side of [-1, 1]) {
    for (let j = 0; j < 36; j++) {
      if (PLAN && !even(...round(side * 10, j - 26), 1, 1)) continue
      box(side * 10, 0.057, j - 26, 0.56, 0.012, 0.99, brick)
      box(side * 10, 0.066, j - 26, 0.27, 0.01, 0.27, ivory, 0, pi / 4)
    }
  }
  lie(batch(scene))
  // (Set down by hand for map 1. In the bigger city each goes with its place, wherever there is room for it.)
  const by = (name, x, z) => { const o = zones.find((q) => q.name === name); return PLAN && o ? [o.x - x, o.z - z] : [0, 0] },
    lies = (x, z, w, d) => !PLAN || (even(x, z, w, d) && freeLot(x, z, w, d, 0.3) && !nearStreet(x, z, Math.max(w, d) / 2 + 0.6) && walkable(Math.round(x), Math.round(z))),
    [gx, gz] = by('Market gardens', -6, 50), [ax, az] = by('Amphora yard', -152, 72), stage = venues.theatre
  if (!great.theatre) cyl(stage.x, 0.008, stage.z, 12, 0.07, 0xdbb67d, 36)
  if (!great.theatre) for (let i = 0; i < 22; i++) box(stage.x + 11, 0.013, stage.z - 21 + i * 2, 6, 0.07, 1.98, stone)
  batch(scene)
  // Garden beds with a central irrigation channel, and amphorae by the mooring posts.
  // (In the bigger city: the forty places for a bed nearest the middle of the gardens.)
  if (PLAN) {
    const beds = []
    for (let i = -7; i <= 7; i++) for (let j = -18; j <= 18; j++) { const x = gx - 6 + i * 6.4, z = gz + 50 + j * 2.28; if (Math.hypot(x - gx + 6, z - gz - 50) < 42 && !nearStreet(x, z, 3.2) && lies(x, z, 5, 1.65)) beds.push([x, z]) }
    beds.sort((a, b) => Math.hypot(a[0] - gx + 6, a[1] - gz - 50) - Math.hypot(b[0] - gx + 6, b[1] - gz - 50))
    for (const [x, z] of beds.slice(0, 40)) {
      box(x, 0.082, z, 5, 0.11, 1.65, 0x8b5534)
      bed(x, z)
      mute = true
      for (let i = -3; i <= 3; i++) {
        rock(x + 0.66 * i, 0.31, z + Math.sin(i) * 0.25, 0.4, 0.32, 0.45, pick(leaf))
        rock(x + 0.66 * i, 0.57, z + Math.sin(i) * 0.25, 0.13, 0.14, 0.12, pick([gold, ivory, red]))
      }
      mute = false
    }
  } else for (let j = 0; j < 18; j++) {
    const z = 39 + j * 2.28 + gz
    for (let x of [-36, -24, 12, 34].map((x) => x + gx)) {
      if (nearStreet(x, z, 3.2) || !lies(x, z, 5, 1.65)) continue // M2-W11: no bed under a street
      box(x, 0.082, z, 5, 0.11, 1.65, 0x8b5534)
      for (let i = -3; i <= 3; i++) {
        rock(x + 0.66 * i, 0.31, z + Math.sin(i) * 0.25, 0.4, 0.32, 0.45, pick(leaf))
        rock(x + 0.66 * i, 0.57, z + Math.sin(i) * 0.25, 0.13, 0.14, 0.12, pick([gold, ivory, red]))
      }
    }
    if (!PLAN && !nearStreet(-31, z, 1.5)) box(-31, 0.11, z, 1.2, 0.07, 2.3, 0x5eaaa7)
  }
  batch(scene)
  // Keep mooring ropes and noticeboards independent of the ground batch
  // so an occluder can fade without taking the whole quay with it.
  function prop(g, k, x, z, w, d, h) {
    const mesh = batch(g)
    scene.add(g)
    cut.push({ g, k, x, z, w, d, h, mesh, shade: spot(scene, x, z, w, 0.6) })
  }
  if (!PLAN) for (let i = 0; i < 14; i++) {
    const z = i * 4 + 66
    cyl(-151, 1, z, 0.26, 2, wood)
    for (let n = 0; n < 4; n++) cyl(-151, 1.4 + n * 0.09, z, 0.33, 0.07, trim)
    box(-149, 1.15, z, 4.45, 0.094, 0.094, trim, 0.18)
    prop(new T.Group(), 'bollard', -149, z, 4.75, 0.7, 2)
  }
  const jars = kitOf({ id: 'jars' })
  for (let i = 0; i < 14; i++) {
    const z = i * 4 + 66 + az
    if (jars) { // (a row of six where all six have room)
      if ([0, 1, 2, 3, 4, 5].every((j) => lies(-146 + ax + (j % 3) * 1.07, z + Math.floor(j / 3) * 1.03, 1, 1))) ask(jars, { id: 'jars', x: -145 + ax, z, yaw: 0, scale: 1 })
      continue
    }
    for (let j = 0; j < 6; j++)
      if (lies(-146 + ax + (j % 3) * 1.07, z + Math.floor(j / 3) * 1.03, 1, 1)) vase(-146 + ax + (j % 3) * 1.07, 0, z + Math.floor(j / 3) * 1.03, 0.46, j % 2 ? brick : trim)
  }
  if (jars && !bench.corners()) passed()
  else batch(scene)
  yield
  const watch = yield* landscape(scene, cut, {
    vertexCount: () => placed() / 3,
    skip: () => pieces++, // (a streamed square keeps its number)
    share: (x, z, r) => bench.share(sunless(x, z, r)),
    box: slab,
    rock,
    cyl,
    prism,
    ashlar,
    solid,
    batch,
    spot,
    wood,
    brick,
    trim,
    ivory,
    stone,
    leaf,
    rand,
    pick,
    sprout: (...a) => sprout(...a, (p, q, r, c, ...shades) => bench.leaf(p, q, r, tint(c), ...shades)),
  })
  yield
  votives(scene, picks, cut)
  yield
  // A1: the compita and altars, solid and beside the road (compita.js).
  for (const q of compita) {
    const g = new T.Group()
    g.position.set(q.x, 0, q.z)
    g.rotation.y = q.yaw
    const kitted = kitOf({ id: q.kind })
    if (kitted) {
      passed()
      ask(kitted, { id: q.kind, x: q.x, z: q.z, yaw: q.yaw, scale: 1 })
      continue
    }
    drawShrine({ ...kit, ...kit.colours }, q.kind)
    const lares = q.kind === 'lares',
      mesh = batch(g)
    scene.add(g)
    cut.push({ g, mesh, k: 'compitum', x: q.x, z: q.z, w: lares ? 2.3 : 1.7, d: lares ? 1.9 : 1.4, yaw: q.yaw, h: lares ? 3.6 : 1.7, shade: spot(scene, q.x, q.z, lares ? 3.4 : 2.4, lares ? 3 : 2.1, q.yaw) })
  }
  const shopsCache = new Map(),
    rooms = new Map() // shop -> what is inside it, for the houses drawn by houses-view.js
  const later = new Map()
  const inside = (shop) => {
    const both = cut.slice(-2)
    rooms.set(shop, both)
    for (const q of both) {
      q.indoor = true
      q.mesh.material = indoors
      q.g.visible = false
    }
    return both
  }
  // Whoever is copied may at that moment be drawn in one piece (far off), half faded, or be at his counter's front: his double begins whole, solid and at home.
  function asNew(m, from) {
    const { one, aside } = workers.find((q) => q.a.body.parent === from)?.a || {}, all = [...m.children]
    if (aside) for (const q of aside) all[from.children.indexOf(q)].visible = true
    if (one) m.remove(all[from.children.indexOf(one)])
    if (from.fadeMaterial) m.traverse((q) => q.material === from.fadeMaterial && (q.material = rigid))
    if (from.home) m.position.copy(from.home), (m.rotation.y = 0.46)
    m.visible = true
  }
  function copy(shop, id, home) {
    const { x, z, w, d, yaw = 0 } = shop
    for (const a of shopsCache.get(id)) {
      const part = a.g.clone()
      part.position.set(x, 0, z)
      part.rotation.set(0, yaw, 0) // (all three: a copy of a room turned more than a quarter comes with half turns about x and z, and stood askew in its house)
      const mesh = part.children[a.g.children.indexOf(a.mesh)]
      if (a.mesh.hull) for (const m of [mesh, ...mesh.children]) m.geometry = a.mesh.hull // (he is in the first of them: its furniture stays there, room-kit.js)
      mesh.userData.shop = shop
      for (const m of part.children)
        if (m !== mesh && m.userData.shop) {
          m.userData.shop = shop
          picks.push(m)
        }
      scene.add(part)
      picks.push(mesh)
      const at = a.door ? d / 2 : 0
      cut.push({ ...a, x, z, yaw, g: part, mesh, shade: home ? a.shade : spot(scene, x + Math.sin(yaw) * at, z + Math.cos(yaw) * at, w, a.door ? 1 : d, yaw) })
      if (a.shell)
        for (const m of part.children)
          if (m.userData.person) {
            asNew(m, a.g.children[part.children.indexOf(m)])
            stand(m) // (a clone forgets how to find the ground)
            const body = m.getObjectByName('torso')
            if (m.userData.look) dress(m, body, [0, 1, 2, 3].map((i) => m.getObjectByName('hand' + i)), shop.name, m.userData.person === 'guest', keepers(shop)) // (his own people, not the first shop's)
            workers.push({
              x,
              z,
              job: m.userData.person,
              a: { body, limbs: [0, 1, 2, 3].map((i) => m.getObjectByName('hand' + i)) },
            })
          }
    }
  }
  for (let o of objects) {
    yield
    const { kind: k, x, z, w, d } = o,
      s = sites[k]
    if (o.landmark) continue
    if (o.kind === 'concord') statues += 4 // the old records court before it had four, and the rest keep their poses
    if (o.style) {
      monument(scene, o, cut, picks)
      bench.share(false)
      continue
    }
    if (k === 'pier') continue
    if (s && ['talk', 'trade', 'voice'].includes(s.type)) {
      const a = person(k === 'porter' ? 'porter:salt' : k)
      actors[k] = a
      a.g.position.set(x, 0.05, z)
      a.g.rotation.y = k === 'titus' ? -1.4 : 0.47
      scene.add(a.g)
      a.shade = spot(scene, x, z, 1.92, 1.34)
      pickable(k, a.g, 1.27, 2.44, 1.21)
      continue
    }
    if (k === 'house' && !o.shop && homeOf(o)) continue
    const g = new T.Group()
    g.position.set(x, 0, z)
    scene.add(g)
    if (o.shop) {
      // M2-W11: each house is turned to face its street.
      const yaw = o.shop.yaw || 0
      g.rotation.y = yaw
      const home = homeOf(o.shop)
      const id = [o.shop.name, w, d, home ? 'room' : plain(x) > 57 && plain(z) < 42, ...(o.shop.bay ? [o.shop.bay] : [])].join()
      // Reuse identical architecture without sharing ownership, picks or door fade.
      if (shopsCache.has(id)) {
        scene.remove(g)
        // On the bigger map a room is copied the first time somebody looks into it, not two thousand at the start.
        if (PLAN) later.set(o.shop, () => copy(o.shop, id, home))
        else copy(o.shop, id, home)
        if (PLAN) continue
      } else {
        apart()
        own = true
        taberna(g, o.shop, scene, cut, picks, !!home)
        own = false
        together()
        shopsCache.set(id, cut.slice(-2))
      }
      if (home) {
        inside(o.shop)
      }
      continue
    }
    if (venues[k]?.door) {
      apart()
      publicHall(g, o, scene, cut, picks)
      together()
      continue
    }
    // A tree, or a bed he gathers from: only its place is kept, and what one taps.
    if (grow && NEW[k]) {
      mute = true
      feature(g, o)
      mute = false
      const [piece, tall, high] = NEW[k]
      plant(piece, x, elevation(x, z) - 0.08, z, { s: (o.size * tall) / high, yaw: w > 2.7 && k !== 'olives' ? 0 : x + z }) // (a bed lies square, as it did)
      if (s) pickable(k, g, w + 0.3, tall, d + 0.3)
      scene.remove(g)
      continue
    }
    g.scale.setScalar(o.size)
    if (['capitol', 'saturn', 'palatine', 'aventine'].includes(k)) g.scale.y = 3
    if (k === 'house') g.scale.y = o.variant === 1 ? 2.4 : 1.75
    if (k === 'theatre') {
      theatre(g, scene, cut, picks)
      continue
    }
    if (o.yaw) g.rotation.y = o.yaw
    if (k === 'northvote') g.scale.set(1.5, 1, 2)
    if (k === 'southporticus') g.scale.set(108 / 78, 1, 25 / 28)
    if (k === 'porticus') g.scale.set(0.89, 1, 0.94)
    if (k === 'circus') g.scale.z = 3.42
    const kitted = kitOf({ id: k }) // (as in votives: the old drawing takes its turns, a kit draws the place)
    if (kitted) mute = true
    apart()
    if (o.draw) bench.share(sunless(x, z, Math.hypot(o.width, o.depth) + 10))
    if (o.draw)
      o.draw({ box, cyl, rock, prism, yardHorse, stone, ivory, trim, shadow, brick, red, wine, gold, wood, dark, leaf, grow: kitted ? () => {} : grow })
    else feature(g, o)
    if (grow) rootIn({ x, z, yaw: g.rotation.y }, g.scale.toArray())
    together()
    if (kitted) { // what one taps is the kit's own (kit-view.js: name)
      mute = false
      passed()
      bench.share(false)
      scene.remove(g)
      ask(kitted, { id: k, place: o, x, z, yaw: g.rotation.y, scale: g.scale.x, w: o.width, d: o.depth, site: s })
      continue
    }
    const mesh = batch(g)
    bench.share(false)
    mesh.geometry.computeBoundingBox()
    const h = mesh.geometry.boundingBox.max.y * g.scale.y
    if (s?.type === 'land') {
      mesh.name = k
      picks.push(mesh)
    } else if (s) pickable(k, g, w + 0.3, h, d + 0.3)

    if (mesh) {
      const shade = spot(scene, x, z, o.width * 1.52 + 1, o.depth * 1.52 + 1, o.yaw || 0)
      if (s) {
        mesh.material = material.clone()
        mesh.material.transparent = true
        mesh.material.forceSinglePass = true
      }
      cut.push({ g, mesh, shade, x, z, w: o.width, d: o.depth, yaw: o.yaw || 0, h, k })
    }
  }
  const boards = {
    'Cattle market': 'FORVM BOARIVM',
    'Esquiline road': 'ESQVILIAE',
    'Janiculum pass': 'IANICVLVM',
    'Appian tombs': 'VIA APPIA',
    'Caelian school': 'MONS CAELIVS',
    'Flavian sand': 'HARENA',
    'Praetorian drill': 'CASTRA',
    'Aurelian frontier': 'FINES VRBIS',
  }
  for (const zone of zones) {
    yield
    if (zone.street) continue
    const g = new T.Group()
    // (On a slope it stands at the first level place round the pitch, still facing the same way.)
    const level = ([a, b]) => even(zone.x + a, zone.z + b, 6.6, 1.5, 0.3) && !nearStair(zone.x + a, zone.z + b, 6)
    const [sx, sz] = (PLAN && [[0, -6], [-4, -5], [4, -5], [-6, -2], [6, -2], [-7, 2], [7, 2], [0, -9], [-6, -8], [6, -8]].find(level)) || [0, -6]
    g.position.set(zone.x + sx, 0, zone.z + sz)
    // B2: the gang's patch is marked as it was: a daubed slogan on a stub of plastered wall, their colour on a pole and
    // a brazier. Places outside the gangs keep a name board. The fighter's own label says who he is.
    const gang = !zone.model
    const kitted = kitOf({ id: 'zone', zone })
    if (kitted) {
      passed()
      ask(kitted, { id: 'zone', zone, x: zone.x + sx, z: zone.z + sz, yaw: 0, scale: 1 })
      continue
    }
    const tint = zone.side ? 0x2c6e8c : 0xa8322a
    if (gang) {
      box(0, 0.95, 0, 4.6, 1.9, 0.4, 0xd9c3a0)
      box(0, 0.3, 0, 4.7, 0.6, 0.48, 0x9c5b41)
      box(-1.7, 1.98, 0, 1.2, 0.18, 0.44, 0xb8734f, 0.05)
      box(1.2, 1.97, 0, 1.6, 0.16, 0.44, 0xb8734f, -0.03)
      box(2.62, 1.9, 0.1, 0.12, 3.8, 0.12, wood)
      box(2.62, 3.1, 0.2, 0.9, 1.2, 0.04, tint)
      box(2.62, 3.74, 0.18, 1.1, 0.07, 0.07, wood)
      cyl(-2.95, 0.42, 0.5, 0.1, 0.84, dark, 6)
      cyl(-2.95, 0.92, 0.5, 0.36, 0.3, dark, 9, 1.4)
      for (let i = 0; i < 4; i++) rock(-2.95 + Math.cos(i * 1.6) * 0.14, 1.12, 0.5 + Math.sin(i * 1.6) * 0.14, 0.12, 0.16, 0.12, i % 2 ? 0xffb02e : 0xf0641e)
      sign(g, zone.side ? 'MILONEM · COS' : 'CLODIVS VIVIT', 0, 1.24, 0.21, 4.1, 0.86, true)
    } else {
      for (const x of [-2.2, 2.2]) box(x, 1.5, 0, 0.13, 3, 0.13, wood)
      box(0, 2.86, 0, 4.7, 0.12, 0.2, wood)
      sign(g, boards[zone.name] || zone.name.toUpperCase(), 0, 2.3, 0.05, 4.3, 0.94)
    }
    prop(g, 'sign', zone.x + sx, zone.z + sz, gang ? 6 : 4.7, 0.5, gang ? 3.8 : 3)
  }
  const lanes = [
    [-5, -10, 5, -10],
    [2, -8, 10, -8],
    [-1, -24, 10, -24],
    [-14, -14, -10, -14],
    [-15, 9, -8, 9],
    [-8, -4, -2, -4],
    [-6, -6, 7, -6],
    [4, 7, 12, 7],
    [-6, 10, 1, 10],
    [5, -12, 12, -12],
    [-7, -21, 3, -21],
  ]
  for (const q of lanes) q.splice(0, 4, ...q.map(metre))
  yield
  buildLandmarks(scene, cut, picks, spot)
  if (PLAN) buildHomeGate(scene, cut, picks, spot)
  yield
  for (const { o, people: g } of buildGreats(scene, cut, picks, spot)) {
    // People who used to stand here and don't any more: their numbers stay free (five each), so whatever is built after them is
    // still the piece that was baked under its own number (stream-baked.js).
    if (o.gone) freed.push([pieces, (pieces += 5 * o.gone)])
    for (const [u, v, facing, job, up] of o.people) {
      const a = local(job)
      a.g.position.set(u, (up ?? 0.05) - o.base, v) // (up: on a terrace. The ground's own height is added as he is drawn; the building's group has it already.)
      a.g.rotation.y = facing
      g.add(a.g)
      workers.push({ a, x: o.x, z: o.z, job })
    }
  }
  yield* buildTerraces(scene, cut)
  yield
  yield* buildKits(scene, cut, picks)
  yield
  if (PLAN) for (const o of objects) if (o.style && !o.landmark) {
    base(scene, o)
    yield
  }
  yield* buildHouses(scene, cut, picks, { get: (shop) => rooms.get(shop) || (later.get(shop)?.(), later.delete(shop), inside(shop)) })
  dense = false
  yield
  yield* drapeSteps(scene, elevation, { level }) // before the crowd is added: floors, plazas and beds follow the hills
  yield
  watch.plant() // M3
  yield
  const life = yield* streetLife(scene, lanes)
  yield
  yield* shareSteps(scene) // thrift.js
  return { cut, actors, picks, watch, life }
}
// Residents share articulated models. Each visible limb goes into a single
// instanced draw for its costume rather than one draw per pedestrian.
const LANES = 5483 // people's lanes on map 1, up to here (tests/people.test.js counts them)
const BUSY = [[0, 0, 200], [150, -80, 130], [-110, 140, 110], [-150, 80, 90], [-450, 600, 130]] // Forum, Subura, Cattle market, quay, Emporium, in map 1's metres
let counted = 0
export const laneCount = () => counted
export function thinned(outer, over) {
  const quiet = outer.filter(([x, z]) => !BUSY.some(([a, b, r]) => Math.hypot(plain(x) - a, plain(z) - b) < r) && !nearStair(x, z, 45)) // (nor by the hills' stairs)
  const n = Math.max(0, Math.min(over, quiet.length))
  return Array.from({ length: n }, (_, i) => quiet[Math.floor((i * quiet.length) / n)])
}
const CULL_TODAY = false // on the first map, are walkers outside the picture left out as well?
function* streetLife(scene, lanes) {
  const crowd0 = answers('street'), street = (x, z) => crowd0.next(() => crowdGround(x, z)) === 1 // (while loading: written.js; what comes after the last written answer is worked out)
  const carts = [],
    dogs = [],
    smoke = [],
    birds = [],
    calls = []
  const outer = []
  for (let a = bounds[0] + 2; a < bounds[1] - 4; a += 31)
    for (let b = bounds[2] + 3; b < bounds[3] - 6; b += 31) {
      if (b === bounds[2] + 3) yield
      if (Math.abs(plain(a)) < 130 && Math.abs(plain(b)) < 194) continue
      if (walkable(a, b) && Array.from({ length: 10 }, (_, i) => street(a + i, b)).every(Boolean))
        outer.push([a, b, a + 9, b])
    }
  yield
  lanes.push(...outer)
  for (let a = metre(-116); a < metre(118); a += 12)
    for (let b = metre(-155); b < metre(204); b += 12) {
      if (b === metre(-155)) yield
      for (let n = 0; n < 14; n++) {
        const x = a + Math.floor(rand() * 12),
          z = b + Math.floor(rand() * 12),
          dx = n % 2,
          dz = 1 - dx
        if (!street(x, z)) continue
        let lo = 0,
          hi = 0
        while (lo > -10 && street(x + (lo - 1) * dx, z + (lo - 1) * dz)) lo--
        while (hi < 10 && street(x + (hi + 1) * dx, z + (hi + 1) * dz)) hi++
        if (hi - lo < 6) continue
        const lane = [x + lo * dx, z + lo * dz, x + hi * dx, z + hi * dz]
        lanes.push(lane)
        if (
          hi - lo >= 16 &&
          rand() < 0.13 &&
          Array.from({ length: hi - lo + 1 }, (_, j) => j + lo).every((i) =>
            [-1, 1].every((s) => street(x + i * dx + s * dz, z + i * dz + s * dx)),
          )
        ) {
          if (!(PLAN && Math.hypot(x, z) < 60)) carts.push(lane) // (none in the bigger city's Forum, where a new player starts)
        } else if (rand() < 0.14) dogs.push(lane)
        break
      }
    }
  // On a bigger map as many people as on map 1, not more: the busy quarters keep one lane every 31 m, the rest thin out.
  if (SCALE !== 1) {
    const gone = new Set(thinned(outer, lanes.length - LANES))
    lanes.splice(0, lanes.length, ...lanes.filter((q) => !gone.has(q)))
  }
  counted = lanes.length
  const voices = {
    bread: 'Bread from the oven!',
    fish: 'Tiber fish! Two left!',
    herbs: 'Mint for the road!',
    olives: 'Olives from the hills!',
  }
  yield
  for (const q of objects) {
    const { x, z, shop } = q
    if (q.style || q.draw || q.kind === 'porticus') {
      const j = z + Math.ceil(q.depth / 2) + 3
      for (let i = -4; i <= 4; i++) {
        const u = x + i * 2,
          v = j + ((i * i) % 5)
        if (Array.from({ length: 11 }, (_, k) => street(u + k - 5, v)).every(Boolean))
          lanes.push([u - 5, v, u + 5, v])
      }
    }
    if (shop?.item || shop?.name === 'Tavern') {
      calls.push({ x, z: z + shop.d / 2 + 1, text: voices[shop.item] || 'Stew by the bowl!' })
      const end = z + Math.floor(shop.d / 2) + 3
      if (walkable(x, end)) lanes.push([x, z, x, end])
      if (Math.abs(plain(x)) > 125 || Math.abs(plain(z)) > 200) {
        for (let j = 0; j < 4; j++) {
          const a = x + j - 2,
            b = end + j
          if (Array.from({ length: 10 }, (_, i) => street(a + i, b)).every(Boolean)) {
            const lane = [a, b, a + 9, b]
            lanes.push(lane)
            if (j === 0 && rand() < 0.18) dogs.push(lane)
            else if (j === 1 && rand() < 0.11 && !(PLAN && Math.hypot(a, b) < 60)) carts.push(lane)
          }
        }
      }
      if (!shop.item || shop.item === 'bread') smoke.push([x, 14, z])
    }
    if (q.kind === 'stall') {
      const vendor = streetOn() ? keeper('stall', false, stallsSet++, 'vendor') : local('vendor')
      const sells = kitOf({ id: 'stall' }) && stallAt(x, z)
      vendor.g.position.set(x + (sells ? KEEPER[0] : 0.83), 0.067, z + (sells ? KEEPER[1] : 1.69))
      vendor.g.rotation.y = sells ? 0 : -0.54
      scene.add(vendor.g)
      workers.push({ a: vendor, x, z, job: 'vendor' })
      calls.push({
        x,
        z: z + 1.45,
        text: sells ? sells[3] : ['Fresh figs!', 'Sweet dates!', 'Try the pears!'][calls.length % 3],
      })
    }
    if (['oven', 'kiln', 'still', 'forge'].includes(q.kind)) smoke.push([x, 3.1, z]) // M2: the forge smokes
  }
  yield
  // Each walk ends with an independent decision, biased towards side streets and home.
  const routes = lanes.map(([x, z, X, Z]) => ({
    x,
    z,
    X,
    Z,
    homeX: x,
    homeZ: z,
    angle: Math.atan2(X - x, Z - z),
    walk: Math.hypot(X - x, Z - z) / (1.15 + rand() * 1.38),
    height: 0.78 + rand() * 0.18,
    phase: rand() * 6,
    progress: rand(),
  }))
  function wander(q, dt) {
    q.progress += dt / q.walk
    const f = Math.min(1, q.progress)
    q.px = q.x + (q.X - q.x) * f
    q.pz = q.z + (q.Z - q.z) * f
    q.speed = Math.min(1, Math.min(f, 1 - f) * q.walk * 4)
    q.yaw ??= q.angle
    q.yaw += Math.atan2(Math.sin(q.angle - q.yaw), Math.cos(q.angle - q.yaw)) * Math.min(1, dt * 6)
    if (f < 1) return
    if (q.rest === undefined) q.rest = 0.28 + Math.random() ** 2 * 6
    q.rest -= dt
    if (q.rest > 0) return
    q.rest = undefined
    const options = []
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      let n = 0,
        limit = 4 + Math.floor(Math.random() * 15)
      while (n < limit) {
        const x = q.X + dx * (n + 1),
          z = q.Z + dz * (n + 1)
        if (!crowdGround(x, z) || (q.cart && (!crowdGround(x + dz, z + dx) || !crowdGround(x - dz, z - dx)))) break
        n++
      }
      if (n) {
        const x = q.X + n * dx,
          z = q.Z + n * dz
        const score =
          Math.random() * 15 +
          n * 0.4 -
          0.27 * Math.hypot(x - q.homeX, z - q.homeZ) -
          ((q.X - q.x) * dx + (q.Z - q.z) * dz < 0 ? 12 : 0)
        options.push({ x, z, score })
      }
    }
    const best = options.sort((a, b) => b.score - a.score)[0] || { x: q.x, z: q.z }
    q.x = q.X
    q.z = q.Z
    q.X = best.x
    q.Z = best.z
    q.angle = Math.atan2(q.X - q.x, q.Z - q.z)
    q.walk = Math.max(0.5, Math.hypot(q.X - q.x, q.Z - q.z) / (1 + Math.random() * 1.53))
    q.progress = 0
  }
  function instances(m, n) {
    const inst = new T.InstancedMesh(m.geometry, m.material, n)
    inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
    inst.frustumCulled = false
    inst.receiveShadow = m.receiveShadow
    scene.add(inst)
    return inst
  }
  // The market stalls between the houses (yards.js) have their keepers too: drawn with the crowd's own figures, so they add no mesh.
  const STALLS = ['stall0', 'stall1', 'stall2', 'stall3']
  const SELLERS = 8, selling = !PLAN ? [] : yards.filter((y) => y.kind === 'stall').map((y) => {
    const n = Math.abs(Math.round(y.x * 7 + y.z * 13)), v = -0.32 // (between his board and the shelf; nobody with a tray or a bun, and all a little short, or their heads go through the awning)
    return { x: y.x + v * Math.sin(y.yaw), z: y.z + v * Math.cos(y.yaw), yaw: y.yaw, who: [5, 0, 6][n % 3], phase: n % 7 }
  })
  selling.forEach((q, j) => (q.cast = j % 12))
  const FULL = 26 // metres: a passer-by with every fold and curl, and beyond it with fewer
  const lively = streetOn() && passersBy(scene, { defines: rigid.defines, lift: peopleLift })
  if (lively) { // (as many chances as eight plain figures took)
    for (let i = 0; i < 8 * 14 + 2; i++) rand()
    routes.forEach((q, j) => (q.who = lively.sequence[j % lively.sequence.length]))
  }
  const crowd = lively ? [{ a: { g: stand(new T.Group()) }, lively, pieces: [], batchList: [...routes], sellers: selling }] : ['citizen', 'vendor', 'runner', 'porter', 'nia', 'fuller', 'veteran', 'eques'].map(
    (id, i) => {
      const a = person(id),
        pieces = [],
        batchList = routes.filter((_, j) => j % 8 === i),
        sellers = selling.filter((q) => q.who === i)
      a.g.traverse((m) => {
        if (m.isMesh) pieces.push([m, instances(m, Math.min(380, batchList.length) + Math.min(SELLERS, sellers.length))])
      })
      return { a, pieces, batchList, sellers }
    },
  )
  yield
  const pool = PLAN && poolSize() ? yield* poolSteps({ viae: paved, open: street, squares: strolls(walkable), gates: [...gateSites, ...shrines.filter((m) => /^Porta /.test(m.name) && !m.gone)], size: poolSize() }) : null
  if (pool) crowd0.end()
  let around = 0 // the crowd's own, near him, when last drawn
  if (pool && lively) pool.list.forEach((q, j) => (q.who = lively.sequence[(j * 1 + 57) % lively.sequence.length], crowd[0].batchList.unshift(q)))
  else if (pool) pool.list.forEach((q, j) => crowd[j % 8].batchList.unshift(q)) // (first, or the 380 of a kind might be full)
  const contact = spot(new T.Group(), 0, 0, 1, 1)
  const shadows = instances(contact, 3040)
  const animals = [],
    beasts = new Map() // a kind and coat -> what is drawn: [the piece of an animal, all of them at once, which of its pieces]
  // Street dogs travel alone. Pack asses pull the grain carts.
  for (const [kind, rows] of [
    [0, [[1, 6, 8, 6], ...dogs]],
    [1, carts],
  ]) {
    for (const [x, z, X, Z] of rows) {
      yield
      const g = new T.Group(),
        coat = kind ? 0x956950 : pick([0xb36936, ivory, 0x59392d])
      const feet = [],
        wheels = []
      const pale = kind ? 0xc6ac89 : coat === ivory ? 0xe2cfae : 0xd8b48a
      if (kind) { // a pack ass before its cart
        loft([[0.98, -0.82, 0.12, 0.14], [0.95, -0.72, 0.25, 0.28], [0.91, -0.25, 0.31, 0.33], [0.92, 0.25, 0.3, 0.34], [0.98, 0.52, 0.23, 0.3], [1.16, 0.68, 0.15, 0.24, 0.7], [1.4, 0.76, 0.12, 0.17, 0.9]], coat)
        loft([[1.58, 0.66, 0.08, 0.08], [1.58, 0.76, 0.13, 0.145, -0.3], [1.48, 0.93, 0.11, 0.12, -0.5], [1.36, 1.09, 0.09, 0.09, -0.5], [1.32, 1.16, 0.07, 0.065, -0.4]], [coat, coat, 0xa5876a, pale])
        for (const s of [-1, 1]) {
          cyl(s * 0.1, 1.85, 0.68, 0.055, 0.38, coat, 5, 0.3, -s * 0.26, 0, -0.16)
          box(s * 0.118, 1.6, 0.86, 0.025, 0.045, 0.06, dark)
          box(s * 0.31, 1.05, 0.1, 0.045, 0.3, 0.1, wood, s * 0.2)
        }
        for (let j = 0; j < 4; j++) box(0, 1.28 + j * 0.105, 0.47 + j * 0.055, 0.045, 0.15, 0.11, dark, 0, 0, 0.5)
        box(0, 1.27, 0.1, 0.44, 0.07, 0.42, wine)
        box(0, 1, 0.74, 0.44, 0.08, 0.05, dark)
        box(0, 0.76, -0.84, 0.05, 0.5, 0.05, coat, 0, 0, 0.3)
        box(0, 0.5, -0.92, 0.09, 0.18, 0.09, dark, 0, 0, 0.3)
      } else { // a street dog: lean, tail up, one ear down
        loft([[0.95, -0.72, 0.11, 0.13], [0.94, -0.62, 0.2, 0.22], [0.92, -0.2, 0.2, 0.21], [0.89, 0.25, 0.25, 0.29], [0.95, 0.52, 0.21, 0.26], [1.15, 0.66, 0.15, 0.2, 0.6], [1.33, 0.74, 0.14, 0.17, 0.7]], coat)
        loft([[1.47, 0.62, 0.12, 0.11], [1.47, 0.74, 0.2, 0.19], [1.44, 0.92, 0.17, 0.16], [1.36, 1.03, 0.095, 0.095], [1.33, 1.24, 0.075, 0.07], [1.34, 1.28, 0.04, 0.035]], [coat, coat, coat, pale, dark])
        tri([-0.17, 0.96, 0.62], [0.17, 0.96, 0.62], [0, 0.7, 0.5], pale)
        for (const s of [-1, 1]) {
          cyl(s * 0.13, 1.7, 0.7, 0.075, 0.24, coat, 4, 0.1, -s * 0.2)
          box(s * 0.13, 1.49, 0.93, 0.045, 0.05, 0.04, dark)
        }
        cyl(0, 1.13, -0.83, 0.06, 0.42, coat, 5, 0.75, 0, 0, -0.75)
        cyl(0, 1.39, -0.9, 0.05, 0.26, pale, 5, 0.3, 0, 0, 0.35)
      }
      if (kind) {
        for (let j = 0; j < 5; j++) box((j - 2) * 0.33, 0.87, -2.28, 0.315, 0.1, 1.86, j % 2 ? wood : 0x8a4a30)
        box(0, 0.62, -2.28, 1.8, 0.14, 0.14, wood)
        for (const s of [-1, 1]) {
          box(s * 0.5, 0.92, -0.62, 0.07, 0.07, 2.7, wood)
          for (const y of [1.02, 1.24]) box(s * 0.8, y, -2.28, 0.05, 0.13, 1.86, y > 1.1 ? 0xc98a2c : brick)
          for (const z of [-0.84, 0, 0.84]) box(s * 0.835, 1.12, -2.28 + z, 0.05, 0.48, 0.08, wood)
          box(0, 1.1, -2.28 + s * 0.9, 1.56, 0.32, 0.05, brick)
        }
        for (let j = -1; j <= 1; j++) for (const z of [-1.86, -2.66]) {
          cyl(j * 0.45, 1.15, z, 0.09, 0.46, j ? brick : 0xd08a5a, 7, 2)
          cyl(j * 0.45, 1.47, z, 0.18, 0.18, j ? brick : 0xd08a5a, 7, 0.4)
          cyl(j * 0.45, 1.63, z, 0.07, 0.15, j ? brick : 0xd08a5a, 7, 1.25)
        }
        for (const x of [-0.4, 0.35]) rock(x, 1.08, -2.27, 0.33, 0.18, 0.24, 0xd9c08d, 0, x)
      }
      batch(g)
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) {
          cyl(0, -0.2, 0, kind ? 0.075 : 0.07, 0.42, coat, 5, 1.5)
          cyl(0, -0.54, 0.01, kind ? 0.06 : 0.055, 0.34, coat, 5, 1.2)
          if (kind) box(0, -0.75, 0.01, 0.13, 0.09, 0.16, dark)
          else rock(0, -0.755, 0.035, 0.068, 0.05, 0.095, coat)
          feet.push(batch(g, side * 0.2, 0.81, end * 0.49))
        }
        if (kind) {
          wheel(0.58, 0.05, 8, 0.09, 0.11)
          wheels.push(batch(g, side * 0.92, 0.6, -2.28))
        }
      }
      g.scale.setScalar(kind ? 1 : 0.47)
      const look = kind + ' ' + coat
      if (!beasts.has(look)) beasts.set(look, { list: [], parts: [g.children[0], feet[0], wheels[0]].filter(Boolean) })
      else for (const m of g.children) m.geometry.dispose()
      const kin = beasts.get(look)
      kin.list.push(animals.length)
      animals.push({
        limbs: [[g.children[0]], feet, wheels],
        x,
        z,
        X,
        Z,
        g,
        feet,
        wheels,
        shade: kind ? [3, 3] : [1.3, 0.83],
        angle: Math.atan2(X - x, Z - z),
        homeX: x,
        homeZ: z,
        progress: rand(),
        cart: !!kind,
        walk: Math.hypot(X - x, Z - z) / (kind ? 1.31 : 2.4),
        rest: kind ? 3 : 1.6,
        phase: 0,
      })
    }
  }
  // All of one coat are drawn together, like the crowd: five hundred little pieces were a third of what a frame had to ask for.
  for (const b of beasts.values()) b.all = b.parts.map((m, k) => instances(m, b.list.length * [1, 4, 2][k]))
  const beastShades = instances(contact, animals.length)
  const flock = [0, 1, 2].map(() => null)
  for (let j = 0; j < 45; j++) {
    const g = new T.Group()
    loft([[0.02, -0.46, 0.1, 0.012], [0, -0.26, 0.05, 0.04], [0, -0.02, 0.1, 0.09], [0.02, 0.16, 0.075, 0.075], [0.05, 0.27, 0.06, 0.06], [0.04, 0.33, 0.025, 0.025], [0.03, 0.4, 0.01, 0.01]], [0x59626b, 0x8f949c, 0x8f949c, 0x8f949c, 0x6f7a80, 0xe0a13a], 6)
    batch(g)
    const wings = []
    for (const side of [-1, 1]) {
      const W = (x, y, z) => [x * side, y, z], wing = (p, q, r, s, c) => (side > 0 ? (quad(p, q, r, s, c), quad(s, r, q, p, c)) : (quad(s, r, q, p, c), quad(p, q, r, s, c)))
      wing(W(0.05, 0.02, -0.12), W(0.05, 0.02, 0.12), W(0.4, 0.03, 0.17), W(0.4, 0.03, -0.12), stone) // from the shoulder to the wrist, then the long feathers
      wing(W(0.4, 0.03, -0.12), W(0.4, 0.03, 0.17), W(0.78, 0.02, -0.06), W(0.62, 0.02, -0.24), 0x9aa0a8)
      wing(W(0.62, 0.02, -0.24), W(0.78, 0.02, -0.06), W(0.84, 0.02, -0.26), W(0.72, 0.02, -0.33), 0x59626b)
      wings.push(batch(g))
    }
    g.children.forEach((m, k) => (j ? m.geometry.dispose() : (flock[k] = instances(m, 45))))
    birds.push({ g, wings })
  }
  yield
  // The street's own kinds, near and far: six milliseconds each, and several of them at once where a crowd comes in sight.
  if (PLAN && lively && globalThis.location) for (const k of new Set(lively.sequence.map((w) => w.kind))) for (const away of [false, true]) lively.kindOf(k, away)?.ready(), yield 'pause'
  const vapour = new T.SpriteMaterial({
    map: shade,
    transparent: true,
    depthWrite: false,
    opacity: 0.21,
    color: 0xe7d2b9,
  })
  const puffs = smoke.flatMap(([x, y, z]) =>
    Array.from({ length: 5 }, (_, i) => {
      const m = new T.Sprite(vapour)
      scene.add(m)
      return { x, y, z, i, m }
    }),
  )
  const people = []
  let gathering, clearance = 0,
    density = 1 // M1 city mood: the share of the street crowd out of doors
  // A fixed, even spread of who stays indoors (golden-ratio hash of the route).
  routes.forEach((q, j) => (q.out = (j * 0.6180339887) % 1))
  const loc = new T.Vector3()
  // Walkers outside the picture are not drawn: most of those about him, at some 1,650 triangles each. They walk on all the
  // same, and cast no shadow but the spot under their feet. camera: where it stands in this very frame. whole(): everybody
  // again, for a picture through another lens (view.js). ?cull=0 draws them all, always.
  const asked = new URLSearchParams(globalThis.location?.search || '').get('cull')
  let culling = asked ? asked !== '0' : PLAN ? true : CULL_TODAY
  const frustum = new T.Frustum(), lensMatrix = new T.Matrix4(), ball = new T.Sphere(new T.Vector3(), 3)
  let last = null, left = 0 // left: how many were in reach but not drawn
  function again(all) {
    if (last) update(...last, all)
  }
  const whole = () => left && again(true)
  function update(p, t, dt, fighting, warned, intercept, camera = null, all = null) {
    if (all === null) pool?.update(p, dt, { eye: camera?.position, density, others: around })
    last = [p, t, 0, fighting, warned, intercept, camera]
    const cull = culling && camera && !all
    if (cull) {
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(lensMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    }
    left = 0
    around = 0
    const shown = (a) => {
      for (let o = a.body.parent; o; o = o.parent) if (!o.visible) return false
      if (!cull) return true
      a.body.getWorldPosition(ball.center)
      return frustum.intersectsSphere(ball)
    }
    let index = 0
    function dot(x, z, type) {
      const q = (people[index++] ??= {})
      q.x = x
      q.z = z
      q.type = type
    }
    for (const mark of chalk) mark.visible = warned
    chalkHouses(warned)
    still.budget = 2
    for (const { a, x, z, job } of workers) {
      const dx = Math.abs(p.x - x), dz = Math.abs(p.z - z)
      if (dx > 42 || dz > 40) {
        // (made only for someone the picture may show: his building is drawn, and he stands in front of the lens.)
        if (!a.aside && dx < 330 && dz < 330 && a.body.parent.visible && !a.body.parent.fadeMaterial?.transparent && (a.one || (still.budget > 0 && shown(a)))) inOne(a, true)
        continue
      }
      inOne(a, false)
      a.body.getWorldPosition(loc)
      dot(loc.x, loc.z, job !== 'guest' && a.body.parent.userData.person ? 'shop' : undefined)
      // (Whoever stands beyond Lucius in a shop is in nobody's way: the keeper used to go as he stepped up to the counter, being near the picture's edge.)
      const beyond = camera && a.body.parent.userData.person && Math.hypot(loc.x - camera.position.x, loc.z - camera.position.z) > Math.hypot(p.x - camera.position.x, p.z - camera.position.z)
      fadeFigure(a.body.parent, beyond || !intercept(loc.x, loc.z), dt)
      const u = t * (job === 'scribe' ? 5 : 2.38) + x + z
      a.body.rotation.x = 0.13 + 0.13 * Math.sin(u)
      a.body.rotation.y = 0.26 * Math.sin(u * 0.5)
      a.limbs[0].rotation.x = -1.05 + 0.39 * Math.cos(u)
      a.limbs[2].rotation.x = -0.92 + 0.35 * Math.cos(u + (job === 'Bakery' ? 0 : 1.9))
      if (job === 'guest') a.limbs[0].rotation.x = -1.28 + 0.93 * Math.sin(u * 0.56)
    }
    clearance += (Number(fighting) - clearance) * (1 - Math.exp(-dt * 5))
    let count = 0
    lively?.begin?.()
    for (const { a, pieces, batchList, sellers, lively: own } of crowd) {
      let n = 0
      for (const q of batchList) {
        if (q.pool ? !q.active : Math.abs(q.x - p.x) > 122 || Math.abs(q.z - p.z) > 122 || n >= 380 || q.out >= density * sight.crowd) continue
        if (!q.pool) wander(q, dt)
        const dist = Math.hypot(q.px - p.x, q.pz - p.z)
        if (dist > 82 * sight.folk) continue
        if (!q.pool) around++
        // Pass to one side of the courier.
        const nx = Math.cos(q.yaw),
          nz = -Math.sin(q.yaw)
        const lateral = (q.px - p.x) * nx + (q.pz - p.z) * nz
        if (dist > 3.6) q.pass = 0
        else if (!q.pass) q.pass = lateral < 0 ? -1 : 1
        const gap =
          (1 - T.MathUtils.smoothstep(dist, 1.3, 3.6)) * Math.max(0, 1.45 - lateral * q.pass) * q.pass
        const x = q.px + gap * nx,
          z = q.pz + gap * nz
        // Bystanders step back as a fight starts, leaving room for both crews.
        const side = Math.hypot(x - p.x, z - p.z)
        const step = (clearance * Math.max(0, 4.6 - side)) / Math.max(0.25, side)
        const size = q.height * (1 - T.MathUtils.smoothstep(dist, 69 * sight.folk, 82 * sight.folk))
        a.g.scale.setScalar(size)
        a.g.position.set(x + step * (x - p.x), 0.067, z + step * (z - p.z))
        const watching = gathering?.watch(q, a.g.position.x, a.g.position.z)
        if (watching === false) continue
        if (watching) a.g.position.set(watching.x, .067, watching.z)
        const to = intercept.aside?.(a.g.position.x, a.g.position.z)
        if (to) a.g.position.set(to.x, .067, to.z)
        dot(a.g.position.x, a.g.position.z)
        if (intercept(a.g.position.x, a.g.position.z)) continue
        a.g.rotation.y = watching?.yaw ?? q.yaw
        q.phase += dt * 7.4 * q.speed
        if (cull) {
          const { x: X, z: Z } = a.g.position
          ball.center.set(X, elevation(X, Z) + deck(X, Z) + 1, Z)
          if (!frustum.intersectsSphere(ball)) { left++; continue }
        }
        const stride = watching ? 0 : Math.sin(q.phase) * 0.51 * q.speed
        const bob = 0.06 * Math.abs(stride) + 0.018 * Math.sin(2 * t + q.phase)
        if (own) a.g.updateMatrixWorld(true), own.kindOf(q.who.kind, dist > FULL * sight.folk).put(a.g.matrixWorld, q.who.look, stride, bob, -stride - 0.05, stride - 0.05)
        else {
        a.body.position.y = bob
        a.limbs.forEach((l, j) => (l.rotation.x = (j === 1 || j === 2 ? stride : -stride) - 0.05))
        a.g.updateMatrixWorld(true)
        for (const [m, inst] of pieces) inst.setMatrixAt(n, m.matrixWorld)
        }
        contact.position.set(a.g.position.x, 0.069 + deck(a.g.position.x, a.g.position.z), a.g.position.z)
        contact.scale.set(1.75 * size, 1.29 * size, 1)
        contact.updateMatrix()
        shadows.setMatrixAt(count++, contact.matrix)
        n++
      }
      let sold = 0
      for (const q of sellers) {
        const dist = Math.hypot(q.x - p.x, q.z - p.z)
        if (dist > 82 * sight.folk || (!own && sold >= SELLERS)) continue
        if (dist < 42) dot(q.x, q.z)
        if (intercept(q.x, q.z)) continue
        if (cull) {
          ball.center.set(q.x, elevation(q.x, q.z) + 1, q.z)
          if (!frustum.intersectsSphere(ball)) continue
        }
        const u = t * 2.38 + q.phase, work = dist < 42 ? 1 : 0
        a.g.scale.setScalar(0.86 - 0.86 * T.MathUtils.smoothstep(dist, 69 * sight.folk, 82 * sight.folk))
        a.g.position.set(q.x, 0.02, q.z)
        a.g.rotation.y = q.yaw
        if (own) {
          const reach = (j) => -0.95 + work * 0.32 * Math.cos(u + j * 0.95)
          a.g.updateMatrixWorld(true), own.kindOf(STALLS[q.cast % 4], dist > FULL * sight.folk).put(a.g.matrixWorld, q.cast >> 2, 0.05, 0, reach(0), reach(2), 0.08 + work * 0.04 * Math.sin(u), work * 0.26 * Math.sin(u * 0.5))
          continue
        }
        a.body.position.y = 0
        a.body.rotation.set(0.08 + work * 0.04 * Math.sin(u), work * 0.26 * Math.sin(u * 0.5), 0)
        a.limbs.forEach((l, j) => (l.rotation.x = j % 2 ? 0 : -0.95 + work * 0.32 * Math.cos(u + j * 0.95)))
        a.g.updateMatrixWorld(true)
        for (const [m, inst] of pieces) inst.setMatrixAt(n, m.matrixWorld)
        n++, sold++
      }
      if (own) { own.end(); continue }
      a.body.rotation.set(0, 0, 0)
      for (const [, inst] of pieces) {
        sendUsed(inst, n)
      }
    }
    people.length = index
    sendUsed(shadows, count)
    for (const q of animals) {
      wander(q, dt)
      const up = deck(q.px, q.pz) // on a landmark's steps
      q.g.position.set(q.px, 0.07 + up, q.pz)
      q.g.rotation.y = q.yaw
      q.up = up
      q.seen = !intercept(q.px, q.pz, q.wheels.length ? 2.5 : 0.9)
      q.phase += dt * q.speed * 7
      q.feet.forEach(
        (m, j) => (m.rotation.x = (j === 1 || j === 2 ? 1 : -1) * Math.sin(q.phase) * 0.49 * q.speed),
      )
      for (const wheel of q.wheels) wheel.rotation.x = q.phase * 0.32
      if (q.seen && cull) {
        ball.center.set(q.px, elevation(q.px, q.pz) + up + 1, q.pz)
        if (!frustum.intersectsSphere(ball)) { left++; q.seen = false }
      }
    }
    let shaded = 0
    for (const { list, all } of beasts.values()) {
      const n = [0, 0, 0]
      for (const i of list) {
        const q = animals[i]
        if (!q.seen) continue
        q.g.updateMatrixWorld(true)
        all.forEach((inst, k) => { for (const m of q.limbs[k]) inst.setMatrixAt(n[k]++, m.matrixWorld) })
        contact.position.set(q.px, 0.069 + q.up, q.pz)
        contact.scale.set(...q.shade, 1)
        contact.updateMatrix()
        beastShades.setMatrixAt(shaded++, contact.matrix)
      }
      all.forEach((inst, k) => sendUsed(inst, n[k]))
    }
    sendUsed(beastShades, shaded)
    birds.forEach(({ g, wings }, i) => {
      const u = 0.236 * t + i * 0.072 + Math.floor(i / 5) * 1.7
      g.position.set(
        ((i % 3) - 1) * 69 + Math.sin(u) * 24,
        // The northern flock crosses the Curia roof on its way to the Forum.
        (i < 15 ? 25 : 8) + (i % 6) + Math.sin(u * 3),
        Math.floor(i / 15) * 103 - 91 + Math.cos(u) * 27 + (i % 5),
      )
      g.rotation.y = u + pi / 2
      wings[0].rotation.z = Math.sin(t * 8 + i) * 0.53
      wings[1].rotation.z = -wings[0].rotation.z
      g.updateMatrixWorld(true)
      flock.forEach((inst, k) => inst.setMatrixAt(i, g.children[k].matrixWorld))
    })
    for (const inst of flock) inst.instanceMatrix.needsUpdate = true
    for (const { x, y, z, i, m } of puffs) {
      const u = (t * 0.21 + i * 0.2) % 1
      m.position.set(x + u * u * 4, y + 7 * u, z + Math.sin(u * 6) * 0.45)
      m.scale.setScalar(Math.sin(u * pi) * 4)
    }
  }
  return {
    update,
    calls,
    people,
    pool,
    whole,
    again,
    set gathering(value) { gathering = value; again(true) },
    get density() {
      return density
    },
    set density(f) {
      density = f
    },
    // Crowd figures drawn last frame (tests).
    get drawn() {
      if (lively) return lively.drawn
      return crowd.reduce((n, c) => n + (c.pieces[0]?.[1].count || 0), 0)
    },
  }
}
// Three boats on the river: the ferryman's own, which stays, and two that carry goods up from the sea (the one with the grain comes
// back when the ledger is settled). Drawn plank by plank from sections
// along the hull: keel, bilge, a painted strake, the rail; bow to +z.
export function boats(scene) {
  const fleet = [], { sin, cos, abs, min } = Math
  const tri = (a, b, c, col) => solid([a, c, b].map(([x, y, z]) => [x, z, y]), col)
  const quad = (a, b, c, d, col) => (tri(a, b, c, col), tri(a, c, d, col))
  const both = (a, b, c, d, col) => (quad(a, b, c, d, col), quad(d, c, b, a, col))
  const beam = (a, b, r, col, n = 5) => { // a round spar from a to b
    const v = new T.Vector3(...b).sub(new T.Vector3(...a)), l = v.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.divideScalar(l)), 'YXZ')
    cyl((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, l, col, n, 0.85, e.z, e.y, e.x)
  }
  const jar = (x, y, z, col) => { cyl(x, y + 0.13, z, 0.05, 0.26, col, 6, 3.4); cyl(x, y + 0.38, z, 0.17, 0.24, col, 6, 0.45); cyl(x, y + 0.6, z, 0.07, 0.22, col, 6, 1.2) }
  for (let i = 0; i < 3; i++) {
    const hull = new T.Group(), cargo = i > 0, N = 12, wide = cargo ? 1.36 : 1.16, paint = [0x1f6f74, 0xa8322a, 0xc98a2c][i]
    scene.add(hull)
    const at = (k) => { // one section: the points from keel to rail outside, then down inside
      const t = (k / N) * 2 - 1, b = wide * (1 - abs(t) ** 2.7) + 0.05 * (1 - abs(t)), up = t * t, z = t * 3.45, rail = 0.78 + 0.5 * up * up + (t > 0 ? 0.14 : 0.3) * up ** 3
      return [[0, -0.3 + 0.62 * up ** 3, z * 0.95], [b * 0.7, -0.12 + 0.55 * up ** 3, z * 0.97], [b * 0.96, rail - 0.36, z], [b, rail - 0.12, z], [b * 1.04, rail, z], [b * 0.9, rail, z], [b * 0.68, 0.2 + 0.7 * up ** 3, z * 0.96], [0, 0.18 + 0.7 * up ** 3, z * 0.96]]
    }
    const skin = [0x3b2a22, 0x7d4e30, paint, 0xe2b36a, 0xe2b36a, 0x8a5a38, 0x9a6a42]
    for (let k = 0; k < N; k++) {
      const p = at(k), q = at(k + 1), flip = ([x, y, z]) => [-x, y, z]
      for (let j = 0; j < 7; j++) {
        const c = j === 6 && k % 2 ? 0x8c5e3a : skin[j]
        quad(p[j], p[j + 1], q[j + 1], q[j], c)
        quad(...[q[j], q[j + 1], p[j + 1], p[j]].map(flip), c)
      }
      if (k && k % 2 === 0) for (const s of [-1, 1]) beam([s * p[6][0], p[6][1], p[6][2]], [s * p[5][0] * 0.98, p[5][1] - 0.03, p[5][2]], 0.045, 0x6a4028, 4) // ribs
    }
    // Stem and stern: a post at the bow with an eye on either side, a stern that curls over like a goose's neck.
    beam([0, 0.2, 3.28], [0, 1.62, 3.62], 0.09, wood)
    const neck = [[0, 0.3, -3.28], [0, 1.4, -3.62], [0, 1.95, -3.5], [0, 2.2, -3.16], [0, 2.1, -2.86]]
    for (let k = 1; k < neck.length; k++) beam(neck[k - 1], neck[k], 0.11 - k * 0.014, k > 2 ? 0xe2b36a : wood, 6)
    for (const s of [-1, 1]) {
      const eye = wide * (1 - 0.8 ** 2.7) + 0.02 // (where the painted strake is at z 2.76)
      cyl(s * eye, 0.86, 2.77, 0.13, 0.03, ivory, 9, 1, 0, s * 0.95, pi / 2)
      cyl(s * (eye + 0.012), 0.86, 2.78, 0.06, 0.03, dark, 7, 1, 0, s * 0.95, pi / 2)
      beam([s * (wide * 0.72), 1.35, -2.45], [s * (wide * 1.02), -0.25, -3.05], 0.05, 0x9a6a42) // the two steering oars
      box(s * wide * 1.0, -0.1, -3, 0.06, 0.62, 0.3, 0x9a6a42, 0, 0, 0.35)
    }
    beam([-wide * 0.95, 1.2, -2.4], [wide * 0.95, 1.2, -2.4], 0.06, wood)
    // What it carries.
    if (cargo) {
      box(0, 0.3, 0.1, 1.7, 0.06, 3.5, 0xc9a070)
      if (i === 1) {
        for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) jar((c - 1.5) * 0.4, 0.34, 1.5 - r * 0.42 + (c % 2) * 0.08, [brick, 0xd08a5a, 0xb5653f][(r + c) % 3])
        for (let c = 0; c < 3; c++) jar((c - 1) * 0.42, 0.92, 0.55 - c * 0.3, [0xd08a5a, brick, 0xb5653f][c])
      } else {
        for (const [x, y, z, a] of [[-0.4, 0.55, 1.3, 0.2], [0.42, 0.55, 1.2, -0.2], [-0.42, 0.55, 0.4, -0.1], [0.4, 0.55, 0.3, 0.15], [0, 0.95, 0.85, 0.5]]) rock(x, y, z, 0.42, 0.26, 0.34, 0xe0bf86, 0, a)
        for (const [x, z, h] of [[-0.42, -0.65, 0.62], [0.42, -0.7, 0.5]]) { box(x, 0.33 + h / 2, z, 0.68, h, 0.62, 0xa3784a); for (const y of [0.2, 0.75]) box(x, 0.33 + h * y, z, 0.71, 0.06, 0.65, 0x6a4028) }
      }
    } else {
      for (const z of [-1.5, 0.35, 1.6]) box(0, 0.62, z, 1.95 - abs(z) * 0.22, 0.08, 0.34, 0xa3784a)
      vase(0.32, 0.24, 1.05, 0.3, brick)
      cyl(-0.32, 0.4, 0.95, 0.3, 0.3, 0xc8a05e, 8, 1.25) // a basket, a net thrown down, two oars
      for (let k = 0; k < 6; k++) rock(-0.1 + sin(k * 1.1) * 0.24, 0.32, -0.55 + cos(k * 1.1) * 0.26, 0.2, 0.12, 0.2, k % 2 ? 0x8f9f8a : 0x7a8a76)
      for (const s of [-1, 1]) { beam([s * 0.72, 0.72, -1.6], [s * 0.66, 0.78, 1.7], 0.035, 0xc9a070, 4); box(s * 0.655, 0.785, 2, 0.17, 0.03, 0.62, 0xc9a070) }
    }
    // Mast, yard and a square sail, full of wind, sewn from strips.
    const mz = -0.95, top = cargo ? 4.15 : 3.75, half = cargo ? 1.45 : 1.2, low = cargo ? 1.75 : 1.55
    cyl(0, top / 2 + 0.3, mz, 0.085, top, wood, 7, 0.7)
    beam([-half - 0.15, top - 0.25, mz + 0.08], [half + 0.15, top - 0.25, mz + 0.08], 0.055, wood)
    const C = 7, R = 4, sail = (c, r) => { const u = c / C, v = r / R; return [(u - 0.5) * 2 * half * (1 - 0.05 * sin(v * pi)), top - 0.3 - (top - low) * v + 0.08 * cos((u - 0.5) * pi) * (r === R ? 1 : 0), mz + 0.12 + 0.62 * sin(min(1, v * 0.62 + 0.08) * pi) * (0.35 + 0.65 * cos((u - 0.5) * pi)) + (c % 2 ? 0.05 : 0)] }
    for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) both(sail(c, r + 1), sail(c + 1, r + 1), sail(c + 1, r), sail(c, r), c % 2 ? 0xf3e7cb : [0x1f8086, 0xb5382c, 0xd99a35][i])
    for (const s of [-1, 1]) {
      beam([0, top + 0.1, mz], [s * wide * 0.95, 0.85, mz - 0.5], 0.018, 0xb89a5a, 3)
      const [x, y, z] = sail(s > 0 ? C : 0, R)
      beam([x, y, z], [s * wide * 0.72, 1.05, -2.2], 0.015, 0xb89a5a, 3)
    }
    beam([0, top + 0.1, mz], [0, 1.55, 3.55], 0.018, 0xb89a5a, 3)
    batch(hull)
    hull.scale.setScalar(i ? 2.2 : 1.8)
    // (on the bigger map the bank runs across where the small one lay: it floats beside it, along the bank)
    const off = PLAN && !i
    hull.userData.yaw = i ? 0.08 : off ? 0.75 : 0.38
    hull.position.set(metre([-229, -236, -250][i]) - (off ? 8.5 : 0), 0, metre([126, 198, 290][i]))
    fleet.push(hull)
  }
  return fleet
}

// Roof removed. The changing benches and pools flank a clear central passage.
export function balneum(scene) {
  const jade = 0x267977
  for (let i = 0; i < 4; i++) {
    const z = -7 * i,
      accent = [wine, jade, 0xb57936, 0xb93e21][i]
    box(0, -0.27, z, 9, 0.5, 7, shadow)
    for (let j = -8; j <= 8; j++)
      for (let k = 0; k < 14; k++) {
        const edge = Math.abs(j) === 8 || k === 0 || k === 13
        const c = edge ? accent : pick([0xe9c597, 0xffdfa5, 0xf7d6a3, stone])
        box(j * 0.5, 0, z + k * 0.5 - 3.25, 0.484, 0.08, 0.484, c)
      }
    for (let j = 0; j < 16; j++) {
      const a = (tau * j) / 16
      box(
        0.95 * Math.cos(a),
        0.052,
        z + 0.95 * Math.sin(a),
        0.25,
        0.02,
        0.25,
        j % 2 ? accent : dark,
        0,
        pi / 4 + a,
      )
    }
    cyl(0, 0.054, z, 0.61, 0.025, accent, 8)
    box(0, 0.075, z, 0.62, 0.02, 0.62, ivory, 0, pi / 4)
    box(0, 0.092, z, 0.32, 0.02, 0.32, accent)
    for (const side of [-1, 1]) {
      const x = side * 2.8
      box(side * 4.32, 1.5, z, 0.22, 3, 7, accent)
      for (let y of [0.29, 1.33, 2.88]) box(side * 4.18, y, z, 0.13, 0.15, 7, stone)
      for (let j = -1; j <= 1; j++) {
        box(side * 4.17, 2.1, z + 2 * j, 0.14, 1.18, 1.74, trim)
        box(side * 4.15, 2.1, z + 2 * j, 0.15, 1.06, 1.62, accent)
        box(side * 4.13, 2.1, z + 2 * j, 0.16, 0.33, 0.33, ivory, 0, 0, pi / 4)
      }
      box(x, 0.68, z - 3.5, 2.96, 1.34, 0.25, accent)
      box(x, 1.37, z - 3.5, 3.04, 0.19, 0.36, stone)

      for (let j = 0; j < 5; j++)
        box(side * (1.95 + j * 0.44), 1.02, z - 3.35, 0.26, 0.26, 0.039, stone, pi / 4)
      if (i === 0) {
        box(x, 0.57, z, 1.55, 0.18, 4.82, wood)
        for (let j = -1; j <= 1; j++) {
          box(x, 0.33, z + 2 * j, 1.28, 0.61, 0.16, wood)
          box(side * 3.51, 2.19, z + 1.45 * j, 1.11, 0.1, 0.13, wood)
          const linen = pick([stone, jade, brick, ivory])
          box(side * 3.14, 1.53, z + 1.45 * j, 0.16, 1.35, 0.91, linen)
          box(side * 3.13, 1.02, z + 1.45 * j, 0.18, 0.08, 0.94, gold)
          box(side * 2.34, 0.71, z + 1.45 * j, 0.56, 0.14, 0.77, ivory)
        }
      } else if (i === 2) {
        for (let j of [-1, 1]) {
          box(x, 0.4, z + j * 1.91, 1.49, 0.78, 0.95, trim)
          box(x, 0.83, z + j * 1.91, 1.62, 0.15, 1.06, stone)
          vase(x, 0.92, z + j * 1.91, 0.28, jade)
          vase(x - side * 0.36, 0.92, z + j * 1.91 + 0.2, 0.18, brick)
        }
        cyl(x, 0.44, z, 0.49, 0.86, shadow, 10, 0.68)
        cyl(x, 0.91, z, 0.56, 0.28, 0x88492f, 12, 1.36)
        for (let j = -2; j <= 2; j++)
          rock(x + j * 0.19, 1.1, z + Math.sin(j) * 0.22, 0.19, 0.19, 0.19, j % 2 ? red : gold)
      } else {
        const water = i === 1 ? 0x187baa : 0xc48c57
        const base = i === 1 ? 0.12 : 0.71
        box(x, base / 2, z, 2.54, base, 4.87, trim)
        box(x, base, z, 2.52, 0.08, 4.86, water)
        for (let j of [-1, 1]) {
          box(x + 1.22 * j, base + 0.07, z, 0.24, 0.25, 5.15, stone)
          box(x, base + 0.07, z + j * 2.42, 2.2, 0.25, 0.31, stone)
        }
        for (let j = 0; j < 29; j++)
          box(
            x + rand() * 1.39 - 0.7,
            base + 0.05,
            z + rand() * 4.34 - 2.17,
            0.1 + rand() * 0.6,
            0.014,
            0.047,
            pick(i === 1 ? [0x96e4da, 0x4599a6, ivory] : [0xffcc83, ivory, trim]),
          )
        cyl(x, 1.09, z - 2.49, 0.22, 0.52, gold)
      }
    }
  }
  box(0, 1.4, -24.8, 8.5, 2.85, 0.4, red)
  for (let j = -2; j <= 2; j++) box(j * 1.6, 1.8, -24.48, 0.96, 0.96, 0.14, 0xffcd68, pi / 4)
  box(0, 0.06, 3.52, 8.5, 0.12, 0.35, stone)
  const shell = batch(scene)
  shell.castShadow = false
  const mist = surface((ctx, n) => {
    const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
    g.addColorStop(0, '#fff6de')
    g.addColorStop(1, '#fff6de00')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, n, n)
  })
  const steam = new T.Group()
  scene.add(steam)
  for (const x of [-2.7, -1.69, 1.69, 2.7])
    for (let j = 0; j < 8; j++) {
      const puff = new T.Sprite(
        new T.SpriteMaterial({ map: mist, color: 0xfff4d9, transparent: true, depthWrite: false }),
      )
      puff.position.set(x + rand() - 0.5, 1, -23 + j * 0.54)
      steam.add(puff)
    }
  return steam
}
// Barrel vault in independent bays. Cut the near bay back to its spring line.
export function vaults(scene) {
  const wing = new T.Group()
  scene.add(wing)
  wing.position.x = 85
  scene = wing
  const bays = [],
    guests = [],
    lights = []
  for (let i = 0; i < 4; i++) {
    const z = bathOrigin.z - i * 7,
      accent = [0x883b28, 0x096478, 0xd88327, 0xa2321b][i]
    const group = new T.Group()
    scene.add(group)
    for (let side of [-1, 1]) {
      for (let j = -5; j <= 5; j++) {
        const a = (j * pi) / 11
        box(
          side * 8.54 + 3.52 * Math.sin(a),
          5.8 + 3.52 * Math.cos(a),
          3.26,
          1.06,
          0.61,
          0.86,
          j % 2 ? trim : stone,
          -a,
        )
      }
      column(side * 12, 3.32, 0.11, 6, 0.52)
      box(side * 8.6, 9.34, 0, 7.9, 0.36, 7, accent)
      box(side * 8.6, 9.01, 0, 7.96, 0.37, 7, trim)
      column(side * 4.55, 3.32, 0.12, 6.4, 0.48)
      for (let j = 0; j < 4; j++) cyl(side * 4.55, 0.98 + j * 0.32, 3.32, 0.51, 0.12, accent)
      box(side * 4.55, 6.49, 0, 1.28, 0.34, 7, trim)
      box(side * 4.55, 6.74, 0, 1.52, 0.15, 7, ivory)
      for (let k = -2; k <= 2; k++) box(side * 4.55, 6.26, k * 1.34, 0.21, 0.25, 0.24, gold)
    }
    // Radiating brick courses, painted coffers and a central band of daylight.
    for (let j = -12; j <= 12; j++) {
      const a = (j * Math.PI) / 25
      const voussoir = (r, t, w, h, d, c) => box(r * Math.sin(a), 6.65 + r * Math.cos(a), t, w, h, d, c, -a)
      voussoir(4.66, 0, 0.613, 0.42, 7, j % 2 ? stone : ivory)
      voussoir(4.59, 3.34, 0.574, 0.7, 0.42, j % 2 ? stone : trim)
      voussoir(4.52, 3.59, 0.34, 0.31, 0.12, j % 2 ? accent : gold)
      voussoir(4.46, -3.22, 0.58, 0.57, 0.68, j % 2 ? trim : ivory)
      for (const t of [-1.84, 0.29, 2.42]) {
        voussoir(4.398, t, 0.49, 0.11, 1.89, j === 0 ? gold : accent)
        voussoir(4.33, t, 0.35, 0.052, 1.54, j === 0 ? ivory : trim)
        voussoir(4.295, t, 0.18, 0.04, 0.19, gold)
      }
    }
    batch(group, 0, 0, z).castShadow = false
    bays.push({ group, z })
    for (const side of [-1, 1]) {
      for (let j = -1; j <= 1; j++) {
        if ((j === side && i !== 1) || (!j && i === 2)) continue
        const a = person(i === 0 ? (j ? 'porter' : 'citizen') : j ? 'arena' : side > 0 ? 'fuller' : 'citizen')
        const x = side * (i === 0 ? 5.7 : i === 2 ? 5.53 : 5.51 + Math.abs(j) * 1.24)
        const y = i === 1 ? -0.9 : i === 3 ? -0.18 : 0.14
        a.g.position.set(x, y, z + j * 1.41)
        a.g.rotation.y = -side * (1.35 + j * 0.58)
        scene.add(a.g)
        guests.push({ a, y, i, j })
      }
    }
    const shaft = new T.Mesh(
      new T.CylinderGeometry(0.42, 1.62, 10, 16, 1, true),
      new T.MeshBasicMaterial({
        color: 0xffedac,
        transparent: true,
        opacity: 0.104,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    shaft.rotation.z = -0.29
    shaft.position.set(-0.55, 5, z)
    scene.add(shaft)
    lights.push(shaft)
    if (i >= 2) {
      const lamp = new T.Sprite(
        new T.SpriteMaterial({
          map: shade,
          color: i === 2 ? 0xff9933 : 0xff6e30,
          transparent: true,
          opacity: 0.19,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      )
      lamp.scale.set(16, 7, 1)
      lamp.position.set(0, 2.1, z)
      scene.add(lamp)
      lights.push(lamp)
    }
  }
  for (const side of [-1, 1]) {
    box(side * 8.49, 7.55, 11.28, 8.22, 9.1, 0.23, 0x8c3422)
    for (let n = 0; n < 4; n++) box(side * (5.61 + n * 1.98), 6.29, 11.48, 1.58, 4.86, 0.23, trim)
  }
  box(0, 16.9, 10.99, 29, 12, 0.22, 0xab6746)
  for (let j = -4; j <= 4; j++) {
    box(j * 3, 14.57, 11.17, 2.62, 6.5, 0.32, 0x215960)
    box(j * 3, 14.26, 11.36, 1.48, 1.48, 0.11, trim, pi / 4)
    box(j * 3, 14.26, 11.44, 1.21, 1.21, 0.1, 0x873322, pi / 4)
  }
  box(0, 11.23, 11.31, 29, 0.39, 0.5, stone)
  box(0, 10.97, 11.34, 29, 0.14, 0.52, gold)
  box(0, 6.38, 11.32, 8.12, 0.42, 0.34, gold)
  // Sunlit lunette above the hot bath.
  for (let j = -10; j <= 10; j++) {
    const h = Math.sqrt(14.4 - (j * 0.355) ** 2)
    box(j * 0.355, 6.45 + h / 2, 11.24, 0.328, h, 0.12, 0xffdf92)
    box(j * 0.355, 6.45 + h, 11.38, 0.35, 0.24, 0.19, gold)
  }
  const endWall = batch(scene)
  endWall.castShadow = false
  function animateBays(t, indoor, intercept) {
    endWall.visible = indoor
    for (const { group, z } of bays) {
      group.visible = indoor
    }
    for (const l of lights) l.visible = indoor
    for (const { a, y, i, j } of guests) {
      a.g.visible = indoor && !intercept(wing.position.x + a.g.position.x, a.g.position.z)
      if (!indoor) continue
      const f = t * 1.64 + i + j * 3 + a.g.position.x
      a.g.position.y = y + (i % 2 ? 0.065 * Math.sin(f) : 0)
      a.body.rotation.y = 0.32 * Math.sin(f * 0.42)
      a.limbs[0].rotation.x = -1.24 + Math.cos(f) * 0.66
      a.limbs[2].rotation.x = -1.04 + Math.sin(f) * 0.43
    }
  }
  animateBays.bays = [
    ...bays.map(({ group, z }) => ({ mesh: group.children[0], x: bathOrigin.x, z, w: 26, d: 7, bay: true })),
    { mesh: endWall, x: bathOrigin.x, z: bathOrigin.z - 24, w: 29, d: 1, bay: true },
  ]
  return animateBays
}

// Small groups for chance encounters. The same set can be visited from any street.
export function tableaux(scene) {
  const stage = new T.Group()
  stage.visible = false
  scene.add(stage)
  const sets = []
  for (let i = 0; i < 6; i++) {
    const g = new T.Group()
    stage.add(g)
    const pale = 0xa3784a, both = [-1, 1], { sin, cos } = Math
    const wheel = (x, y, z, r, rx, rz) => { cyl(x, y, z, r, 0.07, dark, 12, 1, rz, 0, rx); cyl(x, y, z, r * 0.86, 0.09, wood, 12, 1, rz, 0, rx); cyl(x, y, z, r * 0.2, 0.2, trim, 7, 1, rz, 0, rx) }
    const bucket = (x, z, water) => { cyl(x, 0.16, z, 0.13, 0.32, wood, 8, 1.3); cyl(x, 0.2, z, 0.152, 0.04, dark, 8, 1.05); cyl(x, 0.325, z, 0.15, 0.01, water ? 0x4fb0c2 : dark, 8) }
    const flame = (x, y, z, s) => { cyl(x, y + 0.12 * s, z, 0.1 * s, 0.26 * s, 0xff8a24, 5, 0.1); cyl(x + 0.04 * s, y + 0.09 * s, z + 0.05 * s, 0.06 * s, 0.17 * s, 0xffd35a, 4, 0.1) }
    const sack = (x, y, z, a, c = 0xd9c08d) => { rock(x, y + 0.2, z, 0.3, 0.22, 0.26, c, 0, a); box(x, y + 0.43, z, 0.1, 0.1, 0.1, 0xc9a868, 0, a) }
    if (i === 0) { // the cart has gone down on one side; the grain has run out, a modius stands ready
      box(0, 0.5, -0.72, 1.5, 0.08, 0.95, wood, -0.3)
      for (const s of both) box(0.03, 0.63, -0.72 + s * 0.46, 1.5, 0.2, 0.05, brick, -0.3)
      for (let k = 0; k < 4; k++) box(-0.6 + k * 0.4, 0.72 - k * 0.12, -0.245, 0.06, 0.32, 0.04, wood, -0.3)
      wheel(-0.62, 0.42, -0.14, 0.42, pi / 2, 0)
      wheel(0.92, 0.08, 0.25, 0.42, 0.1, 0.05)
      box(0.5, 0.12, -0.2, 0.62, 0.08, 0.08, trim, 0.25, 0.4) // the split axle
      cyl(0.42, 0.16, 0.12, 0.62, 0.32, 0xe0b04a, 10, 0.12)
      cyl(0.1, 0.09, 0.42, 0.42, 0.18, 0xd2a03e, 9, 0.12)
      for (let k = 0; k < 9; k++) rock(sin(k * 2.2) * 0.72 + 0.2, 0.025, 0.35 + cos(k * 1.7) * 0.42, 0.05, 0.03, 0.05, 0xf0c868)
      cyl(-0.5, 0.17, 0.5, 0.2, 0.34, pale, 10, 0.95); cyl(-0.5, 0.32, 0.5, 0.205, 0.05, dark, 10); cyl(-0.5, 0.35, 0.5, 0.17, 0.02, 0xe0b04a, 10)
      sack(-0.35, 0.55, -0.72, 0.3); sack(0.95, 0, -0.5, -0.4)
    } else if (i === 1) { // the potter's table under the spear of the auction
      for (const s of both) for (const e of both) box(s * 0.68, 0.38, e * 0.32, 0.08, 0.76, 0.08, wood, s * 0.07)
      for (let k = 0; k < 3; k++) box(0, 0.79, (k - 1) * 0.29, 1.6, 0.06, 0.28, k % 2 ? pale : 0xb98a58)
      for (let k = 0; k < 5; k++) { const x = -0.62 + k * 0.17; cyl(x, 0.86, 0.26, 0.055, 0.07, 0xc8623a, 7, 1.25); box(x, 0.88, 0.35, 0.045, 0.035, 0.09, 0xc8623a) } // lamps
      for (const [x, z, s, c] of [[-0.5, -0.15, 1, brick], [-0.12, -0.2, 1.25, 0xd08a5a], [0.28, -0.12, 0.95, 0x3a3430], [0.6, -0.18, 1.1, brick]]) { cyl(x, 0.82 + 0.1 * s, z, 0.07 * s, 0.2 * s, c, 8, 1.8); cyl(x, 0.82 + 0.26 * s, z, 0.126 * s, 0.12 * s, c, 8, 0.45); cyl(x, 0.82 + 0.36 * s, z, 0.055 * s, 0.09 * s, c, 8, 1.35) }
      for (let k = 0; k < 4; k++) cyl(0.5, 0.84 + k * 0.035, 0.22, 0.1, 0.035, k % 2 ? 0xb0432a : 0xc8623a, 9, 1.35)
      cyl(0.98, 1.35, -0.5, 0.026, 2.7, pale, 6); cyl(0.98, 2.82, -0.5, 0.06, 0.32, 0x9aa0a4, 4, 0.05); cyl(0.98, 2.66, -0.5, 0.04, 0.08, gold, 6)
      box(0.98, 2.3, -0.36, 0.03, 0.42, 0.26, wine)
      vase(-0.95, 0, -0.45, 0.3, brick)
    } else if (i === 2) { // the herald's board; the letter lies by the gutter
      for (const s of both) { box(s * 0.78, 1.3, -0.3, 0.12, 2.6, 0.12, wood); cyl(s * 0.78, 0.08, -0.3, 0.2, 0.16, stone, 7, 0.8) }
      box(0, 1.72, -0.3, 1.46, 1.16, 0.07, ivory)
      for (const y of [1.12, 2.32]) box(0, y, -0.3, 1.66, 0.09, 0.12, red)
      prism(0, 2.6, -0.3, 1.9, 0.34, 0.42, 0xb5533a)
      for (let k = 0; k < 7; k++) box((k % 3) * -0.03, 2.14 - k * 0.14, -0.255, [1.1, 1.16, 0.94, 1.12, 1.04, 1.14, 0.6][k], 0.035, 0.012, k ? 0x4a3830 : red)
      box(0.15, 0.02, 0.45, 1.5, 0.04, 0.3, 0x7a7268) // gutter
      cyl(0.1, 0.13, 0.42, 0.05, 0.42, 0xf3e4c0, 8, 1, pi / 2, 0.35); cyl(0.1, 0.13, 0.42, 0.056, 0.05, wine, 8, 1, pi / 2, 0.35)
      cyl(-0.45, 0.17, 0.02, 0.22, 0.34, stone, 7, 0.9)
    } else if (i === 3) { // a handcart rolled across the gap, the purse and its coins on the paving
      box(0, 0.6, -0.55, 1.5, 0.08, 0.8, wood)
      for (const s of both) { box(0, 0.75, -0.55 + s * 0.38, 1.5, 0.24, 0.05, pale); wheel(0, 0.34, -0.55 + s * 0.5, 0.34, pi / 2, 0); box(-0.95, 0.68, -0.55 + s * 0.32, 0.8, 0.055, 0.055, pale, 0.16) }
      box(0.72, 0.75, -0.55, 0.05, 0.24, 0.76, pale)
      for (let k = 0; k < 7; k++) rock(-0.45 + (k % 4) * 0.3, 0.78 + (k > 3 ? 0.17 : 0), -0.6 + (k % 2) * 0.2, 0.17, 0.15, 0.17, [0x7f9a48, 0x6a8a3c, 0x94ad5a][k % 3])
      rock(0.25, 0.1, 0.35, 0.16, 0.11, 0.13, 0x7a4a2c, 0, 0.5); cyl(0.4, 0.11, 0.42, 0.05, 0.12, 0x7a4a2c, 7, 1.6, -1.2)
      for (let k = 0; k < 11; k++) cyl(0.35 + sin(k * 2.4) * 0.06 * k, 0.018 + (k % 3) * 0.008, 0.55 + cos(k * 2.4) * 0.045 * k, 0.045, 0.014, k % 3 ? 0xc9ccd0 : gold, 8)
    } else if (i === 4) { // the awning has caught: poles, a burnt cloth, buckets
      for (const s of both) { cyl(s * 0.85, 1.15, -0.65, 0.045, 2.3, wood, 6); cyl(s * 0.85, 0.95, 0.15, 0.04, 1.9, wood, 6) }
      for (let k = 0; k < 6; k++) { const x = -0.85 + k * 0.34, burnt = k > 2; if (k === 4) continue; box(x, burnt ? 2.16 : 2.06, burnt ? -0.5 : -0.25, 0.33, 0.035, burnt ? 0.4 : 0.92, burnt ? 0x2f2824 : k % 2 ? ivory : brick, 0, 0, 0.45) }
      for (const [x, y, z, s] of [[0.2, 2, -0.3, 1.5], [0.5, 2.15, -0.5, 1.9], [0.82, 2, -0.35, 1.4], [0.36, 1.92, -0.1, 0.9]]) flame(x, y, z, s)
      box(0, 0.62, -0.5, 1.5, 0.07, 0.5, pale); for (const s of both) box(s * 0.62, 0.3, -0.5, 0.09, 0.6, 0.42, wood)
      for (let k = 0; k < 4; k++) { cyl(-0.5 + k * 0.33, 0.7, -0.5, 0.14, 0.09, 0xc98a4a, 9, 0.8) }
      bucket(-0.55, 0.42, true); bucket(-0.18, 0.55, true); bucket(0.5, 0.45, false)
      cyl(0.18, 0.012, 0.4, 0.4, 0.02, 0x7fb8c0, 9)
    } else { // the bier: a couch on poles under its pall, a wreath, two torches
      for (const s of both) { box(s * 0.36, 0.72, -0.25, 0.07, 0.07, 2.1, wood); for (const e of both) cyl(s * 0.36, 0.36, -0.25 + e * 0.72, 0.045, 0.72, trim, 6, 1.3) }
      box(0, 0.79, -0.25, 0.84, 0.1, 1.7, wine)
      for (const s of both) for (let k = 0; k < 7; k++) box(s * (0.43 + (k % 2) * 0.025), 0.6, -0.97 + k * 0.24, 0.04, 0.4, 0.235, k % 2 ? 0x7a2333 : wine)
      for (let k = 0; k < 4; k++) box((k - 1.5) * 0.21, 0.6, 0.61 + (k % 2) * 0.02, 0.205, 0.4, 0.04, k % 2 ? 0x7a2333 : wine)
      for (const s of both) box(s * 0.37, 0.85, -0.25, 0.08, 0.03, 1.72, gold)
      vase(0, 0.84, -0.6, 0.3, ivory)
      for (let k = 0; k < 12; k++) { const a = (k / 12) * tau; rock(sin(a) * 0.23, 0.88, 0.12 + cos(a) * 0.23, 0.075, 0.05, 0.075, k % 3 ? 0x5f7f3a : 0xe9dcc0) }
      for (const s of both) { cyl(s * 0.78, 0.8, -1.05, 0.035, 1.6, wood, 6, 1.5); cyl(s * 0.78, 1.62, -1.05, 0.06, 0.12, dark, 7, 1.4); flame(s * 0.78, 1.66, -1.05, 1.2) }
    }
    const prop = batch(g)
    const cast = [
      ['porter', 'livia'],
      ['gaius', 'vendor'],
      ['eques', 'runner'],
      ['soldier', 'citizen'],
      ['livia', 'porter'],
      ['priest', 'flavia'],
    ][i].map((id, j) => {
      const a = person(id)
      g.add(a.g)
      a.g.position.set(j ? 1.35 : -1.35, 0.1, 0)
      a.g.rotation.y = j ? -1.13 : 1.13
      return a
    })
    sets.push({ g, cast, prop })
  }
  let active
  return {
    stage(q, i) {
      stage.visible = !!q
      if (!q) return
      stage.position.set(q.x, 0.04, q.z)
      active = sets[i]
      sets.forEach((set) => (set.g.visible = set === active))
    },
    animate(t, intercept) {
      if (stage.visible) {
        active.prop.visible = !intercept(stage.position.x, stage.position.z, 1.5)
        active.cast.forEach((a, j) => {
          a.g.visible = !intercept(stage.position.x + a.g.position.x, stage.position.z)
          a.body.rotation.x = 0.19 + 0.21 * Math.sin(t * 2 + j * 3)
          a.limbs[j * 2].rotation.x = -1.3 + 0.54 * Math.sin(t * 3 + j)
        })
      }
    },
  }
}

// Street-sized silhouettes share the metalwork and pigment of the worn kit.
export function foundObject(k) {
  const g = new T.Group()
  cyl(0, 0.01, 0, 0.56, 0.024, 0x874923, 24)
  cyl(0, 0.03, 0, 0.53, 0.022, gold, 24)
  cyl(0, 0.05, 0, 0.48, 0.022, 0x463338, 24)
  batch(g)
  const weapon = armament(k, g)
  if (weapon) {
    const pole = ['pilum', 'hasta', 'trident'].includes(k)
    weapon.position.set(pole ? -0.38 : -0.46, 0.2, -0.17)
    weapon.rotation.y = 1.12
    weapon.rotation.z = 0.52
    weapon.scale.set(pole ? 0.93 : 1.7, 1, pole ? 0.64 : 1.03)
    if (['pilum', 'gladius', 'pugio'].includes(k)) {
      // Seat the lowest edge on the plinth after turning the weapon.
      weapon.position.y = 0
      weapon.position.y = 0.061 - new T.Box3().setFromObject(weapon, true).min.y
    }
  } else if (k === 'parma' || k === 'scutum') {
    const board = shield(k, g)
    board.rotation.z = 1.57
    board.position.set(0, k === 'scutum' ? 0.085 : 0.12, 0)
    board.scale.setScalar(0.64)
  } else {
    if (k === 'coin') {
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 4 - i; j++)
          cyl(
            0.24 * Math.cos(i * 2.1),
            0.11 + j * 0.083,
            0.24 * Math.sin(i * 2.1),
            0.21,
            0.074,
            j % 2 ? 0xffda65 : gold,
          )
    } else if (k === 'beans') {
      cyl(0, 0.14, 0, 0.27, 0.16, 0xc28042, 9, 1.41)
      for (let i = 0; i < 6; i++)
        rock(0.22 * Math.cos(i), 0.24, 0.22 * Math.sin(i), 0.126, 0.105, 0.102, 0x282031, 0.3, -i)
      rock(0, 0.33, 0, 0.157, 0.111, 0.11, 0x392839, 0.38)
    } else if (k === 'rattle') {
      cyl(0, 0.256, 0, 0.074, 0.39, wood, 7)
      cyl(0, 0.425, 0, 0.154, 0.078, gold, 8)
      rock(0, 0.626, 0, 0.302, 0.308, 0.297, 0xb87632)
      cyl(0, 0.619, 0, 0.29, 0.059, gold, 10)
      for (const s of [-1, 1]) box(s * 0.092, 0.747, 0.231, 0.043, 0.134, 0.034, dark, -0.24 * s)
    } else if (k === 'libum') {
      rock(0, 0.232, 0, 0.464, 0.214, 0.437, 0xc77637)
      cyl(0, 0.377, 0, 0.34, 0.093, 0xffb937, 9, 0.87)
      for (const s of [-1, 1]) rock(s * 0.105, 0.44, 0, 0.181, 0.044, 0.076, leaf[1], 0, s * 0.62)
    } else if (k === 'scrap') {
      box(0, 0.133, 0, 0.642, 0.134, 0.274, 0xb47437, 0, 0.64)
      box(0, 0.253, 0, 0.556, 0.129, 0.229, 0xd18c48, 0, -0.67)
      cyl(0.11, 0.339, 0.168, 0.081, 0.414, 0x618976, 7, 1, 1.47, -0.63)
    } else if (k === 'rivets') {
      for (const x of [-0.23, 0, 0.23]) {
        const z = x ? -0.122 : 0.184
        cyl(x, 0.235, z, 0.067, 0.35, 0xab632d, 7)
        cyl(x, 0.448, z, 0.156, 0.107, 0xe6a742, 8, 0.77)
      }
    } else if (['copper', 'tin', 'ironbar', 'bronzebar'].includes(k)) {
      // M2: imported bars and the forge's bronze ingots, stacked crosswise.
      const c = { copper: 0xd0703f, tin: 0xd6dbe0, ironbar: 0x6f7c88, bronzebar: 0xe2a447 }[k]
      for (let i = 0; i < 3; i++) {
        const up = i === 2
        box(up ? 0 : (i - 0.5) * 0.3, up ? 0.27 : 0.11, 0, up ? 0.62 : 0.26, 0.16, up ? 0.26 : 0.6, c)
      }
    } else if (k === 'bloom' || k === 'charcoal') {
      for (let i = 0; i < (k === 'bloom' ? 1 : 6); i++)
        rock(k === 'bloom' ? 0 : 0.22 * Math.cos(i), k === 'bloom' ? 0.24 : 0.12, k === 'bloom' ? 0 : 0.22 * Math.sin(i),
          k === 'bloom' ? 0.36 : 0.13, k === 'bloom' ? 0.26 : 0.11, k === 'bloom' ? 0.32 : 0.12, k === 'bloom' ? 0x5f5a58 : 0x2e2a2c, i)
    } else if (k === 'fittings') {
      for (const s of [-1, 1]) box(s * 0.18, 0.14, 0, 0.06, 0.18, 0.4, 0xe2a447)
      for (const z of [-0.18, 0.18]) box(0, 0.14, z, 0.42, 0.18, 0.06, 0xe2a447)
      box(0, 0.16, 0, 0.05, 0.05, 0.5, 0xa5652a)
      cyl(0.36, 0.1, 0.2, 0.08, 0.12, gold, 8)
    } else if (k === 'ash') {
      for (let i = 0; i < 3; i++) cyl(-0.2 + i * 0.2, 0.12 + (i % 2) * 0.16, 0, 0.1, 0.8, 0xc9a77a, 7, 1, 0, 0, pi / 2)
    } else if (k === 'wool' || k === 'cheese' || k === 'honey') {
      if (k === 'wool') for (let i = 0; i < 4; i++) rock(0.18 * Math.cos(i * 1.6), 0.2, 0.18 * Math.sin(i * 1.6), 0.2, 0.17, 0.2, 0xefe6d2)
      else if (k === 'cheese') cyl(0, 0.14, 0, 0.32, 0.24, 0xf1d98a, 12)
      else {
        rock(0, 0.24, 0, 0.26, 0.24, 0.26, 0xe0a42e)
        cyl(0, 0.46, 0, 0.12, 0.08, wood, 8)
      }
    } else if (k === 'mail') {
      hamata(10)
      cyl(0, 0.96, 0, 0.359, 0.144, wood)
      box(0, 0.98, 0.35, 0.16, 0.12, 0.04, gold)
      for (let i = 1; i < pos.length; i += 3) pos[i] -= 0.47
    } else if (k === 'coolus') {
      shape('skullcap', () => new T.SphereGeometry(1, 12, 4, 0, tau, 0, pi / 2),
        0, 0.2, 0, 0.39, 0.37, 0.39, 0xc98a3c)
      cyl(0, 0.2, 0, 0.4, 0.05, 0xeab45a, 12)
      box(0, 0.18, -0.4, 0.58, 0.035, 0.28, 0xc98a3c, 0, 0, -0.1)
      cyl(0, 0.6, 0, 0.045, 0.07, 0xeab45a, 8)
      for (const s of [-1, 1]) box(s * 0.32, 0.13, 0.13, 0.035, 0.14, 0.21, 0xc98a3c, 0, -s * 0.42)
    } else if (k === 'amphora' || k === 'garum' || k === 'antidote') {
      const c = { amphora: brick, garum: 0x9a5a2c, antidote: 0x5b8a3b }[k] // M2
      const tall = k === 'amphora' ? 1.4 : 0.8
      rock(0, 0.42 * tall, 0, 0.3, 0.34 * tall, 0.3, c)
      cyl(0, 0.82 * tall, 0, 0.1, 0.22 * tall, c, 8)
      cyl(0, 0.08, 0, 0.04, 0.16, c, 6, 3)
      if (k === 'amphora') for (const s of [-1, 1]) box(s * 0.2, 1.05, 0, 0.06, 0.3, 0.07, c, s * 0.3)
      cyl(0, 0.94 * tall, 0, 0.12, 0.05, gold, 8)
    } else if (k === 'lantern') {
      cyl(0, 0.36, 0, 0.26, 0.58, 0xf0c779, 8)
      for (const y of [0.06, 0.66]) cyl(0, y, 0, 0.3, 0.06, 0xb07832, 8)
      for (let i = 0; i < 4; i++) box(0.27 * Math.cos(i * pi / 2), 0.36, 0.27 * Math.sin(i * pi / 2), 0.04, 0.6, 0.04, 0xb07832)
      rock(0, 0.36, 0, 0.09, 0.15, 0.09, 0xff9a2e)
      shape('ring', () => new T.TorusGeometry(1, 0.28, 4, 10), 0, 0.82, 0, 0.09, 0.09, 0.09, 0xb07832)
    } else if (k === 'antefix') {
      box(0, 0.3, 0, 0.5, 0.6, 0.1, 0xc4602f)
      cyl(0, 0.6, 0, 0.25, 0.1, 0xc4602f, 10, 1, 0, 0, pi / 2)
      rock(0, 0.42, 0.07, 0.12, 0.12, 0.04, gold)
    } else if (k === 'mould') {
      box(0, 0.12, 0, 0.62, 0.22, 0.48, brick)
      cyl(0, 0.24, 0, 0.15, 0.03, 0x9c4223, 12)
      rock(0, 0.25, 0, 0.07, 0.02, 0.07, gold)
    } else if (k === 'phalerae') {
      for (const s of [-1, 1]) box(s * 0.196, 0.427, 0, 0.105, 0.728, 0.092, dark)
      for (const y of [0.217, 0.578]) box(0, y, 0, 0.431, 0.093, 0.085, wood)
      for (const [x, y] of [[-0.196, 0.578], [0.196, 0.578], [0, 0.397], [-0.196, 0.217], [0.196, 0.217]])
        cyl(x, y, 0.082, 0.14, 0.109, gold, 8, 0.7, 0, 0, pi / 2)
    } else if (k === 'montefortino' || k === 'leathercap') {
      const helmet = k === 'montefortino'
      const y = helmet ? 0.374 : 0.111
      shape('skullcap', () => new T.SphereGeometry(1, 12, 4, 0, tau, 0, pi / 2),
        0, y, 0, 0.39, helmet ? 0.333 : 0.264, 0.39, helmet ? 0xc1843a : 0x845032)
      cyl(0, y, 0, 0.401, 0.074, helmet ? 0xe5a94b : 0x583122)
      if (helmet) {
        cyl(0, 0.74, 0, 0.07, 0.13, gold, 8, 1.42)
        box(0, 0.34, -0.33, 0.54, 0.062, 0.31, 0xc98c40, 0, 0, -0.27)
        for (const s of [-1, 1])
          box(s * 0.288, 0.218, 0.196, 0.23, 0.31, 0.081, 0xd19743, 0, s * 0.93)
      }
    } else if (k === 'pectorale') {
      for (const s of [-1, 1]) {
        box(s * 0.214, 0.452, 0, 0.095, 0.59, 0.277, 0x613422, -s * 0.15)
        box(s * 0.202, 0.669, 0, 0.144, 0.145, 0.31, 0x923b32, -s * 0.15)
      }
      box(0, 0.349, 0.158, 0.577, 0.577, 0.1, 0xf5b74d)
      box(0, 0.349, 0.215, 0.467, 0.467, 0.042, 0xb46b2b)
      cyl(0, 0.349, 0.261, 0.134, 0.095, 0xeaa446, 8, 0.62, 0, 0, pi / 2)
    } else if (k === 'lemhood') {
      rock(0, 0.464, -0.033, 0.47, 0.438, 0.45, 0xb9c8e2)
      rock(0, 0.371, 0.194, 0.311, 0.332, 0.22, 0x40465c)
      for (const s of [-1, 1]) {
        box(s * 0.312, 0.324, 0.14, 0.163, 0.508, 0.498, 0xb9c8e2, 0.234 * s)
        box(s * 0.145, 0.607, 0.283, 0.348, 0.114, 0.227, 0xd8e2f2, -s * 0.392)
      }
    } else if (k === 'lemshroud') {
      const lengths = [0.63, 0.46, 0.735, 0.551, 0.675]
      for (let j = -2; j <= 2; j++) {
        const h = lengths[j + 2]
        box(j * 0.14, 0.802 - h / 2, 0.022 * j * j, 0.16, h, 0.16, j % 2 ? 0xb9c8e2 : 0xd8e2f2, j * 0.083)
      }
      rock(0, 0.76, 0, 0.437, 0.132, 0.226, 0xb9c8e2)
      rock(-0.193, 0.739, 0.188, 0.083, 0.09, 0.058, 0x48536c)
    } else if (k === 'lemring') {
      shape('beanRing', () => new T.TorusGeometry(0.285, 0.074, 5, 12), 0, 0.363, 0, 1, 1, 1, 0x545669, 0, 0, -0.39)
      rock(0, 0.637, -0.06, 0.163, 0.135, 0.113, 0x1b1521, -0.52)
    } else if (k === 'galea' || k === 'cap') {
      const metal = k === 'cap' ? 0x875436 : gold
      cyl(0, 0.33, 0, 0.36, 0.36, metal, 10, 0.7)
      cyl(0, 0.2, 0, 0.41, 0.07, metal)
      if (k === 'galea') {
        for (const side of [-1, 1]) box(0.29 * side, 0.18, 0.12, 0.1, 0.29, 0.24, gold)
        for (let j = -2; j <= 2; j++)
          box(0, 0.61 - 0.025 * j * j, j * 0.145, 0.12, 0.22, 0.16, j % 2 ? red : wine)
      }
    } else if (
      ['boots', 'greaves', 'guards', 'sandals', 'gloves', 'prize', 'wraps', 'indigo', 'linen'].includes(k)
    ) {
      const c = {
        greaves: gold,
        guards: 0xac593c,
        prize: gold,
        linen: ivory,
        indigo: 0x38428f,
        boots: dark,
        gloves: wood,
        sandals: 0xd78640,
        wraps: red,
      }[k]
      for (const side of [-1, 1]) {
        const h = k === 'greaves' ? 0.58 : 0.3
        cyl(side * 0.21, h / 2 + 0.08, 0, 0.15, h, c, 8, 1.16)
        cyl(side * 0.21, h + 0.08, 0, 0.18, 0.052, gold, 8)
        if (['gloves', 'prize'].includes(k)) rock(side * 0.096, 0.29, 0.12, 0.084, 0.11, 0.095, c)
        if (['guards', 'wraps', 'linen', 'indigo'].includes(k))
          box(side * 0.21, 0.24, 0.146, 0.22, 0.055, 0.023, ivory, side * 0.54)
        if (['boots', 'sandals'].includes(k)) box(side * 0.21, 0.09, 0.09, 0.32, 0.07, 0.55, dark)
        if (k !== 'greaves' && k !== 'guards') box(side * 0.21, 0.14, 0.12, 0.29, 0.16, 0.48, c)
      }
    } else if (
      ['bronze', 'imperial', 'vest', 'hide', 'tunic', 'pads', 'clinker', 'sagum', 'cloak', 'subarmalis', 'padded'].includes(k)
    ) {
      const c = {
        subarmalis: 0xe9dcc0,
        padded: 0xb43226,
        imperial: gold,
        clinker: 0xff6413, sagum: wine,
        cloak: 0x7f406b,
        tunic: ivory,
        hide: wood,
        vest: 0xa38b76,
        bronze: 0xb86e32,
        pads: 0x5d7062,
      }[k]
      box(0, 0.42, 0, 0.56, 0.66, 0.36, c)
      box(0, 0.64, 0, 0.87, 0.24, 0.36, c)
      box(0, 0.31, 0, 0.58, 0.09, 0.38, wood)
      box(0, 0.31, 0.21, 0.13, 0.1, 0.05, gold)
      cyl(0, 0.75, 0, 0.13, 0.05, dark)
    } else if (k === 'signet' || k === 'eagle' || k === 'cingulum') {
      cyl(0, 0.2, 0, 0.35, 0.19, k === 'cingulum' ? wood : gold)
      cyl(0, 0.3, 0, 0.26, 0.02, dark)
      rock(0, 0.29, 0.3, 0.16, 0.11, 0.11, k === 'signet' ? red : gold)
    } else if (k === 'fish') {
      rock(0, 0.2, 0, 0.36, 0.16, 0.18, 0x72b9c1)
      rock(0.35, 0.22, 0, 0.12, 0.19, 0.07, 0x286b88)
      rock(-0.18, 0.23, 0.15, 0.04, 0.046, 0.04, dark)
    } else if (['grain', 'flax', 'herbs', 'madder', 'myrtle'].includes(k)) {
      for (let j = -2; j <= 2; j++) {
        box(j * 0.09, 0.32, 0, 0.045, 0.55, 0.05, leaf[0])
        rock(
          j * 0.09,
          0.57 - 0.034 * j * j,
          0,
          0.075,
          0.17,
          0.09,
          k === 'grain' ? gold : k === 'flax' ? 0x969cf1 : k === 'madder' ? 0xa2392a : k === 'myrtle' ? 0xf4f1e6 : leaf[j + 2],
        )
      }
      box(0, 0.29, 0, 0.46, 0.08, 0.1, wood)
    } else if (k === 'puls' || k === 'patina' || k === 'savillum') {
      cyl(0, 0.13, 0, 0.42, 0.14, k === 'patina' ? 0xc86a3a : brick, 12, 1.3)
      cyl(0, 0.21, 0, 0.47, 0.03, k === 'puls' ? 0xefd9a3 : k === 'savillum' ? 0xe8b04a : 0xf59423, 12)
      if (k === 'patina') rock(0, 0.27, 0, 0.3, 0.09, 0.12, 0x72b9c1)
    } else if (k === 'stew') {
      cyl(0, 0.28, 0, 0.29, 0.36, brick, 12, 1.55)
      cyl(0, 0.46, 0, 0.39, 0.04, 0xf59423)
      for (let i = -1; i <= 1; i++) rock(0.18 * i, 0.51, 0.09 * i, 0.09, 0.06, 0.09, leaf[0])
    } else if (['feast', 'basket', 'olives', 'ration'].includes(k)) {
      cyl(0, 0.27, 0, 0.31, 0.39, 0xc78642, 10, 1.41)
      for (let i = 0; i < 3; i++) cyl(0, 0.14 + 0.14 * i, 0, 0.36 + i * 0.05, 0.04, 0x7a4928)
      for (const side of [-1, 1]) box(side * 0.32, 0.55, 0, 0.06, 0.45, 0.06, wood)
      box(0, 0.78, 0, 0.67, 0.07, 0.08, wood)
      if (k !== 'basket')
        for (let i = 0; i < 8; i++)
          rock(
            Math.cos(i) * 0.27,
            0.47,
            Math.sin(i) * 0.27,
            0.14,
            0.13,
            0.13,
            k === 'olives' ? leaf[i % 4] : i % 2 ? gold : red,
          )
    } else if (k === 'tablet' || k === 'clay') {
      if (k === 'tablet') {
        box(0, 0.37, 0, 0.72, 0.6, 0.12, brick)
        for (let i = 0; i < 3; i++) box(-0.04, 0.23 + i * 0.15, 0.071, 0.4 + 0.08 * i, 0.052, 0.02, wood)
        rock(0.21, 0.25, 0.09, 0.13, 0.13, 0.06, wine)
      } else {
        rock(0, 0.23, 0, 0.46, 0.23, 0.38, brick)
        rock(-0.08, 0.44, 0.04, 0.28, 0.19, 0.23, 0xe88754)
      }
    } else if (k === 'lamp') {
      rock(0, 0.22, 0, 0.36, 0.19, 0.33, brick)
      box(0.33, 0.25, 0, 0.4, 0.18, 0.22, 0xed9e4d)
      rock(0.46, 0.47, 0, 0.095, 0.22, 0.093, gold)
      rock(0.46, 0.42, 0.05, 0.08, 0.13, 0.07, ivory)
    } else if (['band', 'cloth', 'sail', 'kit', 'redcloth', 'felt', 'poultice', 'dressing', 'case'].includes(k)) {
      const dye = { cloth: 0x634491, redcloth: 0xb43226, felt: 0x8f7f6a, poultice: 0xc99b5f }[k] || ivory
      for (let i = 0; i < (['band', 'poultice', 'dressing', 'felt'].includes(k) ? 1 : 3); i++) {
        cyl(0, 0.19 + 0.22 * i, 0, 0.14, 0.77, dye, 10, 1, pi / 2)
        for (const side of [-1, 1])
          cyl(side * 0.23, 0.19 + 0.22 * i, 0, 0.15, 0.08, k === 'kit' ? 0x308372 : gold, 10, 1, pi / 2)
      }
    } else if (k === 'bread') {
      rock(0, 0.24, 0, 0.48, 0.23, 0.44, 0xe79535)
      for (let i = -1; i <= 1; i++) box(i * 0.17, 0.45 - Math.abs(i) * 0.036, 0, 0.06, 0.04, 0.42, 0xffde87)
    } else if (['water', 'wine', 'posca', 'oil', 'tonic', 'salve', 'vase'].includes(k)) {
      const glaze = {
        water: 0x1cc8df,
        wine,
        oil: 0x78852b,
        posca: 0xcf5025,
        tonic: 0x398a79,
        salve: 0xffcf78,
        vase: brick,
      }[k]
      if (k === 'water' || k === 'vase') {
        for (const side of k === 'vase' ? [-1, 1] : [1]) {
          box(0.31 * side, 0.68, 0, 0.35, 0.09, 0.11, gold)
          box(0.45 * side, 0.5, 0, 0.09, 0.41, 0.11, glaze)
          box(0.35 * side, 0.33, 0, 0.25, 0.09, 0.11, glaze)
        }
      }
      rock(0, 0.36, 0, 0.32, 0.35, 0.32, glaze)
      cyl(0, 0.67, 0, 0.137, 0.28, glaze)
      cyl(0, 0.8, 0, 0.164, 0.075, gold)
      cyl(0, 0.35, 0, 0.32, 0.092, ivory)
    } else if (k === 'glandes') {
      for (let i = 0; i < 6; i++)
        rock(0.27 * Math.cos(i), 0.2, 0.27 * Math.sin(i), 0.115, 0.16, 0.115, 0xb2ccdf)
    }
    batch(g)
  }
  if (k === 'water') g.scale.setScalar(1.42)
  if (k === 'salve') g.scale.set(1.24, 0.65, 1.24)
  if (k === 'tonic') g.scale.set(0.83, 1.12, 0.83)
  return stand(g)
}

// The cattle thief wears a bull mask over a furnace mouth. One batch per moving part.
export function forgeGiant(scene) {
  const g = new T.Group(),
    body = new T.Group()
  scene.add(g)
  g.add(body)
  const iron = 0x342638,
    basalt = 0x231d2a,
    coal = 0x5d3030,
    brass = 0xe09436,
    red = 0xc1361a,
    fire = 0xff7615,
    hot = 0xffef82
  const arms = []
  for (const i of [-1, 1]) {
    rock(i * 0.72, 1.28, 0, 0.6, 1.34, 0.66, coal)
    box(i * 0.78, 0.39, 0.22, 1.16, 0.7, 1.6, iron)
    for (let j = 0; j < 3; j++) box(i * 0.78 + 0.32 * (j - 1), 0.33, 1, 0.24, 0.37, 0.31, brass)
    cyl(i * 0.75, 0.86, 0, 0.63, 0.24, brass, 8)
    rock(i * 0.7, 1.45, 0.52, 0.46, 0.52, 0.26, iron)
  }
  batch(g)
  body.position.y = 2
  cyl(0, 0.37, 0, 1.4, 0.98, red, 10, 0.81)
  cyl(0, 0.91, 0, 1.26, 0.38, iron)
  cyl(0, 1.11, 0, 1.29, 0.1, brass)
  box(0, 0.92, 1.24, 0.54, 0.54, 0.1, brass, pi / 4)
  rock(0, 1.83, 0, 1.85, 1.21, 1, coal)
  for (const i of [-1, 1]) {
    rock(i * 0.72, 2.12, 0.58, 0.91, 0.6, 0.62, iron)
    for (let j = 0; j < 3; j++)
      box(i * (0.42 + 0.15 * j), 1.38 + 0.2 * j, 1, 0.84, 0.085, 0.09, fire, i * 0.33)
    rock(i * 1.61, 2.3, 0, 0.97, 0.75, 1, iron)
    cyl(i * 1.72, 2.97, 0, 0.28, 0.94, brass, 6, 0.04, -i * 0.4)
    for (let j = 0; j < 3; j++) rock(i * (1.42 + j * 0.31), 2.34 - j * 0.14, 0.89, 0.12, 0.12, 0.13, brass)
  }
  rock(0, 3.28, 0, 1.14, 1.23, 1.06, basalt)
  for (const i of [-1, 1]) {
    // Swept ivory horns, with bronze collars.
    cyl(i * 1.19, 3.81, 0, 0.39, 1.21, 0xffdda1, 8, 0.68, -i * 1.18)
    cyl(i * 1.84, 4.48, 0, 0.27, 1.12, 0xfff1bc, 8, 0.01, -i * 0.32)
    cyl(i * 0.94, 3.71, 0, 0.435, 0.31, brass, 8, 1, -i * 1.18)
    box(i * 0.46, 3.46, 0.96, 0.66, 0.155, 0.18, hot, i * 0.26)
    box(i * 0.46, 3.69, 0.92, 1, 0.25, 0.32, brass, i * 0.29)
    box(i * 0.72, 3.04, 0.83, 0.3, 0.7, 0.28, red, -i * 0.29)
    cyl(i * 0.44, 2.72, 1.04, 0.115, 0.46, 0xffe6af, 6, 0.03)
  }
  box(0, 3.33, 1.11, 0.26, 0.91, 0.25, brass)
  box(0, 3.03, 1.09, 0.85, 0.28, 0.37, iron)
  box(0, 2.74, 1, 0.8, 0.24, 0.19, fire)
  for (let j = -2; j <= 2; j++) cyl(j * 0.22, 2.38, 1, 0.15, 0.69 - 0.12 * Math.abs(j), brass, 6, 0.04, pi)
  batch(body)
  for (const i of [-1, 1]) {
    rock(0, -0.75, 0, 0.61, 0.91, 0.65, coal)
    cyl(0, -1.51, 0, 0.68, 1.02, iron, 8, 0.79)
    for (const y of [-1.06, -1.76, -2]) cyl(0, y, 0, 0.72, 0.14, y === -1.76 ? fire : brass, 8)
    rock(0, -2.34, 0.08, 0.72, 0.69, 0.77, basalt)
    for (let j = -1; j < 2; j++) box(j * 0.36, -2.37, 0.62, 0.29, 0.57, 0.36, coal)
    arms.push(batch(body, i * 1.91, 2.2, 0))
  }
  return { g, body, arms, aimHeight: 3.2 }
}

// Fired tile and obsidian inlay. The altar is flush with the playable floor.
export function forgeFloor(root) {
  cyl(0, -0.06, 0, 12, 0.12, 0x874032, 48)
  cyl(0, 0.003, 0, 11.7, 0.012, 0x562d36, 48)
  for (let j = 0; j < 48; j++) {
    const a = (j * pi) / 24
    for (const r of [3, 10.9]) {
      const l = r === 3 ? 0.27 : 0.69
      box(Math.sin(a) * r, 0.014, Math.cos(a) * r, l, 0.016, l, j % 2 ? 0xffbc49 : 0xe76a2a, 0, a + pi / 4)
    }
    if (!(j % 3)) box(Math.sin(a) * 6.8, 0.012, Math.cos(a) * 6.8, 0.08, 0.015, 6.6, 0x9a5340, 0, a)
  }
  batch(root)
}
// Round 14: the low-poly toolkit for the road paving and traffic modules.
// Shear the box so both ends stay horizontal at a bent knee or a flat hoof.
function legSection(x, y, z, topY, topZ, width, depth, coat) {
  const start = pos.length
  box(x, 0, 0, width, 1, depth, coat)
  for (let i = start + 1; i < pos.length; i += 3) {
    const top = pos[i] > 0
    pos[i] = top ? topY : y
    pos[i + 1] += top ? topZ : z
  }
}
export const kit = { box, solid, tri, quad, loft, wheel, prism, statue, rock, cyl, yardHorse, legSection, vase, batch, person, rigid, material, spot, shade, colours: { stone, ivory, trim, shadow, brick, red, wine, gold, wood, dark, leaf } }
