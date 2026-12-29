// Draws the street types (models/) and the trades (trades.mjs) near, middle and distant, works out their soft shade and
// lamplight, and writes houses-far.js (the plan of the arrays, the distant and middle versions: loaded with the city) and
// houses-near.js (fetched once the game runs). Run after any change to the models:  node tools/street/bake.mjs
//   ONLY=balcony,fish: a few, to time and count them; nothing is written
//   node tools/street/bake.mjs city: the bigger city's own houses, to city-houses.js and city-houses-near.js (house-kit.js)
//   node tools/street/bake.mjs hills: the bigger city's stairs, terrace walls, cliffs and greenery instead, to hills-far.js
//   and hills-near.js (hill-view.js)
//   node tools/street/bake.mjs gardens: the hard parts of the great and small gardens, to gardens-far.js and gardens-near.js
//   node tools/street/bake.mjs kit <name>: the pieces of models/kit-<name>.js, to kit-<name>-far.js (distant versions)
//   and kit-<name>-near.js (middle and near ones) (kit-view.js)
// Per corner: position (3 x int16), colour and glow (4 x uint8, square-root coded), tag and sway. See town-mesh.js.
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { bake } from './kit/kit.js'
import { bench, lamp, P } from './kit/parts.js'
import insula from './models/insula.js'
import { pieces as trades } from './trades.mjs'
import { SHADE, GLOW, SWAY, VERSIONS } from '../../src/buildings/town-mesh.js'
const only = process.env.ONLY?.split(','),
  root = new URL('../../', import.meta.url).pathname
const LEVEL = { far: 0, mid: 1, near: 2 }

// ---- Changes to a drawing after it is drawn: some of its triangles go, or its corners move.
function keep(b, test) {
  const map = [], n = b.pos.length / 9
  let out = 0
  for (let t = 0; t < n; t++) {
    map[t] = out
    if (!test(b.pos.slice(t * 9, t * 9 + 9))) continue
    if (out !== t) {
      for (let i = 0; i < 9; i++) (b.pos[out * 9 + i] = b.pos[t * 9 + i]), (b.col[out * 9 + i] = b.col[t * 9 + i])
      for (let i = 0; i < 3; i++) (b.self[out * 3 + i] = b.self[t * 3 + i]), (b.thin[out * 3 + i] = b.thin[t * 3 + i])
    }
    out++
  }
  map[n] = out
  b.pos.length = b.col.length = out * 9
  b.self.length = b.thin.length = out * 3
  for (const list of [b.marks, b.moves]) for (const m of list) (m[0] = map[m[0] / 3] * 3), (m[1] = map[m[1] / 3] * 3)
}
// Take out the storey between two heights: what is above comes down.
function squash(b, y0, y1) {
  const e = 0.02
  keep(b, (p) => !(p[1] > y0 + e && p[4] > y0 + e && p[7] > y0 + e && p[1] < y1 - e && p[4] < y1 - e && p[7] < y1 - e))
  for (let i = 1; i < b.pos.length; i += 3) b.pos[i] = b.pos[i] <= y0 ? b.pos[i] : b.pos[i] < y1 ? y0 : b.pos[i] - (y1 - y0)
  for (const l of b.lamps) if (l[1] > y1) l[1] -= y1 - y0
}
const within = (p, x, y0, y1, z0, z1) => [0, 3, 6].every((i) => Math.abs(p[i]) < x && p[i + 1] > y0 && p[i + 1] < y1 && p[i + 2] > z0 && p[i + 2] < z1)
// The awning over the middle counter is a piece of its own (a front door has none), and the counter is left empty for the trade.
const isAwning = (p, z) =>
  (within(p, 2.12, 2.1, 3.32, z - 0.02, z + 1.75) && Math.max(p[2], p[5], p[8]) > z + 0.36) || within(p, 1.95, -0.1, 3.3, z + 1.3, z + 1.6) || (within(p, 2.12, 1.7, 3.0, z - 0.05, z + 1.75) && Math.max(p[2], p[5], p[8]) > z + 1)
const isGoods = (p, z) => [p, ].some((q) => [0, 3, 6].every((i) => q[i] > -1.75 && q[i] < 0.82 && q[i + 1] > 1.215 && q[i + 1] < 1.8 && q[i + 2] > z - 0.72 && q[i + 2] < z + 0.1) && Math.max(q[1], q[4], q[7]) > 1.235)

