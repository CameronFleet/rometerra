// Saves and the size of the city (extent.js): how a save made on map 1 opens on a bigger map, and how a save made on
// the bigger map still opens in every older build.
//
// THE RULE: in the file, x, z, the foes of a parked fight and dropped things are ALWAYS map 1's metres. The old builds
// (069587c, 8dad558, eb2b76f, m3) refuse a whole save for one position off their map, so they must never see another.
// The real places on the bigger map stand beside them in one key those builds carry along unread:
//   maps: { rome2: { at: [x, z, wasX, wasZ], foes: [[x, z, wasX, wasZ], ...], ground: { id: [x, z, wasX, wasZ] } } }
// Each is believed only while the old position beside it is still the one in the file. If an older build has moved him
// since, the old position is right and is converted afresh. So nothing can be converted twice: a file never holds a
// converted position where an old one belongs, and there is no "already converted" mark that could be wrong.
// When this map's own plan is changed so that a place moves (the Forum turned, plan v3.4.2, 22 Dec 2026), the key gets the
// next number: rome2 is plan v3.3.2, live from that evening; rome3 has the Forum turned. rome2 stays in the file as it was, so
// the build before, going back, puts him where he last stood there; or, once he has walked on, finds that it no longer fits
// and goes by map 1's metres as ever. It never sees a place it hasn't got. rome3 says which rome2 it was written over
// (`over`): if that has changed, the build before has written since, and its place counts, carried over (`since`).
// Every place has its own map version, and its own entry: a region laid out again (regions.js `map`) gets ostia2 beside
// rome2, its first metres staying in the file. Rome and Ostia may change in either order; an entry this build does not
// use (a newer map's, after a roll-back) is carried along for the build that does.
import { MAP, SCALE } from './extent.js'
import { LOTS, SHOPS } from './map-1.js'
import { river, walls, decks, island, water, near, bounds, elevation } from './geography.js'
import { landmarkLots, shops, shopAt, walkable, nearest, sites, venues } from './world.js'
import { landmark, landmarkPlots, outside } from './landmarks.js'
import { regions, regionOf, packRegions, AWAY } from './regions.js'
import { savable } from './savespot.js'
import { toLocal, toWorld } from './streetplan.js'
import { turned, unturned, turns, YAW } from './city-turn.js'
import { greatAt } from './great.js'

const MAX = [1386, 1134] // the furthest an old build lets a position be
const EDGE = [-1386, 1374, -1134, 1060] // the first map
const whole = (p) => !!p && Number.isInteger(p.x) && Number.isInteger(p.z)
const inOld = (p) => whole(p) && Math.abs(p.x) <= MAX[0] && Math.abs(p.z) <= MAX[1]
const inNew = (p) => whole(p) && p.x >= bounds[0] && p.x <= bounds[1] && p.z >= bounds[2] && p.z <= bounds[3]
const list = (a) => (Array.isArray(a) ? a : [])
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o)

// ---- The two maps, described alike ----
const row = (text) => text.trim().split(/\s+/).map((s) => s.split(','))
const lot = ([x, z, w, d, yaw]) => ({ x: +x, z: +z, w: +w, d: +d, yaw: yaw / 10000 })
const holds = (o, p, pad = 0) => {
  const [u, v] = toLocal(o, p.x, p.z)
  return Math.abs(u) <= o.w / 2 + pad && Math.abs(v) <= o.d / 2 + pad
}
const QUAY = { x: -150, z: 90 } // the Salt Quay on map 1 (ostia.js)
let charts = null
// `size`: this map's metres to one of map 1's. The river, walls and bridges are the same plan on both.
function both() {
  if (charts) return charts
  const old = {
    size: 1,
    lots: row(LOTS).map(([kind, ...r]) => ({ kind, ...lot(r) })),
    shops: row(SHOPS).map(lot),
    quay: QUAY,
  }
  old.shopAt = (p) => old.shops.find((o) => holds(o, p, -0.45))
  // Open ground, as nearly as this build can tell. The old build itself moves him to a free spot if this is a little out.
  old.open = (x, z) => {
    const p = { x, z }
    if (x < -1386 || x > 1374 || z < -1134 || z > 1060) return false
    if (near(water, x * SCALE, z * SCALE, 17 * SCALE) && !dry(p, 1)) return false
    return !old.shops.some((o) => Math.abs(o.x - x) < 16 && Math.abs(o.z - z) < 16 && holds(o, p, 1)) && !old.lots.some((o) => holds(o, p, 2))
  }
  const now = {
    size: SCALE,
    lots: [...landmarkLots.filter((o) => !landmark[o.kind]), ...landmarkPlots],
    shops,
    quay: Object.values(regions).find((r) => r.city)?.city || QUAY,
    shopAt,
    high: elevation,
    open: (x, z) => walkable(x, z) && !shopAt({ x, z }),
  }
  return (charts = { old, now })
}

