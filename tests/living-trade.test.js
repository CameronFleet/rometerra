// The people of the ferry, the drill ground, the markets, the stables and the granaries (living-trade.js) and what Lucius does with them: at their work, hands on it, and nobody in anybody's way.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const F = await import('../src/activities/living-trade.js')
const { living } = await import('../src/activities/living.js')
const { ROUTINES, createRoutines, handOf } = await import('../src/people/routines.js')
const { walkable, nearest, sites } = await import('../src/city/world.js')
const { places } = await import('../src/game/registry.js')
const { spots } = await import('../src/landmarks/great.js')
const Q = await import('../src/quests/quest-cast.js')
const L = await import('../src/activities/lend-trade.js')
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
    for (const q of at) {
      assert.ok(q.near(q.u, q.v), q.id)
      const [x, z] = city(l, q.u, q.v), p = nearest({ x, z }), t = L.text, k = q.kind
      assert.ok(Math.hypot(p.x - x, p.z - z) < 1.7, q.id + ' too far from open ground')
      for (const r of l.list) assert.ok(Math.hypot(r.x - q.u, r.z - q.v) > 0.8, q.id + ' in ' + r.id)
      assert.ok(t[k] && t.done[k] && /^[A-Za-z ]{1,16}$/.test(t.halt[k]), k); assert.ok(L.lookFrom[k], k)
    }
  })
}
if (F.places.westferry) test('the ferry: the hands stay on the rope, the skiff only moves with them, and she comes in with Lucius too', () => {
  const l = lot('westferry'), w = make(l), g = w.groups[0], R = g.R, { SLIP } = F, seen = new Set()
  let off = 0, jump = 0, s = g.s
  const each = () => {
    seen.add(g.mode); jump = Math.max(jump, Math.abs(g.s - s)); s = g.s
    if (g.grip < 1) return
    const { a } = R.at(g)
    for (const q of g.members) { const o = w.poseOf(q); for (const k of [1, -1]) { const h = handOf(o, k, q.size); off = Math.max(off, Math.hypot(h.x - o.X - a - k * 0.13, h.y - SLIP.y - 0.05)) } }
  }
  run(w, 200, each)
  assert.deepEqual([...seen].sort(), ['down', 'haul', 'rest'])
  assert.ok(off < 0.16, 'a hand off the rope: ' + off); assert.ok(jump < 0.09, 'the skiff hops ' + jump)
  for (let i = 0; i < 12; i++) { R.join(g); let t = 0; while (!(g.mode === 'rest') && t < 40) run(w, 0.05, each), (t += 0.05); if (i) assert.ok(t < 40 && g.s > SLIP.far - SLIP.near - 0.05, 'never in: ' + g.s); R.quit(g); run(w, 5 * i, each) }
})

if (F.places.northtargets) test('the range: a javelin leaves the hand where it was, flies point first, and nobody is out there while Lucius throws', () => {
  const w = make(lot('northtargets')), g = w.groups[0], R = g.R
  const draw = () => { const out = []; for (const q of w.people) { w.poseOf(q); w.hold(q, (k, ...n) => { assert.ok(n.every(Number.isFinite), k); if (k === 'rangejavelin') out.push(n) }) } return out }
  run(w, 60, () => assert.equal(draw().length, 6, 'a javelin lost or doubled at ' + g.u))
  run(w, 40, () => { const o = w.people[0]; assert.ok(R.out(g) || o.z > F.RANGE.v - 0.4) })
  R.join(g); run(w, 10); assert.ok(!R.out(g), 'still out')
  run(w, 60, () => assert.ok(!R.out(g) && w.people.every((q) => q.z > 8), 'somebody walks forward'))
  R.quit(g); run(w, 10); assert.ok(R.out(g))
})
if (F.places.northmuster) test('the drill: two ranks, one line, two ranks again, and nobody through another', () => {
  const w = make(lot('northmuster')), g = w.groups[0], m = g.members.filter((q) => q.place.role === 'man')
  let least = 9, line = false
  run(w, 80, () => { for (const a of m) for (const b of m) if (a.i < b.i) least = Math.min(least, Math.hypot(a.x - b.x, a.z - b.z)); line ||= m.every((q) => Math.abs(q.z - m[0].z) < 0.02) })
  assert.ok(line, 'never one line'); assert.ok(least > 0.8, 'shoulder in shoulder: ' + least)
})

if (F.places.eastgranary) test('the granary: a sack goes in at the door and comes from the pile, nobody meets another on the ramp, and all wait below while Lucius carries', () => {
  const w = make(lot('eastgranary')), g = w.groups[0], R = g.R
  let least = 9, went = 0, was = null
  const each = () => { for (const a of g.ring) for (const b of g.ring) if (a.i < b.i) least = Math.min(least, Math.hypot(a.x - b.x, a.z - b.z)); const now = g.ring.filter((m) => m.at === 'in').length; if (now && !was) went++; was = now; w.props(g, (k, ...n) => assert.ok(n.every(Number.isFinite), k)) }
  run(w, 200, each); assert.ok(went > 8, 'only ' + went); assert.ok(least > 0.8, 'too close: ' + least)
  R.join(g); run(w, 40, each); assert.ok(!R.busy(g), 'one is on the ramp ' + g.ring.map((m) => [m.at, m.x])); R.quit(g)
  went = 0; run(w, 60, each); assert.ok(went, 'nobody works after he left')
})
