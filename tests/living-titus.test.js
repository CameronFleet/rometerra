// The people before the Baths of Titus. (Lucius's game of ball there: lend.test.js, with what he does elsewhere.)
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, without } = await import('../src/landmarks/great.js')
const { living } = await import('../src/activities/living.js')
const { ROUTINES, createRoutines } = await import('../src/people/routines.js')
const { walkable, nearest } = await import('../src/city/world.js')
const run = (w, seconds, each, dt = 1 / 20) => { for (let t = 0; t < seconds; t += dt) w.step(dt), each?.(t) }
const titus = living.find((l) => l.id === 'tituspool'), T = great.tituspool
test('Titus: where they are, everybody has work, and Lucius can still go up the stair and back', () => {
  assert.deepEqual([titus.x, titus.z, titus.yaw, titus.base], [T.x, T.z, T.yaw, T.base])
  const g = titus.ground(), w = createRoutines(titus.list, { ...g, reach: titus.reach, seed: 1 }), bad = []
  assert.equal(w.people.length, titus.list.length)
  for (const q of titus.list) { assert.ok(Object.hasOwn(ROUTINES, q.does), q.does); for (const [x, z] of q.path || []) if (!w.land.by(x, z)) bad.push(q.id + ' path ' + [x, z]); if (Math.abs(q.x) > 7.05 && Math.abs(q.x) < 8.9 && q.z < 36.8) bad.push(q.id + ' in the wall of the stair') }
  assert.deepEqual(bad, [])
  const was = new Map(); let hop = 0, worst = 0, who = ''; const stuck = new Map()
  run(w, 600, () => { for (const q of w.people) { const p = was.get(q); if (p) hop = Math.max(hop, Math.hypot(q.x - p[0], q.z - p[1])); was.set(q, [q.x, q.z]); w.poseOf(q); const s = q.state === 'do' || q.speed ? 0 : (stuck.get(q) || 0) + 1 / 20; stuck.set(q, s); if (s > worst) (worst = s), (who = q.id) } for (const g of w.groups) w.props(g, (k, ...n) => assert.ok(n.every((v) => v === undefined || Number.isFinite(v)), k)) })
  assert.ok(hop < 0.35 && worst < 30, `${hop} ${who} ${worst}`)
  const posts = titus.list.filter((q) => q.stays && q.does !== 'toss').map((q) => without(T, q.x, q.z)), a = nearest(without(T, 0, 42)), b = nearest(without(T, -2, 32))
  const free = (x, z) => walkable(x, z) && !posts.some((m) => Math.hypot(m.x - x, m.z - z) < 0.6), met = new Set([a.x + ',' + a.z]), list = [a]
  for (const { x, z } of list) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = x + i + ',' + (z + j); if (Math.hypot(x + i - T.x, z + j - T.z) < 60 && free(x + i, z + j) && !met.has(k)) met.add(k), list.push({ x: x + i, z: z + j }) }
  assert.ok(met.has(b.x + ',' + b.z), 'the stair is shut')
})
test('Titus: the ball goes round, to Lucius too while he is in the game, and on without him', () => {
  const g0 = titus.ground(), w = createRoutines(titus.list, { ...g0, reach: titus.reach, seed: 1 }), g = w.groups.find((g) => g.does === 'toss'), at = new Set(); let last = null, jump = 0
  const put = (k, x, y, z) => { if (last) jump = Math.max(jump, Math.hypot(x - last[0], y - last[1], z - last[2])); last = [x, y, z] }
  const go = (s) => run(w, s, () => { for (const q of w.people) w.poseOf(q); w.props(g, put); at.add(g.to) }, 1 / 60)
  go(20); assert.deepEqual([...at].sort(), [0, 1, 2]); assert.ok(jump < 0.35, 'the ball jumps ' + jump)
  const me = g.R.join(g, { x: -11.4, y: 1.2, z: 43 }); me.on = true; Object.assign(me.catch, { x: -11.4, y: -0.6, z: 42.5 }); at.clear(); go(20)
  assert.ok(at.has(3)); while (g.to !== 3) go(0.1)
  g.R.quit(g); at.clear(); go(20); assert.ok(!at.has(3))
})
