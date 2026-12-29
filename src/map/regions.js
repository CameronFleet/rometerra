// M3: regions outside the walls. A region is a rectangle of the same metres as the city, set beyond the city's
// edge, so a position alone says which world it is in and nothing has to pass "where am I" around. world.js asks
// here first for walkable, nearest and route; view.js swaps what is drawn. Pure: no DOM, no three.js.
//   def = { id, name, bounds: [x0, x1, z0, z1], arrival, city, open(x, z), district(x, z), map? }
// map: only once a region has been laid out again since it went live (mapsave.js): { version: 2, bounds (as they were),
// forward(p), back(p) }, from its first metres to these and back. Saves always hold the first.
// Keep every region under 3,276 m from the origin: multiplayer sends positions as int16 tenths of a metre.
import { MAP } from './extent.js'
import { ostia } from '../ostia/ostia.js'
import { stow } from '../streaming/stow.js'
export const regions = {}
const grids = new Map() // def -> its cells, made on first use
export function registerRegion(def) {
  regions[def.id] = def
  return def
}
registerRegion(ostia)
export const EDGE = MAP.edge // the city stops short of this
export function regionAt(x, z) {
  if (!(x > EDGE)) return null
  for (const r of Object.values(regions)) {
    const [x0, x1, z0, z1] = r.bounds
    if (x >= x0 && x <= x1 && z >= z0 && z <= z1) return r
  }
  return null
}
export const regionOf = (p) => regionAt(p.x, p.z)
function grid(r) {
  let g = grids.get(r)
  if (g) return g
  const [x0, x1, z0, z1] = r.bounds,
    w = x1 - x0 + 1,
    h = z1 - z0 + 1
  const cells = new Uint8Array(w * h)
  // Only ground he can reach from where he lands: a courtyard with no way in is not walkable.
  const start = (r.arrival.z - z0) * w + r.arrival.x - x0
  const stack = [start],
    seen = new Uint8Array(w * h)
  seen[start] = 1
  while (stack.length) {
    const i = stack.pop(),
      x = i % w,
      z = (i / w) | 0
    if (!r.open(x + x0, z + z0)) continue
    cells[i] = 1
    for (let k = 0; k < 4; k++) {
      const u = x + (k < 1 ? 1 : k < 2 ? -1 : 0),
        v = z + (k < 2 ? 0 : k < 3 ? 1 : -1),
        j = v * w + u
      if (u < 0 || v < 0 || u >= w || v >= h || seen[j]) continue
      seen[j] = 1
      stack.push(j)
    }
  }
  g = { cells, w, x0, z0 }
  grids.set(r, g)
  return g
}
export function regionWalkable(r, x, z) {
  if (!Number.isInteger(x) || !Number.isInteger(z)) return false
  const [x0, x1, z0, z1] = r.bounds
  if (x < x0 || x > x1 || z < z0 || z > z1) return false
  const g = grid(r)
  return !!g.cells[(z - z0) * g.w + x - x0]
}
// A prop or a flood closes cells under a footprint; returns them, for reopen().
export function closeCells(r, x, z, w, d) {
  const g = grid(r),
    out = []
  for (let i = Math.ceil(x - w / 2); i <= x + w / 2; i++)
    for (let j = Math.ceil(z - d / 2); j <= z + d / 2; j++) {
      if (!regionWalkable(r, i, j)) continue
      const k = (j - g.z0) * g.w + i - g.x0
      g.cells[k] = 0
      out.push(k)
    }
  return out
}
export function reopen(r, list) {
  const g = grid(r)
  for (const k of list) g.cells[k] = 1
}
export function regionNearest(r, p) {
  const [x0, x1, z0, z1] = r.bounds
  const x = Math.round(Math.max(x0, Math.min(x1, p.x))),
    z = Math.round(Math.max(z0, Math.min(z1, p.z)))
  if (regionWalkable(r, x, z)) return { x, z }
  let best = Infinity,
    pt = { x: r.arrival.x, z: r.arrival.z }
  const far = Math.max(x1 - x0, z1 - z0)
  for (let n = 1; n <= Math.min(far, best + 1); n++)
    for (let i = -n; i <= n; i++)
      for (const [u, v] of [[i, n], [i, -n], [n, i], [-n, i]]) {
        const d = Math.hypot(u, v)
        if (d < best && regionWalkable(r, x + u, z + v)) {
          best = d
          pt = { x: x + u, z: z + v }
        }
      }
  return pt
}

