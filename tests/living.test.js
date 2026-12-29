// The people of the ship-sheds, the counting hall, the Saepta, the Odeum and the Theatre of Balbus: a quarter of an hour of their work.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const FIVE = ['navalia', 'diribitorium', 'northvote', 'odeum', 'balbus'] // (the others have tests of their own)
const living = (await import('../src/activities/living.js')).living.filter((l) => FIVE.includes(l.id))
const { ROUTINES, createRoutines, handOf } = await import('../src/people/routines.js')
const { walkable, nearest } = await import('../src/city/world.js')
const porticoes = await import('../src/buildings/kit-porticoes.js'), theatres = await import('../src/buildings/kit-theatres.js')
const make = (l, more) => { const w = createRoutines(l.list, { ...l.ground(), reach: l.reach, ...more }); for (const q of w.people) q.size *= 0.93; return w } // (as routines-view.js does)
const run = (w, seconds, each, dt = 1 / 20, about) => { for (let t = 0; t < seconds; t += dt) w.step(dt, about?.(t)), each?.(t) }
const lot = (id) => living.find((l) => l.id === id), city = (l, u, v) => [l.x + u * Math.cos(l.yaw) + v * Math.sin(l.yaw), l.z + v * Math.cos(l.yaw) - u * Math.sin(l.yaw)]
// The solid parts of the pieces a lot is made of, as the lens knows them: is a man's middle in one?
const solids = new Map(living.map((l) => { const kit = porticoes.takes(l) ? porticoes : theatres, o = { ...l, w: { navalia: 111.25, diribitorium: 160, northvote: 36.25, odeum: 52.5, balbus: 59.5 }[l.id], d: { navalia: 63.75, diribitorium: 48.75, northvote: 195, odeum: 40, balbus: 38 }[l.id] }; return [l.id, kit.places([o])] }))
const solid = (l, u, v, y) => { const [x, z] = city(l, u, v); return solids.get(l.id).some((p) => { const c = Math.cos(p.yaw || 0), s = Math.sin(p.yaw || 0), a = (x - p.x) * c - (z - p.z) * s, b = (x - p.x) * s + (z - p.z) * c; return (p.boxes || []).some(([bx, bz, w, d, from, to]) => from < y + 1.4 && to > y + 0.4 && Math.abs(a - bx) < w / 2 && Math.abs(b - bz) < d / 2) }) }

