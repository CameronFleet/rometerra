// The Stadium of Domitian, the Circus Flaminius and the Amphitheatre of Taurus: a quarter of an hour of their people, and what Lucius
// does there. Each place has a block of its own.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { living } = await import('../src/activities/living.js'), { places } = await import('../src/activities/living-games.js'), { createRoutines, handOf } = await import('../src/people/routines.js')
const { walkable } = await import('../src/city/world.js')
const lot = (id) => living.find((l) => l.id === id), city = (l, u, v) => [l.x + u * Math.cos(l.yaw) + v * Math.sin(l.yaw), l.z + v * Math.cos(l.yaw) - u * Math.sin(l.yaw)].map(Math.round)
const make = (l) => { const w = createRoutines(l.list, { ...l.ground(), reach: l.reach }); for (const q of w.people) q.size *= 0.93; return w }
const run = (w, secs, each, about, dt = 1 / 20) => { for (let t = 0; t < secs; t += dt) w.step(dt, about?.(t)), each?.(t) }
const drawn = (w) => { const put = (k, ...n) => assert.ok(n.every((v) => v === undefined || Number.isFinite(v)), k + ' ' + n); for (const g of w.groups) g.R.props?.(g, put); for (const q of w.people) w.hold(q, put) }

for (const id of Object.keys(places)) test('a quarter of an hour: ' + id, () => {
  const l = lot(id), w = make(l), was = new Map(), wait = new Map()
  let hop = 0, worst = 0, who = ''
  assert.equal(new Set(l.list.map((q) => q.id)).size, l.list.length); assert.equal(w.people.length, l.list.length)
  for (const q of w.places) { for (const [x, z] of q.path || []) assert.ok(w.land.by(x, z), q.id + ' path ' + [x, z]); if (!q.stays) assert.ok(walkable(...city(l, q.x, q.z)), q.id + ' on closed ground') }
  run(w, 900, (t) => { for (const q of w.people) {
    const p = was.get(q), o = w.poseOf(q)
    if (p) hop = Math.max(hop, Math.hypot(q.x - p[0], q.z - p[1])); was.set(q, [q.x, q.z])
    for (const k in o) assert.ok(Number.isFinite(o[k]), q.id + ' ' + k)
    const s = q.state === 'do' || q.speed ? 0 : (wait.get(q) || 0) + 1 / 20; wait.set(q, s); if (s > worst) (worst = s), (who = q.id + ' ' + q.state)
  } if (Math.round(t * 20) % 40 === 0) drawn(w) })
  assert.ok(hop < 0.42, 'a hop of ' + hop); assert.ok(worst < 30, who + ' ' + worst)
})

// ---- The Stadium
test('the race: the two run with him, turn back, and stand at the sill again', () => {
  const w = make(lot('stadium')), g = w.groups.find((g) => g.does === 'race'), two = g.members.filter((m) => m.place.role === 'run')
  for (const v of [5.3, 6.6]) {
    const me = g.R.join(g); let t = 0
    run(w, 6, () => { if (!me.ready) t += 0.05 }); assert.ok(me.ready && t < 5, 'he waits ' + t)
    me.set = true; run(w, 1); me.go = true
    let gap = 0; run(w, 102.2 / v, (s) => { me.s = Math.min(102.2, s * v); gap = Math.max(gap, ...two.map((m) => Math.abs(m.s - me.s))) })
    assert.ok(gap > 0.5 && gap < 16, 'they are ' + gap + ' m apart')
    run(w, 6); g.R.quit(g)
    let back = 0; run(w, 45, () => { if (g.mode !== 'ready') back += 0.05 }); assert.ok(back < 40, 'back after ' + back)
  }
  const me = g.R.join(g); run(w, 4); me.set = me.go = true; run(w, 5); g.R.quit(g)
  run(w, 25); assert.equal(g.mode, 'ready', 'he left in the middle and they never came back')
})
test('the jumper lands in the dug earth', () => {
  const w = make(lot('stadium')), q = w.people.find((q) => q.place.does === 'jump'); let high = 0, low = 99
  run(w, 40, () => { const o = w.poseOf(q); high = Math.max(high, o.y); low = Math.min(low, q.z) })
  assert.ok(high > 0.8 && high < 1.4, 'he leaps ' + high); assert.ok(low > 22.5 && low < 37.5, 'he lands at ' + low)
})

// ---- The Circus Flaminius
test('every stall has its seller; two are free for Lucius, and he waves after him', async () => {
  const { STALLS, LONG } = await import('../src/activities/living-games.js'), w = make(lot('northcircus')), all = w.groups.filter((g) => g.does === 'haggle')
  assert.equal(all.length, STALLS.length); assert.equal(all.filter((g) => g.free).length, 2)
  const g = all.find((g) => g.free), q = g.members[0], me = g.R.join(g), kinds = {}
  run(w, LONG, (t) => { me.t = t; const o = w.poseOf(q); g.R.prop(q, o, (k) => (kinds[k] = (kinds[k] || 0) + 1)) })
  assert.ok(kinds.bolt && kinds.finger, 'no cloth or no fingers'); g.R.quit(g); run(w, 1); assert.ok(handOf(w.poseOf(q), 1, q.size).y > 1.7, 'he does not wave')
})

// ---- The Amphitheatre of Taurus
test('the carpenters stand by their nails, hammer in reach', () => {
  const w = make(lot('taurus'))
  let far = 0, n = 0
  run(w, 30, () => { for (const q of w.people) if (q.place.does === 'nail') { const a = w.poseOf(q), { p, back } = q.place.R.aim(q); if (back > 0.02) continue; const h = handOf(a, 1, q.size); far = Math.max(far, Math.hypot(h.x - p[0], h.y - p[1], h.z - p[2])); n++ } })
  assert.ok(n > 20 && far < 0.45, 'the hammer misses by ' + far)
})

// ---- The dyers and the shield maker (their yards: tests/shops.test.js)
test('the dyers keep their hands on the paddle, and lift the cloth clear of the vat', () => {
  const w = make(lot('westdyers')); let far = 0, high = 0
  run(w, 40, () => { for (const q of w.people) if (q.place.does === 'vat') { const o = w.poseOf(q), { tip, top } = q.place.R.aim(q, o), h = handOf(o, 1, q.size); far = Math.max(far, Math.hypot(h.x - top.x, h.y - top.y, h.z - top.z)); high = Math.max(high, tip.y) } })
  assert.ok(far < 0.3, 'a hand off the paddle: ' + far); assert.ok(high > 2.6)
})