// ---- Which side of the river and the walls ----
const crossed = (line, x, z) => {
  let odd = false
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = line[i],
      [c, d] = line[i + 1]
    if (b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b)) odd = !odd
  }
  return odd
}
const over = walls[1] // the wall across the river, closed by the bank between its ends
const closed = (() => {
  const from = over[0][1],
    to = over.at(-1)[1],
    bank = river.filter(([, z]) => z > from && z < to)
  return [...over, ...bank.reverse(), over[0]]
})()
// (A deck's length and the island are full size on both maps; only where they stand is scaled.)
const deckAt = (p, size) => {
  const k = SCALE / size
  return decks.findIndex((q) => {
    const x = p.x - q.x / k,
      z = p.z - q.z / k
    return Math.abs(x * q.dx + z * q.dz) <= q.length / 2 + 1 && Math.abs(z * q.dx - x * q.dz) <= 6
  })
}
const onIsland = (p, size) => {
  const i = p.x - (island[0] * size) / SCALE,
    j = p.z - (island[1] * size) / SCALE
  return (i / 34) ** 2 + ((j - i * 0.45) / 14) ** 2 <= 1
}
const dry = (p, size) => onIsland(p, size) || deckAt(p, size) >= 0
// 'island', or three letters: the river's west or east bank, inside the city wall, inside the wall across the river.
export function sideOf(p, size = SCALE) {
  if (onIsland(p, size)) return 'island'
  const x = (p.x * SCALE) / size,
    z = (p.z * SCALE) / size
  return (crossed(river, x, z) ? 'w' : 'e') + (crossed(walls[0], x, z) ? 'i' : 'o') + (crossed(closed, x, z) ? 'i' : 'o')
}
// The nearest free cell to p on the side he belongs, within `far` metres, and at about p's height: ground that is a cliff now
// must not put him down at its top if he stood at its foot. Each metre up or down beyond the first two counts as CLIMB.
const CLIMB = 4
function settle(p, side, map, ok = () => true, far = 90) {
  const x = Math.round(p.x) || 0, // (never -0)
    z = Math.round(p.z) || 0
  const good = (q) => map.open(q.x, q.z) && ok(q) && (!side || sideOf(q, map.size) === side)
  const h = map.high?.(p.x, p.z)
  let best = null,
    least = Infinity
  for (let r = 0; r <= Math.min(far, least); r++)
    for (let i = -r; i <= r; i++)
      for (const [u, v] of [[i, r], [i, -r], [r, i], [-r, i]]) {
        let d = Math.hypot(u, v)
        if (d >= least || !good({ x: x + u, z: z + v })) continue
        if (map.high) d += CLIMB * Math.max(0, Math.abs(map.high(x + u, z + v) - h) - 2)
        if (d < least) (least = d), (best = { x: x + u, z: z + v })
      }
  return best
}

