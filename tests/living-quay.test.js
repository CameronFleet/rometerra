// The people of the Emporium and the mint (living-quay.js): at their work, hands on it, and nobody in anybody's way.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const lots = (await import('../src/activities/living.js')).living.filter((l) => ['emporium', 'moneta'].includes(l.id))
const { ROUTINES, createRoutines, handOf } = await import('../src/people/routines.js')
const { walkable, nearest } = await import('../src/city/world.js')
const Q = await import('../src/activities/living-quay.js')
const make = (l) => { const w = createRoutines(l.list, { ...l.ground(), reach: l.reach }); for (const q of w.people) q.size *= 0.93; return w }
const run = (w, seconds, each, him) => { for (let t = 0; t < seconds; t += 0.05) w.step(0.05, { him }), each?.(t) }
const city = (l, u, v) => [l.x + u * Math.cos(l.yaw) + v * Math.sin(l.yaw), l.z + v * Math.cos(l.yaw) - u * Math.sin(l.yaw)]
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

for (const l of lots) {
  test(l.id + ': everybody comes, stands on open ground and has a way', () => {
    const w = make(l)
    assert.equal(w.people.length, l.list.length)
    for (const q of w.places) { assert.ok(Object.hasOwn(ROUTINES, q.does)); assert.ok(walkable(...city(l, q.x, q.z).map(Math.round)) || q.stays, q.id + ' on closed ground'); for (const [x, z] of q.path || []) assert.ok(w.land.by(x, z), q.id + ' path') }
  })
  test(l.id + ': a quarter of an hour, nobody hops, sticks or walks through another', () => {
    const w = make(l), was = new Map(), stuck = new Map()
    let hop = 0, worst = 0, who = '', close = 0
    run(w, 900, () => {
      for (const q of w.people) {
        const o = w.poseOf(q), p = was.get(q); if (p && q.place.does !== 'sweep') hop = Math.max(hop, Math.hypot(o.X - p[0], o.Z - p[1])); was.set(q, [o.X, o.Z])
        const s = q.state === 'do' || q.speed ? 0 : (stuck.get(q) || 0) + 0.05; stuck.set(q, s); if (s > worst) (worst = s), (who = q.id)
      }
      for (const a of w.people) for (const b of w.people) if (a.i < b.i && Math.hypot(a.pose.X - b.pose.X, a.pose.Z - b.pose.Z) < 0.55) close++, (who = a.id + ' ' + b.id)
    })
    console.log(l.id, { hop: +hop.toFixed(3), worst: +worst.toFixed(1), close, who })
    assert.ok(hop < 0.2 && worst < 30 && !close, [hop, worst, close, who] + '')
  })
  test(l.id + ': no open ground is shut off', () => {
    const w = make(l), posts = w.people.filter((q) => q.place.stays).map((q) => city(l, q.x, q.z)), R = Math.ceil(l.reach + 6), [sx, sz] = l.id === 'emporium' ? [0, 0] : [7, 9]
    const free = (x, z) => Math.abs(x - l.x) <= R && Math.abs(z - l.z) <= R && walkable(x, z), clear = (x, z) => free(x, z) && !posts.some(([a, b]) => Math.hypot(a - x, b - z) < 0.6), gate = nearest({ x: city(l, sx, sz)[0], z: city(l, sx, sz)[1] })
    const fill = (ok) => { const list = [[gate.x, gate.z]], met = new Set([list[0] + '']); for (const [x, z] of list) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + a, z + b]; if (ok(...n) && !met.has(n + '')) met.add(n + ''), list.push(n) } return met }
    const before = fill(free), after = fill(clear)
    assert.ok(before.size > 200)
    assert.deepEqual([...before].filter((k) => !after.has(k) && clear(...k.split(',').map(Number))), [])
  })
}
test('the crane: hands on the bars and the jars, no jar jumps, and none is lost out in the open', () => {
  const w = make(lots.find((l) => l.id === 'emporium')), g = w.groups.find((g) => g.does === 'quay'), was = new Map(), off = {}
  let jump = 0
  run(w, 2 * Q.CYCLE, () => {
    const jars = []; g.members.forEach((q) => w.poseOf(q)); w.props(g, (kind, x, y, z) => { assert.ok([x, y, z].every(Number.isFinite), kind); if (kind === 'jar') jars.push({ x, y, z }) })
    const s = { ...Q.state(g.q) }
    for (const j of jars) { let d = 9; for (const p of was.get('jars') || []) d = Math.min(d, far(j, p)); if (was.size && d < 9) jump = Math.max(jump, s.part === 'load' ? 0 : d) }
    was.set('jars', jars)
    for (const q of g.members) {
      const o = q.pose, h = [handOf(o, 1, q.size), handOf(o, -1, q.size)]
      let d = 0
      if (q.place.role === 'turn') { const a = s.a + q.place.off; d = Math.max(...h.map((p) => Math.hypot(Math.abs((p.x - Q.QUAY.drum[0]) * Math.cos(a) - (p.z - Q.QUAY.drum[1]) * Math.sin(a)), p.y - Q.QUAY.bar))) }
      if (q.place.role === 'pass') { const k = s.u / Q.PASS - q.place.n, n = Math.floor(k); if (k < 0 || k >= 2 * Q.JARS - 1 || n % 2 || k - n < 0.35 || (q.place.n === 3 && k - n > 0.8)) continue; const p = { ...Q.jarAt(n / 2, s.u) }; d = Math.max(...h.map((e) => Math.abs(Math.hypot(e.x - p.x, e.z - p.z) - 0.17))) }
      off[q.place.role] = Math.max(off[q.place.role] || 0, d)
    }
  })
  console.log({ jump: +jump.toFixed(2), off })
  assert.ok(jump < 0.25, 'a jar jumps ' + jump)
  for (const [k, d] of Object.entries(off)) assert.ok(d < 0.14, k + ' ' + d)
})
test('the mint: hands on hammer, punch and tongs; the second anvil waits for Lucius and strikes with him', () => {
  const w = make(lots.find((l) => l.id === 'moneta')), [a, b] = w.groups.filter((g) => g.does === 'mint')
  assert.ok(!a.free && b.free)
  const off = {}, look = () => { for (const g of [a, b]) { for (const q of g.members) w.poseOf(q); w.props(g, (kind, x, y, z) => {
    assert.ok([x, y, z].every(Number.isFinite), kind)
    const who = { hammer: ['strike', 1], punch: ['hold', 1], tongs: ['feed', 1] }[kind]; if (!who) return
    const q = g.members[g.places.findIndex((p) => p.role === who[0])], h = handOf(q.pose, who[1], q.size)
    off[kind] = Math.max(off[kind] || 0, far(h, { x, y, z })) }) } }
  run(w, 20, look)
  assert.equal(b.n, 0); assert.ok(a.n >= 3)
  b.guest = true; b.q = 0
  run(w, 3 * Q.ROUND + 0.2, look); assert.equal(b.n, 3)
  b.guest = false; run(w, 8, look); assert.equal(b.n, 4); run(w, 10); assert.equal(b.n, 4)
  console.log(off)
  assert.ok(off.hammer < 0.1 && off.tongs < 0.12 && off.punch < 0.25, JSON.stringify(off)) // (the punch is held half way up)
})
