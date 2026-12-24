// What people do in a building (routines.js), ten minutes of it, in the Baths of Caracalla as they stand.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { ROUTINES, createRoutines, handOf } = await import('../routines.js')
const { great } = await import('../great.js')
const { groundOf } = await import('../routines-lot.js')
const o = great.caracalla, G = groundOf(o)
const make = (list = o.places, more = {}) => createRoutines(list, { ...G, ...more })
// Is he inside something solid? (The plan's floor ends a step before a wall; this is the wall itself.)
const solid = ({ x, z, y }) => o.boxes.some(([a, b, w, d, from, to, turn = 0]) => { if (from > y + 1.4 || to < y + 0.5) return false; const u = x - a, v = z - b, c = Math.cos(turn), s = Math.sin(turn); return Math.abs(u * c - v * s) < w / 2 && Math.abs(u * s + v * c) < d / 2 })
const run = (w, seconds, each, dt = 1 / 20, about) => { for (let t = 0; t < seconds; t += dt) w.step(dt, about?.(t)), each?.(t) }

test('a routine nobody knows draws nobody, and a bad list is no error', () => {
  const w = make([{ id: 'a', does: 'caulk', x: 0, z: -30 }, { id: 'b', does: 'constructor', x: 0, z: -30 }, null, { id: 'c', does: 'sit' }, { id: 'd', does: 'ball', x: 1, z: -30 }, { id: 'e', does: 'sit', x: 0, z: -30, y: 1.8 }])
  assert.deepEqual(w.people.map((q) => q.id), ['e'])
  assert.equal(make(null).people.length, 0)
  run(w, 5)
})
test('every marked place of the baths is one that can be used', () => {
  const ids = new Set(o.places.map((q) => q.id))
  assert.equal(ids.size, o.places.length)
  const w = make()
  for (const q of w.places) {
    for (const id of [q.with || []].flat()) assert.ok(ids.has(id), q.id + ' with ' + id)
    if (!q.R.wet) assert.ok(q.door, q.id + ' has no way to it')
    if (q.out) assert.ok(G.open(...q.out), q.id + ' climbs out into a wall')
    for (const [x, z] of (!q.R.wet && q.path) || []) assert.ok(w.land.by(x, z), q.id + ' path ' + [x, z])
  }
  console.log(w.places.length, 'places,', w.people.length, 'people')
})
for (const seed of [1, 23]) test('ten minutes: nobody in a wall or in another, all get somewhere, nobody hops, seed ' + seed, () => { // (23: a jam in the corner by the pool)
  const w = make(o.places, { seed }), went = new Map(), was = new Map(), started = new Map(w.people.map((q) => [q, q.place]))
  let into = 0, seen = 0, bad = null, inWall = 0, hop = 0, stuck = new Map(), worst = 0
  run(w, 600, () => {
    const on = w.people.filter((q) => !q.place.R.wet || q.state === 'go')
    for (const q of w.people) {
      const p = was.get(q)
      if (p) hop = Math.max(hop, Math.hypot(q.x - p[0], q.z - p[1]))
      was.set(q, [q.x, q.z])
      if (q.state === 'go' && solid(q)) inWall++
      if (q.place !== started.get(q)) went.set(q, true)
      const s = q.state === 'do' || q.speed ? 0 : (stuck.get(q) || 0) + 1 / 20
      stuck.set(q, s)
      if (s > worst) (worst = s), (bad = q.id + ' ' + q.state)
    }
    for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) {
      const a = on[i], b = on[j]
      if (a.place.group && a.place.group === b.place.group) continue
      const d = Math.hypot(a.x - b.x, a.z - b.z)
      if (d < 3) seen++
      if (d < 0.5) into++
    }
  })
  console.log({ went: went.size, of: w.people.length, inWall, into, seen, share: +(into / seen).toFixed(4), hop: +hop.toFixed(3), worst: +worst.toFixed(1), bad })
  assert.ok(inWall === 0, 'in a wall ' + inWall)
  assert.ok(into / seen < 0.01, 'in each other ' + into + ' of ' + seen)
  assert.ok(hop < 0.35, 'a hop of ' + hop)
  assert.ok(worst < 30, bad)
  assert.ok(went.size > w.people.length * 0.25)
})
test('nobody walks on the water: past its edge he is down in it', () => {
  const w = make()
  let over = 0, seen = 0
  const since = new Map()
  run(w, 400, () => { for (const q of w.people) {
    const b = q.state === 'settle' ? q.goal.place : q.state === 'unsettle' ? q.was : null, wet = b?.R.wet && !w.land.at(q.x, q.z)
    since.set(q, wet ? (since.get(q) || 0) + 1 / 20 : 0)
    if (wet) { seen++; if (since.get(q) > 0.6 && q.y > b.y + 0.15) over++ }
  } })
  assert.ok(seen > 20, 'nobody went in or out')
  assert.equal(over, 0)
})
test('every pose is made of numbers, and no hand is an arm’s length out of its place', () => {
  const w = make()
  const things = new Set(), put = (kind, ...n) => { things.add(kind); for (const v of n) assert.ok(v === undefined || Number.isFinite(v), kind) }
  let k = 0
  run(w, 240, () => {
    if (k++ % 7) return
    for (const q of w.people) { const p = w.poseOf(q); for (const v of Object.values(p)) assert.ok(Number.isFinite(v), q.id); for (const s of [1, -1]) { const h = handOf(p, s, q.size); assert.ok(Math.hypot(h.x - p.X, h.y - p.y - 0.95, h.z - p.Z) < 1.9) } }
    for (const q of w.people) w.hold(q, put)
    for (const g of w.groups) w.props(g, put)
  })
  assert.deepEqual([...things].sort(), ['ball', 'board', 'broom', 'die', 'scraper', 'weight'])
})
test('they make room for Lucius, wherever he stands', () => {
  const w = make(), him = { x: 0, z: -30 }
  let close = 0, n = 0
  run(w, 300, (t) => { him.x = 12 * Math.sin(t / 40); for (const q of w.people) if (q.state === 'go') { n++; if (Math.hypot(q.x - him.x, q.z - him.z) < 0.6) close++ } }, 1 / 20, () => ({ him }))
  assert.ok(close / n < 0.005, close + ' of ' + n)
})
test('with less motion asked for, everybody holds still', () => {
  const w = make(), before = w.people.map((q) => JSON.stringify({ ...w.poseOf(q) }))
  for (let i = 0; i < 50; i++) w.step(0)
  assert.deepEqual(w.people.map((q) => JSON.stringify({ ...w.poseOf(q) })), before)
})
test('it costs next to nothing to work out', () => {
  const w = make()
  run(w, 60)
  const t = performance.now()
  let n = 0
  run(w, 120, () => { for (const q of w.people) w.poseOf(q); n++ }, 1 / 60)
  const ms = (performance.now() - t) / n
  console.log('a step and all poses:', ms.toFixed(3), 'ms')
  assert.ok(ms < 2)
})
void ROUTINES
