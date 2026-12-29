// The people of the Baths of Diocletian, and Lucius's swim there.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const el = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, contains: () => false }, append() {}, addEventListener() {}, set innerHTML(v) { this.firstChild = {}; this.lastChild = {} }, getBoundingClientRect: () => ({ top: 700, height: 40 }), hidden: false })
const veil = { ...el(), hidden: true }
globalThis.document = { createElement: el, body: el(), head: el(), querySelector: (k) => (k === '#veil' ? veil : null) }
Object.assign(globalThis, { innerWidth: 390, innerHeight: 660 })
const { great, without, within } = await import('../src/landmarks/great.js')
const { createRoutines } = await import('../src/people/routines.js')
const { groundOf } = await import('../src/people/routines-lot.js')
const { walkable, route, flood, nearest } = await import('../src/city/world.js')
const { bathStage } = await import('../src/activities/bathe.js')
const { savedAt } = await import('../src/network/presence.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { smooth } = await import('../src/player/movement.js')
const curve = (x, z) => { const [r] = curveAt(x, z); return z < -62 && r > 31 && r < 38 } // (the seats: one block to the lens, steps to the feet)
const { POOL, curveAt } = await import('../tools/street/plan/diocletian.js')
const run = (w, seconds, each, dt = 1 / 20) => { for (let t = 0; t < seconds; t += dt) w.step(dt), each?.(t) }
const o = great.diocletian, G = groundOf(o), make = (seed = 1) => createRoutines(o.places, { ...G, seed })
const solid = ({ x, z, y }) => !curve(x, z) && o.boxes.some(([a, b, w, d, from, to, turn = 0]) => { if (from > y + 1.4 || to < y + 0.5) return false; const u = x - a, v = z - b, c = Math.cos(turn), s = Math.sin(turn); return Math.abs(u * c - v * s) < w / 2 && Math.abs(u * s + v * c) < d / 2 })

test('Diocletian: every marked place can be used', () => {
  const ids = new Set(o.places.map((q) => q.id)), w = make(), bad = []
  assert.equal(ids.size, o.places.length)
  assert.equal(w.places.length, o.places.length)
  for (const q of w.places) {
    if (!q.R.wet && !q.door) bad.push(q.id + ' has no way to it')
    if (!q.R.wet && q.does !== 'sit' && !G.open(q.x, q.z)) bad.push(q.id + ' on closed ground')
    if (!q.R.wet && q.does !== 'sit' && Math.abs(G.floor(q.x, q.z) - q.y) > 0.06) bad.push(`${q.id} at ${q.y}, the floor is ${G.floor(q.x, q.z)}`)
    if (q.out && !G.open(...q.out)) bad.push(q.id + ' climbs out into a wall')
    for (const [x, z] of (!q.R.wet && q.path) || []) if (!w.land.by(x, z)) bad.push(q.id + ' path ' + [x, z])
  }
  console.log(w.places.length, 'places,', w.people.length, 'people')
  assert.deepEqual(bad, [])
})
for (const seed of [1, 23]) test('Diocletian, ten minutes: nobody in a wall, on the water or in another, nobody waits for ever, seed ' + seed, () => {
  const w = make(seed), was = new Map(), stuck = new Map(), bad = new Set()
  let hop = 0, worst = 0, who = '', close = 0, seen = 0
  run(w, 600, (t) => {
    for (const q of w.people) {
      const p = was.get(q); if (p) hop = Math.max(hop, Math.hypot(q.x - p[0], q.z - p[1])); was.set(q, [q.x, q.z])
      if (q.state === 'go' && solid(q)) bad.add(q.id + ' in something solid near ' + [Math.round(q.x), Math.round(q.z)])
      const e = w.poseOf(q)
      if (Math.abs(e.X) < 19 && e.Z > POOL.z0 + 1 && e.Z < POOL.z1 - 1 && e.y > POOL.y - 0.5) bad.add(q.id + ' stands on the water ' + [q.state, q.place.id, q.goal?.place?.id, q.deep.toFixed(2), q.blend.toFixed(2), e.X.toFixed(1), e.Z.toFixed(1), (e.y - POOL.y).toFixed(2)])
      const s = q.state === 'do' || q.speed ? 0 : (stuck.get(q) || 0) + 1 / 20
      stuck.set(q, s); if (s > worst) (worst = s), (who = q.id + ' ' + q.state)
    }
    if (Math.round(t * 20) % 4) return
    const on = w.people.filter((q) => !q.place.R.wet || q.state === 'go')
    for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { const a = on[i], b = on[j]; if (a.place.group && a.place.group === b.place.group) continue; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < 3) seen++; if (d < 0.5) close++ }
  })
  console.log({ hop: +hop.toFixed(3), worst: +worst.toFixed(1), who, close, seen })
  assert.deepEqual([...bad], [])
  assert.ok(hop < 0.35 && worst < 30, who + ' ' + hop)
  assert.ok(close <= seen * 0.01, close + ' of ' + seen)
})
test('Diocletian: the still figures come out of the baked pieces, and next to nothing else', async () => {
  const want = { garden: 7, back: 7, pool: 10, cold: 6, round: 2 }, got = {}
  for (const [name, figures] of Object.entries(want)) {
    const t = await readFile(new URL(`../models/great-diocletian-${name}.js`, import.meta.url), 'utf8'), a = t.indexOf('let parts = ') + 12, parts = JSON.parse(t.slice(a, t.indexOf('\n', a)))
    let n = 0
    for (const m of parts) { // (the same unpacking as great-view.js)
      const b = Buffer.from(m.data, 'base64'), c = m.corners, pos = new Int16Array(c * 4), index = new Uint16Array(m.count); let at = 0
      for (let k = 0; k < 3; k++, at += 2 * c) for (let i = 0, v = 0; i < c; i++) pos[i * 4 + k] = v += b[at + i] | (b[at + c + i] << 8)
      at += 4 * c
      for (let i = 0, top = -1; i < m.count; i++) { let back = 0, s = 0, q; do { q = b[at++]; back |= (q & 127) << s; s += 7 } while (q & 128); const v = top + 1 - back; if (v > top) top = v; index[i] = v }
      n += o.carve(name, m, pos, index)
    }
    got[name] = [n, Math.round(n / figures)]
  }
  console.log('triangles gone, and for each figure', got)
  for (const [k, [, each]] of Object.entries(got)) assert.ok(each > 60 && each < 260, k + ' ' + each)
})