// ---- The art ----
// def.art() fetches it and gives up by itself when nothing arrives (ostia-view.js load). Kept once here. Whoever asks
// waits `ms` at most; the download goes on without him, and the next to ask joins it. After a failure the next call
// starts another. def.stale: the last failure was that this page is older than what is on the server.
export const PATIENCE = 12000
const fetched = new WeakMap() // def.art -> { art, open: the promise of a download under way }
export function artOf(def, ms = PATIENCE) {
  let a = fetched.get(def.art)
  if (!a) fetched.set(def.art, (a = { art: null, open: null }))
  if (a.art) return Promise.resolve(a.art)
  if (!a.open) {
    const one = (a.open = Promise.resolve(def.art()))
    one.then((m) => (a.art = m), () => {}).then(() => (a.open = null))
  }
  return new Promise((done, fail) => {
    const no = (cause) => ((def.stale = !!cause?.stale), fail(Object.assign(Error('Failed to load ' + def.name + (cause ? ': ' + cause.message : ''), { cause }), { stale: !!cause?.stale })))
    const timer = setTimeout(() => no(Error('no answer in ' + ms / 1000 + ' s')), ms)
    a.open.then(done, no).finally(() => clearTimeout(timer))
  })
}

// ---- Saves ----
// The keys a file may say it under: { id, x, z, ground }. (`region` is the older name, only read.)
export const AWAY = ['abroad', 'region']
// In a region the save keeps the city quay in x, z and says where he really is in `abroad`. A build that has never
// heard of the barge, or one whose region fails to load, opens the same save at the quay with everything intact:
// restore() refuses a whole save for one unwalkable position, so region coordinates must never sit in x, z or in
// `ground`. (Not `region`: 8dad558 went live with a bare Ostia that has no way home, and reads that key. It is still
// read here, for saves made while testing, and never written.) Used on the way out (file or storage) and at the very
// end of restore(). Goods that build does not know are put aside too (stow.js). kept: his place in a region that would
// not load, still true while he waits at its quay.
// (Called packSave until the bigger map: under a new name, a main.js from before it cannot start among this build's files
// and write a place on the bigger map where the file must hold the first map's.)
export function packRegions(s, kept = null) {
  const { region: _, abroad: __, ...out } = stow(s)
  const r = regionOf(s)
  const ground = (out.ground || []).filter((q) => regionOf(q))
  if (ground.length) out.ground = out.ground.filter((q) => !regionOf(q))
  if (r) Object.assign(out, { x: r.city.x, z: r.city.z })
  const at = r ? { id: r.id, x: s.x, z: s.z } : kept && atQuay(s, kept.id) ? { id: kept.id, x: kept.x, z: kept.z } : null
  if (at || ground.length) out.abroad = { ...at, ...(ground.length && { ground }) }
  return out
}
const atQuay = (s, id) => Object.hasOwn(regions, id) && s.x === regions[id].city.x && s.z === regions[id].city.z
const whole = (n) => Number.isSafeInteger(n) && n >= 0
// Puts dropped things back on the ground: whatever is sound, oldest first as expire() (satchel.js) needs them, without
// those that lay there for half an hour, and the newest 40 if there are more.
export function layDown(s, list, ok) {
  const ids = new Set(s.ground.map((q) => q.id))
  for (const q of list.slice(0, 40)) {
    if (!q || !whole(q.id) || q.id > s.serial || ids.has(q.id) || !whole(q.at) || q.at > s.played || !whole(q.n) || !q.n || !ok(q)) continue
    ids.add(q.id)
    s.ground.push(q)
  }
  s.ground = s.ground
    .filter((q) => s.played - q.at < 1800)
    .sort((a, b) => a.at - b.at)
    .slice(-40)
}
// `known(q)` says whether a dropped item is still a real one. Anything malformed is dropped, never the save.
export function unpackSave(s, known = () => true) {
  const { abroad, region } = s
  delete s.abroad
  delete s.region
  const object = (k) => (k && typeof k === 'object' ? k : null)
  const k = object(abroad) || object(region)
  if (!k) return s
  const lying = [k, object(region)].flatMap((q, i, all) => (q && all.indexOf(q) === i && Array.isArray(q.ground) ? q.ground : []))
  if (lying.length)
    layDown(s, lying.map((q) => {
      // Ground that has since been built on: the nearest open spot.
      const r = q && regionAt(q.x, q.z)
      return r && Number.isInteger(q.x) && Number.isInteger(q.z) ? { ...q, ...regionNearest(r, q) } : null
    }), known)
  // Only if he has not moved since: an older build walks on from the quay and carries this key along unread.
  if (Object.hasOwn(regions, k.id) && atQuay(s, k.id) && Number.isFinite(k.x) && Number.isFinite(k.z)) Object.assign(s, regionNearest(regions[k.id], k))
  return s
}
