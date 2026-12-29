// The people of the great houses, the Villa Publica and the gardens (living-homes.js) and what Lucius does with them (lend-homes.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const H = await import('../src/activities/living-homes.js')
const { living } = await import('../src/activities/living.js')
const { ROUTINES, createRoutines, handOf } = await import('../src/people/routines.js')
const { nearest, sites } = await import('../src/city/world.js')
const { places } = await import('../src/game/registry.js')
const { spots, great } = await import('../src/landmarks/great.js')
const Q = await import('../src/quests/quest-cast.js')
const L = await import('../src/activities/lend-homes.js')
const lot = (id) => living.find((l) => l.id === id)
const make = (l) => { const g = l.ground(), w = createRoutines(l.list, { reach: l.reach, ...g }); for (const q of w.people) q.size *= 0.93; return w }
const run = (w, seconds, each, him) => { for (let t = 0; t < seconds; t += 0.05) w.step(0.05, { him }), each?.(t) }
const city = (l, u, v) => [l.x + u * Math.cos(l.yaw) + v * Math.sin(l.yaw), l.z + v * Math.cos(l.yaw) - u * Math.sin(l.yaw)]
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
const QUESTS = [...Object.values(sites), ...Object.values(places), ...spots, ...Object.entries(Q.spots).flatMap(([k, s]) => Object.keys(s).map((c) => Q.castSpot(k, c)))].filter((s) => s?.x != null)
const KEEP = 1.2 // metres round a quest's spot