test('five lots, and everybody on their lists has work and comes', () => {
  assert.deepEqual(living.map((l) => l.id), FIVE)
  for (const l of living) {
    const ids = new Set(l.list.map((q) => q.id)), w = make(l)
    assert.equal(ids.size, l.list.length, l.id)
    for (const q of l.list) { assert.ok(Object.hasOwn(ROUTINES, q.does), q.id + ' ' + q.does); for (const b of [q.with || []].flat()) assert.ok(ids.has(b), q.id + ' with ' + b); if (q.hears) assert.ok(ids.has(q.hears), q.id) }
    assert.equal(w.people.length, l.list.length, l.id)
    for (const q of w.places) for (const [x, z] of q.path || []) assert.ok(w.land.by(x, z), q.id + ' path ' + [x, z])
    console.log(l.id, w.people.length, 'people')
  }
})
test('nobody is put inside a wall, a column or a row of seats, or on closed ground, unless he stays at his work', () => {
  const bad = []
  for (const l of living) for (const q of make(l).places) {
    const under = q.does === 'caulk' || q.does === 'stoke', seat = q.does === 'sit' // (under the turn of the hull; on top of the rows)
    if (!q.stays && !walkable(...city(l, q.x, q.z).map(Math.round))) bad.push(q.id + ' closed ground')
    if (!under && !seat && solid(l, q.x, q.z, q.y)) bad.push(q.id + ' in something solid')
    for (const [x, z, y] of q.line || []) if (solid(l, x, z, y)) bad.push(q.id + ' line ' + [x, z])
  }
  assert.deepEqual([...new Set(bad)], [])
})
for (const l of living) test('a quarter of an hour: ' + l.id, () => {
  const w = make(l), was = new Map(), stuck = new Map(), bad = new Set()
  let hop = 0, worst = 0, who = '', close = 0, seen = 0
  run(w, 900, (t) => {
    for (const q of w.people) {
      const p = was.get(q); if (p) hop = Math.max(hop, Math.hypot(q.x - p[0], q.z - p[1])); was.set(q, [q.x, q.z])
      if (q.state === 'go' && solid(l, q.x, q.z, q.y)) bad.add(q.id + ' walks through something')
      if (q.place.stays && q.place.does !== 'vote' && (q.x !== q.place.x || q.z !== q.place.z)) bad.add(q.id + ' left his place')
      const s = q.state === 'do' || q.speed ? 0 : (stuck.get(q) || 0) + 1 / 20
      stuck.set(q, s); if (s > worst) (worst = s), (who = q.id + ' ' + q.state)
    }
    if (Math.round(t * 20) % 4) return
    for (let i = 0; i < w.people.length; i++) for (let j = i + 1; j < w.people.length; j++) { const a = w.people[i], b = w.people[j]; if (a.place.group && a.place.group === b.place.group) continue; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < 3) seen++; if (d < 0.5) close++ }
  })
  console.log(l.id, { hop: +hop.toFixed(3), worst: +worst.toFixed(1), who, close, seen })
  assert.deepEqual([...bad], [])
  assert.ok(hop < 0.35, 'a hop of ' + hop)
  assert.ok(worst < 30, who)
  assert.ok(close <= seen * 0.01, 'in each other ' + close + ' of ' + seen)
})
test('nobody who stays in one place shuts a way: all open ground of a lot can still be reached', () => {
  for (const l of living) {
    const w = make(l), posts = w.people.filter((q) => q.place.stays && q.place.does !== 'vote').map((q) => city(l, q.x, q.z)), R = Math.ceil(l.reach + 6)
    const free = (x, z) => Math.abs(x - l.x) <= R && Math.abs(z - l.z) <= R && walkable(x, z), clear = (x, z) => free(x, z) && !posts.some(([a, b]) => Math.hypot(a - x, b - z) < 0.6)
    const [gx, gz] = city(l, 0, { navalia: 35, diribitorium: 28, northvote: 101, odeum: 23, balbus: 22 }[l.id]), gate = nearest({ x: gx, z: gz }), from = [gate.x, gate.z] // (before the front)
    const fill = (ok) => { const met = new Set([from + '']), list = [from]; for (const [x, z] of list) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + a, z + b]; if (ok(...n) && !met.has(n + '')) met.add(n + ''), list.push(n) } return met }
    const before = fill(free), after = fill(clear), lost = [...before].filter((k) => !after.has(k) && clear(...k.split(',').map(Number)))
    assert.ok(before.size > 500, l.id)
    assert.deepEqual(lost, [], l.id)
  }
})
test('hands are on the tools, and the tools on the work', () => {
  const far = {}, note = (k, d) => (far[k] = Math.max(far[k] || 0, d)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
  const w = make(lot('navalia')), full = (q) => q.settled && q.blend === 1
  run(w, 120, () => { for (const q of w.people) {
    const o = w.poseOf(q), g = q.place.group, does = q.place.does
    if (!full(q)) continue
    if (does === 'caulk') note('the iron from the seam', Math.abs(dist(handOf(o, -1, q.size), ROUTINES.caulk.aim(q).p) - 0.25))
    if (does === 'caulk' && ROUTINES.caulk.aim(q).back === 0) note('the mallet from its grip', dist(handOf(o, 1, q.size), ROUTINES.caulk.grip(q, o, ROUTINES.caulk.aim(q).p, 0).r))
    if (does === 'saw') { const a = ROUTINES.saw.at(g), dx = q.place.x - g.x, dz = q.place.z - g.z, l = Math.hypot(dx, dz), me = (g.places[0].x - g.x) * dx + (g.places[0].z - g.z) * dz > 0 ? 1 : -1, h = 0.78 + me * a.off; for (const s of [1, -1]) note('the saw', dist(handOf(o, s, q.size), { x: g.x + (dx / l) * h, y: a.y + (s > 0 ? 0.15 : 0.02), z: g.z + (dz / l) * h })) }
    if (does === 'windlass') { const { a, out } = ROUTINES.windlass.at(q, g), [x, y, z] = q.place.on[0]; for (const [s, k] of [[1, 0.13], [-1, -0.13]]) { const r = 0.88 + out + k; note('the handspike', dist(handOf(o, s, q.size), { x: x - Math.sin(o.yaw) * r * Math.cos(a), y: y + r * Math.sin(a), z: z - Math.cos(o.yaw) * r * Math.cos(a) })) } }
  } })
  const d = make(lot('diribitorium'))
  run(d, 60, () => { for (const q of d.people) { if (q.place.does !== 'count') continue; const o = d.poseOf(q), m = ROUTINES.count.aim(q, o); note(q.place.low ? 'the low piles' : 'the piles', Math.max(dist(handOf(o, -1, q.size), m.L), dist(handOf(o, 1, q.size), m.R))) } })
  console.log(Object.fromEntries(Object.entries(far).map(([k, v]) => [k, +v.toFixed(3)])))
  for (const [k, v] of Object.entries(far)) assert.ok(v < 0.14, k + ' ' + v) // (straight ahead at shoulder height this figure's arm can't go sideways: 13 cm for a moment)
})
test('who walks moves his legs', () => {
  for (const l of living) { const w = make(l), swing = new Map(); run(w, 120, () => { for (const q of w.people) if (q.state === 'go' && q.speed > 0.5 && q.blend === 0) { const o = w.poseOf(q), s = swing.get(q.id) || [9, -9]; swing.set(q.id, [Math.min(s[0], o.hipR), Math.max(s[1], o.hipR)]) } }); for (const [id, [a, b]] of swing) assert.ok(b - a > 0.5, id + ' glides') }
})
test('the line at the basket moves: everybody votes, and Lucius can take his turn or walk off', () => {
  const w = make(lot('northvote')), g = w.groups.find((g) => g.places.some((b) => b.id === 'northvote-vote-31')), done = new Set()
  run(w, 200, () => { for (const q of g.members) if (q.at && q.empty) done.add(q.id) })
  assert.equal(done.size, 7)
  const me = g.R.join(g); let waited = 0
  run(w, 120, () => { if (me.turn && !me.done && (waited += 0.05) > 6) me.done = true })
  assert.ok(waited > 6 && me.over && !g.guest && g.ring.length === 7, 'his turn')
  done.clear(); run(w, 120, () => { for (const q of g.members) if (q.at && q.empty) done.add(q.id) }); assert.equal(done.size, 7)
  g.R.join(g); run(w, 5); g.R.quit(g); assert.equal(g.ring.length, 7)
  // standing on the gangway he holds them up for a moment, not for good
  done.clear(); const him = { x: 16.43, z: 54 }; run(w, 240, () => { for (const q of g.members) if (q.at && q.empty) done.add(q.id) }, 1 / 20, () => ({ him })); assert.equal(done.size, 7)
})
test('one of them looks up when Lucius comes near, and goes back to work', () => {
  const w = make(lot('navalia')), q = w.people.find((q) => q.id === 'navalia-caulk-1'), him = { x: q.x + 1.2, z: q.z + 1 }
  let up = 0, down = 0, two = 0
  run(w, 40, (t) => { if (q.look > 0.95) up++; if (t > 3 && q.look === 0) down++; if (w.people.filter((a) => a.look > 0.9).length > 1) two++ }, 1 / 20, () => ({ him }))
  assert.ok(up > 40 && down > 200 && !two, [up, down, two] + '')
  run(w, 10); assert.equal(q.look, 0)
})
test('a lot is let go when he is far away', async () => {
  const c = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true })
  globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => c, style: {} }) }
  const { Group } = await import('three'), { peopleView } = await import('../src/people/routines-view.js'), folk = peopleView(new Group())
  for (const l of living) folk.add({ ...l })
  const l = lot('navalia')
  folk.update(l, 0, 0.05); assert.ok(folk.lot('navalia')); assert.ok(folk.stats().drawn > 5 && folk.stats().drawn <= folk.limits.all)
  folk.update({ x: l.x - 900, z: l.z }, 1, 0.05); for (const { id } of living) assert.equal(folk.lot(id), null, id)
  assert.equal(folk.stats().out, 0)
})
