// The swim in the Baths of Caracalla (bathe.js), without a picture: in, about, out, away, saved and loaded.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const el = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, contains: () => false }, append() {}, addEventListener() {}, set innerHTML(v) { this.firstChild = {}; this.lastChild = {} }, getBoundingClientRect: () => ({ top: 700, height: 40 }), hidden: false })
const veil = { ...el(), hidden: true }
globalThis.document = { createElement: el, body: el(), head: el(), querySelector: (k) => (k === '#veil' ? veil : null) }
Object.assign(globalThis, { innerWidth: 390, innerHeight: 660 })
const { great, without, within } = await import('../src/landmarks/great.js')
const { walkable, route, flood, nearest } = await import('../src/city/world.js')
const { bathStage } = await import('../src/activities/bathe.js')
const { savedAt } = await import('../src/network/presence.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { smooth } = await import('../src/player/movement.js')
const { deck } = await import('../src/landmarks/landmarks.js')
const o = great.caracalla
function setUp(u, v) {
  const s = Object.assign(fresh(), { meal: 0 }), at = nearest(without(o, u, v)), p = { ...at }, told = [], hero = { speed: 0 }
  let path = [], saves = 0, legs = 0
  const ctx = {
    s, p, view: { hero, lend: (k) => (ctx.kit = k), folk: null, region: null }, save: () => saves++, hud() {}, notify: (m) => told.push(m), sound() {}, refresh: () => legs++, busy: () => false, moving: () => path.length > 0,
    travel(to) { const r = route(p, to); assert.ok(r, 'no way to ' + JSON.stringify(to)); path = smooth(p, r, walkable) },
  }
  const bath = bathStage(ctx), walk = (secs, dt = 1 / 30) => { for (let t = 0; t < secs; t += dt) { let left = 4.5 * bath.pace() * dt; while (path.length && left > 0) { const d = Math.hypot(path[0].x - p.x, path[0].z - p.z); if (d <= left) (left -= d), Object.assign(p, path.shift()); else (p.x += ((path[0].x - p.x) * left) / d), (p.z += ((path[0].z - p.z) * left) / d), (left = 0) } bath.frame(dt) } }
  return { s, p, ctx, bath, walk, told, hero, get path() { return path }, set path(v) { path = v }, get legs() { return legs } }
}
const saved = (q) => restore(JSON.stringify(saveFile({ ...q.s, ...nearest(savedAt(q.p)) })))
test('the pool is closed ground to everybody', () => {
  for (let u = -15; u <= 15; u += 1) for (let v = -61; v <= -51; v += 1) { const q = without(o, u, v); assert.ok(!walkable(Math.round(q.x), Math.round(q.z)), [u, v].join()) }
})
test('in, across, out on the other side: from every part of the edge', () => {
  for (const [u, v] of [[0, -48.6], [-12, -48.6], [13, -48.8], [18, -53], [-18, -58], [17.7, -60]]) {
    const q = setUp(u, v)
    q.bath.act('swim')
    assert.ok(q.bath.active(), `at ${u},${v}`)
    q.walk(12)
    assert.ok(q.bath.state.wet, `never got in from ${u},${v}`)
    assert.ok(q.p.lift < -0.5, 'he stands on the water')
    const back = saved(q)
    assert.ok(back && walkableDry(back), 'saved in the water: ' + JSON.stringify([back?.x, back?.z]))
    for (const to of [[-13, -58], [13, -52], [0, -60.5]]) { q.ctx.travel(without(o, ...to)); q.walk(22); const [a, b] = within(o, q.p.x, q.p.z); assert.ok(Math.hypot(a - to[0], b - to[1]) < 1.6, `swam to ${a},${b}, not ${to}`) }
    q.bath.act('out')
    q.walk(14)
    assert.ok(!q.bath.active() && !flood.open, `still in it: ${within(o, q.p.x, q.p.z)}`)
    assert.ok(walkable(Math.round(q.p.x), Math.round(q.p.z)) && !q.p.lift && !q.hero.pose)
    assert.equal(q.s.meal, 6)
    assert.equal(q.told.length, 1)
    assert.equal(q.legs, 1)
    q.ctx.travel(without(o, 0, -30)); q.walk(20)
    assert.equal(q.ctx.kit, null, 'his own clothes again')
  }
})
const walkableDry = (q) => { const was = flood.open; flood.open = null; const on = walkable(q.x, q.z); flood.open = was; return on }
test('he wades in and out: never flat at the edge, never up or down at a jump', () => {
  const q = setUp(0, -48.6), far = without(o, 0, -57)
  let was = 0, jump = 0, dt = 1 / 30
  const watch = (secs) => { for (let t = 0; t < secs; t += dt) { q.walk(dt / 2, dt); q.hero.speed = q.path.length ? 1.5 : 0; const l = q.p.lift || 0; if (q.bath.active() || was) { jump = Math.max(jump, Math.abs(l - was)); const v = within(o, q.p.x, q.p.z)[1]; if (q.bath.state?.wet && v > -51.1) assert.ok(q.bath.state.flat < 0.05, 'flat at the edge') } was = l } }
  q.bath.act('swim'); watch(6); q.ctx.travel(far); watch(6); q.bath.act('out'); watch(10)
  assert.ok(!q.bath.active())
  assert.ok(jump < 0.2, 'a jump of ' + jump)
})
test('something takes him away from the water: nothing of it goes with him', () => {
  const q = setUp(0, -48.6)
  q.bath.act('swim'); q.walk(5)
  q.path = []
  Object.assign(q.p, { x: 0, z: 0 })
  q.walk(0.2)
  assert.ok(!q.bath.active() && !flood.open && !q.p.lift)
  assert.deepEqual(savedAt(q.p), q.p)
})
test('he is dressed for the water once, however often he goes in, and has his own clothes back when he leaves', () => {
  const q = setUp(0, -48.6)
  let times = 0
  q.ctx.view.lend = (k) => (times++, (q.ctx.kit = k))
  for (let i = 0; i < 4; i++) { q.bath.act('swim'); q.walk(6); assert.ok(q.bath.state?.wet); q.bath.act('out'); q.walk(8); assert.ok(!q.bath.active()) }
  assert.equal(times, 1)
  assert.ok(q.ctx.kit)
  q.ctx.travel(without(o, 0, -30)); q.walk(20)
  assert.equal(q.ctx.kit, null)
  q.ctx.travel(without(o, 0, -48.6)); q.walk(20); q.bath.act('swim'); q.walk(4)
  assert.ok(q.ctx.kit, 'and dressed again the next time')
})
test('a bigger meal than a bath gives is not lost in one', () => {
  const q = setUp(0, -48.6)
  q.s.meal = 10
  q.bath.act('swim'); q.walk(12); q.bath.act('out'); q.walk(8)
  assert.equal(q.s.meal, 10)
})
test('the face of the water is where his feet are reckoned from', () => {
  const q = without(o, 0, -56), dry = without(o, 0, -48.6)
  assert.ok(Math.abs(deck(q.x, q.z) - deck(dry.x, dry.z) + 0.16) < 0.25, deck(q.x, q.z) + ' ' + deck(dry.x, dry.z))
})
