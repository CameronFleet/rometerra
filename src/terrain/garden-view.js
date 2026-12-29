// Draws the hard parts of every garden (gardens.js) through town-batch.js, in one call: ways, walls, terraces, stairs, water, statues, roofs, and the people who
// belong there. The plants go to plants.js and are drawn with the hills'. A wall or a roof that comes before Lucius fades by itself. The near versions are
// fetched when he first comes within reach of a garden.
import { modelOf } from '../streaming/packed.js'
import * as T from 'three'
import { PLAN } from '../city/city-plan.js'
import { greats, without } from '../landmarks/great.js'
import { plan, take } from '../../models/gardens-far.js'
import { elevation } from '../map/geography.js'
import { boxes } from '../../tools/street/plan/gardens.js'
import { room } from '../buildings/town-mesh.js'
import { Town, Entry } from '../buildings/town-batch.js'
import { hiddenFrom } from '../landmarks/great-view.js'
import { sight } from '../graphics/detail.js'
import { plant, planted } from './plants.js'
import { small, inSmall } from './small-gardens.js'
const flat = { visible: true }, PLAIN = [0xffffff, 0xffffff, 0xffffff], SQUARE = 12, REACH = () => sight.out - 20, CLOSE = 150
class Wall extends Entry {}
Object.assign(Wall.prototype, { terrace: true, shade: flat })
const FADES = /^(wall|longwall|footing|retainN?|stoa|stoaend|exedra|tholos|pavilion|gate|tower|obelisk|auditorium|dome|house|villa|bay|bayFigure)$/ // what can hide him; the rest is lower than his chest, or thin
const laid = [...greats.filter((o) => o.kit), ...small]
let town = null, waiting = null
const segments = laid.flatMap((o) => o.laid.paths.flatMap((l) => l.slice(1).map((q, i) => [without(o, ...l[i]), without(o, ...q)])))
const onPath = (x, z, r) => segments.some(([a, b]) => { const X = b.x - a.x, Z = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * X + (z - a.z) * Z) / (X * X + Z * Z || 1))); return Math.hypot(x - a.x - X * t, z - a.z - Z * t) < r })
export function plantGardens() {
  if (small.length) planted.splice(0, planted.length, ...planted.filter((p) => !inSmall(p.x, p.z, 1))) // (what the city would grow there)
  if (segments.length) planted.splice(0, planted.length, ...planted.filter((p) => !onPath(p.x, p.z, 1.9))) // (nothing grows on the footpaths)
  for (const o of laid) for (const { k, x, y, z, yaw, sx, sy, sz } of o.laid.plants) { const p = without(o, x, z); plant(k, p.x, o.base + y, p.z, { sx, sy, sz, yaw: yaw + o.yaw }) }
}
// One thing for all that stands in a square, but one for each that fades.
export function gardenThings() {
  const out = []
  for (const o of laid) {
    const lots = new Map()
    for (const q of o.laid.pieces) {
      const p = without(o, q.x, q.z), part = { ...q, x: p.x, z: p.z, y: o.base + q.y, yaw: q.yaw + o.yaw }, fades = FADES.test(q.k), b = plan[q.k].box
      const id = fades ? out.length + ',' + lots.size + 'f' : Math.floor(q.x / SQUARE) + ',' + Math.floor(q.z / SQUARE) + (/^(lawn|gravel|flags|earth)$/.test(q.k) ? 'g' : '')
      if (!lots.has(id)) lots.set(id, { parts: [], fades })
      lots.get(id).parts.push(part), (part.size = Math.hypot(Math.max(-b[0], b[3]) * q.sx, Math.max(-b[2], b[5]) * q.sz)), (part.top = b[4] * q.sy)
    }
    for (const { parts, fades } of lots.values()) {
      const mid = (f) => parts.reduce((a, p) => a + f(p), 0) / parts.length, x = mid((p) => p.x), z = mid((p) => p.z), lo = Math.min(...parts.map((p) => p.y)), hi = Math.max(...parts.map((p) => p.y + p.top)), [p] = parts
      const c = Math.cos(p.yaw), s = Math.sin(p.yaw), k = p.k.replace(/N$/, ''), solid = k === 'retain' ? [[0, -0.2, 5, 0.6, 0, 2.6]] : k === 'footing' ? [[0, 0, 5, 0.6, -1, 0]] : boxes[k]
      out.push({
        x, z, y: (lo + hi) / 2, r: Math.max(...parts.map((p) => Math.hypot(p.x - x, p.z - z) + p.size)) + (hi - lo) / 2, tint: PLAIN, parts,
        ...(fades && { box: { id: 'garden', x, z, w: p.size * 2, d: p.size * 2, h: hi - lo, boxes: solid.map(([u, v, w, d, from, to, turn = 0]) => ({ x: p.x + u * p.sx * c + v * p.sz * s, z: p.z - u * p.sx * s + v * p.sz * c, w: w * p.sx, d: d * p.sz, h: (to - from) * p.sy, base: p.y + from * p.sy, yaw: p.yaw + turn })) } }),
      })
    }
  }
  return out
}
// The footpaths from the gates to the street: gravel that follows the ground. One mesh for each garden, drawn when he is near.
const tracks = []
function footpaths(scene) {
  tracks.length = 0
  const material = new T.MeshStandardMaterial({ color: 0xe3c48f, roughness: 1 })
  material.defines = { ...material.defines, RIGID_BODY: 1 } // (it has its height already: landscape.js relief)
  for (const o of laid) {
    const pos = [], P = (x, z) => { const y = elevation(x, z), up = Math.hypot(elevation(x + 1, z) - elevation(x - 1, z), elevation(x, z + 1) - elevation(x, z - 1)) / 2; return [x, y + 0.07 + Math.min(0.45, 0.4 * up), z] } // (on a bank the drawn ground stands a little above its height points)
    for (const line of o.laid.paths) {
      const l = line.map((q) => without(o, ...q)), at = [], H = o.laid.half
      l.slice(1).forEach((b, i) => { const a = l[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 1.2)); for (let k = i ? 1 : 0; k <= n; k++) at.push([a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n]) })
      const rows = at.map(([x, z], i) => { const a = at[Math.max(0, i - 1)], b = at[Math.min(at.length - 1, i + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / q, nz = -(b[0] - a[0]) / q; return [-1, 0, 1].map((s) => P(x + nx * H * s, z + nz * H * s)) })
      for (let i = 1; i < rows.length; i++) for (const s of [0, 1]) { const [a, b, c, d] = [rows[i - 1][s], rows[i - 1][s + 1], rows[i][s + 1], rows[i][s]]; pos.push(...a, ...b, ...c, ...a, ...c, ...d) }
    }
    if (!pos.length) continue
    for (let i = 0; i < pos.length; i += 9) { // (every face looks up)
      const [ax, , az, bx, , bz, cx, , cz] = pos.slice(i, i + 9)
      if ((bz - az) * (cx - ax) - (bx - ax) * (cz - az) < 0) for (let k = 3; k < 6; k++) [pos[i + k], pos[i + k + 3]] = [pos[i + k + 3], pos[i + k]]
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals()
    const m = new T.Mesh(g, material); m.name = 'terrace'; m.receiveShadow = true; m.visible = false; scene.add(m); tracks.push({ m, o })
  }
}
export function* buildGardens(scene, cut) {
  town = waiting = null
  if (!PLAN || !laid.length) return
  footpaths(scene)
  const things = gardenThings(), kit = room(plan), first = take()
  kit.fill('far', first.far)
  kit.fill('mid', first.mid)
  yield
  for (const o of things) {
    if (!o.box) continue
    const { id, x, z, w, d, h, boxes } = o.box
    o.entry = new Wall('terrace', id, { x, z, w, d, h }, boxes, [o], () => town)
    o.entry.holds = /^(retain|footing)/.test(o.parts[0].k)
    cut.terraces.push(o.entry)
  }
  yield
  town = new Town({ root: scene, kit, things, near: { most: 60, reach: 70 }, mid: { reach: 170 }, triangles: 40000, name: 'gardens', rigid: true, sights: true, dots: 40 })
  yield
}
export function updateGardens(camera, now, dt, lamp, still, haze = 400) {
  if (!town) return
  const { x, z } = camera.position, near = Math.min(...laid.map((o) => Math.hypot(o.x - x, o.z - z) - o.reach))
  for (const { m, o } of tracks) m.visible = Math.hypot(o.x - x, o.z - z) - o.reach < (240 * sight.haze) / 265
  // (Out of sight of them all nothing is asked and nothing is drawn.)
  if (near > REACH() && !town.list.length) return void (town.batch.visible = false)
  town.batch.visible = true
  if (town.wants()) (waiting = null)
  if (near < CLOSE) waiting ??= setTimeout(() => modelOf('./gardens-near.js').then((m) => { const packed = m.take(); if (packed) town.fill('near', packed) }).catch(() => setTimeout(() => (waiting = null), 20000)), 200)
  town.out = Math.min(haze, REACH())
  for (const o of town.squares.near(x, z, 120, 'close')) if (o.entry) o.faded = (o.entry.ghost ?? 1) < 0.999
  town.behind = hiddenFrom(camera.position)
  town.update(camera, now, dt, lamp, still)
}
export const gardensState = () => town && { ...town.drawn, all: town.things.length, full: town.ready === 2 }
