// The people of the Curia and two theatres (living-halls.js) and what Lucius does with them: at their work, hands on it, and nobody in anybody's way.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
process.env.ROME_MAP = '2'
const F = await import('../src/activities/living-halls.js')
const { living } = await import('../src/activities/living.js')
const { ROUTINES, createRoutines, handOf } = await import('../src/people/routines.js')
const { walkable, nearest, sites } = await import('../src/city/world.js')
const { places } = await import('../src/game/registry.js')
const { spots, great } = await import('../src/landmarks/great.js')
const Q = await import('../src/quests/quest-cast.js')
const L = await import('../src/activities/lend-halls.js')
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
      if (k === 'sit') { assert.ok(L.lookFrom[id]); continue } // (its words: text-living.js)
      assert.ok(t[k] && t.done[k] && /^[A-Za-z ]{1,16}$/.test(t.halt[k]), k); assert.ok(L.lookFrom[k], k)
    }
  })
}
if (F.places.curia) test('the Curia: they rise, cross over and come back, never two in one lane, and the count waits for Lucius', () => {
  const l = lot('curia'), w = make(l), g = w.groups.find((g) => g.does === 'divide'), seen = new Set(), rounds = new Set()
  let over = 0, gap = 9
  run(w, 300, () => {
    seen.add(g.phase); rounds.add(g.n)
    for (const q of w.people) w.poseOf(q)
    if (g.phase === 'count') { const n = g.lanes.filter((m) => Math.sign(m.x) !== m.home).length; over = Math.max(over, n); assert.equal(n, g.lanes.filter((m) => m.goes).length); assert.ok(g.lanes.filter((m) => Math.sign(m.x) === g.side).length > 3) }
    for (const a of g.lanes) for (const b of g.lanes) if (a.i < b.i) gap = Math.min(gap, Math.hypot(a.x - b.x, a.z - b.z))
  })
  console.log('curia', { over, gap, rounds: rounds.size })
  assert.deepEqual([...seen].sort(), ['back', 'call', 'count', 'cross', 'talk']); assert.ok(over >= 3 && gap > 0.8 && rounds.size > 4)
  for (const wait of [0, 9, 20, 27, 36, 47]) { // whenever he joins
    const w = make(l), g = w.groups.find((g) => g.does === 'divide'); run(w, wait); g.R.join(g); g.ready = true
    let t = 0; while (g.phase !== 'count' && t < 60) w.step(0.05, {}), (t += 0.05)
    assert.ok(t < 32, wait + ': ' + t); run(w, 12); assert.equal(g.phase, 'count'); g.done = true; run(w, 0.2); assert.equal(g.phase, 'back')
  }
  const crowd = JSON.parse(readFileSync(new URL('../models/great-curia-crowd.js', import.meta.url), 'utf8').split('let all = ')[1].split('\n')[0]).people.map(([x, y, z]) => ({ x, y, z })), left = crowd.filter((p) => !great.curia.vacant(p))
  console.log('benches', crowd.length, 'left', left.length); assert.ok(left.length > crowd.length * 0.6)
  for (const q of l.list) for (const p of left) assert.ok(Math.hypot(q.x - p.x, q.z - p.z) > 0.6, q.id + ' in ' + JSON.stringify(p))
})
// The same unpacking as great-view.js, then what `carve` takes out: [how many triangles, of how many].
const carved = (id, name) => {
  const t = readFileSync(new URL(`../models/great-${id}-${name}.js`, import.meta.url), 'utf8'), a = t.indexOf('let parts = ') + 12, parts = JSON.parse(t.slice(a, t.indexOf('\n', a)))
  let n = 0, all = 0
  for (const m of parts) {
    const b = Buffer.from(m.data, 'base64'), c = m.corners, pos = new Int16Array(c * 4), index = new Uint16Array(m.count); let at = 0
    for (let k = 0; k < 3; k++, at += 2 * c) for (let i = 0, v = 0; i < c; i++) pos[i * 4 + k] = v += b[at + i] | (b[at + c + i] << 8)
    at += 4 * c
    for (let i = 0, top = -1; i < m.count; i++) { let back = 0, s = 0, q; do { q = b[at++]; back |= (q & 127) << s; s += 7 } while (q & 128); const v = top + 1 - back; if (v > top) top = v; index[i] = v }
    n += great[id].carve(name, m, pos, index); all += m.count / 3
  }
  return [n, all]
}
// They play in the time of those who sit there (SHOW), and wait for whoever stands in their way.
const waits = (id, does) => {
  const w = make(lot(id)), g = w.groups.find((g) => g.does === does), pose = () => w.people.forEach((q) => w.poseOf(q)); run(w, 5, pose)
  const q = g.members[0], him = { x: q.pose.X, z: q.pose.Z }; run(w, 2, pose, him); const t = g.t; run(w, 2, pose, him)
  assert.ok(g.t - t < 0.01, 'they play on through him'); run(w, 2, pose); assert.ok(g.t > t + 1)
  const sit = w.people.find((q) => q.place.does === 'sit'); assert.equal(sit.place.show, g)
}
if (F.places.marcellus) test('the Theatre of Marcellus: the comedy, and the still players are out of the stone', () => {
  waits('marcellus', 'comedy'); const [n, all] = carved('marcellus', 'show'); console.log('marcellus', n, all); assert.ok(n > 500 && n < 900)
})
if (F.places.theatre) test('the Theatre of Pompey: the rehearsal, the still players are out, and few look on', () => {
  waits('theatre', 'troupe'); const [n, all] = carved('theatre', 'seats'); console.log('theatre', n, all); assert.ok(n > 1600 && n < 2800)
  assert.ok(great.theatre.ordinary < 0.2 && great.theatre.vacant({ x: -50, y: 0.45, z: 3 }) && !great.theatre.vacant({ x: -66, y: 9, z: 20 }))
})
