import { atOnce } from './src/streaming/turns.js'
import { sight } from './src/graphics/detail.js'
import { city as metre, plain, SCALE } from './src/map/extent.js'
import { shareSteps } from './src/game/thrift.js'
import { horse } from './src/people/horse-model.js'
import { obelisk } from './src/minigames/campus.js'
import {groundMatrix} from './src/map/roads.js'
import { bounds, elevation, even, flagStone, FLAGGED, level, bridgehead, ramparts, segments, servian } from './src/map/geography.js'
import { pattern, globalPoint } from './src/buildings/architecture.js'
import { shrines, BESIDE } from './src/landmarks/monuments.js'
import { round, YAW } from './src/city/city-turn.js'
import { landscape } from './src/terrain/landscape.js'
import { buildLandmarks } from './src/landmarks/landmark-view.js'
import { buildHomeGate } from './src/city/home-gate-view.js'
import { buildGreats } from './src/landmarks/great-view.js'
import { great, strolls } from './src/landmarks/great.js'
import { buildHouses, chalkHouses } from './src/buildings/houses-view.js'
import { PLAN, onSquare } from './src/city/city-plan.js'
import { basesOf, drawBases } from './src/terrain/level-base.js'
import { rockBefore } from './src/buildings/hill-kit.js'
import { poolSteps, poolSize } from './src/people/crowd-pool.js'
import { answers } from './src/city/written.js'
import { viae as paved } from './src/map/viae.js'
import { buildTerraces } from './src/buildings/hill-view.js'
import { kitOf, ask, buildKits, bathHall, bigHall, hallOf } from './src/buildings/kit-view.js'
import { KEEPER, stallAt } from './src/buildings/kit-street.js'
import { yards } from './src/buildings/yards.js'
import { grow, plant, rootIn, bed } from './src/terrain/plants.js'
import { sprout } from './src/terrain/sprouts.js'
import { homeOf } from './src/buildings/houses.js'
import { landmarkAt, deck } from './src/landmarks/landmarks.js'
import { designOf, partOf, streetOn } from './src/people/folk.js'
import { KEEPERS } from './src/people/folk-street.js'
import './src/people/folk-cast.js'
import './src/people/folk-roles.js'
import * as lucius from './src/people/folk-lucius.js'
import { bench as folkBench } from './src/people/folk-bench.js'
import { paintOf } from './src/people/folk-kit.js'
import { passersBy, keeperLook, castShops } from './src/people/folk-crowd.js'
import * as T from 'three'
import { packGeometry } from './src/streaming/pack.js'
import { drapeSteps } from './src/terrain/drape.js'
import * as bench from './src/streaming/dense.js'
import { bakedPiece } from './src/streaming/stream-baked.js'
import { things, STREET_FOUNTAIN } from './src/city/marks.js'
import { shrines as compita, draw as drawShrine } from './src/city/compita.js'
import { shops as allShops, bathOrigin, objects, sites, walkable as openGround, venues, zones, shopAt, nearStreet, hiddenRamparts, gateSites, gateWalls, blockProp, freeLot, atWorkshop, wasStall } from './src/city/world.js'
import { roomAt } from './src/graphics/camera.js'
import { viae, roadwayAt } from './src/map/viae.js'
import { padAt } from './src/map/junctions.js'
import { nearStair, onStair } from './src/terrain/stairs.js'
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