// ---- One position, from one map to the other ----
// In a great building: the same part of it, along and across its own turn, wherever the plan has moved it, however much
// larger or smaller it stands there, and whatever it is called. (Of the same size: the same metres from its centre.) If
// nobody can stand there any more (its inside was laid out again): a step aside, or the same metres from its centre, or
// where "walk here" ends. For every building that is on both maps; `site` and `twin` are its two plots.
export function indoors(p, site, twin, open, arrival) {
  const own = toLocal(site, p.x, p.z)
  let [u, v] = own
  // A plot whose middle is no longer the building's, or that leaves room round a building of the old size, says where the
  // old middle is now, in its own metres: `heart: [u, v]`. Then metres count, not parts.
  u += (twin.heart?.[0] || 0) - (site.heart?.[0] || 0)
  v += (twin.heart?.[1] || 0) - (site.heart?.[1] || 0)
  if (!twin.heart && !site.heart) (u *= twin.w / site.w), (v *= twin.d / site.d)
  else if (Math.abs(u) > twin.w / 2 || Math.abs(v) > twin.d / 2) (u *= Math.min(1, twin.w / site.w)), (v *= Math.min(1, twin.d / site.d))
  // (Never beyond the building's edge, wherever its middle is.)
  u = Math.max(-twin.w / 2, Math.min(twin.w / 2, u))
  v = Math.max(-twin.d / 2, Math.min(twin.d / 2, v))
  const [x, z] = toWorld(twin, u, v)
  // (Its new place may be off by part of a cell, so the cells round the point count as the point.)
  const cell = (x, z) => [Math.floor(x), Math.ceil(x)].flatMap((a) => [Math.floor(z), Math.ceil(z)].map((b) => ({ x: a || 0, z: b || 0 }))) // (never -0)
    .filter((q) => open(q.x, q.z)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]
  const at = cell(x, z)
  if (at) return at
  // Walls don't grow with a building: a step or two aside, as long as that is still in it.
  let best = null
  for (let a = Math.round(x) - 2; a <= Math.round(x) + 2; a++)
    for (let b = Math.round(z) - 2; b <= Math.round(z) + 2; b++) {
      const far = Math.hypot(a - x, b - z)
      if (far <= 2.5 && (!best || far < best.far) && holds(twin, { x: a, z: b }) && open(a, b)) best = { far, x: a, z: b }
    }
  if (best) return { x: best.x, z: best.z }
  // (An inside that didn't grow with the walls, as the Colosseum's sand.)
  const [i, j] = toWorld(twin, ...own)
  return (holds(twin, { x: i, z: j }) && cell(i, j)) || arrival(twin.kind)
}
const arrival = (kind) => {
  const o = landmark[kind],
    end = (o && outside(o, ...o.arrive)) || sites[kind]?.arrive || venues[kind] || sites[kind] || charts.now.lots.find((q) => q.kind === kind)
  return settle(end, null, { ...charts.now, high: null }, () => true, 30) || nearest(end)
}
function carry(p, from, to) {
  const k = to.size / from.size
  // Where that is on the other map: what lay in the Forum has turned with it (city-turn.js).
  // (Unless the turn would set him down on the hillside beside it: then by where he was.)
  const over = (x, z) => {
    const plainly = [x * k, z * k], [X, Z] = to === charts.now ? turned(...plainly) : unturned(x, z).map((n) => n * k)
    return to === charts.now && Math.abs(elevation(X, Z) - elevation(...plainly)) > 2 ? { x: plainly[0], z: plainly[1] } : { x: X, z: Z }
  }
  // By the Salt Quay: the same few steps from it.
  if (Math.hypot(p.x - from.quay.x, p.z - from.quay.z) <= 8) {
    const q = { x: to.quay.x + p.x - from.quay.x, z: to.quay.z + p.z - from.quay.z }
    if ((q.x === to.quay.x && q.z === to.quay.z) || (to.open(q.x, q.z) && sideOf(q, to.size) === sideOf(p, from.size))) return q
  }
  // On a bridge: as far along it, and as near its edge.
  const n = deckAt(p, from.size)
  if (n >= 0 && !onIsland(p, from.size)) {
    const q = decks[n],
      a = from.size / SCALE,
      b = to.size / SCALE
    const at = { x: q.x * b + p.x - q.x * a, z: q.z * b + p.z - q.z * a }
    const spot = settle(at, null, to, (c) => deckAt(c, to.size) === n || !near(water, (c.x * SCALE) / to.size, (c.z * SCALE) / to.size, (17 * SCALE) / to.size), 12)
    if (spot) return spot
  }
  if (onIsland(p, from.size)) {
    const at = { x: p.x + (island[0] * (to.size - from.size)) / SCALE, z: p.z + (island[1] * (to.size - from.size)) / SCALE }
    const spot = settle(at, 'island', to)
    if (spot) return spot
  }
  const side = sideOf(p, from.size)
  // In a house or shop: his place on its floor if it still stands, otherwise outside where its door was.
  const home = from.shopAt(p)
  if (home) {
    const c = over(home.x, home.z)
    if (c.x !== home.x * k) c.yaw = home.yaw + (to === charts.now ? YAW : -YAW)
    const same = to.shops
      .filter((o) => Math.abs(o.w - home.w) <= 1 && Math.abs(o.d - home.d) <= 1 && Math.hypot(o.x - c.x, o.z - c.z) < 14)
      .sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0]
    if (same) {
      const [x, z] = toWorld(same, ...toLocal(home, p.x, p.z))
      // (Indoors is not open ground to settle(), so ask the map itself.)
      const spot = settle({ x, z }, null, { ...to, open: to === charts.now ? walkable : () => true }, (q) => to.shopAt(q) === same, 8)
      if (spot) return spot
    }
    const [x, z] = toWorld({ ...home, ...c }, 0, home.d / 2 + 2)
    const door = settle({ x, z }, side, to)
    if (door) return door
  }
  // In a great building's grounds: the same part of them, if the building is on both maps.
  const area = (o) => o.w * o.d
  const site = from.lots.filter((o) => holds(o, p, 0.1)).sort((a, b) => area(a) - area(b))[0],
    twin = site && to.lots.find((o) => o.kind === site.kind)
  // (The Palatium was a palace on map 1 and is a street's end on this one: nobody is sent there from all over the hill.)
  if (twin && twin.w * twin.d * 4 > site.w * site.d) {
    // An old build knows best what is free in there.
    return indoors(p, site, twin, to === charts.now ? to.open : () => true, arrival)
  }
  const at = over(p.x, p.z)
  // An old position that is now right on the line of a wall or the bank may find no ground on "its" side.
  return settle(at, side, to) || settle(at, null, to) || (to === charts.now ? nearest(at) : { x: Math.round(at.x), z: Math.round(at.z) })
}
export const forward = (p) => {
  const { x, z } = regionOf(p) ? p : carry(p, both().old, both().now)
  return { x: x || 0, z: z || 0 } // (never -0)
}
let last = null
export function back(p) {
  if (last && last[0] === p.x && last[1] === p.z) return { ...last[2] }
  const q = carry(p, both().now, both().old)
  q.x = Math.max(EDGE[0], Math.min(EDGE[1], q.x))
  q.z = Math.max(EDGE[2], Math.min(EDGE[3], q.z))
  last = [p.x, p.z, q]
  return { ...q }
}