// ---- The swim, as bathe.test.js has it for Caracalla's.
const dryLand = (q) => { const was = flood.open; flood.open = null; const on = walkable(Math.round(q.x), Math.round(q.z)); flood.open = was; return on }
function setUp(H, u, v) {
  const s = Object.assign(fresh(), { meal: 0 }), p = { ...nearest(without(H, u, v)) }, told = [], hero = { speed: 0 }
  let path = []
  const ctx = {
    s, p, view: { hero, lend: (k) => (ctx.kit = k), folk: null, region: null }, save() {}, hud() {}, notify: (m) => told.push(m), sound() {}, refresh() {}, busy: () => false, moving: () => path.length > 0,
    travel(to) { const r = route(p, to); assert.ok(r, 'no way to ' + JSON.stringify(to)); path = smooth(p, r, walkable) },
  }
  const bath = bathStage(ctx), walk = (secs, each, dt = 1 / 30) => { for (let t = 0; t < secs; t += dt) { let left = 4.5 * bath.pace() * dt; while (path.length && left > 0) { const d = Math.hypot(path[0].x - p.x, path[0].z - p.z); if (d <= left) (left -= d), Object.assign(p, path.shift()); else (p.x += ((path[0].x - p.x) * left) / d), (p.z += ((path[0].z - p.z) * left) / d), (left = 0) } hero.speed = path.length ? 1.5 : 0; bath.frame(dt); each?.() } }
  bath.frame(1 / 30)
  return { s, p, ctx, bath, walk, told, hero, stop() { path = [] } }
}
test('Diocletian: he swims from every side, comes out on dry ground, and a save made in the water is dry', () => {
  for (const [u, v] of [[0, 54.6], [-14, 54.6], [15, 54.8], [22.4, 41], [-22.4, 50], [0, 35.6], [-12, 35.6]]) {
    const q = setUp(o, u, v)
    let was = 0, jump = 0
    const watch = () => { const l = q.p.lift || 0; jump = Math.max(jump, Math.abs(l - was)); was = l }
    q.bath.act('swim'); assert.ok(q.bath.active(), `at ${u},${v}`)
    q.walk(12, watch); assert.ok(q.bath.state?.wet && q.p.lift < -0.4, `never in from ${u},${v}`)
    const back = restore(JSON.stringify(saveFile({ ...q.s, ...nearest(savedAt(q.p)) })))
    assert.ok(back && dryLand(back), 'saved in the water')
    for (const to of [[-17, 39.6], [17, 50.6], [0, 45]]) { q.ctx.travel(without(o, ...to)); q.walk(32, watch); const [a, b] = within(o, q.p.x, q.p.z); assert.ok(Math.hypot(a - to[0], b - to[1]) < 1.6, `swam to ${a},${b}, not ${to}`) }
    assert.ok(q.bath.active(), 'lost him in the pool')
    q.bath.act('out'); q.walk(18, watch)
    assert.ok(!q.bath.active() && !flood.open && dryLand(q.p) && !q.p.lift && !q.hero.pose, `still in it: ${within(o, q.p.x, q.p.z)}`)
    assert.equal(q.s.meal, 6); assert.equal(q.told.length, 1)
    assert.ok(jump < 0.2, 'a jump of ' + jump)
    q.ctx.travel(without(o, 0, 13)); q.walk(24)
    assert.equal(q.ctx.kit, null, 'his own clothes again')
  }
})
test('from one bath to the other: each pool is its own, and the towel stays behind', () => {
  const q = setUp(o, 0, 54.6), C = great.caracalla
  q.bath.act('swim'); q.walk(6); q.stop()
  Object.assign(q.p, nearest(without(C, 0, -48.6))); q.walk(0.3)
  assert.ok(!q.bath.active() && !flood.open && !q.p.lift && q.ctx.kit === null)
  q.bath.act('swim'); q.walk(8)
  assert.ok(q.bath.state?.wet && within(C, q.p.x, q.p.z)[1] < -50)
  q.bath.act('out'); q.walk(10); q.ctx.travel(without(C, 0, -30)); q.walk(20)
  Object.assign(q.p, nearest(without(o, 0, 54.6))); q.walk(0.3); q.bath.act('swim'); q.walk(8)
  assert.ok(q.bath.state?.wet && within(o, q.p.x, q.p.z)[1] < 53)
  q.bath.end(); assert.ok(!flood.open)
})
test('the games there, once let out, are one record with Caracalla’s, and a save keeps it', async () => {
  const { settle, seen } = await import('../src/activities/bath-record.js'), s = fresh()
  settle(s, 'trigon', { result: 'won', best: 9 }); settle(s, 'trigon', { result: 'lost', best: 3 })
  assert.deepEqual(seen(restore(JSON.stringify(saveFile(s))), 'trigon'), { played: 2, won: 1, best: 9 })
  const w = make()
  for (const id of ['trigon0', 'wrestle0']) assert.ok(w.groups.some((g) => g.places[0].id === id), id)
  for (const q of [o.bathing.trigon, o.bathing.ring]) for (let a = 0; a < 6.28; a += 0.4) assert.ok(G.open(q.x + (q.r + 1) * Math.sin(a), q.z + (q.r + 1) * Math.cos(a)), 'no room for it')
})
test('Diocletian: ground opened where figures stood; a save parked in the pool’s middle or by the seats loads', () => {
  for (const [u, v] of [[24.4, 34], [-9, -57], [15.4, -62.6], [8.6, 10.2], [0, 45], [-19, -88]]) { const q = without(o, u, v), back = restore(JSON.stringify(saveFile(Object.assign(fresh(), { x: Math.round(q.x), z: Math.round(q.z) })))); assert.ok(back && dryLand(back), [u, v].join()) }
})
