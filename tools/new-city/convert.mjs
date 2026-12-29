// The designer's plan -> the game's own data (city-data.js), checked by the game's own walking rules. Run it again on any
// later version:   node tools/new-city/convert.mjs ~/rome-models/plan/v1.1
//   1. reads and checks the files' shape     2. writes them small     3. builds the city from them in a process of its own
//   (check.mjs), which says what cannot be reached or does not fit     4. leaves those plots out and does it once more.
// Anything refused is listed, by the plan's own ids, in tools/new-city/refused.json. Nothing about one plan is written here.
import { readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pack, bedIn } from '../../src/city/plan-code.js'
import aedes from '../street/plan/aedes.js'
import forica from '../street/plan/forica.js'
import tomb from '../street/plan/tomb.js'
// Decided for the game: people only, whatever the plan allows.
const ON_FOOT = ['clivus-capitolinus', 'clivus-palatinus', 'steps-holitorium', 'steps-circus']
const root = fileURLToPath(new URL('../../', import.meta.url)), dir = process.argv[2] && resolve(process.argv[2])
if (!dir) throw new Error('node tools/new-city/convert.mjs <the plan’s folder>')
const load = async (f, or) => { try { return JSON.parse(await readFile(join(dir, f + '.json'), 'utf8')) } catch (e) { if (or !== undefined && e.code === 'ENOENT') return or; throw e } }
const [meta, hills, buildings, places, plots, roads, forums, retaining, rock, planting, arches, approaches] = await Promise.all([load('meta'), load('hills'), load('landmarks'), load('places'), load('plots'), load('roads'), load('forums', { shared: [] }), load('retaining', []), load('rock', []), load('planting', []), load('arches', []), load('approaches', [])])
// Taken out of the city (a double, or gone before the others stood): its row would only be a hole in the ground here.
const OUT = ['aurea']
const STANDS = ['workshop/row'] // (houses.js has a stand-in of its own)
// House types that are not baked yet: what stood there before, or the plain row for the new street rows; the few large ones
// wait, their lots empty. (Goes quiet by itself as each arrives in city-houses.js.)
await import('../../models/city-houses.js')
const baked = (m) => !!globalThis.ROME_HOUSES.plan[m] || !!globalThis.ROME_HOUSES.plan[m.split('/')[1]]
// (stand-ins.json: what each stood as before plan v3.4, from its changes.json.)
const before = new Map(Object.entries(JSON.parse(await readFile(join(root, 'tools/new-city/stand-ins.json'), 'utf8')))), waits = {}
for (let i = plots.length; i--; ) {
  const q = plots[i]
  if (baked(q.model) || !/^(vicus|workshop|bakery|fullonica|horreum|baths|domus)\//.test(q.model) || (!before.has(q.id) && !/^vicus/.test(q.model) && STANDS.includes(q.model))) continue
  waits[q.model] = (waits[q.model] || 0) + 1
  const to = before.get(q.id) || (/^vicus/.test(q.model) ? 'insula/row' : null)
  if (to) q.model = to
  else plots.splice(i, 1)
}
if (Object.keys(waits).length) console.log('house types not baked yet, stand-ins or empty lots:', JSON.stringify(waits))
// Terrace walls the plan draws the wrong way round: the game takes the high side to be on the left as one goes along
// (retaining.js), and in these it is on the right, so the ground was dug out where the hill is and heaped up in front.
// Each is turned round and stands from the ground before it to the ground behind it, every few metres, and only where there
// is a step to hold. (Once the plan has them right this does nothing.)
const fine = await load('hills-fine', [])
const lies = (x, z) => {
  for (const f of [...fine, hills]) {
    const i = Math.round((x - f.origin[0]) / f.step), j = Math.round((z - f.origin[1]) / f.step)
    if (i >= 0 && j >= 0 && i < f.columns && j < f.rows) return f.heights[j * f.columns + i]
  }
  return 0
}
const WRONG = /^wall-(palatine-(atrium-0|villa-\d+)|capitoline-(36(-b)?|turn-\dr))$/
for (const w of retaining.filter((q) => WRONG.test(q.id) && q.pts.length === 2)) {
  const [[a, b], [c, d]] = w.pts, l = Math.hypot(c - a, d - b), [u, v] = [(c - a) / l, (d - b) / l], n = Math.max(1, Math.round(l / 5))
  const at = Array.from({ length: n + 1 }, (_, i) => Math.max(0.6, Math.min(l - 0.6, (l * i) / n))).map((s) => [s, ...[-3, 3].map((t) => lies(a + u * s - v * t, b + v * s + u * t))]) // (along it, the ground on its left and right)
  if (at.reduce((n, [, left, right]) => n + right - left, 0) <= 0) continue
  const steps = at.map(([, left, right]) => right - left > 0.5), i0 = Math.max(0, steps.indexOf(true) - 1), i1 = Math.min(n, steps.lastIndexOf(true) + 1)
  if (!steps.includes(true)) { w.pts = []; continue }
  const part = at.slice(i0, i1 + 1).reverse()
  Object.assign(w, { pts: part.map(([s]) => [+(a + u * s).toFixed(2), +(b + v * s).toFixed(2)]), foot: part.map(([, f]) => +(f - 0.2).toFixed(2)), top: part.map(([, f, t]) => +Math.max(f, t).toFixed(2)), features: [] })
}
// Before the Temple of Concord two walls held up the same street, one two metres behind the other, with a hollow between:
// the older one takes over where the turned stair's first piece ends. (Goes when the plan has one.)
{
  const [old, last, second] = ['302', 'turn-1l', 'turn-2l'].map((n) => retaining.find((q) => q.id === 'wall-capitoline-' + n))
  if (old && last && second) Object.assign(old, { pts: [last.pts.at(-1), old.pts.at(-1)], top: [last.top.at(-1), old.top.at(-1)], features: [] }), (second.pts = [])
}
for (let i = retaining.length; i--; ) if (retaining[i].pts.length < 2) retaining.splice(i, 1)
// Two small marks of the Forum as plan v3.5.8 has them: the Arch of Fabius stands across the Sacred Way, not along it, and
// the Temple of Romulus looks at the street. (Goes when the plan in use has them.)
for (const [id, to] of [['mark4', { yaw: 2.13, w: 16, d: 3.3 }], ['mark2', { yaw: 3.1416 }]]) Object.assign(buildings.find((q) => q.id === id), to)
// Plain houses that hid a great building of the Forum from whoever walks up to it (reckoned from the street camera, 34 m behind him):
// their lots stay empty. The Domus Publica (p7343, p7361), the Temple of Romulus (p7348, p2290), Castor from the Via Nova (p2074, p7363).
{ const hide = new Set(['p7343', 'p7361', 'p7348', 'p2290', 'p2074', 'p7363']); for (let i = plots.length; i--; ) if (hide.has(plots[i].id)) plots.splice(i, 1) }
// The Temple of Vespasian has its lot, and the lane from the Asylum's stair goes round its front instead of straight across
// it, as plan v3.5.8 has both. (Goes when the plan in use has them.)
if (!buildings.some((q) => q.id === 'vespasian')) {
  buildings.push({ id: 'vespasian', name: 'Temple of Vespasian and Titus', x: -95, z: -51, yaw: 0.576, w: 13.75, d: 20.6, h: 15.5, floor: 3.9, entrances: [{ at: [-89.39, -42.36], facing: 0.576 }] })
  Object.assign(roads.find((q) => q.id === 'alley-7'), {
    pts: [[-107, -48], [-106, -46.5], [-105, -45], [-104, -43.5], [-102.83, -41.67], [-101.67, -39.83], [-100.5, -38], [-98.9, -36.2], [-97.3, -34.4], [-95.4, -35.05], [-93.51, -36.28], [-91.62, -37.51], [-89.74, -38.74], [-87.85, -39.97], [-85.92, -39.28], [-84, -38.6], [-84, -38]],
    y: [3.9, 3.9, 3.9, 3.9, 3.9, 3.9, 3.9, 3.9, 3.9, 3.9, 3.9, 3.9, 3.9, 3.86, 3.82, 3.79, 3.79],
    own: true, // (it keeps its heights: the ground falls away close beside it)
  })
  // The gully that is left between it and the Temple of Concord is closed ground: nobody could get in or out.
  planting.push({ id: 'closed-vespasian', kind: 'scrub', closed: true, poly: [[-94.82, -63.4], [-92.14, -65.14], [-79.72, -46.02], [-82.4, -44.28]] })
}
// The Tabularium's lot is no longer than its walls: at the plan's 77.8 m its level ground cuts into the stair to the Asylum.
for (const q of buildings) if (q.id === 'records' && q.w === 77.8) q.w = 73.6
// Small monuments have ground of their own but are the game's marks, not its buildings (monuments.js). `turn`: a quarter that
// lies at another angle than before (city-turn.js): people, spots and old saves in it turn along.
const landmarks = buildings.filter((q) => !q.small && !OUT.includes(q.id)), small = buildings.filter((q) => q.small), turned = await load('forum-turn', null)
// What hangs on side walls and between them, the small shrines, and single trees. A plan without them is whole all the same.
const [shrines, dressing] = await Promise.all([load('shrines', []), load('dressing', {})])
// Every single thing put somewhere by hand: trees in a court, a fountain at the foot of a stair, a cart. With its solid parts.
const loose = Object.entries(dressing).flatMap(([k, list]) => (Array.isArray(list) && !['flanks', 'washing', 'findPlaces'].includes(k) ? list : []))
// Ends the plan leaves in the open, each put right by hand (goes when the plan has them right). A lane that lies on the Clivus
// from end to end is left out; the Clivus's two flights get a landing between them; the Vicus Armilustri goes on round the last
// houses to the lane behind them; and a lane that leads to a few houses only ends in their paved yard.
for (let i = roads.length; i--; ) if (roads[i].id === 'alley-33') roads.splice(i, 1)
const street = (id) => roads.find((q) => q.id === id), way = (id, half, y, pts, note) => roads.push({ id, key: id, cls: 'lane', half, pts, y: pts.map(() => y), carts: false, steps: [], new: true, status: 'open', note, own: true })
if (street('clivus-capitolinus-2') && street('clivus-capitolinus-3') && !street('clivus-capitolinus-landing')) way('clivus-capitolinus-landing', 2.5, 19.5, [[-128.2, 53.2], [-133.5, 54.6], [-138.5, 53]], 'the landing between the two flights')
if (street('vicus-armilustri') && !street('armilustri-round')) way('armilustri-round', 1.6, 0, [street('vicus-armilustri').pts.at(-1), [-245.5, 832], [-250, 846], [-258, 856], [-268, 859], [-276.5, 857], [-280.3, 850], [-282, 840], street('lane-vicus-armilustri-4a1-517-1')?.pts.reduce((a, b) => (Math.hypot(a[0] + 282, a[1] - 832) < Math.hypot(b[0] + 282, b[1] - 832) ? a : b)) || [-282.4, 827.8]], 'round the last houses to the next lane')
for (const [id, last, u0, u1, v0, v1] of [['river-lane-1', true, -7, 1.5, -1.4, 8.5], ['river-lane-1', false, -5, 1.5, -3.4, 1.4], ['river-lane-2', true, -6, 2, -1.4, 8.5], ['viminal-walk-3', true, -1, 8, -4.5, 4.5]]) {
  const q = street(id)
  if (!q) continue
  const p = q.pts.at(last ? -1 : 0), b = q.pts.at(last ? -2 : 1), l = Math.hypot(p[0] - b[0], p[1] - b[1]), x = (p[0] - b[0]) / l, z = (p[1] - b[1]) / l
  ;(q.openEnd ??= []).push(last ? 'last' : 'first')
  approaches.push({ id: 'yard-' + id + (last ? '' : '-head'), paved: true, poly: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [+(p[0] + x * u + z * v).toFixed(2), +(p[1] + z * u - x * v).toFixed(2)]) })
}
// Before the gate of Hadrian's Mausoleum lay five metres of grass: paved, from the gate to the street that passes.
{
  const q = buildings.find((q) => q.id === 'hadrian'), [x, z] = q.entrances[0].at, a = Math.sin(q.yaw), b = Math.cos(q.yaw)
  approaches.push({ id: 'yard-hadrian-gate', paved: true, poly: [[-2.6, -0.3], [2.6, -0.3], [2.6, 5.6], [-2.6, 5.6]].map(([u, v]) => [+(x + b * u + a * v).toFixed(2), +(z - a * u + b * v).toFixed(2)]) })
}
// No street stops a few steps short of the next one: where level, free ground lies between, it goes on to the other's middle,
// and the two get one surface where they meet (junctions.js). Two ends that face each other are joined once.
{
  const near = (r, x, z) => { let best = null; for (let i = 1; i < r.pts.length; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), p = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(p[0] - x, p[1] - z); if (!best || d < best.d) best = { d, p, y: r.y[i - 1] + (r.y[i] - r.y[i - 1]) * t } } return best }
  const lies = (q, x, z, m) => { const c = Math.cos(q.yaw || 0), s = Math.sin(q.yaw || 0), a = x - q.x, b = z - q.z; return Math.abs(a * c - b * s) < q.w / 2 + m && Math.abs(a * s + b * c) < q.d / 2 + m }
  const ROADWAY = { artery: 3.55, street: 2.6, via: 2.6, lane: 1.75 }, GAP = 8, whole = roads.filter((r) => r.pts?.length > 1 && r.y?.length === r.pts.length && r.half > 0), joined = []
  for (const r of whole) if (!r.steps?.length) for (const last of [true, false]) {
    if (r.openEnd?.includes(last ? 'last' : 'first')) continue
    const n = r.pts.length, k = last ? n - 1 : 0, p = r.pts[k], b = r.pts[last ? n - 2 : 1], l = Math.hypot(p[0] - b[0], p[1] - b[1]) || 1
    const others = whole.filter((q) => q !== r).map((q) => ({ q, ...near(q, ...p) })).filter((o) => o.d - o.q.half < GAP).sort((a, b) => a.d - a.q.half - b.d + b.q.half)
    if (!others.length || others[0].d <= (ROADWAY[others[0].q.cls] || 1.75) + 2.4) continue // (near enough: junctions.js makes the surface)
    const to = others.find((o) => !o.q.steps?.length && ((o.p[0] - p[0]) * (p[0] - b[0]) + (o.p[1] - p[1]) * (p[1] - b[1])) / (o.d * l) > 0.2)
    if (!to || r.joined === to.q.id || Math.abs(to.y - r.y[k]) > 0.12 * to.d) continue
    const way = Array.from({ length: 11 }, (_, i) => [p[0] + ((to.p[0] - p[0]) * i) / 10, p[1] + ((to.p[1] - p[1]) * i) / 10])
    if (way.some(([x, z]) => plots.some((q) => lies(q, x, z, r.half * 0.8)) || [...landmarks, ...small].some((q) => q.w && lies(q, x, z, 0.5)) || [...loose, ...shrines].some((q) => Math.hypot(q.x - x, q.z - z) < r.half + 1))) continue
    // (a wall or a cliff between them)
    if ([...retaining, ...rock].some((w) => w.pts.some((_, i) => i && way.some(([x, z]) => near({ pts: [w.pts[i - 1], w.pts[i]], y: [0, 0] }, x, z).d < r.half)))) continue
    r.pts[last ? 'push' : 'unshift'](to.p.map((v) => +v.toFixed(2)))
    r.y[last ? 'push' : 'unshift'](+to.y.toFixed(2))
    r.joined = to.q.id
    joined.push(r.id + ' to ' + to.q.id + ' ' + (to.d - to.q.half).toFixed(1) + ' m')
  }
  for (const r of whole) delete r.joined
  console.log('street ends that go on to the next street:', joined.length, joined.join(', '))
}
// A fountain where streets meet: beside the footway of the street it belongs to, its basin towards it, where nothing else is.
for (const q of await load('crossroads', [])) if (q.thing === 'fountain') {
  const near = (r, x, z) => { let best = null; for (let i = 1; i < r.pts.length; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), p = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(x - p[0], z - p[1]); if (!best || d < best.d) best = { d, p } } return best }
  const own = roads.find((r) => r.id === q.street), at = own && near(own, q.x, q.z)
  if (!at || at.d < 0.5) continue
  const out = own.half + 1.3, x = +(at.p[0] + ((q.x - at.p[0]) / at.d) * out).toFixed(2), z = +(at.p[1] + ((q.z - at.p[1]) / at.d) * out).toFixed(2)
  const free = !roads.some((r) => r !== own && near(r, x, z).d < r.half + (r.steps?.length ? 4 : 1.2)) && !plots.some((p) => { const dx = x - p.x, dz = z - p.z, c = Math.cos(p.yaw), s = Math.sin(p.yaw); return Math.abs(dx * c - dz * s) < p.w / 2 + 1.3 && Math.abs(dx * s + dz * c) < p.d / 2 + 1.3 }) && !loose.some((l) => Math.hypot(l.x - x, l.z - z) < 4) && ![...landmarks, ...arches, ...shrines].some((l) => Math.hypot(l.x - x, l.z - z) < Math.hypot(l.w, l.d) / 2 + 2)
  if (free) loose.push({ kit: 'scalae', piece: 'fountain', x, z, yaw: +Math.atan2(at.p[0] - x, at.p[1] - z).toFixed(3), scale: [1, 1, 1] })
}
const outlines = Object.fromEntries(await Promise.all([...new Set(loose.map((q) => q.kit))].map(async (k) => [k, (await import(`../street/plan/${k}.js`)).default.boxes || {}])))
const SOLID = { statue: [1.4, 1.4], handcart: [2.2, 1.4], altar: [1.2, 1], oxcart: [2.4, 4.4], dolia: [2.4, 1.4], sacks: [1.8, 1.2], timber: [3.4, 1.2], bench: [1.8, 0.6] } // the street's props have no outline of their own
const partsOf = (q) => (outlines[q.kit][q.piece] || (SOLID[q.piece] ? [[0, 0, ...SOLID[q.piece], 0, 1]] : [[0, 0, 0.5, 0.5, 0, 2]])).filter((b) => b[4] < 1.2).map((b) => b.slice(0, 4))
// A shrine at a crossing, turned to its street, and the public latrines, seen from outside only: wherever there is room, off
// the streets and clear of every house, stair and single thing. The plan names the crossings; which way they face is worked out here.
const UP = 50 // counts to a metre, as extent.js has them on map 2
const corners = { on: 0, off: [] }
{
  const near = (r, x, z) => { let best = null; for (let i = 1; i < r.pts.length; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), p = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(x - p[0], z - p[1]); if (!best || d < best.d) best = { p, d } } return best }
  const inside = (poly, x, z) => poly.reduce((c, [a, b], i) => { const [d, f] = poly[(i + 1) % poly.length]; return (b > z) !== (f > z) && x < ((d - a) * (z - b)) / (f - b) + a ? !c : c }, false)
  const boxed = (o, x, z, more) => { const dx = x - o.x, dz = z - o.z, c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0); return Math.abs(dx * c - dz * s) < o.w / 2 + more && Math.abs(dx * s + dz * c) < o.d / 2 + more }
  const ground = (x, z) => bedIn({ ...hills, up: UP, data: hills.heights.map((h) => Math.round(h * UP)) }, x, z)
  const closed = planting.filter((q) => q.closed)
  const why = (q, clear) => {
    const c = Math.cos(q.yaw), s = Math.sin(q.yaw), at = []
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const u = (i / 6 - 0.5) * q.w, v = (j / 6 - 0.5) * q.d; at.push([q.x + u * c + v * s, q.z - u * s + v * c]) }
    // People walk on between it and the houses: a way of 2.4 m, or none at all where it stands against one.
    if (at.some(([x, z]) => roads.some((r) => near(r, x, z).d < r.half + (r.steps?.length ? 4 : clear)))) return 'street'
    if (at.some(([x, z]) => plots.some((p) => boxed(p, x, z, 2.4)) || [...landmarks, ...small].some((p) => p.w && boxed(p, x, z, 3)))) return 'house'
    if (at.some(([x, z]) => shrines.some((p) => boxed(p, x, z, 2.4)) || loose.some((l) => Math.hypot(l.x - x, l.z - z) < 3))) return 'thing'
    if (at.some(([x, z]) => closed.some((p) => inside(p.poly, x, z)))) return 'closed ground'
    if (at.some(([x, z]) => [...retaining, ...rock].some((w) => near(w, x, z).d < 4))) return 'wall or rock'
    const hs = at.filter((_, i) => i % 6 === 0).map((p) => ground(...p))
    return Math.max(...hs) - Math.min(...hs) > 0.3 ? 'slope' : null
  }
  const put = (q, clear, reach) => {
    // (a step to either side, if it stands in the way where the plan has it)
    for (const [a, b] of [[0, 0], ...[1, 2, 3].flatMap((n) => [[n, 0], [-n, 0], [0, n], [0, -n]])].slice(0, reach)) {
      const c = Math.cos(q.yaw), s = Math.sin(q.yaw), o = { ...q, x: +(q.x + a * c + b * s).toFixed(2), z: +(q.z - a * s + b * c).toFixed(2) }
      if (why(o, clear)) continue
      shrines.push({ ...o, y: 0, put: [{ piece: o.piece, x: o.x, y: 0, z: o.z, yaw: o.yaw, tints: o.tints }] })
      return corners.on++
    }
    corners.off.push(q.id + ' ' + why(q, clear))
  }
  const TINTS = shrines.filter((q) => q.piece === 'compitum').map((q) => q.put[0].tints)
  let n = 0
  for (const q of await load('crossroads', [])) if (q.thing === 'shrine') {
    const own = roads.find((r) => r.id === q.street), to = own && near(own, q.x, q.z)
    if (!to || to.d < 0.5 || shrines.some((p) => Math.hypot(p.x - q.x, p.z - q.z) < 30)) { corners.off.push(q.id + ' one is there'); continue }
    put({ id: q.id, piece: 'compitum', x: q.x, z: q.z, yaw: +Math.atan2(to.p[0] - q.x, to.p[1] - q.z).toFixed(4), w: 3.9, d: 3.8, tints: TINTS[n++ % TINTS.length] }, 1.2, 13)
  }
  const PLASTER = [[0xf0dcb4, 0xf6e6dc, 0x2f6f80], [0xe2ab8c, 0xf2ddd0, 0x35607a], [0xe9cfa6, 0xffffff, 0x8a2f28], [0xe6c08c, 0xffffff, 0x2f7f8c]]
  for (const [i, q] of (await load('latrines', [])).entries()) put({ id: q.id, piece: 'forica-' + q.piece, x: q.x, z: q.z, yaw: q.yaw, w: q.w, d: q.d, tints: PLASTER[i % 4] }, 0.6, q.piece === 'jar' ? 13 : 5)
  // Where most people walk there is one within reach: the nearest free place beside a main street.
  const HERE = [['forum', -25, -45], ['forum', 95, 20], ['tuscus', -60, 60], ['subura', 170, -150], ['argiletum', 100, -110], ['via-lata', -135, -230], ['via-lata', -160, -330]]
  const wide = roads.filter((r) => r.cls !== 'lane'), W = { plain: [10, 9], jar: [3.6, 2.4] }
  for (const [i, [name, X, Z]] of HERE.entries()) {
    const found = []
    for (let x = X - 90; x <= X + 90; x += 2) for (let z = Z - 90; z <= Z + 90; z += 2) {
      if (Math.hypot(x, z) < 85) continue // (never on the Forum itself)
      let own = null
      for (const r of wide) { const n = near(r, x, z); if (n.d - r.half < 11 && (!own || n.d < own.d)) own = { ...n, half: r.half } }
      if (own && own.d > own.half + 1.5 && !shrines.some((p) => p.piece?.startsWith('forica') && Math.hypot(p.x - x, p.z - z) < 60)) found.push([Math.hypot(x - X, z - Z), x, z, own.p])
    }
    found.sort((a, b) => a[0] - b[0])
    let done = false
    for (const kind of ['plain', 'jar']) {
      for (const [far, x, z, to] of found) {
        const o = { id: 'latrine-' + name + '-' + i, piece: 'forica-' + kind, x, z, yaw: +Math.atan2(to[0] - x, to[1] - z).toFixed(4), w: W[kind][0], d: W[kind][1], tints: PLASTER[i % 4] }
        if (far > (kind === 'plain' ? 45 : 90) || why(o, 0.6)) continue
        put(o, 0.6, 1)
        console.log('  more:', o.id, kind, x, z, 'from there', far.toFixed(0), 'm')
        done = true
        break
      }
      if (done) break
    }
  }
  // Tombs along the Via Appia, from the gate outwards: the plan's own, and between them others, close together near the gate
  // and fewer further out, never two of a kind side by side. They face the road, a good step back from its edge.
  {
    const STONE = [[0xffffff, 0xffffff, 0xffffff], [0xf6e2c0, 0xffffff, 0x9c3024], [0xead2ac, 0xf2ddd0, 0x35607a], [0xf0dcc8, 0xf6e6dc, 0x2f6f80]], KEEP = 16
    const road = roads.find((r) => r.id === 'via-appia'), spot = [[573, 868], [797, 1213]] // the gladiator’s ground (world.js: zones) and the gate far out
    let k = 0
    const lay = (id, look, x, z) => {
      const [w, d] = tomb.size[look], to = near(road, x, z)
      if (spot.some(([a, b]) => Math.hypot(a - x, b - z) < KEEP)) return corners.off.push(id + ' kept free')
      return put({ id, piece: 'tomb-' + look, x, z, yaw: +Math.atan2(to.p[0] - x, to.p[1] - z).toFixed(4), w, d, tints: STONE[k++ % STONE.length] }, 1.6, 5)
    }
    for (const q of await load('ring', [])) if (q.kind === 'tomb' && q.road === 'via-appia') lay('tomb-' + q.id, q.look, q.x, q.z)
    const LOOKS = ['altar', 'stone', 'house', 'stone', 'altar', 'round', 'stone', 'house', 'altar', 'stone']
    let along = 0, i = 0
    const next = [16, 24]
    for (let j = 1; j < road.pts.length; j++) {
      const [a, b] = [road.pts[j - 1], road.pts[j]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l
      for (let t = 0; t < l; t++) for (const side of [0, 1]) if (along + t >= next[side]) {
        const look = LOOKS[i++ % LOOKS.length], out = road.half + 2.6 + (i % 3) * 0.7 + tomb.size[look][1] / 2, s = side ? 1 : -1
        lay('tomb-appia-' + i, look, +(a[0] + dx * t - dz * out * s).toFixed(2), +(a[1] + dz * t + dx * out * s).toFixed(2))
        next[side] = along + t + 11 + ((i * 7) % 5) + (along + t) / 28
      }
      along += l
    }
    console.log('tombs along the Appia:', shrines.filter((q) => q.piece?.startsWith('tomb-')).length)
  }
  console.log('small shrines and latrines set up:', corners.on, '; left out:', corners.off.join(', '))
}
const solidOf = (p, o) => (p.piece.startsWith('tomb-') ? tomb.boxes[p.piece.slice(5)] : p.piece.startsWith('forica-') ? [[0, 0, o.w - 0.3, o.d - 0.3, 0, p.piece === 'forica-jar' ? 1.9 : 3.1]] : aedes.boxes[p.piece] || [])
// --looks <a later plan>: a house that stands on the very same lot there takes that plan's model. Nothing else changes: not
// where it is, nor whether its door is open (so what it sells only changes where nobody goes in).
const looks = process.argv.indexOf('--looks')
if (looks > 0) {
  const later = JSON.parse(await readFile(join(resolve(process.argv[looks + 1]), 'plots.json'), 'utf8')), by = new Map((Array.isArray(later) ? later : later.plots).map((q) => [q.id, q]))
  let n = 0
  for (const q of plots) {
    const o = by.get(q.id)
    if (!o || o.model === q.model || q.keep || ['x', 'z', 'yaw', 'w', 'd'].some((k) => Math.abs(o[k] - q[k]) > 0.02)) continue
    q.model = o.model
    if (q.front !== 'street') q.trade = o.trade
    n++
  }
  console.log('looks of a later plan:', n, 'houses')
}
// --variety: the rarer finished kinds stand where people walk too. Along the main streets some of the commonest houses on a lot
// of the same size, nobody's home and with no door to go in by, take one of them; the same kind never twice close together.
if (process.argv.includes('--variety')) {
  const RARE = [ // [the lot's size, one in so many, the houses that give way, the kinds that come]
    ['14x12', 4, /^insula\/(low|modest)$/, ['baths/round', 'workshop/smithy', 'fullonica/hall', 'bakery/yard', 'horreum/grain', 'baths/court', 'workshop/potter', 'fullonica/court', 'bakery/works']],
    ['10x12', 4, /^(domus\/old|insula\/leaning)$/, ['bakery/corner', 'workshop/carpenter', 'baths/four', 'fullonica/narrow']],
    ['9.1x12', 1, /^bakery\/row$/, ['workshop/row']],
    ['9.1x11.5', 2, /^thermopolium\/row$/, ['taberna/books', 'taberna/fish']],
  ]
  const TRADE = { bakery: 'PANIS', horreum: 'OLEVM' }, SHOP = { 'taberna/fish': 'PISCES' }, APART = 45
  const main = roads.filter((r) => r.cls !== 'lane'), order = (q) => { const v = Math.sin(q.x * 12.9898 + q.z * 78.233) * 43758.5453; return v - Math.floor(v) }
  const away = (q) => Math.min(...main.map((r) => { let d = 1e9; for (let i = 1; i < r.pts.length; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((q.x - a[0]) * dx + (q.z - a[1]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(q.x - a[0] - dx * t, q.z - a[1] - dz * t)) } return d }))
  const said = {}
  for (const [size, one, from, kinds] of RARE) {
    const lots = plots.filter((q) => !q.keep && q.front !== 'street' && q.w + 'x' + q.d === size && from.test(q.model) && away(q) < 60).sort((a, b) => order(a) - order(b))
    let left = Math.round(lots.length / one)
    for (const q of lots) {
      if (!left) break
      const far = kinds.map((k) => [k, Math.min(1e4, ...plots.filter((p) => p.model === k).map((p) => Math.hypot(p.x - q.x, p.z - q.z)))]).sort((a, b) => b[1] - a[1])[0]
      if (far[1] < APART) continue
      q.model = far[0]
      q.trade = SHOP[far[0]] || TRADE[far[0].split('/')[0]] || 'INSVLA'
      said[far[0]] = (said[far[0]] || 0) + 1
      left--
    }
  }
  // The large ones need more than a common lot: some neighbours, back to back, give way together. As near the Forum as there
  // is level ground for it, on a lane or street and not far from a main street; nobody's home and no door to go in by among them.
  const LARGE = [['baths/great', 26, 24, 'INSVLA'], ['domus/grand', 27, 24, 'DOMVS']], put = []
  const beside = (r, x, z) => { let d = 1e9; for (let i = 1; i < r.pts.length; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)) } return d - r.half }
  const square = (q, m = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const c = Math.cos(q.yaw || 0), s = Math.sin(q.yaw || 0), u = i * (q.w / 2 + m), v = j * (q.d / 2 + m); return [q.x + u * c + v * s, q.z - u * s + v * c] })
  const over = (a, b, m = 0) => { const A = square(a, m), B = square(b); return [a, b].every((q) => [[Math.cos(q.yaw || 0), -Math.sin(q.yaw || 0)], [Math.sin(q.yaw || 0), Math.cos(q.yaw || 0)]].every(([x, z]) => { const P = A.map((p) => p[0] * x + p[1] * z), Q = B.map((p) => p[0] * x + p[1] * z); return Math.max(...P) > Math.min(...Q) + 0.05 && Math.max(...Q) > Math.min(...P) + 0.05 })) }
  const bed = { ...hills, up: UP, data: hills.heights.map((h) => Math.round(h * UP)) }, free = (q) => !q.keep && q.front !== 'street'
  const gone = new Set()
  for (const [model, w, d, trade] of LARGE) {
    for (const q of plots.filter((q) => free(q) && Math.hypot(q.x, q.z) > 100).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))) {
      const c = Math.cos(q.yaw), s = Math.sin(q.yaw), k = (q.d - d) / 2
      const o = [0, 4, -4, 7, -7, 10, -10].map((off) => ({ x: +(q.x + s * k + c * off).toFixed(2), z: +(q.z + c * k - s * off).toFixed(2), yaw: q.yaw, w, d })).find((o) => {
        const front = [o.x + (s * d) / 2, o.z + (c * d) / 2], close = roads.filter((r) => beside(r, ...front) < 40)
        if (put.some((p) => Math.hypot(p.x - o.x, p.z - o.z) < 150) || !main.some((r) => beside(r, ...front) < 25) || !close.some((r) => beside(r, ...front) < 3)) return false
        const lots = plots.filter((p) => !gone.has(p) && Math.hypot(p.x - o.x, p.z - o.z) < 40 && over(p, o)), at = []
        if (!lots.every(free) || lots.reduce((n, p) => n + p.w * p.d, 0) < w * d * 0.7 || lots.reduce((n, p) => n + p.w * p.d, 0) > w * d * 1.35) return false
        for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const u = (i / 8 - 0.5) * w, v = (j / 8 - 0.5) * d; at.push([o.x + u * c + v * s, o.z - u * s + v * c]) }
        if (at.some(([x, z]) => close.some((r) => beside(r, x, z) < 0.3)) || [...landmarks, ...small].some((p) => p.w && over(p, o, 1.5)) || shrines.some((p) => over(p, o, 1.5)) || loose.some((p) => over({ ...p, w: 1, d: 1 }, o, 1))) return false
        const hs = at.map(([x, z]) => bedIn(bed, x, z))
        return Math.max(...hs) - Math.min(...hs) < 0.6 && ((o.lots = lots), true)
      })
      if (!o) continue
      const { lots, ...lot } = o
      for (const p of lots) gone.add(p)
      put.push({ ...lots[0], ...lot, id: 'large-' + model.replace('/', '-'), model, trade, group: 'large-' + model, touches: [], front: 'lane', y: 0 })
      console.log('large:', model, lot.x, lot.z, 'in place of', lots.length)
      break
    }
  }
  for (let i = plots.length; i--; ) if (gone.has(plots[i])) plots.splice(i, 1)
  plots.push(...put)
  if (dressing.washing) dressing.washing = dressing.washing.filter((q) => !put.some((o) => over({ x: q.x, z: q.z, w: 6, d: 6, yaw: 0 }, o)))
  console.log('more of the rarer kinds along the main streets:', Object.entries(said).map((q) => q.join(' ')).join(', '))
}
const refused = { plan: meta.version, plots: [], roads: [], notes: [] }
// Small patches of open ground with no way in that the designer has said are closed yards: a point in each, with the plan
// it was said of. They become closed planting.
const yards = (JSON.parse(await readFile(join(root, 'tools/new-city/closed.json'), 'utf8')).find((q) => meta.version.startsWith(q.plan)) || { at: [] }).at
// The terrace round Jupiter's temple: open ground at one height, paved to a little inside its walls.
const terraces = landmarks.filter((q) => q.kind === 'terrace')
for (const q of terraces) landmarks.splice(landmarks.indexOf(q), 1)
// Paved squares: what the plan paves before its great buildings, and the plots of those the game has no building for yet.
// (`forum` is the square itself, which the game paves by its own pattern: art.js.) Ground of any other shape is cut into rows with
// straight ends, from corner to corner, all along one line: that of the Forum, or of the emperors' forums beside it.
const paved = approaches.filter((q) => q.paved && q.id !== 'forum' && q.poly?.length > 2).flatMap(({ id, poly }) => {
  if (poly.length === 4) return [{ id, poly }]
  const yaw = turned && /capitol-foot|vesta/.test(id) ? turned.yaw : 0.7854, c = Math.cos(yaw), s = Math.sin(yaw)
  const P = poly.map(([x, z]) => [x * c - z * s, x * s + z * c]), rows = [...new Set(P.map((p) => +p[1].toFixed(2)))].sort((a, b) => a - b), out = []
  const across = (v) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return (p[1] <= v) !== (q[1] <= v) ? [p[0] + ((q[0] - p[0]) * (v - p[1])) / (q[1] - p[1])] : [] }).sort((a, b) => a - b)
  for (let i = 1; i < rows.length; i++) {
    const [v0, v1] = [rows[i - 1], rows[i]], e = Math.min(0.01, (v1 - v0) / 4), A = across(v0 + e), B = across(v1 - e)
    if (v1 - v0 > 0.1) for (let k = 0; k + 1 < A.length; k += 2) out.push({ id: id + '-' + i + (k ? '-' + k : ''), poly: [[A[k], v0], [A[k + 1], v0], [B[k + 1], v1], [B[k], v1]].map(([u, v]) => [+(u * c + v * s).toFixed(2), +(v * c - u * s).toFixed(2)]) })
  }
  return out
})
for (const o of terraces) { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = o.w / 2 - 2.5, b = o.d / 2; paved.push({ id: o.id, poly: [[-a, 5 - b], [a, 5 - b], [a, b - 11], [-a, b - 11]].map(([u, v]) => [o.x + u * c + v * s, o.z - u * s + v * c].map((n) => +n.toFixed(2))) }) }
// Streets that run out into a square's slabs: no round kerb at that end.
const openEnds = roads.flatMap((q) => (q.openEnd || []).map((e) => q.pts.at(e === 'last' ? -1 : 0)))
let gaps = [] // spots of bare ground left between two pieces of roadway: the paving fills them (paving.js)
const edges = new Map() // the upper edge of a drop in the open that is left over: closed, with rocks along it
const number = (o, ...keys) => keys.every((k) => Number.isFinite(o[k]))
if (hills.heights.length !== hills.columns * hills.rows) throw new Error('hills.json: the heights do not fill the grid')
if (meta.scale !== 1.25) throw new Error('scale ' + meta.scale + ': extent.js has 1.25')
for (const o of [...landmarks, ...arches]) if (!number(o, 'x', 'z', 'yaw', 'w', 'd', 'h')) throw new Error('landmark ' + o.id + ' is not whole')
const ids = new Set()
const good = plots.filter((q) => {
  const why = !number(q, 'x', 'z', 'yaw', 'w', 'd') ? 'numbers missing' : ids.has(q.id) ? 'the id is used twice' : null
  ids.add(q.id)
  if (why) refused.plots.push({ id: q.id, why })
  return !why
})
const ways = roads.filter((q) => { const ok = q.pts?.length > 1 && q.y?.length === q.pts.length && q.half > 0; if (!ok) refused.roads.push({ id: q.id, why: 'no line' }); return ok })
// A stair meets the streets at its ends where their beds are, not where the bare hill is.
const heights = { ...hills, up: UP, data: hills.heights.map((h) => Math.round(h * UP)) }
for (const q of ways) if (q.steps?.length && !q.own) for (const i of [0, q.pts.length - 1]) q.y[i] = bedIn(heights, ...q.pts[i])
// A street that stops a few metres short of a stair, level with it, goes on to its first step.
for (const o of ways) if (o.steps?.length) for (const i of [0, o.pts.length - 1]) {
  const [x, z] = o.pts[i], [a, b] = o.pts[i ? i - 1 : 1], l = Math.hypot(x - a, z - b)
  let best = null
  for (const r of ways) if (!r.steps?.length) for (const e of [0, r.pts.length - 1]) {
    const [p, q] = r.pts[e], far = Math.hypot(p - x, q - z), ahead = ((p - x) * (x - a) + (q - z) * (z - b)) / l
    if (far < 0.3) { best = null; break }
    if (far < 6.2 && ahead > far * 0.5 && Math.abs(r.y[e] - o.y[i]) < 0.3 && (!best || far < best.far)) best = { r, e, far }
  }
  if (!best || ways.some((r) => !r.steps?.length && r.pts.some(([p, q]) => Math.hypot(p - x, q - z) < 0.3))) continue
  best.r.pts[best.e ? 'push' : 'unshift']([x, z])
  best.r.y[best.e ? 'push' : 'unshift'](o.y[i])
  console.log('street', best.r.key || best.r.id, 'goes on', best.far.toFixed(1), 'm to', o.key || o.id)
}
const names = (list) => [...new Set(list)].sort()
const cm = (n) => Math.round(n * 100)
// Hangings go by their house: [house, piece, side -1 or 1, how far along its wall]. The game knows where its own walls stand.
function hangings(keep) {
  const at = new Map(keep.map((q, n) => [q.id, n])), list = (dressing.flanks || []).filter((f) => at.has(f.of)), pieces = names(list.map((f) => f.piece))
  const v = (f) => { const q = keep[at.get(f.of)]; return (f.x - q.x) * Math.sin(q.yaw) + (f.z - q.z) * Math.cos(q.yaw) }
  return { count: list.length, pieces, columns: { of: pack(list.map((f) => at.get(f.of))), piece: pack(list.map((f) => pieces.indexOf(f.piece))), side: pack(list.map((f) => f.scale[0])), v: pack(list.map((f) => cm(v(f)))) } }
}
async function write(keep, ground, sunk) {
  const sizes = names(keep.map((q) => q.w + 'x' + q.d)), trades = names(keep.map((q) => q.trade)), models = names(keep.map((q) => q.model))
  const row = new Map()
  for (const q of keep) row.has(q.group) || row.set(q.group, row.size)
  const col = (f) => pack(keep.map(f))
  const data = {
    meta: { version: meta.version, date: meta.date, bounds: meta.bounds },
    ...(ground ? { ground } : { heights: { origin: hills.origin, step: hills.step, columns: hills.columns, rows: hills.rows, up: UP, data: pack(hills.heights.map((h) => Math.round(h * UP))) } }),
    roads: {
      count: ways.reduce((n, q) => n + q.pts.length, 0),
      list: ways.map((q) => [q.key || q.id, q.cls, q.half, q.carts && !q.steps?.length && !ON_FOOT.includes(q.key || q.id) ? 1 : 0, q.pts.length, q.steps?.length ? q.steps : 0, q.own ? 1 : 0]),
      points: { x: pack(ways.flatMap((q) => q.pts.map((p) => cm(p[0])))), z: pack(ways.flatMap((q) => q.pts.map((p) => cm(p[1])))), y: pack(ways.flatMap((q) => q.y.map(cm))) },
    },
    plots: {
      count: keep.length, trades, models, sizes: sizes.map((s) => s.split('x').map(Number)),
      columns: {
        x: col((q) => cm(q.x)), z: col((q) => cm(q.z)), yaw: col((q) => Math.round(q.yaw * 1e4)), size: col((q) => sizes.indexOf(q.w + 'x' + q.d)),
        trade: col((q) => trades.indexOf(q.trade)), model: col((q) => models.indexOf(q.model)), row: col((q) => row.get(q.group)),
        flags: col((q) => (q.touches.includes('left') ? 1 : 0) | (q.touches.includes('right') ? 2 : 0) | (q.front === 'street' ? 4 : 0) | (/Aquila/.test(q.keep || '') ? 8 : 0) | (q.keep ? 16 : 0)),
      },
    },
    landmarks: landmarks.map(({ id, name, x, z, yaw, w, d, h, floor, entrances, open }) => ({ id, name, x, z, yaw, w, d, h, floor, ...(open && { open: true }), ways: entrances.map((e) => [...e.at, e.facing]) })),
    ...(small.length ? { small: small.map(({ id, x, z, yaw, w, d, opening }) => ({ id, x, z, yaw, w, d, ...(opening && { opening }) })) } : {}),
    ...(turned ? { turn: { about: turned.turn.about, yaw: (turned.turn.degrees * Math.PI) / -180, area: turned.area } } : {}),
    places: places.map(({ id, kind, x, z }) => ({ id, kind, x, z })),
    shared: forums.shared.map((q) => q.line),
    walls: [...retaining.filter((q) => q.pts.length > 1).map((q) => ({ ...q, rock: 0 })), ...rock.map((q) => ({ ...q, rock: 1 }))].map(({ id, rock, pts, foot, top, features }) => ({ id, rock, ...(features?.length ? { features } : {}), pts, foot: pts.map((_, i) => (Array.isArray(foot) ? foot[i] : foot)), top: pts.map((_, i) => (Array.isArray(top) ? top[i] : top)) })),
    ...(arches.length ? { arches: arches.map(({ id, name, x, z, yaw, w, d, h, ground, over, faces, bays, real, clear }) => ({ id, name, x, z, yaw, w, d, h, ground, over, faces, bays, real, clear })) } : {}),
    ...(paved.length ? { paved } : {}),
    ...(openEnds.length ? { openEnds } : {}),
    ...(dressing.flanks?.length ? { hangings: hangings(keep) } : {}),
    ...(dressing.washing?.length ? { washing: dressing.washing.map((q) => [q.piece, q.x, q.z, q.yaw]) } : {}),
    ...(loose.length ? { loose: loose.map((q) => [q.kit, q.piece, q.x, q.z, q.yaw, q.scale[0], q.scale[1], partsOf(q)]) } : {}),
    ...(dressing.findPlaces?.length ? { clearings: dressing.findPlaces.map((q) => [...q.at, q.r]) } : {}),
    ...(shrines.length ? { shrines: shrines.map(({ id, x, y, z, yaw, w, d, put }) => ({
      id, x, z, yaw, w, d, put: put.map((p) => [p.piece, p.x, p.y - y, p.z, p.yaw, p.tints || 0]),
      boxes: put.flatMap((p) => solidOf(p, { w, d })),
    })) } : {}),
    ...(edges.size ? { edges: [...edges.values()] } : {}),
    ...(gaps.length ? { gaps } : {}),
    ...(sunk ? { sunk } : {}),
    planting: planting.filter((q) => q.closed).map(({ id, kind, poly, holes }) => ({ id, kind, poly, ...(holes?.length ? { holes } : {}) })),
  }
  const text = '// Written by tools/new-city/convert.mjs from plan ' + meta.version + '. Do not change by hand.\nglobalThis.ROME_PLAN = ' + JSON.stringify(data) + '\n'
  await writeFile(join(root, 'models/city-data.js'), text)
  return text.length
}
const check = (...more) => JSON.parse(execFileSync(process.execPath, [join(root, 'tools/new-city/check.mjs'), dir, '--json', ...more], { env: { ...process.env, ROME_MAP: '2' }, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] }).toString().split('\n').findLast((l) => l.startsWith('{')))
// The outline of a patch of whole-metre cells, as one polygon.
function outline(cells) {
  const has = new Set(cells.map(String)), next = new Map(), H = 0.5
  const add = (a, b) => next.set(String(a), [...(next.get(String(a)) || []), b])
  for (const [x, z] of cells) {
    if (!has.has(String([x, z - 1]))) add([x - H, z - H], [x + H, z - H])
    if (!has.has(String([x + 1, z]))) add([x + H, z - H], [x + H, z + H])
    if (!has.has(String([x, z + 1]))) add([x + H, z + H], [x - H, z + H])
    if (!has.has(String([x - 1, z]))) add([x - H, z + H], [x - H, z - H])
  }
  let best = []
  for (const [from, list] of next) while (list.length) {
    const loop = []
    let k = from
    do { const p = next.get(k).pop(); loop.push(p); k = String(p) } while (k !== from)
    if (loop.length > best.length) best = loop
  }
  return best.filter((p, i) => { const a = best.at(i - 1), b = best[(i + 1) % best.length]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]) })
}
let keep = good, size = 0, report = null
for (let round = 1; round <= 5; round++) {
  size = await write(keep)
  report = check('--ground')
  console.log('round', round, 'plots', keep.length, 'refused', report.plots.length, 'other faults', report.faults.length)
  const shut = report.patches.filter((q) => yards.some(([x, z]) => q.cells.some(([a, b]) => Math.hypot(a - x, b - z) < 2)))
  for (const q of shut) planting.push({ id: 'closed-' + q.x + '-' + q.z, kind: 'scrub', closed: true, poly: outline(q.cells) })
  let more = shut.length
  for (const q of report.edges) if (!edges.has(String(q))) edges.set(String(q), q), more++
  for (const f of report.faults) {
    if (f.what === 'landmark the game does not know' && !paved.some((q) => q.id === f.id)) {
      const o = landmarks.find((q) => q.id === f.id), c = Math.cos(o.yaw), s = Math.sin(o.yaw)
      paved.push({ id: o.id, poly: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = (a * o.w) / 2, v = (b * o.d) / 2; return [o.x + u * c + v * s, o.z - u * s + v * c].map((n) => Math.round(n * 100) / 100) }) })
      more++
    }
    // A stair whose end lies on a slope begins half way between the highest and the lowest ground there.
    const q = f.what === 'stair end' && f.middle && ways.find((q) => (q.key || q.id) === f.id)
    if (q && !q.moved?.[f.end]) (q.y[f.end === 'top' ? q.y.length - 1 : 0] += f.middle), ((q.moved ??= {})[f.end] = 1), more++
  }
  if (!report.plots.length && !more) break
  const out = new Map(report.plots.map((q) => [q.n, q.why]))
  refused.plots.push(...keep.map((q, n) => ({ id: q.id, why: out.get(n) })).filter((q) => q.why))
  keep = keep.filter((_, n) => !out.has(n))
}
// The finished ground goes to the page, not the plan's hills; and with it everything must still be as it was.
size = await write(keep, report.ground)
const again = check()
if (again.faults.length !== report.faults.length || again.plots.length !== report.plots.length || again.sum !== report.sum) throw new Error('the finished ground is not the ground that was checked')
// Where the drawn ground would still come through the paving, it is sunk a little; then it is looked at once more.
const look = (...more) => { try { return execFileSync(process.execPath, [join(root, 'tools/new-city/paving-check.mjs'), ...more], { env: { ...process.env, ROME_MAP: '2' }, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] }).toString() } catch (e) { if (e.stdout?.length) return e.stdout.toString(); throw e } }
for (let i = 0; i < 5; i++) {
  const more = JSON.parse(look('--cracks'))
  if (!more.length) break
  gaps = [...gaps, ...more]
  size = await write(keep, report.ground)
}
console.log('gaps between roadways filled at', gaps.length, 'spots')
const sunk = JSON.parse(look('--sink'))
size = await write(keep, report.ground, sunk)
console.log('ground sunk under paving at', sunk.length, 'points')
console.log(look('--list').split('\n').slice(0, 24).join('\n'))
refused.faults = report.faults
refused.kept = keep.length
// Streets that stop in the open with nothing there (joins.mjs): the plan's to put right.
refused.ends = JSON.parse(execFileSync(process.execPath, [join(root, 'tools/new-city/joins.mjs'), '--json'], { env: { ...process.env, ROME_MAP: '2' }, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim().split('\n').at(-1))
console.log(refused.ends.length, 'ends stop in the open with nothing there')
await writeFile(join(root, 'tools/new-city/refused.json'), JSON.stringify(refused, null, 1) + '\n')
console.log('city-data.js', (size / 1024).toFixed(0), 'KB; plots kept', keep.length, 'of', plots.length)
for (const [why, n] of Object.entries(refused.plots.reduce((a, q) => ((a[q.why] = (a[q.why] || 0) + 1), a), {}))) console.log('  refused', n, why)
for (const f of report.faults) console.log('  fault', JSON.stringify(f))
