// The names on the bigger city's map (map 2 only; atlas-view.js draws them). Pure: no canvas, so the tests can check every view.
//
// Every name has one place in the CITY and one range of zoom in which it shows, worked out once when the map opens. A
// name's range starts where it no longer touches any more important name that shows there. So nothing has to be decided
// while he pinches or drags: names can't jump, swap places or overlap, whatever the view. Everything comes from the
// city's own data: the buildings that stand (world.js), the hills, the river, the bridges and the named streets.
import { atOnce } from '../streaming/turns.js'
import { PLAN } from '../city/city-plan.js'
import { objects, sites } from '../city/world.js'
import { greats, without } from '../landmarks/great.js'
import { hills, river, decks, bridgeNames, district } from './geography.js'
import { named, FACTS } from './viae.js'
import { shrines } from '../landmarks/monuments.js'
import { things } from '../city/marks.js'
import { PLACES, HILLS, SEVEN, FORUMS, ROMANUM, TIBER, BARGE, WALLS, ROADGATE, BRIDGE, BRIDGES, TRADES } from './atlas-text.js'

// Zoom, everywhere here: CSS pixels to a metre. The whole city on a phone is about 0.14; the closest view is 6.
export const FAR = 0.36, // below this: the seven hills, the forums as one name and the greatest landmarks
  NEAR = 1.35, // above this: single houses, shops, people, small shrines
  CLOSEST = 6
export const levelOf = (k) => (k < FAR ? 0 : k < NEAR ? 1 : 2)
// The greatest, most important first: drawn as small pictures even when the whole city is on the screen.
export const GREATEST = ['colosseum', 'columncourt', 'pantheon', 'circus', 'caracalla', 'diocletian', 'hadrian', 'fortress']
export const PICTURE = 36 // how wide they are drawn at least, in CSS pixels, with the whole city in view
// ... and less and less as he comes nearer, until they are as large as life. (The Column is thin: it goes by its height, and
// stands out for longer.)
const span = (o) => o.span || Math.max(...half(o)) * 2
export const pictureSize = (k, o) => (o?.span ? Math.max(PICTURE, 40) * Math.max(0, Math.min(1, (2.6 - k) / 1.4)) : PICTURE * Math.max(0, Math.min(1, (0.46 - k) / 0.2)))
export const growth = (o, k) => Math.max(1, pictureSize(k, o) / (span(o) * k))
export const pictureUntil = (o) => { let k = 0.05; while (k < 3 && growth(o, k) > 1) k += 0.005; return k }
const OPEN = /^(court|precinct|horti|smallcircus|stadium|naumachia|diocletian|caracalla|constantine|trajan|titus|palace|aurea)$/
const IMPERIAL = /^(caesarforum|forumaugustus|nerva|peace|forumtrajan)$/
const modelled = new Set(greats.map((o) => o.id))

// Does it stand yet? The plan's own data comes before the buildings do: until a building has its model, only bare walls
// mark its plot (style 'precinct'), and the map doesn't name those. The day its model is in, its name is here.
export const standing = (o) => o.style !== 'precinct' || modelled.has(o.kind)
const plan = new Map((PLAN?.landmarks || []).map((q) => [q.id, q]))
const blocks = PLAN ? objects.filter((o) => (o.style || o.landmark || sites[o.kind]?.type === 'land') && o.kind !== 'sacra' && o.kind !== 'house' && Number.isFinite(o.width)) : []
// The arches that have their models stand over the streets, and one building may hold another: the Column rises in the court
// behind the Basilica Ulpia. Its place is where the building itself has it.
const over = greats.filter((o) => o.arch && o.looks !== 'none').map((o) => ({ kind: o.id, style: o.looks || 'arch', x: o.x, z: o.z, width: o.w, depth: Math.max(o.d, 5), yaw: o.yaw, landmark: o, name: o.name }))
const held = greats.flatMap((o) => (o.takes || []).filter((id) => /column/.test(id)).map((id) => { const at = without(o, 0, o.boxes.find((b) => b[4] === 0 && b[5] > 20)?.[1] ?? o.mid); return { kind: id, style: 'column', ...at, width: 5, depth: 5, yaw: o.yaw, landmark: o, span: 24, tall: 38 } }))
export const built = [...blocks, ...over, ...held]
function half(o) { return [Math.abs((o.width / 2) * Math.cos(o.yaw || 0)) + Math.abs((o.depth / 2) * Math.sin(o.yaw || 0)), Math.abs((o.width / 2) * Math.sin(o.yaw || 0)) + Math.abs((o.depth / 2) * Math.cos(o.yaw || 0))] }
export const reachOf = half
const plain = (name) => name.split(' · ')[0].replace(/ and libraries$/, '').replace(/^Quirinal Temple/, 'Temple')
const laid = new Set(greats.filter((o) => o.note).map((o) => o.id)) // (a garden that has its model goes by the name it has at its gate)
export const nameOf = (id, name) => (!laid.has(id) && PLACES[id]?.[0]) || plain(name)
export const shortOf = (id, name) => PLACES[id]?.[1] || nameOf(id, name).replace(/^(Temple|Baths|Theatre|Forum|Horti|House|Tomb|Porticus|Portico) (of (the )?)?/, '')
export const lineOf = (id, name, job) => PLACES[id]?.[2] || (job && job !== name + '.' ? job : '')