// ---- The whole save ----
// The places that have changed since their first map, each with its own step. first(p): is this one of its first metres?
const REACH = 60 // foes this near him keep their places round him
const rome = MAP.version > 1 && { key: 'rome' + (MAP.version + (YAW ? 1 : 0)), forward, back, here: inNew, first: inOld, free: walkable, near: (p) => settle(p, sideOf(p), both().now) || nearest(p) }
const inside = (b, p) => whole(p) && p.x >= b[0] && p.x <= b[1] && p.z >= b[2] && p.z <= b[3]
const stepOf = (r) =>
  r?.map?.version > 1 && {
    key: r.id + r.map.version,
    forward: r.map.forward,
    back: r.map.back,
    here: (p) => inside(r.bounds, p),
    first: (p) => inside(r.map.bounds, p),
    free: walkable,
    near: (p) => p, // (regions.js finds the nearest free spot there itself)
  }
const firstOf = (p) => Object.values(regions).find((r) => inside(r.map?.bounds || r.bounds, p)) || null
// Goes over every position a file holds: fn(position, whose region or null for Rome, what it is, its id or number).
function each(s, fn, region) {
  fn(s, region(s), 'at')
  for (const [i, e] of list(s.watch?.board?.foes).entries()) if (plain(e)) fn(e, region(e), 'foes', i)
  for (const q of [...list(s.ground), ...list(plain(s.later) && s.later.ground)]) if (plain(q)) fn(q, region(q), 'ground', q.id)
  for (const key of AWAY) {
    const b = s[key]
    if (!plain(b)) continue
    if (Object.hasOwn(regions, b.id)) fn(b, regions[b.id], 'at')
    for (const q of list(b.ground)) if (plain(q)) fn(q, region(q), 'ground', q.id)
  }
}
// Where each position came from: the first metres it had in the file, while this page is open. Two old places can end up on
// one new cell, or a closed one move him aside, so back() can't always tell. Until he takes a step the file gets its own back.
// (Tidied only between two openings: openFile.)
const origins = new Map()
const originKey = (step, what, i, p) => [step.key, what, i, p.x, p.z].join()
function remember(step, what, i, p, was) {
  if (whole(p)) origins.set(originKey(step, what, i, p), was)
}
const known = (a, p) => Array.isArray(a) && a.length === 4 && a[2] === p.x && a[3] === p.z
const others = (maps) =>
  Object.fromEntries(Object.entries(plain(maps) ? maps : {}).filter(([k, v]) => /^[a-z]{1,20}\d{1,3}$/.test(k) && plain(v) && !mine(k)).slice(0, 6))