// ---- The lot itself: a strip of worn slabs round the walls, inside the lot's edge.
const ground = (w, d) => (b) => {
  const c = 0xb99c74, n = b.fine ? Math.round(w / 1.6) : 1, m = b.fine ? Math.round(d / 1.6) : 1
  if (!b.level) return b.box(0, 0, 0, w, 0.07, d, c, 't')
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    if (b.fine && i > 1 && i < n - 2 && j > 1 && j < m - 2) continue // (under the house)
    const g = b.fine ? 0.045 : 0
    b.box(-w / 2 + (w * (i + 0.5)) / n, 0, -d / 2 + (d * (j + 0.5)) / m, w / n - g, b.fine ? 0.06 + 0.025 * b.rand() : 0.07, d / m - g, b.fine ? b.jit(c, 0.07) : c, 'fblrt')
  }
}
const H = insula.pieces
// Leaning without its lean: the same house, built true.
const upright = (b) => {
  const { at, limb } = b
  b.at = (x, y, z, fn, ry = 0, s = 1, rx = 0, rz = 0) => at(x, y, z, fn, ry, s, rx, Math.abs(rz) === 0.06 || rz === 0.022 ? 0 : rz)
  H.leaning.draw(b)
  Object.assign(b, { at, limb })
  keep(b, (p) => !([0, 3, 6].every((i) => p[i] > 3.37 && p[i + 1] < 6.3 && p[i + 2] > -2.4 && p[i + 2] < 2.2) && Math.max(p[0], p[3], p[6]) > 3.72) && !within(p.map((v, i) => (i % 3 ? v : v - 3.15)), 0.62, -0.1, 3.75, 4.05, 6))
}
const houses = {
  // id: [draw, wall plane, lot, storey taken out]
  balcony: [H.balcony.draw, 4.2, [14, 12]],
  balconyLow: [H.balcony.draw, 4.2, [14, 12], [10.22, 12.88]],
  tower: [H.tower.draw, 4.3, [14, 12]],
  towerLow: [H.tower.draw, 4.3, [14, 12], [9.92, 12.4]],
  leaning: [H.leaning.draw, 3.6, [10, 12]],
  upright: [upright, 3.6, [10, 12]],
  cottage: [upright, 3.6, [10, 12], [3.95, 6.6]],
}
const list = {}
for (const [id, [draw, z, lot, storey]] of Object.entries(houses)) {
  list[id] = { w: lot[0], d: lot[1], front: z, draw(b) {
    draw(b)
    if (storey) squash(b, ...storey)
    keep(b, (p) => !isAwning(p, z) && !isGoods(p, z))
    ground(...lot)(b)
  } }
}
for (const id of ['balcony', 'tower', 'leaning']) {
  const [draw, z] = houses[id]
  list[id + 'Awning'] = { draw(b) {
    draw(b)
    keep(b, (p) => isAwning(p, z))
    for (let i = 2; i < b.pos.length; i += 3) b.pos[i] -= z // from the wall, as the trades are
    b.lamps.length = 0
    lamp(b, 0, 2.3, -0.8, 4, 0, 0) // the shop's own light
  } }
}
for (const [id, draw] of Object.entries(trades)) list[id] = { draw(b) { draw(b); if (!b.lamps.length && !['arch', 'line'].includes(id)) lamp(b, 0, 2.3, -0.8, 4, 0, 0), lamp(b, 1.6, 2.7, 1.2, 2.2, 0, 0) } }

// The bigger city's own kit: the house models its plan names, what hangs on blank side walls and across its lanes, and its
// small shrines; with them whatever of the older houses is still wanted there (OLD).
const city = process.argv.includes('city'), OLD = ['towerLow', 'upright', 'balcony', 'leaningAwning', 'balconyAwning', 'domus', 'tavern', 'insula'] // the three houses the story lives in
const KINDS = process.env.KINDS?.split(',') || ['insula/row', 'insula/balcony', 'insula/low', 'insula/modest', 'insula/cottage', 'insula/leaning', 'insula/tower', 'domus/atrium', 'domus/old', 'domus/garden',
  'taberna/fish', 'taberna/herbs', 'taberna/books', 'thermopolium/row', 'thermopolium/rooms', 'thermopolium/vine', 'bakery/row', 'fullonica/row', 'horreum/oil',
  'vicus/plain', 'vicus/plainb', 'vicus/plain3', 'vicus/stair', 'vicus/end', 'vicus/corner', 'workshop/row', 'workshop/smithy', 'workshop/potter', 'workshop/carpenter',
  'bakery/yard', 'bakery/works', 'bakery/corner', 'fullonica/hall', 'fullonica/narrow', 'fullonica/court', 'horreum/grain', 'horreum/court', 'horreum/row',
  'baths/round', 'baths/four', 'baths/court', 'baths/great', 'domus/grand', 'thermopolium/corner', 'taberna/corner']