for (const id of Object.keys(H.places)) {
  const l = lot(id)
  test(id + ': everybody comes, on a floor he can stand on, clear of the quests and of who stands there already', () => {
    const w = make(l), g = l.ground()
    assert.equal(w.people.length, l.list.length)
    for (const q of w.places) {
      assert.ok(Object.hasOwn(ROUTINES, q.does)); assert.ok(q.stays || g.open(q.x, q.z), q.id + ' on closed ground')
      for (const [x, z] of q.path || []) assert.ok(w.land.by(x, z, 0.8), q.id + ' path ' + x + ',' + z)
      for (const [x, z] of [[q.x, q.z], ...(q.path || [])]) {
        const [X, Z] = city(l, x, z)
        for (const s of QUESTS) assert.ok(Math.hypot(s.x - X, s.z - Z) > KEEP, q.id + ' stands at ' + (s.name || s.site))
        for (const [u, v] of great[id].people || []) assert.ok(Math.hypot(u - x, v - z) > 1, q.id + ' stands in who is there: ' + [u, v])
      }
    }
  })
  test(id + ': ten minutes, nobody hops, sticks or stands in another', () => {
    const w = make(l), was = new Map(), stuck = new Map(), went = new Map()
    let hop = 0, worst = 0, who = '', close = 0
    run(w, 600, () => {
      for (const q of w.people) {
        const o = w.poseOf(q), p = was.get(q); for (const k in o) assert.ok(Number.isFinite(o[k]), q.id + ' ' + k)
        if (p && q.place.does !== 'sweep') { const d = Math.hypot(o.X - p[0], o.y - p[2], o.Z - p[1]); if (d > hop) (hop = d), (who = q.id); went.set(q, (went.get(q) || 0) + d) } was.set(q, [o.X, o.Z, o.y])
        const s = q.state === 'do' || q.speed ? 0 : (stuck.get(q) || 0) + 0.05; stuck.set(q, s); if (s > worst) (worst = s)
      }
      for (const a of w.people) for (const b of w.people) if (a.i < b.i && Math.hypot(a.pose.X - b.pose.X, a.pose.Z - b.pose.Z) < 0.55) close++, (who = a.id + ' ' + b.id)
    })
    for (const q of w.people) if (q.place.path && q.place.does !== 'sweep') assert.ok(went.get(q) > 60, q.id + ' hardly walks: ' + went.get(q))
    console.log(id, { hop: +hop.toFixed(3), worst: +worst.toFixed(1), close, who })
    assert.ok(hop < 0.2 && worst < 30 && !close, [hop, worst, close, who] + '')
  })
  const at = L.stations.filter((q) => q.lot === id)
  if (at.length) test(id + ': Lucius gets to what he can do, and off again', () => {
    for (const q of at) {
      assert.ok(q.near(q.u, q.v), q.id)
      const [x, z] = city(l, q.u, q.v), p = nearest({ x, z }), t = L.text, k = q.kind
      assert.ok(Math.hypot(p.x - x, p.z - z) < 1.3, q.id + ' too far from open ground')
      for (const r of l.list) assert.ok(Math.hypot(r.x - q.u, r.z - q.v) > 0.95, q.id + ' in ' + r.id)
      for (const [u, v] of great[id].people || []) assert.ok(Math.hypot(u - q.u, v - q.v) > 0.9, q.id)
      assert.ok(t[k] && t.done[k] && /^[A-Za-z ]{1,13}$/.test(t.halt[k]), k); assert.ok(L.lookFrom[k], k)
    }
  })
}
// A baked piece with its corners, as great-view.js unpacks it.
async function baked(file) {
  const t = await readFile(new URL('../models/' + file, import.meta.url), 'utf8'), a = t.indexOf('let parts = ') + 12, [m] = JSON.parse(t.slice(a, t.indexOf('\n', a))), b = Buffer.from(m.data, 'base64'), n = m.corners, pos = new Int16Array(n * 4), index = new Uint16Array(m.count)
  let o = 0
  for (let k = 0; k < 3; k++, o += 2 * n) for (let i = 0, v = 0; i < n; i++) pos[i * 4 + k] = v += b[o + i] | (b[o + n + i] << 8)
  o += 4 * n
  for (let i = 0, top = -1; i < m.count; i++) { let back = 0, shift = 0, c; do { c = b[o++]; back |= (c & 127) << shift; shift += 7 } while (c & 128); const v = top + 1 - back; if (v > top) top = v; index[i] = v }
  const left = () => { const out = []; for (let i = 0; i < m.count; i += 3) if (index[i] !== index[i + 1]) out.push([0, 1, 2].map((k) => { const j = index[i + k] * 4; return [pos[j] * m.unit + m.mid[0], pos[j + 1] * m.unit + m.mid[1], pos[j + 2] * m.unit + m.mid[2]] })); return out }
  return { m, pos, index, left }
}
if (H.places.villa) test('the Villa Publica: the four still figures are out of the piece, the table and its books are not', async () => {
  const p = await baked('great-villa-people.js'), before = p.left().length, n = great.villa.carve('people', p.m, p.pos, p.index), left = p.left()
  console.log({ before, n, left: left.length, high: Math.max(...left.flat().map((q) => q[1])) })
  assert.ok(n > 200 && left.length > 30)
  assert.ok(Math.max(...left.flat().map((q) => q[1])) < 1.35, 'something is left standing')
  assert.equal(great.villa.carve('house', p.m, p.pos, p.index), 0)
})
if (H.places.villa) test('the Villa Publica: each comes to the clerk in his turn, his hand goes up, and Lucius gets his own turn', () => {
  const w = make(lot('villa')), g = w.groups.find((g) => g.does === 'enlist'), seen = new Set(), clerk = w.people.find((q) => q.place.does === 'enrol')
  let high = 0, writes = 0, off = 0
  run(w, 200, () => { for (const q of w.people) w.poseOf(q); const m = g.ring.find((m) => m.at); if (!m) return; seen.add(m.id); high = Math.max(high, handOf(m.pose, 1, m.size).y); const a = clerk.place.R.aim(clerk, clerk.pose); if (a.k > 0.98) writes++, (off = Math.max(off, far(handOf(clerk.pose, 1, clerk.size), a.p))) })
  console.log({ seen: seen.size, high, writes, off })
  assert.equal(seen.size, 6); assert.ok(high > 1.6 && writes > 100 && off < 0.07)
  const me = g.R.join(g); let waited = 0
  run(w, 90, () => { if (!me.turn) waited += 0.05 })
  assert.ok(me.turn && waited < 45, 'he waits ' + waited); me.done = true; run(w, 1); assert.ok(!g.guest && me.over)
})