// A name in two or three short lines rather than one long one.
export function lines(text, most = 13) {
  const words = text.split(' ')
  if (text.length <= most || words.length < 2) return [text]
  let best = null
  const cut = (from, out) => {
    if (from === words.length) {
      const wide = Math.max(...out.map((t) => t.length)), cost = wide + out.length * 3.2
      if (!best || cost < best.cost) best = { cost, out: [...out] }
      return
    }
    if (out.length === 3) return
    for (let i = from + 1; i <= words.length; i++) cut(i, [...out, words.slice(from, i).join(' ')])
  }
  cut(0, [])
  return best.out
}

const memo = new Map()
const once = (key, make) => (memo.has(key) || memo.set(key, make()), memo.get(key))

// Straight stretches of a line: the best one for a name of each length, longest first, then more of them further on.
// Returns [{ x, z, angle, long }]: a name may be as long as `long` metres there.
export function stretches(pts, { bend = 0.05, repeat = 5, most = 900 } = {}) {
  const at = [0]
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const len = at.at(-1)
  const point = (s) => {
    let i = 1
    while (i < pts.length - 1 && at[i] < s) i++
    const t = Math.min(1, (s - at[i - 1]) / (at[i] - at[i - 1] || 1))
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]
  }
  const out = []
  for (let long = Math.min(len, most); long > 24; long *= 0.8) {
    const spots = []
    for (let s = 0, n = Math.max(1, Math.ceil((len - long) / (long / 5))); s <= n; s++) {
      const from = ((len - long) * s) / n, [a, b] = point(from), [c, d] = point(from + long), l = Math.hypot(c - a, d - b) || 1
      let off = 0
      for (let i = 1; i < 12; i++) {
        const [p, q] = point(from + (long * i) / 12)
        off = Math.max(off, Math.abs(((p - a) * (d - b) - (q - b) * (c - a)) / l))
      }
      if (off > long * bend) continue
      const [x, z] = point(from + long / 2)
      spots.push({ x, z, long, off: off / long + Math.abs(from + long / 2 - len / 2) / len / 8, angle: Math.atan2(d - b, c - a) })
    }
    for (const q of spots.sort((a, b) => a.off - b.off)) if (out.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > long * repeat)) out.push(q)
  }
  return out
}

