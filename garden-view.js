// Draws the hard parts of every garden (gardens.js) through town-batch.js, in one call: ways, walls, terraces, stairs, water, statues, roofs, and the people who
// belong there. The plants go to plants.js and are drawn with the hills'. A wall or a roof that comes before Lucius fades by itself. The near versions are
// fetched when he first comes within reach of a garden.
import * as T from 'three'
import { PLAN } from './city-plan.js'
import { greats, without } from './great.js'
import { plan, take } from './gardens-far.js'
import { boxes } from './tools/street/plan/gardens.js'
import { room } from './town-mesh.js'
import { Town } from './town-batch.js'
import { hiddenFrom } from './great-view.js'
import { plant, planted } from './plants.js'
import { small, inSmall } from './small-gardens.js'
const flat = { visible: true }, PLAIN = [0xffffff, 0xffffff, 0xffffff], SQUARE = 12, REACH = 420, CLOSE = 150
const FADES = /^(wall|longwall|footing|retainN?|stoa|stoaend|exedra|tholos|pavilion|gate|tower|obelisk|auditorium|dome|house|villa|bay|bayFigure)$/ // what can hide him; the rest is lower than his chest, or thin
const laid = [...greats.filter((o) => o.kit), ...small]
let town = null, waiting = null
export function plantGardens() {
  if (small.length) planted.splice(0, planted.length, ...planted.filter((p) => !inSmall(p.x, p.z, 1))) // (what the city would grow there)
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
export function* buildGardens(scene, cut) {
  town = waiting = null
  if (!PLAN || !laid.length) return
  const things = gardenThings(), kit = room(plan), first = take()
  kit.fill('far', first.far)
  kit.fill('mid', first.mid)
  yield
  for (const o of things) {
    if (!o.box) continue
    const { id, x, z, w, d, h, boxes } = o.box, g = new T.Group()
    g.name = id
    o.group = g
    o.entry = { g, k: 'terrace', shell: true, terrace: true, shade: flat, x, z, w, d, h, yaw: 0, boxes, mesh: { material: { opacity: 1 } }, wake: () => { if (!g.parent) scene.add(g); town.wake(o) } }
    cut.terraces.push(o.entry)
  }
  yield
  town = new Town({ root: scene, kit, things, near: { most: 60, reach: 70 }, mid: { reach: 170 }, triangles: 40000, name: 'gardens', rigid: true, sights: true, dots: 40 })
  yield
}
export function updateGardens(camera, now, dt, lamp, still, haze = 400) {
  if (!town) return
  const { x, z } = camera.position, near = Math.min(...laid.map((o) => Math.hypot(o.x - x, o.z - z) - o.reach))
  // (Out of sight of them all nothing is asked and nothing is drawn.)
  if (near > REACH && !town.list.length) return void (town.batch.visible = false)
  town.batch.visible = true
  if (near < CLOSE) waiting ??= setTimeout(() => import('./gardens-near.js').then((m) => { const packed = m.take(); if (packed) town.fill('near', packed) }).catch(() => setTimeout(() => (waiting = null), 20000)), 200)
  town.out = Math.min(haze, 420)
  for (const o of town.squares.near(x, z, 120, 'close')) if (o.entry) o.faded = (o.entry.ghost ?? 1) < 0.999
  town.behind = hiddenFrom(camera.position)
  town.update(camera, now, dt, lamp, still)
}
export const gardensState = () => town && { ...town.drawn, all: town.things.length, full: town.ready === 2 }