const mine = (key) => (rome && key === rome.key) || Object.values(regions).some((r) => stepOf(r)?.key === key)

// Before a save of the first map is opened on a later one for the first time, or one of this map after a change of plan: the very text that was stored, kept on the
// device under a name of its own, for good. True once it is there and read back the same (or there is nothing to keep);
// false if the browser would not take it, and then nothing may be written over the save itself (main.js).
// A copy is never written over. A different first-map save after it (a new journey begun on the old map) gets the next name.
export const beforeKey = (key) => key + '.before-new-city'
export function keepBefore(store, key, raw) {
  if (!rome || raw == null) return true
  let maps
  try { maps = JSON.parse(raw)?.maps } catch { return true } // (unreadable: main.js puts it aside)
  if (plain(maps) && plain(maps[rome.key])) return true // it has been in this city already
  try {
    let k = beforeKey(key)
    for (let n = 2; store.getItem(k) != null && store.getItem(k) !== raw; n++) k = beforeKey(key) + n
    if (store.getItem(k) == null) store.setItem(k, raw)
    return store.getItem(k) === raw
  } catch {
    return false
  }
}

// What to write, to storage or a file. kept: his place in a region that would not load (regions.js packRegions).
export function saveFile(s, kept = null) {
  const packed = packRegions(s, kept)
  const out = rome ? packed : savable(packed)
  if (!rome && !Object.values(regions).some(stepOf)) return out
  // Copies of whatever is about to be changed.
  const file = { ...out },
    copy = (a) => a.map((q) => ({ ...q }))
  if (file.ground) file.ground = copy(file.ground)
  if (Array.isArray(file.later?.ground)) file.later = { ...file.later, ground: copy(file.later.ground) }
  if (Array.isArray(file.watch?.board?.foes)) file.watch = { ...file.watch, board: { ...file.watch.board, foes: copy(file.watch.board.foes) } }
  for (const key of AWAY) if (plain(file[key])) file[key] = { ...file[key], ...(Array.isArray(file[key].ground) && { ground: copy(file[key].ground) }) }
  const maps = others(s.maps),
    now = { x: out.x, z: out.z }
  let still = false // he hasn't moved since the save was opened
  each(file, (p, r, what, i) => {
    const step = r ? stepOf(r) : rome
    if (!step || !whole(p)) return
    const at = { x: p.x, z: p.z }
    // A fight keeps its shape round him.
    const beside = what === 'foes' && Math.hypot(at.x - now.x, at.z - now.z) <= REACH
    const first = origins.get(originKey(step, what, i, at))
    if (what === 'at' && p === file) still = !!first
    const was = first && (!beside || still) ? { ...first } : beside ? { x: file.x + at.x - now.x, z: file.z + at.z - now.z } : step.back(at)
    // Near the edge that shape may reach past the first map, where every build, this one too, would refuse the save.
    const [x0, x1, z0, z1] = r ? r.map.bounds : EDGE
    was.x = Math.max(x0, Math.min(x1, was.x))
    was.z = Math.max(z0, Math.min(z1, was.z))
    p.x = was.x
    p.z = was.z
    const mark = [at.x, at.z, was.x, was.z],
      entry = (maps[step.key] ??= step === rome && YAW && Array.isArray(maps.rome2?.at) ? { over: maps.rome2.at.slice(0, 4) } : {})
    if (what === 'at') entry.at = mark
    else (entry[what] ??= {})[i] = mark
  }, regionOf)
  if (Object.keys(maps).length) file.maps = maps
  else delete file.maps
  return file
}