// ---- What there is to name ----
// Each: { id, kind, text, short, x, z, min, max, pri, size, ... } and `e`, what a tap on it opens (map.js's own entries).
const entry = (key, name, line, x, z, more) => ({ key, f: 'landmark', kind: 'place', name, sub: '', line, x, z, tier: 0, pri: 5, n: { x, z, name }, act: 'waypoint', ...more })
export function ground() {
  return once('ground', () => {
    const out = []
    for (const [name, x, z, w, d] of hills) {
      if (!HILLS[name]) continue
      const seven = SEVEN.indexOf(name), [text, line] = HILLS[name]
      out.push({ id: 'hill:' + name, kind: 'hill', text, short: text, x, z, w, d, min: seven < 0 ? 0.2 : 0, pri: seven < 0 ? 40 : name === 'Capitoline' ? 2.585 : 2.6 + seven / 100, size: 15, e: entry('hill:' + name, text, line, x, z, { f: 'hill', sub: seven < 0 ? 'Hill' : 'One of the seven hills' }) })
    }
    // (The first is for the whole city: on the longest reaches, the one furthest from the crowded middle.)
    const reaches = stretches(river, { bend: 0.1, repeat: 3.4, most: 460 }), out0 = (q) => Math.hypot(q.x, q.z)
    const outer = reaches.filter((q) => q.long > reaches[0].long * 0.7).sort((a, b) => out0(b) - out0(a))[0]
    for (const [i, q] of [outer, ...reaches.filter((q) => q !== outer)].entries()) out.push({ id: 'river:' + i, kind: 'river', text: TIBER[0], short: TIBER[0], ...q, long: q.long * 1.75, min: 0, pri: i ? 60 + i / 100 : 2.2, size: 15, e: entry('river', TIBER[0], TIBER[1], q.x, q.z, { f: 'water', sub: 'River' }) })
    for (const [i, q] of decks.entries()) {
      const text = 'Pons ' + bridgeNames[i]
      out.push({ id: 'bridge:' + i, kind: 'bridge', text, short: text, x: q.x, z: q.z, min: 0.75, pri: 55, size: 13, e: entry('bridge:' + i, text, BRIDGES[bridgeNames[i]] || BRIDGE, q.x, q.z, { f: 'road', sub: 'Bridge' }) })
    }
    const first = new Map()
    for (const v of named) if (!first.has(v.name) || first.get(v.name).len < v.len) first.set(v.name, v)
    const rank = { artery: 0, via: 1, street: 2, lane: 5 }
    for (const v of named) {
      const fact = FACTS[v.key] || FACTS[first.get(v.name).key]
      for (const [i, q] of stretches(v.pts, { repeat: 3 }).entries())
        out.push({ id: 'street:' + v.key + ':' + i, kind: 'street', text: v.name, short: v.name, ...q, min: FAR * 1.1, pri: 34 + (rank[v.cls] ?? 3) * 1.5 + (i ? 30 + i / 100 : 0), size: 13, wide: v.half * 2, e: entry('road:' + v.key, v.name, fact ? fact[0].match(/^.*?[^A-Z]\.(?= |$)/)?.[0] || fact[0] : '', q.x, q.z, { f: 'road', sub: v.english[0].toUpperCase() + v.english.slice(1) }) })
    }
    return out
  })
}
// A building that is no place of its own in the game's list: its mark on the printed plan leads to its door.
const doorOf = (o, list) => { const e = list.find((q) => q.f === 'minor' && q.n?.landmark === o.landmark && (o.style !== 'column' || /Columna/.test(q.n.name))); return e ? { act: e.act, n: e.n } : {} }
// The buildings, with map.js's own entry for each (`list`: its catalogue), so that a tap does what the list does.
export function buildings(list) {
  const by = new Map(list.map((e) => [e.key, e])), out = []
  const forums = []
  for (const o of built) {
    const id = o.kind, site = sites[id] || plan.get(id) || { id, name: o.name }
    if (!site || !standing(o) || PLACES[id] === null) continue
    // (a place where a quest waits is in the list as that quest: it is still a place)
    const e = by.get('go:' + id) || entry('go:' + id, nameOf(id, site.name), '', o.x, o.z, sites[id] ? { n: site, act: 'go ' + id } : { line: lineOf(id, site.name), ...doorOf(o, list) })
    const [w, d] = half(o), great = GREATEST.indexOf(id), area = o.width * o.depth
    const forum = IMPERIAL.test(id)
    if (forum) forums.push(o)
    // (The Basilica Ulpia's name belongs to its hall: the middle of its plot is by the Column behind it.)
    const hall = id === 'ulpia' ? { x: o.x + o.depth * 0.24 * Math.sin(o.yaw || 0), z: o.z + o.depth * 0.24 * Math.cos(o.yaw || 0), w: w * 0.8, d: d * 0.7 } : {}
    out.push({
      id, kind: forum ? 'forum' : 'landmark', o, great: great >= 0, open: great < 0 && (forum || OPEN.test(o.style || '')), // (a court or a garden carries its name inside)
      text: nameOf(id, site.name), short: shortOf(id, site.name), x: o.x, z: o.z, w, d, ...hall,
      min: great >= 0 ? 0 : forum ? FAR * 1.06 : FAR * 1.06, pri: great >= 0 && great < 3 ? 2.59 + great / 1000 : great >= 0 ? (great < 3 ? 3.9 + great / 100 : 4.8 + great / 100) : forum ? 16.5 : id === 'curia' ? 16.6 : modelled.has(id) ? 31 : 32 + 16 / (1 + area / 900), size: great >= 0 || forum ? 14.5 : 13.5, e,
    })
  }
  // The old Forum is the open ground between the buildings round it, wherever those stand.
  const round = ['curia', 'saturn', 'castor', 'aemilia', 'works'].map((id) => built.find((o) => o.kind === id)).filter(Boolean)
  if (round.length > 2) {
    const x = round.reduce((n, o) => n + o.x, 0) / round.length, z = round.reduce((n, o) => n + o.z, 0) / round.length
    out.push({ id: 'romanum', kind: 'romanum', text: ROMANUM[0], short: ROMANUM[1], x, z, w: 14, d: 10, min: 0, pri: 2.55, size: 14.5, e: entry('romanum', ROMANUM[0], ROMANUM[2], x, z) })
  }
  if (forums.length) {
    const x = forums.reduce((n, o) => n + o.x, 0) / forums.length, z = forums.reduce((n, o) => n + o.z, 0) / forums.length
    out.push({ id: 'forums', kind: 'forums', text: FORUMS[0], short: FORUMS[0], x, z, w: 60, d: 60, min: 0.165, max: FAR, pri: 2.9, size: 14.5, e: entry('forums', FORUMS[0], FORUMS[1], x, z, { sub: forums.length + ' squares' }) })
  }
  return out
}
// The small things in the streets that the map marks: shrines, fountains, stones and arches, where they really stand
// (marks.js; some statues step aside only when the city is drawn, art.js, so it is asked each time). Not a mark whose building has its own name here, nor one with nothing at it,
// nor one that this city has not got (monuments.js GONE).
export const small = shrines.filter((s) => !s.landmark && !s.gone && s.stands !== 'none' && !/^Porta |^Murus/.test(s.name)).map((s) => ({ mark: s, kind: s.stands || (/Arcus|Septizodium|· Porta /.test(s.name) ? 'arch' : 'shrine'), name: s.name.split(' · ').filter((t) => !/^[IVX]+ \d+$/.test(t))[0], get x() { return (things.get(s.id) ?? s).x }, get z() { return (things.get(s.id) ?? s).z } }))
const SMALL = { shrine: 'A small shrine by the street.', fountain: 'A street fountain.', stone: 'A boundary stone.', arch: 'An arch over the street.', other: 'A monument marks the place.' }
export function rest(list) {
  const out = []
  const barge = list.find((e) => e.key.startsWith('go:barge'))
  if (barge) out.push({ id: 'barge', kind: 'barge', text: BARGE[0], short: BARGE[1], x: barge.x, z: barge.z, w: 9, d: 5, min: 0, pri: 2.3, size: 14.5, pin: 22, e: barge })
  for (const e of list) {
    if (e.f === 'gate') {
      const [name, road] = e.name.split(' · ')
      const text = road ? 'Gate of the ' + road.replace(/^[a-z]+ road$/, (t) => t) : name
      out.push({ id: e.key, kind: 'gate', text, short: road || name, x: e.x, z: e.z, w: 7, d: 7, min: road ? 0.5 : FAR * 1.1, pri: 52, size: 13, e })
    }
  }
  // The small things in the streets have their names in the closest view only, arches first, and only where there is room.
  // One that is called like a place that has its name already (the Subura's fountain) goes without.
  const taken = new Set([ROMANUM[0], ...list.filter((e) => ['region', 'rival', 'landmark', 'hill', 'road'].includes(e.f)).map((e) => e.name.split(' · ').at(-1))])
  for (const o of small) {
    const away = (q) => Math.hypot(q.x - o.x, q.z - o.z) // (two temples share a name)
    const e = !taken.has(o.name) && list.filter((q) => (q.f === 'minor' || q.f === 'gate') && q.n?.name === o.mark.name).sort((a, b) => away(a) - away(b))[0]
    if (e) out.push({ id: 'shrine:' + o.mark.id, kind: 'shrine', text: o.name, short: '', x: o.x, z: o.z, w: 3, d: 3, min: o.kind === 'arch' ? 2.4 : 3.2, pri: o.kind === 'arch' ? 79 : 80, size: o.kind === 'arch' ? 13 : 12, e: { ...e, x: o.x, z: o.z, name: o.name, line: o.mark.name.includes('Porta ') ? WALLS : SMALL[o.mark.stands || (o.kind === 'arch' ? 'arch' : 'other')] } })
  }
  for (const e of list)
    if (e.f === 'trade' && e.kind === 'shop' && TRADES[e.n.sign]) out.push({ id: e.key, kind: 'shop', trade: e.n.sign, text: TRADES[e.n.sign][0], short: '', x: e.x, z: e.z, w: e.n.w / 2, d: e.n.d / 2, min: 2.3, pri: 90, size: 13, e })
  return out
}
// What a tapped name's card says under its name.
export function cardLine(e, id) {
  if (e.line) return e.line
  if (e.f === 'gate') return e.name.includes(' · ') ? ROADGATE : WALLS
  if (e.kind === 'shop') return TRADES[e.n.sign]?.[1] || ''
  const site = sites[id ?? e.n?.id]
  return site ? lineOf(site.id, site.name, site.job) || (site.type === 'land' ? 'You’ll find it in this part of town: ' + district(site.x, site.z) + '.' : '') : ''
}

