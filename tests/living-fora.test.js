// The people of the great forums (living-fora.js) and what Lucius does with them: at their work, hands on it, and nobody in anybody's way.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const F = await import('../src/activities/living-fora.js')
const { living } = await import('../src/activities/living.js')
const { ROUTINES, createRoutines, handOf } = await import('../src/people/routines.js')
const { walkable, nearest, sites } = await import('../src/city/world.js')
const { places } = await import('../src/game/registry.js')
const { spots } = await import('../src/landmarks/great.js')
const Q = await import('../src/quests/quest-cast.js')
const L = await import('../src/activities/lend-fora.js')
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
  if (L.stations.some((q) => q.lot === id)) test(id + ': Lucius gets to each thing he can do, and off again', () => {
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

const swing = (id, seconds, skip = () => false) => { // the farthest a thing moves between two steps
  const w = make(lot(id)); return { w, off: {}, each: (f) => run(w, seconds, () => { for (const q of w.people) if (!skip(q)) f(q, w.poseOf(q)) }) }
}
if (F.places.ulpia) test('the libraries: hands on the roll, and the attendant takes it from the table to the cupboard and back', () => {
  const { w, each } = swing('ulpia', 240), S = w.people.find((q) => q.place.does === 'shelveroll'), slots = new Set(), high = [0]
  let off = 0, shelf = 9, table = 9
  each((q, o) => {
    if (q.place.does === 'readroll' && !q.place.role) { const p = q.place.R.aim(q, o); off = Math.max(off, ...[1, -1].map((s) => Math.abs(Math.hypot(handOf(o, s, q.size).x - p.x, handOf(o, s, q.size).z - p.z) - p.wide / 2 - 0.03))) }
    if (q !== S || !q.settled || q.blend < 1) return
    slots.add(q.slot || 0); high.push(o.y)
    const h = handOf(o, 1, q.size)
    if (q.x > 18 && q.t > 3.25 && q.t < 3.4) shelf = Math.min(shelf, Math.abs(h.z + 19.4))
    if (q.x < 18 && q.t > 1.95 && q.t < 2.1) table = Math.min(table, ...F.SLOTS.map(([x, z]) => far(h, { x, y: 1.97, z })))
  })
  console.log({ off, shelf, table, slots: [...slots], high: Math.max(...high) })
  assert.ok(off < 0.09, 'hands off the roll ' + off); assert.ok(shelf < 0.15 && table < 0.15); assert.equal(slots.size, 2); assert.ok(Math.max(...high) > 1.3)
})
if (F.places.forumtrajan) test('the school: every boy has his turn, one at a time, and is smaller than his master', () => {
  const w = make(lot('forumtrajan')), g = w.groups.find((g) => g.does === 'school'), had = new Set()
  run(w, 200, () => { const up = g.places.map((_, i) => (i ? g.R.up(g, i) : 0)); assert.ok(up.filter((k) => k > 0).length < 2); up.forEach((k, i) => k > 0.9 && had.add(i)) })
  assert.equal(had.size, 5)
  for (const q of g.members.slice(1)) assert.ok(q.size < g.members[0].size * 0.9)
})
if (F.places.caesarforum) test('the Forum of Caesar: the coin is in his fingers, and the hands that close a bargain meet', () => {
  const { w, each } = swing('caesarforum', 120), gap = {}
  let off = 0
  each((q, o) => { const t = q.t % F.RING; if (q.place.does === 'changer' && ((t > 0.9 && t < 4.2) || (t > 6 && t < 7.1))) { const p = q.place.R.coin(q, o); off = Math.max(off, far(handOf(o, 1, q.size), { ...p, y: p.y + 0.05 })) } })
  run(w, 60, () => { for (const g of w.groups) if (g.does === 'bargain' && g.q > 23 && g.q < 24.4) { const [a, b] = g.members.map((q) => handOf(w.poseOf(q), 1, q.size)); gap[g.places[0].id] = Math.max(gap[g.places[0].id] || 0, far(a, b)) } })
  console.log({ off, gap })
  assert.ok(off < 0.12, 'off the coin ' + off); assert.equal(Object.keys(gap).length, 3); assert.ok(Object.values(gap).every((d) => d < 0.25))
})
if (F.places.peace) test('the Forum of Peace: both hands on the hoe and on the jar', () => {
  const { each } = swing('peace', 120), off = { hoe: 0, waterbed: 0 }, held = { hoe: 0, waterbed: 0 }
  each((q, o) => {
    const k = q.place.does, R = q.place.R
    if (k === 'bedhoe') { const p = R.aim(q, { ...o }); off.hoe = Math.max(off.hoe, far(handOf(o, 1, q.size), p.top)); held.hoe++ }
    if (k === 'waterbed' && q.settled && q.blend >= 1) { const p = R.aim(q, o); held.waterbed++; for (const s of [1, -1]) off.waterbed = Math.max(off.waterbed, Math.abs(Math.hypot(handOf(o, s, q.size).x - p.x, handOf(o, s, q.size).z - p.z) - 0.17)) }
  })
  console.log(off, held)
  assert.ok(held.hoe && held.waterbed && off.hoe < 0.1 && off.waterbed < 0.1)
})
if (F.places.forumaugustus) test('the Forum of Augustus: the sheet goes from the scribe\'s hand into the other\'s', () => {
  const w = make(lot('forumaugustus')), g = w.groups.find((g) => g.does === 'petition'), R = g.R
  let gap = 9, seen = new Set()
  run(w, 60, () => { seen.add(R.sheet(g)); if (g.q > 18.4 && g.q < 18.8) { const [a, b] = g.members.map((q) => handOf(w.poseOf(q), 1, q.size)); gap = Math.min(gap, far(a, b)) } })
  console.log({ gap })
  assert.equal(seen.size, 3); assert.ok(gap < 0.15)
})