// A place on this map as it lay before the Forum turned: what lay in it turns with it, and nobody comes out inside a great
// building that was put on open ground.
function since(at) {
  if (!at || !rome.here(at)) return null
  if (turns(at.x, at.z)) at = Object.fromEntries(turned(at.x, at.z).map((n, i) => ['xz'[i], Math.round(n) || 0]))
  return inMoved(at) ? settle(at, sideOf(at), both().now, (q) => !inMoved(q)) || at : at
}
const inMoved = (p) => ['curia', 'aemilia', 'arch-severus'].includes(greatAt(p.x, p.z)?.id)
// At the start of restore() (game.js), on whatever JSON.parse gave: every position becomes this build's. A position no
// build would have accepted is made one that this build refuses too, so the save is kept aside, never guessed at.
export function openFile(s) {
  if (!plain(s)) return s
  const maps = plain(s.maps) ? s.maps : {},
    left = others(maps)
  if (Object.keys(left).length) s.maps = left
  else delete s.maps
  if (rome) older(s), without(s)
  if (origins.size > 2000) origins.clear()
  const from = { x: s.x, z: s.z }, newer = String(maps.rome2?.at) !== String(maps.rome3?.over)
  each(s, (p, r, what, i) => {
    const step = r ? stepOf(r) : rome
    if (!step) return
    if (!step.first(p)) return r ? undefined : void (p.x = null)
    const was = { x: p.x, z: p.z }
    const put = (key) => {
      const entry = plain(maps[key]) ? maps[key] : {},
        mark = what === 'at' ? entry.at : plain(entry[what]) && Object.hasOwn(entry[what], i) ? entry[what][i] : null
      return known(mark, p) && { x: mark[0], z: mark[1] }
    }
    // (The other one still serves for a thing that its first choice doesn't know.)
    const own = put(step.key), before = step === rome && YAW && put('rome2')
    const at = own && !(before && newer) ? own : before ? since(before) : own
    // The place may have been built on since he saved: then the nearest free spot on the same side.
    if (at && step.here(at)) Object.assign(p, step.free(at.x, at.z) ? at : step.near(at))
    else if (what === 'foes' && whole(s) && Math.hypot(p.x - from.x, p.z - from.z) <= REACH && (r || sideOf(p, 1) === sideOf(from, 1))) Object.assign(p, step.near({ x: s.x + p.x - from.x, z: s.z + p.z - from.z }))
    else {
      const { x, z } = step.forward(p)
      Object.assign(p, what === 'at' && step === rome && across(maps[step.key]?.at, was, { x, z }) || { x, z })
    }
    remember(step, what, i, p, was)
  }, firstOf)
  return s
}
// An older build may write the save a step beside where he stood (savespot.js), and that step can lie across a new wall here.
// Then he comes back where he stood: mark is what this build wrote, was the file's place, at where that place lies now.
function across(mark, was, at) {
  if (!Array.isArray(mark) || !mark.every(Number.isInteger) || Math.max(Math.abs(mark[2] - was.x), Math.abs(mark[3] - was.z)) > 1) return null
  const [x, z] = mark, n = 2 * Math.ceil(Math.hypot(at.x - x, at.z - z))
  if (n > 40 || !walkable(x, z)) return null
  for (let i = 1; i < n; i++) if (!walkable(Math.round(x + ((at.x - x) * i) / n), Math.round(z + ((at.z - z) * i) / n))) return { x, z }
  return null
}
// Places that count as seen today but are not in the bigger city: put aside with the things of other builds (stow.js), where
// today's build finds them again. restore() would refuse the whole save for one it doesn't know.
const NOT_HERE = ['aurea']
function without(s) {
  const gone = list(s.survey).filter((id) => NOT_HERE.includes(id) && !sites[id])
  if (!gone.length) return
  s.survey = s.survey.filter((id) => !gone.includes(id))
  const later = plain(s.later) ? s.later : {}
  s.later = { ...later, survey: [...new Set([...list(later.survey), ...gone])] }
}
// The oldest saves (before the city had its present size) in map 1's metres, by restore()'s own steps, refusing what it
// refuses. restore() then finds them up to date.
function older(s) {
  const foes = list(s.watch?.board?.foes).filter(plain)
  const refuse = () => (s.x = null)
  if (!s.cityScale) {
    if (!whole(s) || Math.abs(s.x) > 31 || Math.abs(s.z) > 42) return refuse()
    const old = { x: s.x, z: s.z }
    Object.assign(s, s.bath?.inside ? { x: 85, z: Math.round(35 + (s.bath.z || 0)) } : { x: s.x * 5, z: s.z * 5 })
    for (const e of foes) Object.assign(e, { x: s.x + e.x - old.x, z: s.z + e.z - old.z })
    s.cityScale = 5
  }
  if (s.atlas == null) {
    if (!whole(s) || s.x < -155 || s.x > 120 || s.z < -165 || s.z > 210) return refuse()
    s.atlas = 7
  }
  if (s.atlas === 7) {
    if (!whole(s) || Math.abs(s.x) > 820 || Math.abs(s.z) > 750) return refuse()
    s.atlas = 8
  }
  if (s.atlas === 8 && (s.masonry == null || s.masonry === 1)) s.masonry = 2
}