// The names of the far view stand clear of one another round the crowded middle, each with a fine line to its place. From
// the middle view on, the same things are named right where they are. The one lettering fades as the other comes.
const TURN = 0.19 // up to here
export const levels = (items) => items.flatMap((q) => (q.id === 'diocletian' && q.min === 0 ? [{ ...q, min: TURN }] : q.min === 0 && (q.great || ['hill', 'romanum', 'barge'].includes(q.kind)) ? [{ ...q, id: q.id + '@far', far: true, max: TURN }, { ...q, min: TURN, pri: q.kind === 'hill' ? q.pri + 30 : q.pri }] : [q]))

// ---- Where each name goes, and from which zoom ----
const PAD = 4 // clear pixels between two names
// How far a name of the far view may stand from its place, in pixels: further off it reads as something else's.
const REACH = 84
// The fine line back to its place, as small boxes, so that no other name stands on it.
const traced = (p) => {
  const u = Math.abs(p.x) > p.w / 2 ? p.x - Math.sign(p.x) * (p.w / 2) : 0, v = Math.abs(p.y) > p.h / 2 ? p.y - Math.sign(p.y) * (p.h / 2) : 0, n = Math.max(1, Math.ceil(Math.hypot(u, v) / 6))
  return Array.from({ length: n }, (_, i) => ({ x: (u * (i + 0.5)) / n, y: (v * (i + 0.5)) / n, w: 3, h: 3 }))
}
// Where a name may stand about its place: below it, above, right, left; or along a street; or right on it.
export const namesAlong = (q, width, tall) => spotsFor(q, width, tall) // (along a line: one spot)
function spotsFor(q, width, tall) {
  const box = (x, y, w = width, h = tall) => ({ x, y, w, h })
  if (q.angle != null) {
    // Along a line: small boxes from end to end, so that a slanting name takes only the room it needs.
    let a = q.angle
    if (Math.cos(a) < -0.001 || (Math.abs(Math.cos(a)) <= 0.001 && Math.sin(a) > 0)) a += Math.PI
    const n = Math.max(1, Math.round(width / tall)), step = width / n, parts = []
    for (let i = 0; i < n; i++) {
      const at = (i + 0.5) * step - width / 2, w = Math.abs(step * Math.cos(a)) + Math.abs(tall * Math.sin(a)) * 0.9, h = Math.abs(step * Math.sin(a)) + Math.abs(tall * Math.cos(a)) * 0.9
      parts.push(box(at * Math.cos(a), at * Math.sin(a), w, h))
    }
    return [{ x: q.x, z: q.z, turn: a, parts }]
  }
  // Off to one side, with a fine line back to its place.
  const led = (from, to = from + 26) => { const out = []; for (const far of to - from > 36 ? Array.from({ length: Math.round((to - from) / 10) + 1 }, (_, i) => from + i * 10) : [from, (from + to) / 2, to]) for (const a of [0, 180, 13, 167, -13, 193, 25, 155, -25, 205, 50, 130, -50, 230, 90, -90]) { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); const p = box(c * (far + width / 2), s * (far + tall / 2)); out.push({ x: q.x, z: q.z, lead: true, parts: [p], trace: traced(p) }) } return out }
  if (q.kind === 'hill') // on the hill itself
    return [[0, 0], [0, 0.3], [0, -0.3], [0.3, 0], [-0.3, 0], [0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]].map(([a, b]) => ({ x: q.x + a * q.w, z: q.z + b * q.d, parts: [box(0, 0)] })).concat(q.far ? led(24, REACH) : [])
  if (q.corner) return [{ x: q.x, z: q.z, parts: [box(0, 0)] }]
  const w = q.w || 0, d = q.d || 0
  const below = { x: q.x, z: q.z + d, parts: [box(0, tall / 2 + 3)] }, above = { x: q.x, z: q.z - d, parts: [box(0, -tall / 2 - 5 - (q.pin || 0))] }, middle = { x: q.x, z: q.z, parts: [box(0, 0)] }
  const aslant = [0.22, -0.22].map((t) => ({ ...below, parts: [box(width * t, tall / 2 + 3)] })) // below, and a little to one side
  // (The way home's pin stands on a stem, map.js; its name beside the head, above his coin.)
  if (q.kind === 'home') return [width / 2 + 18, -width / 2 - 18].map((x) => ({ x: q.x, z: q.z, parts: [box(x, -28 - tall / 2)] })).concat({ x: q.x, z: q.z, parts: [box(0, -64 - tall / 2)] })
  if (q.kind === 'pin' || q.kind === 'goal') return [{ x: q.x, z: q.z, parts: [box(width / 2 + 5 + q.pin / 2, -q.pin / 2)] }, { x: q.x, z: q.z, parts: [box(-width / 2 - 5 - q.pin / 2, -q.pin / 2)] }, { x: q.x, z: q.z, parts: [box(0, tall / 2 + 6)] }]
  if (q.kind === 'romanum') return q.far ? [middle, ...led(26, REACH)] : [middle, { ...middle, parts: [box(0, 20)] }, { ...middle, parts: [box(0, -20)] }, ...led(26, 60)]
  if (q.kind === 'forums') return [middle, ...led(20, 104)]
  if (q.kind === 'barge') return [{ x: q.x, z: q.z, parts: [box(-width / 2 - 18, 15)] }, { x: q.x, z: q.z, parts: [box(-width / 2 - 18, 0)] }, { x: q.x, z: q.z, parts: [box(0, tall / 2 + 10)] }, { x: q.x, z: q.z, parts: [box(width / 2 + 18, 0)] }, ...led(26, 60)]
  if (q.open) return [middle, below, ...led(16)]
  if (q.great) return [below, ...aslant, ...(q.far ? led(24, q.pri < 3 ? REACH : 60) : [])]
  return [below, ...aslant, above, ...led(14)]
}
// Would the name stand on some other building, as if it were that one's?
const ground0 = built.filter((o) => o.width * o.depth >= 500).map((o) => ({ o, x: o.x, z: o.z, c: Math.cos(o.yaw || 0), s: Math.sin(o.yaw || 0), a: o.width / 2, b: o.depth / 2, r: Math.hypot(o.width, o.depth) / 2 }))
function astray(q, spot, k) {
  if (!q.o || spot.lead) return false
  const z = spot.z + spot.parts[0].y / k, mid = spot.x + spot.parts[0].x / k, wide = (spot.parts[0].w / k) * 0.36
  for (const g of ground0) {
    const dx = mid - g.x, dz = z - g.z
    if (g.o === q.o || Math.abs(dz) > g.r || Math.abs(dx) > g.r + wide) continue
    for (const t of [-wide, 0, wide]) if (Math.abs((dx + t) * g.c - dz * g.s) < g.a && Math.abs((dx + t) * g.s + dz * g.c) < g.b) return true
  }
  return false
}
// The zooms at which two boxes touch: [from, to], or null. (Boxes are { x, y, w, h } in pixels about a place in the city.)
function touching(dx, dz, a, b) {
  let from = 0, to = Infinity
  for (const [d, o, r] of [[dx, a.x - b.x, (a.w + b.w) / 2 + PAD], [dz, a.y - b.y, (a.h + b.h) / 2 + PAD * 0.95]]) {
    if (Math.abs(d) < 1e-9) {
      if (Math.abs(o) >= r) return null
      continue
    }
    const p = (-r - o) / d, q = (r - o) / d
    from = Math.max(from, Math.min(p, q))
    to = Math.min(to, Math.max(p, q))
    if (from >= to) return null
  }
  return [from, to]
}
// items: names and what they must keep clear of. measure(text, size) → width in pixels. Returns the same items with
// `spot` ({ x, z, parts, turn }), `rows`, `wide`, `tall` and the zooms [lo, hi] at which each shows (lo > hi: never).
// (The last few are kept: the pins are settled first, then the whole.)
const kept = new Map(), usuals = new Map()
const keep = (all, key, what) => { all.set(key, what); if (all.size > 6) all.delete(all.keys().next().value); return what }
// (In steps, for a map that is being looked at: many names take longer than a frame. All at once: `layout`, the same places.)
export const layout = (...a) => atOnce(layoutSteps(...a))
export function* layoutSteps(items, measure, { most = CLOSEST, whole = null } = {}) {
  const order = levels(items).map((q, i) => [q, i]).sort((a, b) => a[0].pri - b[0].pri || a[1] - b[1]).map(([q]) => q)
  for (const q of order) {
    q.hi = q.max ?? Infinity
    if (q.block) {
      // Something drawn that names keep off: a pin, the marker where he stands, a small picture.
      q.spot = { x: q.x, z: q.z, parts: [q.block] }
      q.lo = q.min ?? 0
    } else {
      q.rows = q.angle != null || q.kind === 'hill' || q.kind === 'forums' ? [q.text] : lines(q.text)
      q.wide = Math.max(...q.rows.map((t) => measure(t, q.size, q)))
      q.tall = q.rows.length * q.size * 1.12
    }
  }
  const place = (q, done) => {
    if (q.nowhere) return void (q.lo = Infinity) // (no good place for it in the far view: rather no name than a wrong one)
    const spots = q.block ? [q.spot] : (q.spots ??= spotsFor(q, q.wide, q.tall))
    let best = null
    for (const spot of spots) {
      // A name along a street waits until the street is long enough for it.
      let lo = Math.max(q.min ?? 0, q.long ? (q.wide * 1.12) / q.long : 0, q.own?.lo ?? 0)
      const reach = Math.max(...spot.parts.map((p) => Math.max(Math.abs(p.x) + p.w / 2, Math.abs(p.y) + p.h / 2)))
      if (!q.fixed) {
        for (const o of done) {
          if (o.lo >= o.hi || o === q.own || o.hi <= lo) continue
          const dx = spot.x - o.spot.x, dz = spot.z - o.spot.z, from = Math.max(lo, o.lo)
          if (Math.max(Math.abs(dx), Math.abs(dz)) * from > reach + o.reach + PAD) continue
          const names = !q.block && !o.block && !(q.far && whole), mine = names && spot.trace ? [...spot.parts, ...spot.trace] : spot.parts, theirs = names && o.spot.trace ? [...o.spot.parts, ...o.spot.trace] : o.spot.parts
          for (const a of mine) for (const b of theirs) {
            const hit = touching(dx, dz, a, b)
            if (!hit) continue
            const top = Math.min(hit[1], o.hi)
            if (top > lo && Math.max(hit[0], o.lo) < Math.min(top, q.hi)) lo = top
          }
          if (lo > most || lo >= q.hi) break
        }
      }
      // The first of its places that is good enough is the best one: they come in that order. Failing that, the soonest.
      // A name of the far view must be wholly on the screen, and clear of the buttons, when he looks at the whole city.
      if (q.far && whole && spot.parts.some((p) => { const x = whole.w / 2 + (spot.x - whole.x) * whole.k + p.x, y = whole.h / 2 + (spot.z - whole.z) * whole.k + p.y; return Math.abs(x - whole.w / 2) + p.w / 2 > whole.w / 2 - 8 || Math.abs(y - whole.h / 2) + p.h / 2 > whole.h / 2 - 8 || (whole.boards || []).some((b) => x + p.w / 2 > b.x - 8 && x - p.w / 2 < b.x + b.w + 8 && y + p.h / 2 > b.y - 8 && y - p.h / 2 < b.y + b.h + 8) })) lo = Math.max(lo, TURN * 0.98)
      const stray = astray(q, spot, Math.max(lo, 0.9)) || astray(q, spot, Math.max(lo, 2)), cost = lo * (stray && !spot.lead ? 3 : 1)
      if (!best || cost < best.cost * 0.85) best = { lo, cost, spot, reach }
      if (cost <= Math.max(whole ? whole.k * 0.985 : 0.131, (q.min ?? 0) * 1.6)) { best = { lo, cost, spot, reach }; break }
    }
    Object.assign(q, best)
    if (q.lo > most) q.lo = Infinity
    if (q.lo < q.hi) done.push(q)
  }
  // The far view is the crowded one: a dozen and a half names round one small middle. They are set out together, as they
  // stand when the whole city is on the screen: many small changes, keeping what is better (and now and then, early on,
  // what is not). What counts: nothing on top of anything, short lines, no line through a name, no hill's name nearer to
  // another hill than to its own.
  const done = [], early = order.filter((q) => q.block && q.pri < 2) // (what a name has to go round, whatever it is)
  for (const q of early) { place(q, done); yield }
  const from = (q) => (early.includes(q) ? q.lo : q.min ?? 0)
  if (whole) {
    const K = whole.k, X = (x) => whole.w / 2 + (x - whole.x) * K, Y = (z) => whole.h / 2 + (z - whole.z) * K, soft = (q) => !q.far || q.pri >= 3
    const names = order.filter((q) => !q.block && q.far), hills = names.filter((q) => q.kind === 'hill')
    const still = [...order.filter((q) => q.block && q.pri <= 2 && from(q) <= K && (q.max ?? 9) > K).map((q) => ({ x: X(q.x) + q.block.x, y: Y(q.z) + q.block.y, w: q.block.w, h: q.block.h, mark: q })), ...(whole.boards || []).map((b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w + 10, h: b.h + 10 }))]
    const river = order.find((q) => q.kind === 'river' && q.pri < 3)
    const flows = river ? spotsFor(river, river.wide, river.tall)[0].parts.map((block) => ({ x: river.x, z: river.z, block })) : []
    const over = (a, b, pad) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + pad && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + pad
    // Would they touch anywhere from here to the end of the far view?
    const clash = (a, b) => { const hit = touching(a.spot.x - b.spot.x, a.spot.z - b.spot.z, a.spot.parts[0], b.spot.parts[0]); return !!hit && hit[1] > K * 0.95 && hit[0] < TURN }
    const blocks = order.filter((q) => q.block && q.pri <= 2 && from(q) < TURN) // (the other pins give way to these names)
    const cut = (a, b) => { // does a's line run through b?
      if (!a.line) return false
      for (let t = 0.02; t < 1; t += 0.04) { const x = a.px + (a.x - a.px) * t, y = a.py + (a.y - a.py) * t; if (Math.abs(x - a.x) < a.w / 2 && Math.abs(y - a.y) < a.h / 2) return false; if (Math.abs(x - b.x) < b.w / 2 + 2 && Math.abs(y - b.y) < b.h / 2 + 2) return true }
      return false
    }
    // The usual places are worked out once, with nobody in the way.
    const plainKey = [whole.w, whole.h, K, ...(whole.boards || []).map((b) => [b.x, b.y, b.w, b.h].map(Math.round)), ...names.map((q) => q.id + q.wide)].join()
    if (!whole.bare && !usuals.has(plainKey)) {
      yield* layoutSteps(items.filter((q) => !q.block || ['picture', 'boat'].includes(q.kind)).map((q) => ({ ...q })), measure, { most, whole: { ...whole, bare: true } })
      keep(usuals, plainKey, new Map([...layout.places].filter(([, c]) => !c.none)))
    }
    const home = whole.bare ? new Map() : usuals.get(plainKey)
    // (Set out once for where he and the quest are: he stands still while the map is open.)
    const key = [whole.w, whole.h, K, ...(whole.boards || []).map((b) => [b.x, b.y, b.w, b.h].map(Math.round)), ...names.map((q) => q.id), ...blocks.map((q) => [q.id, Math.round(q.x), Math.round(q.z), q.block.x])].join()
    const old = kept.get(key)
    if (old) (layout.places = old.places), names.forEach((q, i) => (old.spots[i] ? (q.spots = old.spots[i]) : (q.nowhere = true)))
    else {
    const choices = (q) => {
      const px = X(q.x), py = Y(q.z), out = [{ none: true, cost: soft(q) ? 420 : 2000 }]
      for (const spot of (q.spots = spotsFor(q, q.wide, q.tall))) {
        const p = spot.parts[0], c = { spot, px, py, x: X(spot.x) + p.x, y: Y(spot.z) + p.y, w: p.w, h: p.h, line: !!spot.lead }
        if (c.x - c.w / 2 < 9 || c.x + c.w / 2 > whole.w - 9 || c.y - c.h / 2 < 9 || c.y + c.h / 2 > whole.h - 9 || still.some((b) => !b.mark && over(c, b, 3)) || [...blocks, ...flows].some((b) => { const hit = b !== q.own && touching(spot.x - b.x, spot.z - b.z, p, b.block); return hit && hit[1] > K * 0.95 && Math.max(hit[0], b.block && b.kind ? from(b) : 0) < Math.min(TURN, hit[1], b.max ?? 9) })) continue
        const long = Math.hypot(Math.max(0, Math.abs(c.x - px) - c.w / 2), Math.max(0, Math.abs(c.y - py) - c.h / 2))
        c.cost = (c.line ? 6 : 0) + (long * long) / 25
        const away = (h) => Math.hypot(Math.max(0, Math.abs(X(h.x) - c.x) - c.w / 2), Math.max(0, Math.abs(Y(h.z) - c.y) - c.h / 2))
        // Never on another hill, nor by another great building.
        if (q.kind === 'hill') {
          const nearer = hills.filter((h) => h !== q && Math.hypot(X(h.x) - c.x, Y(h.z) - c.y) < Math.hypot(px - c.x, py - c.y))
          if (nearer.length && (!c.line || nearer.some((h) => away(h) < 12))) continue
          c.cost += nearer.length * 40
        }
        if (q.great && c.line && names.some((h) => h !== q && h.great && away(h) < Math.max(20, away(q) * 0.8))) continue
        // It keeps the place it has when nobody is in its way, if it can.
        const usual = home.get(q.id)
        if (usual && Math.hypot(usual.x - c.x, usual.y - c.y) > 2) c.cost += 45
        for (const b of still) if (b.mark && b.mark.kind !== 'picture' && b.mark.kind !== 'me' && b.mark.kind !== 'pin' && cut(c, b)) c.cost += 25
        out.push(c)
      }
      return out
    }
    const choice = []
    for (const q of names) { choice.push(choices(q)); yield }
    const pair = (a, b) => (a.none || b.none ? 0 : (clash(a, b) ? 3000 : 0) + (cut(a, b) ? 3000 : 0) + (cut(b, a) ? 3000 : 0))
    let seed = 7
    const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    // Take a few names away, put each back where it is best, and see whether the whole has got better.
    let now = choice.map(() => 0), best = now, least = Infinity
    const settle = (i) => { let low = Infinity, at = 0; for (let n = 0; n < choice[i].length; n++) { const c = choice[i][n]; let cost = c.cost; for (let j = 0; j < now.length && cost < low; j++) if (j !== i) cost += pair(c, choice[j][now[j]]); if (cost < low) (low = cost), (at = n) } now[i] = at }
    for (let n = 0; n < 150; n++) {
      now = [...best]
      // (Every other time it is the worst-placed one that chooses first.)
      const pain = n % 2 ? now.map((c, i) => choice[i][c].cost + now.reduce((t, d, j) => t + (j === i ? 0 : pair(choice[i][c], choice[j][d])), 0)) : null
      const out = n ? Array.from({ length: 2 + Math.floor(dice() * 7) }, () => Math.floor(dice() * names.length)) : names.map((_, i) => i)
      if (pain) out.unshift(pain.indexOf(Math.max(...pain)))
      for (const i of out) now[i] = 0
      for (const i of out) settle(i)
      for (let i = 0; i < names.length; i++) if (!out.includes(i)) settle(i)
      let sum = 0
      for (let i = 0; i < names.length; i++) { sum += choice[i][now[i]].cost; for (let j = 0; j < i; j++) sum += pair(choice[i][now[i]], choice[j][now[j]]) }
      if (sum <= least) (least = sum), (best = now)
      yield
    }
    names.forEach((q, i) => (choice[i][best[i]].none ? (q.nowhere = true) : (q.spots = [choice[i][best[i]].spot])))
    layout.places = new Map(names.map((q, i) => [q.id, choice[i][best[i]]]))
    keep(kept, key, { spots: names.map((q) => (q.nowhere ? null : q.spots)), places: layout.places })
    layout.last = least
    }
  }
  for (const q of order) if (!early.includes(q)) { place(q, done); yield }
  return order.filter((q) => q.spot)
}
export const shows = (q, k) => k >= q.lo && k < q.hi
// Its boxes on the screen, for the tests and for taps: [{ x, y, w, h }] with x, y the middle.
export const boxesAt = (q, m, k) => q.spot.parts.map((p) => ({ x: (q.spot.x - m.x) * k + p.x, y: (q.spot.z - m.z) * k + p.y, w: p.w, h: p.h }))
