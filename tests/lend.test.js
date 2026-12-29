// What Lucius does himself in the ship-sheds, the counting hall, the Saepta and the theatres (lend.js), without a picture: in, at
// work, out in every way, saved and loaded meanwhile. He never stands on closed ground afterwards, and his body is his own again.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const el = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, contains: () => false }, append() {}, addEventListener() {}, set innerHTML(v) { this.firstChild = {}; this.lastChild = {} }, getBoundingClientRect: () => ({ top: 700, height: 40 }), hidden: false })
const veil = { ...el(), hidden: true }
globalThis.document = { createElement: el, body: el(), head: el(), querySelector: (k) => (k === '#veil' ? veil : null) }
Object.assign(globalThis, { innerWidth: 390, innerHeight: 660 })
const { lendStage, stations, without, reach } = await import('../src/activities/lend.js')
const { walkable, route, nearest } = await import('../src/city/world.js')
const { savedAt, busy } = await import('../src/network/presence.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { smooth } = await import('../src/player/movement.js')
const { living } = await import('../src/activities/living.js')
const { createRoutines } = await import('../src/people/routines.js')
const lotAt = (id) => { const o = living.find((q) => q.id === id); return { ...o, c: Math.cos(o.yaw), s: Math.sin(o.yaw) } }
const awake = (id) => { const l = living.find((o) => o.id === id), g = l.ground(); return { sim: createRoutines(l.list, { open: g.open, floor: g.floor, reach: g.reach || l.reach, seed: 1 }), base: 0, extra: null } }
const joint = () => ({ rotation: { x: 0, y: 0, z: 0, set(x, y, z) { Object.assign(this, { x, y, z }) } }, position: { x: 0, y: 0, z: 0 } })
function figure() { const limbs = [0, 1, 2, 3].map(joint); return { g: joint(), rig: joint(), body: joint(), head: joint(), limbs, joints: [0, 1, 2, 3].map(joint), weapon: { visible: true }, buckler: { visible: true } } }
function setUp(id, seed = 0) {
  const q = stations.find((q) => q.id === id), o = lotAt(q.lot), w = without(o, q.u, q.v), p = { ...nearest(w) }, s = Object.assign(fresh(), p), told = [], hero = figure()
  let path = [], busyNow = false
  const lots = {}, view = { hero, yaw: 0, distance: 16, lens: { pitch: 0.3 }, region: null, aimLens: (v) => (view.aimed = v), folk: { lot: (k) => (lots[k] ||= awake(k)) } }
  const ctx = { p, view, hud() {}, notify: (m) => told.push(m), sound() {}, audio: null, busy: () => busyNow, fight: () => busyNow, page: () => false, moving: () => path.length > 0, travel(to) { path = []; if (!to) return; const r = route(p, to); assert.ok(r, 'no way there'); path = smooth(p, r, walkable) } }
  const lend = lendStage(ctx), drawn = {}
  const frame = (dt) => {
    let left = 4.5 * dt
    while (path.length && left > 0) { const d = Math.hypot(path[0].x - p.x, path[0].z - p.z); if (d <= left) (left -= d), Object.assign(p, path.shift()); else (p.x += ((path[0].x - p.x) * left) / d), (p.z += ((path[0].z - p.z) * left) / d), (left = 0) }
    { const o = lots[q.lot]; if (o) { const l = lotAt(q.lot), a = p.x - l.x, b = p.z - l.z; o.sim.step(dt, { him: { x: a * l.c - b * l.s, z: a * l.s + b * l.c } }); for (const m of o.sim.people) o.sim.poseOf(m) } }
    lend.frame(dt)
    Object.assign(hero.rig.position, { x: 0, y: 0, z: 0 })
    hero.pose?.(hero, dt)
    for (const l of Object.values(lots)) l.extra?.((kind, ...n) => { drawn[kind] = (drawn[kind] || 0) + 1; assert.ok(n.every((v) => v === undefined || Number.isFinite(v)), kind + ' ' + n) }, () => {})
    for (const m of [hero.body, hero.head, ...hero.limbs, ...hero.joints]) assert.ok(Number.isFinite(m.rotation.x + m.rotation.y + m.rotation.z), 'a limb at NaN')
  }
  return { q, o, p, s, view, ctx, lend, told, hero, drawn, frame, walk(secs, dt = 1 / 30) { for (let i = 0; i < secs; i += dt) frame(dt) }, set busy(v) { busyNow = v }, set path(v) { path = v } }
}
const saved = (q) => restore(JSON.stringify(saveFile({ ...q.s, ...nearest(savedAt(q.p)) })))
const free = (q, how) => {
  assert.ok(!q.lend.active(), how + ': still at it')
  assert.ok(walkable(Math.round(q.p.x), Math.round(q.p.z)), how + ': on closed ground')
  assert.ok(!q.p.lift && !busy.shore && !busy.at, how + ': still lifted or lent')
  q.walk(0.8)
  assert.ok(!q.hero.pose, how + ': his body is still ours')
  assert.ok(q.hero.weapon.visible && q.hero.buckler.visible, how + ': his arms are gone')
}
const begin = (id) => { const q = setUp(id); q.lend.act(q.q.kind); q.walk(4); assert.ok(q.lend.active(), id + ': never began ' + JSON.stringify(q.lend.state)); return q }
test('every place can be walked to, and nobody of the building stands on it', () => {
  for (const q of stations) {
    const w = without(lotAt(q.lot), q.u, q.v), n = nearest(w)
    assert.ok(Math.hypot(n.x - w.x, n.z - w.z) < 1.3, q.id + ' is not on open ground')
    assert.ok(route({ x: 0, z: 0 }, n), 'no way to ' + q.id)
    if (q.kind !== 'vote') for (const m of living.find((l) => l.id === q.lot).list) for (const [u, v] of [[q.u, q.v], [q.on?.u ?? q.u, q.on?.v ?? q.v]]) assert.ok(Math.hypot(m.x - u, m.z - v) > 0.95, `${q.id} is taken by ${m.id}`)
  }
})
for (const { id, kind } of stations.filter((q, i) => stations.findIndex((o) => o.kind === q.kind && o.lot === q.lot) === i)) {
  test(`${id}: begun, done to the end or till he leaves, his body his own again`, () => {
    const q = begin(id)
    q.walk(kind === 'vote' ? 110 : 60)
    if (kind === 'sit') { assert.ok(q.lend.active()); q.lend.act('clap'); q.walk(0.5); assert.ok(q.lend.clapped > 0 && q.view.folk.clap); q.lend.key('escape') } else assert.equal(q.told.length, 1)
    free(q, 'at the end')
  })
  test(`${id}: out by a tap, the stick, a key, the button, a fight, another region, far away, a fault`, () => {
    const ways = {
      tap: (q) => { q.ctx.travel(nearest(without(q.o, q.q.u * 0.6, q.q.v * 0.6))); q.frame(1 / 30) },
      stick: (q) => { q.path = [{ x: q.p.x + 0.2, z: q.p.z }]; q.frame(1 / 30); q.path = [] },
      key: (q) => assert.ok(q.lend.key('escape')),
      button: (q) => q.lend.act('stop'),
      fight: (q) => { q.busy = true; q.frame(1 / 30) },
      region: (q) => { q.view.region = 'ostia'; q.frame(1 / 30); q.view.region = null },
      away: (q) => { Object.assign(q.p, nearest({ x: 0, z: 0 })); q.frame(1 / 30); assert.deepEqual({ x: q.p.x, z: q.p.z }, nearest({ x: 0, z: 0 })) },
      fault: (q) => q.lend.end(),
      body: (q) => { const l = q.hero.limbs; q.hero.limbs = null; assert.doesNotThrow(() => q.hero.pose(q.hero, 0.03)); q.hero.limbs = l },
    }
    for (const at of [0.2, 0.9, 1.6, 5.3]) for (const [how, go] of Object.entries(ways)) {
      const q = setUp(id)
      q.lend.act(kind)
      for (let i = 0; i < 200 && !q.lend.active(); i++) q.frame(1 / 30)
      q.walk(at)
      assert.ok(q.lend.active(), `${how} after ${at}: not at it`)
      const back = saved(q)
      assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - q.p.x, back.z - q.p.z) < 3.5, 'saved on closed ground')
      go(q)
      free(q, `${how} after ${at}`)
    }
  })
}
test('he changes his mind on the way: nothing begins', () => {
  const q = setUp(stations[0].id)
  q.ctx.travel(nearest(without(q.o, 40, 11))); q.walk(8)
  q.lend.act('caulk'); q.walk(0.3)
  q.ctx.travel(nearest(without(q.o, 20, 0))); q.walk(12)
  assert.ok(!q.lend.active() && !q.hero.pose && !q.told.length)
})
test('he votes in his turn: up the plank behind the others, and the line goes on without him', () => {
  const q = begin('vote1'), g = q.view.folk.lot('northvote').sim.groups.find((g) => g.places.some((b) => b.id === 'northvote-vote-31')), n = g.members.length
  let high = 0, cast = false, close = 9
  for (let i = 0; i < 110 * 30 && q.lend.active(); i++) { q.frame(1 / 30); const t = q.lend.state; if (!t) break; high = Math.max(high, t.y); cast ||= t.at === 'cast'; if (t.at === 'line' && t.t > 1) for (const m of g.ring) if (m !== g.guest) close = Math.min(close, Math.hypot(m.x - t.u, m.z - t.v)) }
  assert.ok(cast && high > 1, 'never at the basket')
  assert.ok(close > 0.6, 'he walks through a voter: ' + close)
  assert.ok(!g.guest && g.ring.length === n, 'the line has not closed up')
  const at = g.ring.map((m) => m.s)
  q.walk(8)
  assert.ok(g.ring.some((m, i) => m.s !== at[i]), 'the line stands still')
  const r = begin('vote-1'), h = r.view.folk.lot('northvote').sim.groups.find((g) => g.places.some((b) => b.id === 'northvote-vote-21'))
  assert.ok(h.guest); r.lend.key('escape'); assert.ok(!h.guest, 'his place in the line is kept after he left')
})
test('less motion asked for: the lens stays, the work goes on, and no waiting in a line that stands still', () => {
  document.body.classList.contains = (k) => k === 'still'
  const q = begin(stations[0].id)
  assert.equal(q.view.aimed.zoom, 16)
  q.walk(40); free(q, 'still')
  const v = setUp('vote1'); v.lend.act('vote'); v.walk(4)
  assert.ok(!v.lend.active())
  document.body.classList.contains = () => false
})
test('an arm puts the hand where it is wanted', () => {
  for (const [x, y, z, lean, twist] of [[0.1, 1.4, 0.5, 0.1, 0], [0.3, 1.1, 0.4, 0.4, 0.3], [0.5, 0.8, 0.1, 0, -0.4], [0.2, 1.8, 0.3, 0.2, 0]]) {
    const q = { ...reach(1, x, y, z, lean, twist) }, { sin, cos } = Math
    // the same turns as the figure's own limbs: elbow, outwards, forwards, the trunk's twist and lean
    let v = [0, -0.345 - 0.296 * cos(q.elbow), -0.296 * sin(q.elbow)]
    v = [-v[1] * sin(q.out), v[1] * cos(q.out), v[2]]
    v = [v[0], v[1] * cos(q.pitch) - v[2] * sin(q.pitch), v[1] * sin(q.pitch) + v[2] * cos(q.pitch)]
    v = [v[0] + 0.467, v[1] + 1.385 - 0.645, v[2]]
    v = [v[0] * cos(twist) + v[2] * sin(twist), v[1], -v[0] * sin(twist) + v[2] * cos(twist)]
    v = [v[0], v[1] * cos(lean) - v[2] * sin(lean) + 0.645, v[1] * sin(lean) + v[2] * cos(lean)]
    assert.ok(Math.hypot(v[0] - x, v[1] - y, v[2] - z) < 0.02, v.map((n) => n.toFixed(2)) + ' for ' + [x, y, z])
  }
})

test('Stop says how: every work he can stop has its own words, short enough for the button', async () => {
  const all = Object.assign({}, ...(await Promise.all(['living', 'quay', 'shops', 'forum', 'baths', 'walks', 'games', 'halls', 'fora', 'trade', 'homes'].map(async (k) => (await import(`../quests/text-${k}.js`)).text.halt))))
  for (const kind of new Set(stations.map((q) => q.kind))) if (kind !== 'sit') assert.ok(all[kind], kind)
  for (const [kind, line] of Object.entries(all)) assert.ok(line.length <= 16, `${kind}: ${line}`)
})
