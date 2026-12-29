// The people of the Forum (living-forum.js) and what Lucius does with them: at their work, hands on it, and nobody in anybody's way.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const F = await import('../src/activities/living-forum.js')
const { living } = await import('../src/activities/living.js')
const { ROUTINES, createRoutines, handOf } = await import('../src/people/routines.js')
const { walkable, nearest, sites } = await import('../src/city/world.js')
const { places } = await import('../src/game/registry.js')
const { spots } = await import('../src/landmarks/great.js')
const Q = await import('../src/quests/quest-cast.js')
const L = await import('../src/activities/lend-forum.js')
const lot = (id) => living.find((l) => l.id === id)
const make = (l) => { const w = createRoutines(l.list, { reach: l.reach, ...l.ground() }); for (const q of w.people) q.size *= 0.93; return w }
const run = (w, seconds, each, him) => { for (let t = 0; t < seconds; t += 0.05) w.step(0.05, { him }), each?.(t) }
const city = (l, u, v) => [l.x + u * Math.cos(l.yaw) + v * Math.sin(l.yaw), l.z + v * Math.cos(l.yaw) - u * Math.sin(l.yaw)]
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

for (const id of Object.keys(F.places)) {
  const l = lot(id)
  test(id + ': everybody comes, on a floor he can stand on, and clear of the quests', () => {
    const w = make(l), g = l.ground()
    assert.equal(w.people.length, l.list.length)
    for (const q of w.places) {
      assert.ok(Object.hasOwn(ROUTINES, q.does)); assert.ok(q.stays || g.open(q.x, q.z), q.id + ' on closed ground')
      for (const [x, z] of q.path || []) assert.ok(w.land.by(x, z), q.id + ' path')
      const [X, Z] = city(l, q.x, q.z)
      const all = [...Object.values(sites).filter((s) => s.type !== 'land'), ...Object.values(places), ...spots, ...Object.entries(Q.spots).flatMap(([k, s]) => Object.keys(s).map((c) => Q.castSpot(k, c)))].filter((s) => s?.x != null)
      for (const s of all) assert.ok(Math.hypot(s.x - X, s.z - Z) > 1.2, q.id + ' stands at ' + (s.name || s.site))
      for (const s of Object.values(sites)) assert.ok(!(s.type === 'land' && Math.hypot(s.x - X, s.z - Z) < 1.2), q.id + ' stands at ' + s.name)
    }
  })
  test(id + ': ten minutes, nobody hops, sticks or stands in another', () => {
    const w = make(l), was = new Map(), stuck = new Map()
    let hop = 0, worst = 0, who = '', close = 0
    run(w, 600, () => {
      for (const q of w.people) {
        const o = w.poseOf(q), p = was.get(q); for (const k in o) assert.ok(Number.isFinite(o[k]), q.id + ' ' + k)
        if (p && q.place.does !== 'sweep') { const d = Math.hypot(o.X - p[0], o.y - p[2], o.Z - p[1]); if (d > hop) (hop = d), (who = q.id) } was.set(q, [o.X, o.Z, o.y])
        const s = q.state === 'do' || q.speed ? 0 : (stuck.get(q) || 0) + 0.05; stuck.set(q, s); if (s > worst) (worst = s)
      }
      for (const a of w.people) for (const b of w.people) if (a.i < b.i && Math.hypot(a.pose.X - b.pose.X, a.pose.Z - b.pose.Z) < 0.55) close++, (who = a.id + ' ' + b.id)
    })
    console.log(id, { hop: +hop.toFixed(3), worst: +worst.toFixed(1), close, who })
    assert.ok(hop < 0.2 && worst < 30 && !close, [hop, worst, close, who] + '')
  })
  test(id + ': Lucius gets to each thing he can do, and off again', () => {
    const at = L.stations.filter((q) => q.lot === id)
    assert.ok(at.length)
    for (const q of at) {
      assert.ok(q.near(q.u, q.v), q.id)
      const [x, z] = city(l, q.u, q.v), p = nearest({ x, z }), t = L.text, k = q.kind
      assert.ok(Math.hypot(p.x - x, p.z - z) < 1.7, q.id + ' too far from open ground')
      for (const r of l.list) assert.ok(Math.hypot(r.x - q.u, r.z - q.v) > 0.8, q.id + ' in ' + r.id)
      assert.ok(t[k] && t.done[k] && /^[A-Za-z ]{1,16}$/.test(t.halt[k]), k); assert.ok(L.lookFrom[k], k)
    }
  })
}
if (F.places.rostra) test('the Rostra: the crowd answers the speaker, and Lucius', () => {
  const l = lot('rostra'), w = make(l), g = w.groups[0], R = g.R, seen = new Set()
  run(w, 200, () => { if (g.q > 11 && g.q < 12) seen.add(R.answer(w.people[1], g).kind) })
  assert.deepEqual([...seen].sort(), ['boo', 'cheer', 'murmur'])
  const at = L.stations.find((q) => q.kind === 'boo')
  for (let t = 0; t < 3; t += 0.05) { R.stir(g, 'boo', at.u, at.v); w.step(0.05, {}) }
  const doing = w.people.slice(1).map((q) => R.answer(q, g))
  assert.ok(doing.every((d) => d.k > 0.9) && doing.filter((d) => d.kind === 'boo').length > 4 && doing.some((d) => d.kind === 'cross'), JSON.stringify(doing))
  run(w, 6); assert.equal(g.stir, null)
})
if (F.places.works) test('the Basilica Julia: the hand is on the stone, no two on one square, and Lucius takes over red', () => {
  const l = lot('works'), w = make(l), g = w.groups.find((g) => g.does === 'latro'), off = [0, 0], turns = [0, 0]
  let n = -1
  run(w, 400, (t) => {
    if (t > 200) g.guest = true
    for (const q of g.members) w.poseOf(q)
    assert.equal(new Set(g.men.map((m) => m.i + ',' + m.j)).size, g.men.length); assert.ok(g.move, 'no move left')
    if (g.n !== n) (n = g.n), turns[n % 2]++
    if (g.guest && g.n % 2) return
    const p = g.R.aim(g, {}); if (p.k > 0.98) { const q = g.members[g.n % 2]; off[g.n % 2] = Math.max(off[g.n % 2], far(handOf(q.pose, 1, q.size), { ...p, y: p.y + 0.05 })) }
  })
  console.log('latro', off, turns)
  assert.ok(Math.max(...off) < 0.12, off + ''); assert.ok(Math.min(...turns) > 20)
})
if (F.places.juturna) test('the spring: hands on the pot, it is dipped into the basin, carried on her head, and never jumps', () => {
  const w = make(lot('juturna')), off = {}, last = new Map(), wet = new Set(), on = new Set()
  let jump = 0
  run(w, 300, () => {
    for (const q of w.people) {
      const o = w.poseOf(q), R = q.place.R; if (!q.settled || q.blend < 1) { last.delete(q); continue }
      const p = R.aim(q, { ...o }), was = last.get(q); if (was) jump = Math.max(jump, far(p, was)); last.set(q, { ...p })
      if (p.y < 0.25 && p.z > F.KERB + 0.8) wet.add(q.id)
      if (p.y > 1.8) on.add(q.id)
      const k = p.k ?? p.both; if (k > 0.98) off[q.id] = Math.max(off[q.id] || 0, ...[1, -1].map((s) => Math.abs(Math.hypot(handOf(o, s, q.size).x - p.x, handOf(o, s, q.size).z - p.z) - 0.17)))
    }
  })
  console.log({ off, jump: +jump.toFixed(3), wet: [...wet], on: [...on] })
  assert.equal(wet.size, 2); assert.deepEqual([...on], ['juturna-fetch-2']); assert.ok(jump < 0.25, 'jump ' + jump)
  for (const [k, d] of Object.entries(off)) assert.ok(d < 0.17, k + ' ' + d)
})
if (F.places.castor) test('the scales: the weights go into the pans by hand, and hang stiller when Lucius holds them', () => {
  const w = make(lot('castor')), q = w.people[0], R = q.place.R, off = [0, 0]
  let swing = 0, still = 0
  run(w, 130, () => {
    const o = w.poseOf(q), s = R.at(q)
    for (const [i, side, on] of [[0, -1, 2.2], [1, 1, 5]]) if (s.q > on - 0.95 && s.q < on - 0.05) { const p = R.lies(s, side); off[i] = Math.max(off[i], far(handOf(o, side < 0 ? -1 : 1, q.size), { x: p.x, y: p.y + 0.14, z: p.z + 0.05 })) }
    if (s.q > 5.6 && s.q < 7) swing = Math.max(swing, Math.abs(s.tilt))
  })
  const s = R.at(q); while (s.q < 5.6 || s.q > 6) { w.step(0.05, {}); R.at(q) }
  s.held = true; run(w, 1, (t) => { R.at(q); if (t > 0.6) still = Math.max(still, Math.abs(s.tilt)) })
  console.log({ off, swing, still })
  assert.ok(Math.max(...off) < 0.12, off + ''); assert.ok(swing > 0.08 && still < 0.04)
})