// Where each model's front wall stands, metres before the middle of its lot.
const FRONT = { 'insula/row': 4.4, 'insula/cottage': 2.9, 'insula/leaning': 3.6, 'insula/balcony': 4.2, insula: 4.3, domus: 4.2, horreum: 3.95, thermopolium: 4, bakery: 4.6, taberna: 4.3, fullonica: 4.3,
  vicus: 4.3, baths: 3.9, workshop: 3.9, 'workshop/row': 4.3, 'workshop/carpenter': 3.3, 'bakery/yard': 3.75, 'bakery/works': 3.6, 'bakery/corner': 3.5, 'fullonica/hall': 3.7, 'fullonica/narrow': 3.2,
  'fullonica/court': 4, 'horreum/grain': 3.85, 'horreum/court': 12.3, 'horreum/row': 4.5, 'baths/great': 7.9, 'domus/grand': 10.6 }
// Where one walks in from the street, if not in the middle.
const BAY = { 'insula/row': -4, 'insula/tower': 2, 'insula/leaning': 0.6, 'bakery/row': -2.3, 'fullonica/row': 2.35, 'vicus/plain': -3.3, 'vicus/plainb': -1, 'vicus/plain3': 0.6, 'vicus/stair': 3.4, 'vicus/end': -3.4, 'vicus/corner': -0.55, 'workshop/row': 2.3, 'thermopolium/corner': -3.2, 'taberna/corner': -1.5 }
if (city) {
  if (OLD) for (const id in list) if (!OLD.includes(id)) delete list[id]
  for (const id of KINDS) {
    const [kit, piece] = id.split('/'), [{ default: models }, { default: about }] = await Promise.all([import(`./models/${kit}.js`), import(`./plan/${kit}.js`)]), m = models.pieces[piece]
    const door = about.doors[piece].at(kit === 'taberna' ? 1 : 0), front = FRONT[id] ?? FRONT[kit]
    const people = about.kinds.find((k) => k.put.length === 1 && k.put[0].piece === piece)?.people || []
    list[id] = { w: m.w, d: m.d, front, draw: m.draw, level: m.ground, strength: m.strength,
      about: { ...(BAY[id] && { bay: BAY[id] }), solid: about.boxes[piece], door: [door[0], front], ...(about.signs?.[piece] && { signs: about.signs[piece] }), ...(!/^(insula|domus|vicus)$/.test(kit) && { seller: people.find((p) => p[1] < front) }) } }
  }
  const [{ default: vicus }, { default: aedes }, { default: shrines }] = await Promise.all([import('./models/vicus.js'), import('./models/aedes.js'), import('./plan/aedes.js')])
  for (const [id, m] of Object.entries(vicus.pieces)) if (/^(flank|line)/.test(id)) list[id] = { draw: m.draw, level: m.ground ?? 0.35, strength: m.strength }
  for (const [id, m] of Object.entries(aedes.pieces)) list['aedes-' + id] = { draw: m.draw, level: m.ground ?? 0.35, strength: m.strength, about: shrines.signs[id] && { signs: shrines.signs[id] } }
  const { default: forica } = await import('./models/forica.js')
  for (const id of ['grand', 'plain', 'jar']) list['forica-' + id] = { draw: forica.pieces[id].draw, level: forica.pieces[id].ground ?? 0.35, strength: forica.pieces[id].strength }
  // The tombs along the roads outside the gates.
  const [{ default: tomb }, { default: tombs }] = await Promise.all([import('./models/tomb.js'), import('./plan/tomb.js')])
  for (const [id, m] of Object.entries(tomb.pieces)) list['tomb-' + id] = { draw: m.draw, level: 0.35, about: { signs: tombs.signs[id] } }
  // The street's single things (city-plan.js: loose).
  const [{ default: street }, { default: taberna }] = await Promise.all([import('./models/street.js'), import('./models/taberna.js')])
  for (const id of ['statue', 'handcart', 'altar', 'oxcart', 'dolia', 'sacks', 'timber', 'bench']) list['street-' + id] = { draw: street.pieces[id].draw, level: street.pieces[id].ground ?? 0.35 }
  list['taberna-stallgreens'] = { draw: taberna.pieces.stallgreens.draw, level: 0.35 }
  for (const id of ['stallfish', 'cart', 'closed', 'closedcorner']) list['taberna-' + id] = { draw: taberna.pieces[id].draw, level: 0.35 }
  const { default: hung } = await import('./plan/vicus.js')
  // Bases of steps for houses on a slope, a wall for the bank behind one, a gate and an arch between two (city-plan.js).
  for (const id of ['base9_1', 'base12_1', 'base12_2', 'base12_3', 'base14_1', 'base14_2', 'base14_3', 'base14_4', 'rail12_2', 'rail12_3', 'retain', 'gate', 'arch'])
    list['vicus-' + id] = { draw: vicus.pieces[id].draw, level: vicus.pieces[id].ground ?? 0.35, strength: vicus.pieces[id].strength, ...(/^(gate|arch)$/.test(id) && { about: { walls: hung.boxes[id] } }) }
  list.flanknotice.about = { signs: hung.signs.flanknotice }
}
const hills = process.argv.includes('hills'), garden = process.argv.includes('gardens'), into = garden ? 'gardens' : hills ? 'hills' : city ? 'city-houses' : 'houses'
if (hills) {
  for (const id in list) delete list[id]
  const [{ default: scalae }, { default: horti }, { default: plants }] = await Promise.all([import('./models/scalae.js'), import('./models/horti.js'), import('./models/plants.js')])
  const skip = /^(hill|hills|bank|sides|lawn|terraces|cart|ramp|turn|path)|^open/ // the gallery's own ground, and what the game lays itself
  for (const { pieces } of [scalae, horti, plants]) for (const [id, m] of Object.entries(pieces)) if (!skip.test(id)) list[id] = { draw: m.draw, level: m.ground ?? 0.35, strength: m.strength }
}
if (garden) { // the hard parts of the gardens, for all of them together: gardens-far.js and gardens-near.js (garden-view.js)
  for (const id in list) delete list[id]
  const { default: parts } = await import('./models/gardens.js')
  for (const [id, m] of Object.entries(parts.pieces)) list[id] = { draw: m.draw, level: m.ground ?? 0.35, strength: m.strength }
}
const kit = process.argv[2] === 'kit' && process.argv[3]
if (kit) {
  for (const id in list) delete list[id]
  const { default: m } = await import(`./models/kit-${kit}.js`)
  for (const [id, p] of Object.entries(m.pieces)) list[id] = { draw: p.draw, level: p.ground ?? 0.35, strength: p.strength, about: p.about, step: p.step }
}
const byte = (v, top) => Math.max(0, Math.min(63, Math.round(Math.sqrt(Math.max(0, v) / top) * 63))) * 4 // the two low bits are spare: town-mesh.js puts the tag and the sway there
function pack(m, tag, sway, unit) {
  const seen = new Map(), out = [], index = []
  for (let i = 0; i < m.glow.length; i++) {
    const o = i * 3
    const v = [0, 1, 2].map((k) => Math.round(m.pos[o + k] / unit)).concat([0, 1, 2].map((k) => byte(m.col[o + k], SHADE)), byte(m.glow[i], GLOW), tag[i], sway[i])
    const key = v.join() + ',' + [0, 1, 2].map((k) => Math.round(m.normal[o + k] * 24)).join()
    if (!seen.has(key)) seen.set(key, out.length), out.push(v)
    index.push(seen.get(key))
  }
  const list = []
  for (let i = 0; i < index.length; i += 3) if (new Set(index.slice(i, i + 3)).size === 3) list.push(index[i], index[i + 1], index[i + 2])
  const order = new Map(), kept = []
  for (let i = 0; i < list.length; i++) { if (!order.has(list[i])) order.set(list[i], kept.length), kept.push(out[list[i]]); list[i] = order.get(list[i]) }
  // In an order that squeezes well on the way to the phone: x, y, z as differences (low bytes, then high), then the rest.
  const bytes = []
  for (let k = 0; k < 3; k++) { const d = kept.map((v, i) => (v[k] - (i ? kept[i - 1][k] : 0)) & 65535); for (const v of d) bytes.push(v & 255); for (const v of d) bytes.push(v >> 8) }
  for (let k = 3; k < 7; k++) for (let i = 0; i < kept.length; i++) bytes.push((kept[i][k] - (i ? kept[i - 1][k] : 0)) & 255)
  const runs = (k) => { const r = []; for (const v of kept) r.length && r.at(-1)[0] === v[k] ? r.at(-1)[1]++ : r.push([v[k], 1]); return r.length === 1 ? r[0][0] : r.flat() }
  let top = -1
  for (const i of list) { let back = top + 1 - i; if (i > top) top = i; for (; back > 127; back >>= 7) bytes.push((back & 127) | 128); bytes.push(back) }
  return { size: [kept.length, list.length], tag: runs(7), sway: runs(8), data: Buffer.from(bytes).toString('base64') }
}
const plan = {}, data = { far: {}, mid: {}, near: {} }
let held = 0
for (const [id, { draw, w, d, front, level, strength, about, step = 0.0005 }] of Object.entries(list)) {
  if (only && !only.includes(id)) continue
  let seed = 7
  for (const ch of id.replace(/Low|Awning/, '')) seed = (seed * 31 + ch.charCodeAt(0)) % 9973
  const drawn = VERSIONS.map((v) => {
    const b = bench(T, seed, v === 'near')
    b.level = LEVEL[v]
    draw(b)
    if (!b.pos.length) b.quad([0, 0, 0], [0.01, 0, 0], [0.01, 0.01, 0], [0, 0.01, 0], P.wood)
    if (b.pos.some((q) => !Number.isFinite(q))) throw Error(id + ': a corner is not a number')
    return b
  })
  const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
  for (const b of drawn) b.pos.forEach((q, i) => { box[i % 3] = Math.min(box[i % 3], q); box[3 + (i % 3)] = Math.max(box[3 + (i % 3)], q) })
  const unit = +Math.max(step, // (a coarser step, in metres, squeezes better)
     (Math.max(...box.map(Math.abs)) * 1.02) / 32000).toPrecision(7) // one for all versions, so that one place holds any
  const r = (q) => +q.toFixed(2)
  plan[id] = { ...(w && { w, d, front }), ...about, box: box.map(r), u: unit, lamps: drawn[2].lamps.filter((l) => l[4] || l[5]).map((l) => l.map(r)) }
  VERSIONS.forEach((v, k) => {
    const b = drawn[k], n = b.pos.length / 3, tag = new Uint8Array(n), sway = new Uint8Array(n)
    for (const [p, q, t] of b.marks) tag.fill(t, p, q)
    for (const [p, q, t] of b.moves) sway.fill(Math.max(0, Math.min(62, Math.round((t / SWAY) * 62))), p, q)
    const m = bake(T, b, { cell: Math.max(0.12, Math.min(0.42, Math.max(box[3] - box[0], box[5] - box[2]) / 60)), lamps: b.lamps.map((l) => l.slice(0, 4)), reach: 8, ground: level ?? (w ? 0.7 : 0.35), ...(strength !== undefined && { strength }) })
    const { size, ...q } = pack(m, tag, sway, unit)
    plan[id][v] = size
    data[v][id] = q
    held += size[0] * 16 + size[1] * 4
  })
  console.log(id.padEnd(15), VERSIONS.map((v) => String(plan[id][v][1] / 3).padStart(6) + ' ' + v).join(' '), ' box', box.map((q) => q.toFixed(1)).join(' '))
}
console.log('arrays', (held / 1048576).toFixed(2), 'MB')
if (!only) {
  const once = (name, value) => `let ${name} = ${JSON.stringify(value)}\n// Handed over once, so the text is not kept beside the arrays made from it.\nexport const take = () => {\n  const t = ${name}\n  ${name} = null\n  return t\n}\n`
  const head = '// Made by tools/street/bake.mjs from the models beside it. Do not edit.\n'
  const far = head + 'export const plan = ' + JSON.stringify(plan) + '\n' + once('kit', { far: data.far, mid: data.mid }), near = head + once('kit', data.near)
  if (kit) {
    const start = head + 'export const plan = ' + JSON.stringify(plan) + '\n' + once('kit', { far: data.far }), later = head + once('kit', { mid: data.mid, near: data.near })
    writeFileSync(root + `models/kit-${kit}-far.js`, start), writeFileSync(root + `models/kit-${kit}-near.js`, later)
    console.log(`kit ${kit}: at the start ${(start.length / 1024).toFixed(0)} KB, later ${(later.length / 1024).toFixed(0)} KB`)
    process.exit()
  }
  if (city) // (a plain script, as city-data.js is: only the bigger map fetches it)
    writeFileSync(root + 'models/city-houses.js', head + 'globalThis.ROME_HOUSES = ' + JSON.stringify({ plan, kit: { far: data.far, mid: data.mid } }) + '\n')
  else writeFileSync(root + 'models/' + into + '-far.js', far)
  writeFileSync(root + 'models/' + into + '-near.js', near)
  console.log(into + '-far.js', (far.length / 1048576).toFixed(2), 'MB  near', (near.length / 1048576).toFixed(2), 'MB')
}
