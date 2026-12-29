// Draws the kits: whole groups of buildings made from a few baked pieces (the old wall's gates, the outer wall, small temples,
// farms and workshops, fountains), each piece used many times over in other sizes and colours. One batch for all of them
// (town-batch.js), so one call for the picture and one for the shadows. A kit <name> is three files:
//   kit-<name>.js       its table, by hand:
//       takes(mark)     the numbered places (monuments.js) it draws instead of art.js
//       places(asked)   what stands where. asked: those marks, as art.js would have placed them (below)
//   kit-<name>-far.js   baked: the plan of the pieces and their distant versions, loaded with the city
//   kit-<name>-near.js  baked: the middle and near versions, fetched once the game is running, of what stands about him
// (node tools/street/bake.mjs kit <name>, from tools/street/models/kit-<name>.js.) A piece's name begins with its kit's.
//
// A place, in its own metres (x to its right, z out of its front), standing level at its true height:
//   { id, x, z, yaw, scale: 1 or [x, y, z], y: metres above the ground at (x, z),
//     parts: [{ k: piece, x, y, z, yaw, s or sx, sy, sz, lean, colours }],
//     colours: [walls, roofs, cloth], multiplied with what is tagged so in the piece; a part may have its own three, and its own `small`,
//     boxes: [[x, z, w, d, from, to]], what stops the lens and a tap, and makes the place fade when it hides him,
//     thin: he may stand against or under them and they still hide him (a gate's piers),
//     wide: a gate so wide that the lens stays in it with him (view.js wideGate),
//     name, mark: what a tap on it means (view.js pick), small: 2 takes its near version at half the distance }
// or a thing in the batch's own form, true heights, as in hill-view.js: { x, y, z, r, small, parts, tint, box }.
import { piecesOf, oneByOne } from '../streaming/packed.js'
import { localTiles, atGate, sight } from '../graphics/detail.js'
import * as T from 'three'
import { PLAN } from '../city/city-plan.js'
import { elevation } from '../map/geography.js'
import { room } from './town-mesh.js'
import { Town, Entry } from './town-batch.js'
import { hiddenFrom } from '../landmarks/great-view.js'
import { bare, carve } from './shop-yards.js'
import * as gates from './kit-gates.js'
import * as wall from './kit-wall.js'
import * as temples from './kit-temples.js'
import * as farms from './kit-farms.js'
import * as fountains from './kit-fountains.js'
import * as bridges from './kit-bridges.js'
import * as baths from './kit-baths.js'
import * as arenas from './kit-arenas.js'
import * as porticoes from './kit-porticoes.js'
import * as bigbaths from './kit-bigbaths.js'
import * as tombs from './kit-tombs.js'
import * as arches from './kit-arches.js'
import * as theatres from './kit-theatres.js'
import * as oneoffs from './kit-oneoffs.js'
import * as street from './kit-street.js'
import * as gatesFar from '../../models/kit-gates-far.js'
import * as wallFar from '../../models/kit-wall-far.js'
import * as templesFar from '../../models/kit-temples-far.js'
import * as farmsFar from '../../models/kit-farms-far.js'
import * as fountainsFar from '../../models/kit-fountains-far.js'
import * as bridgesFar from '../../models/kit-bridges-far.js'
import * as bathsFar from '../../models/kit-baths-far.js'
import * as arenasFar from '../../models/kit-arenas-far.js'
import * as porticoesFar from '../../models/kit-porticoes-far.js'
import * as bigbathsFar from '../../models/kit-bigbaths-far.js'
import * as tombsFar from '../../models/kit-tombs-far.js'
import * as archesFar from '../../models/kit-arches-far.js'
import * as theatresFar from '../../models/kit-theatres-far.js'
import * as oneoffsFar from '../../models/kit-oneoffs-far.js'
import * as streetFar from '../../models/kit-street-far.js'
const KITS = [
  [gates, gatesFar, (ids) => piecesOf('./kit-gates-near.js', ids)],
  [wall, wallFar, (ids) => piecesOf('./kit-wall-near.js', ids)],
  [temples, templesFar, (ids) => piecesOf('./kit-temples-near.js', ids)],
  [farms, farmsFar, (ids) => piecesOf('./kit-farms-near.js', ids)],
  [fountains, fountainsFar, (ids) => piecesOf('./kit-fountains-near.js', ids)],
  [bridges, bridgesFar, (ids) => piecesOf('./kit-bridges-near.js', ids)],
  [baths, bathsFar, (ids) => piecesOf('./kit-baths-near.js', ids)],
  [arenas, arenasFar, (ids) => piecesOf('./kit-arenas-near.js', ids)],
  [porticoes, porticoesFar, (ids) => piecesOf('./kit-porticoes-near.js', ids)],
  [bigbaths, bigbathsFar, (ids) => piecesOf('./kit-bigbaths-near.js', ids)],
  [tombs, tombsFar, (ids) => piecesOf('./kit-tombs-near.js', ids)],
  [arches, archesFar, (ids) => piecesOf('./kit-arches-near.js', ids)],
  [theatres, theatresFar, (ids) => piecesOf('./kit-theatres-near.js', ids)],
  [oneoffs, oneoffsFar, (ids) => piecesOf('./kit-oneoffs-near.js', ids)],
  [street, streetFar, (ids) => piecesOf('./kit-street-near.js', ids)], // (last: what no other kit draws)
]
const PLAIN = [0xffffff, 0xffffff, 0xffffff], MID = 300, flat = { visible: true }
const unseen = new T.MeshBasicMaterial({ visible: false })
let town = null, waiting = null
const asked = new Map()
// art.js, at each numbered place: does a kit draw it? Then it hands over where: { mark, x, z, yaw, scale, ... }.
export const kitOf = (mark) => (PLAN ? KITS.find(([k]) => k.takes?.(mark)) : null)
export const ask = (kit, o) => (asked.has(kit[0]) || asked.set(kit[0], []), asked.get(kit[0]).push(o))
const triple = (s = 1) => (Array.isArray(s) ? s : [s, s, s])
// A place as things for the batch: one, or one more for each set of colours of its parts' own.
export function thingsOf(o, models) {
  const [sx, sy, sz] = triple(o.scale), yaw = o.yaw || 0, c = Math.cos(yaw), n = Math.sin(yaw), base = (o.ground = elevation(o.x, o.z)) + (o.y || 0)
  const sets = new Map(), v = new T.Vector3()
  for (const p of o.parts) {
    const colours = p.colours || o.colours || PLAIN, id = [colours, p.small].join(), u = (p.x || 0) * sx, w = (p.z || 0) * sz, [a, b, d] = triple(p.s)
    if (!models[p.k]) throw Error(`${o.id}: no piece ${p.k}`)
    // (Turned a quarter, a part's own width lies along the place's depth.)
    const side = Math.abs(Math.sin(p.yaw || 0)) > 0.7, part = { k: p.k, x: o.x + u * c + w * n, y: base + (p.y || 0) * sy, z: o.z - u * n + w * c, yaw: yaw + (p.yaw || 0), sx: (p.sx ?? a) * (side ? sz : sx), sy: (p.sy ?? b) * sy, sz: (p.sz ?? d) * (side ? sx : sz), ...(p.lean && { lean: p.lean }) }
    if (!sets.has(id)) sets.set(id, { x: o.x, y: base, z: o.z, r: 0, parts: [], tint: colours, ...((p.small || o.small) && { small: p.small || o.small }) })
    sets.get(id).parts.push(part)
  }
  for (const q of sets.values()) {
    const ball = new T.Box3()
    for (const p of q.parts) {
      const [x0, y0, z0, x1, y1, z1] = models[p.k].box, C = Math.cos(p.yaw), N = Math.sin(p.yaw)
      for (const x of [x0 * p.sx, x1 * p.sx]) for (const y of [y0 * p.sy, y1 * p.sy]) for (const z of [z0 * p.sz, z1 * p.sz]) ball.expandByPoint(v.set(p.x + x * C + z * N, p.y + y + (p.lean || 0) * x, p.z - x * N + z * C))
    }
    const s = ball.getBoundingSphere(new T.Sphere())
    Object.assign(q, { x: s.center.x, y: s.center.y, z: s.center.z, r: s.radius })
  }
  return [...sets.values()]
}
// Its solid parts in the city's metres, as view.js wants them: from and to above the ground at each one's middle.
export function boxesOf(o) {
  const [sx, sy, sz] = triple(o.scale), yaw = o.yaw || 0, c = Math.cos(yaw), n = Math.sin(yaw)
  return (o.boxes || []).map(([u, v, w, d, from, to]) => {
    const x = o.x + u * sx * c + v * sz * n, z = o.z - u * sx * n + v * sz * c, off = elevation(o.x, o.z) + (o.y || 0) - elevation(x, z)
    return { x, z, w: w * sx, d: d * sz, yaw, up: from * sy + off, h: to * sy + off, ...(o.thin && { thin: true }), ...(o.wide && { wide: true }) }
  })
}
// What a tap on it meets: its boxes, never drawn. It hangs in the city at the place itself, as the old drawings did, so whoever
// looks a mark up there finds it.
function tapped(o, entry) {
  const [sx, sy, sz] = triple(o.scale), pos = []
  for (const [u, v, w, d, from, to] of [...o.boxes, ...(o.taps || [])]) { // (taps: more that only a tap meets)
    const g = new T.BoxGeometry(w * sx, (to - from) * sy, d * sz).toNonIndexed()
    g.translate(u * sx, ((from + to) / 2) * sy + (o.y || 0), v * sz)
    pos.push(...g.attributes.position.array)
    g.dispose()
  }
  const m = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), unseen)
  m.position.set(o.x, 0, o.z)
  m.rotation.y = o.yaw || 0
  m.name = o.name || o.id
  if (o.mark) m.userData.mark = o.mark
  m.userData.kit = o
  m.fades = entry
  return m
}
class KitEntry extends Entry {}
Object.assign(KitEntry.prototype, { kit: true, terrace: true, shade: flat })
export function* buildKits(scene, cut, picks) {
  town = waiting = here = looked = null
  const list = []
  if (PLAN) for (const kit of KITS) { list.push(...(kit[0].places?.(asked.get(kit[0]) || []) || [])); yield }
  asked.clear()
  if (!list.length) return
  const plan = Object.assign({}, ...KITS.map(([, far]) => far.plan)), kit = room(plan), things = []
  for (const [, far] of KITS) kit.fill('far', far.take()?.far || {})
  yield
  cut.terraces ??= [] // (looked up by square, not one by one: view.js)
  for (const o of list) {
    const raw = !!o.tint, mine = raw ? [o] : thingsOf(o, plan), box = raw ? o.box : o.boxes?.length && { id: o.id, boxes: boxesOf(o) }
    things.push(...mine)
    if (!box) continue
    if (!raw) { // the square round its boxes
      let w = 0, d = 0, h = 0
      for (const b of box.boxes) {
        const c = Math.abs(Math.cos(b.yaw)), n = Math.abs(Math.sin(b.yaw))
        w = Math.max(w, 2 * Math.abs(b.x - o.x) + b.w * c + b.d * n), d = Math.max(d, 2 * Math.abs(b.z - o.z) + b.w * n + b.d * c), h = Math.max(h, b.h)
      }
      Object.assign(box, { x: o.x, z: o.z, w, d, h })
    }
    const { id, x, z, w, d, h, boxes } = box
    const entry = new KitEntry(id, id, { x, z, w, d, h }, boxes, mine, () => town)
    for (const q of mine) q.entry = entry
    cut.terraces.push(entry)
    if (raw || !(o.mark || o.name)) continue
    const m = (entry.tap = tapped(o, entry))
    scene.add(m)
    picks.push(m)
  }
  yield
  bare(kit, ['far'])
  town = new Town({ root: scene, kit, things, near: { most: 16, reach: 110 }, mid: { reach: MID }, triangles: 60000, name: 'kits', rigid: true, sights: true, dots: 60, part: true })
  yield
}
// The middle and near versions, only of what stands about him: that is a quarter of them all. Looked at again whenever he has gone
// GONE metres: is all here that stands within SOON of where it would be drawn so fine? If not, all within AHEAD of it is sent for,
// so that a gate is here long before he can see that it was plain. What he has left behind stays for BEHIND more.
const SOON = localTiles ? 22 : 110, AHEAD = localTiles ? 48 : 220, BEHIND = 40, GONE = 20
let here = null, looked = null // the pieces that are here, { mid, near }; where that was last looked at
function about(x, z, more) {
  const mid = Math.min(localTiles ? 154 : Infinity, MID * 1.2 * sight.full) + more, near = Math.min(localTiles ? 95 : Infinity, (town.near.reach * sight.full) / 0.88) + more, want = { mid: new Set(), near: new Set() }
  for (const o of town.squares.near(x, z, mid + 60, 'about' + more)) {
    const away = (Math.hypot(o.x - x, o.z - z) - o.r * 0.7) * (o.small || 1) // (as town-batch.js choose has it)
    if (away < mid) for (const p of o.parts) want.mid.add(p.k)
    if (away < near) for (const p of o.parts) want.near.add(p.k)
  }
  return want
}
const NONE = { mid: new Set(), near: new Set() }, missing = (want, k, v) => want[v].has(k) && !(here || NONE)[v].has(k)
async function fetchNear(mine, x, z) {
  const want = about(x, z, AHEAD), stay = about(x, z, AHEAD + BEHIND), got = { mid: {}, near: {} }
  for (const [, far, file] of KITS) {
    const [mid, near] = ['mid', 'near'].map((v) => Object.keys(far.plan).filter((k) => missing(want, k, v)))
    if (!mid.length && !near.length) continue
    const p = await file({ mid, near }) // (one file after the other: they are long)
    Object.assign(got.mid, p.mid), Object.assign(got.near, p.near)
    await new Promise((go) => setTimeout(go, 30))
    if (town !== mine) return
  }
  for (const v of ['mid', 'near']) for (const k of (here || NONE)[v]) if (stay[v].has(k)) want[v].add(k)
  mine.some(want, got, (models) => {
    bare({ ...mine.kit, models }, ['mid', 'near']) // (Livia's vine in January)
    carve({ ...mine.kit, models }) // (the workshops' still figures: living people stand there)
  })
  here = want
}
function look({ x, z }) {
  if (waiting || (looked && looked.full === sight.full && Math.hypot(x - looked.x, z - looked.z) < GONE)) return
  const first = !looked, want = about(x, z, SOON)
  looked = { x, z, full: sight.full }
  if (!['mid', 'near'].some((v) => [...want[v]].some((k) => missing(want, k, v)))) return
  const mine = town, again = (ms) => setTimeout(() => { if (town === mine) waiting = looked = null }, ms)
  const go = () => oneByOne(() => town === mine && fetchNear(mine, x, z).then(() => { if (town === mine) waiting = null }, () => again(20000)))
  waiting = first ? setTimeout(go, 950) : (go(), true) // (after the houses)
}
// Once a frame, just before the city is drawn.
export function updateKits(camera, now, dt, lamp, still, haze = 400) {
  if (!town) return
  town.wants()
  if (!atGate()) look(camera.position)
  town.out = Math.min(haze, sight.out)
  for (const o of town.squares.near(camera.position.x, camera.position.z, 120, 'close')) if (o.entry) o.faded = (o.entry.ghost ?? 1) < 0.999
  town.behind = hiddenFrom(camera.position)
  town.update(camera, now, dt, lamp, still)
}
// The small bath house has rooms of the game's own. Outdoors its new outside is drawn, indoors the old hall round those rooms: art.js
// hands over the hall's parts and the new sign. True when it changed over, so that the city's shadows are cast anew.
let hall = null
const AWAY = new T.Matrix4().makeScale(1e-6, 1e-6, 1e-6).setPosition(0, -500, 0)
export const bathHall = (parts, sign) => { hall = baths.on && PLAN ? { parts, sign, inside: null } : null; return !!hall }
export const bathOut = () => !!hall && !!town
export function bathWalls(inside) {
  if (!hall || !town) return false
  const mine = (hall.mine ??= town.things.filter((o) => o.entry?.k === 'baths'))
  hall.sign.visible = !inside && (mine[0].entry.ghost ?? 1) > 0.999
  for (const o of hall.parts) o.g.visible = inside
  if (hall.inside === inside) return false
  const first = hall.inside === null
  hall.inside = inside
  for (const o of mine) {
    o.hidden = inside
    for (const p of o.parts) town.batch.setMatrixAt(p.id, inside ? AWAY : town.placed(p)) // (its shadow is cast even while it is hidden: so it goes under the ground, or its roof would darken the rooms)
  }
  return !first || inside
}
// The five great baths and Augustus's mausoleum, the same way (kit-bigbaths.js, kit-tombs.js): art.js hands over the two old parts of each, and they are drawn only while he is in.
const HALLED = [bigbaths, tombs], halls = new Map()
export const hallOf = (id) => HALLED.find((k) => k.has(id))
export function bigHall(id, part) {
  const kit = hallOf(id)
  if (!kit) return false
  if (part.shell) halls.set(id, { parts: [], plan: part.plan, gate: kit.GATES[id], inside: null })
  halls.get(id).parts.push(part)
  part.indoor = true
  part.g.visible = part.shade.visible = false
  return true
}
export function bigWalls(p, eye) {
  let changed = false
  if (town) for (const [id, h] of halls) {
    const { x, z, w, d, yaw } = h.plan, c = Math.cos(yaw), s = Math.sin(yaw), at = (q) => [(q.x - x) * c - (q.z - z) * s, (q.x - x) * s + (q.z - z) * c], [u, v] = at(p)
    const inside = bigbaths.within(h.plan, h.gate, u, v, ...at(eye), h.inside)
    h.mine ??= town.things.filter((o) => o.entry?.k === id)
    // (In the lot, a tap on its walls means the ground, as it does on the old ones.)
    h.mine[0].entry.tap.layers[(h.gate.round ? Math.hypot(u, v) < h.gate.round : Math.abs(u) < w / 2 && Math.abs(v) < d / 2) ? 'disableAll' : 'enableAll']()
    for (const o of h.parts) o.g.visible = inside
    if (h.inside === inside) continue
    changed ||= h.inside !== null || inside
    h.inside = inside
    for (const o of h.mine) {
      o.hidden = inside
      for (const q of o.parts) town.batch.setMatrixAt(q.id, inside ? AWAY : town.placed(q))
    }
  }
  return changed
}
export const kitsState = () => town && { ...town.drawn, all: town.things.length, parts: town.things.reduce((a, o) => a + o.parts.length, 0), full: town.ready === 2 }
