// People in the streets round the player on the bigger map (crowd-pool.js): enough of them, and none who comes or goes in sight.
import test from 'node:test'
import assert from 'node:assert/strict'
import { crowdPool, POOL, START, GONE, poolSize } from '../src/people/crowd-pool.js'
let seed = 5
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
// Two main streets that cross, 600 m each, one of them with a stretch where nobody can stand.
const street = (dx, dz, cls = 'artery') => ({ cls, half: 5, segs: [{ x: 1000 - 300 * dx, z: 1000 - 300 * dz, dx, dz, l: 600 }] })
const open = (x) => !(x > 1100 && x < 1110)
const about = (pool, p, r) => pool.list.filter((q) => q.active && Math.hypot(q.px - p.x, q.pz - p.z) < r).length
test('people start out of sight, and go out of sight', () => {
  const pool = crowdPool({ viae: [street(1, 0), street(0, 1)], open, random }), p = { x: 1000, z: 1000 }
  pool.update(p, 0.05, { eye: { x: 1000, z: 1026 } })
  assert.ok(about(pool, p, START[1]) > 20, 'a street is full from the first')
  const was = new Map(pool.list.map((q) => [q, q.active]))
  let begun = 0, ended = 0
  for (let i = 0; i < 6000; i++) {
    p.x = 1000 + 150 * Math.sin(i / 500) // up and down the street at a run
    const eye = { x: p.x, z: p.z + 26 }
    pool.update(p, 0.05, { eye })
    for (const q of pool.list) {
      const d = Math.hypot(q.px - p.x, q.pz - p.z), seen = (q.px - eye.x) * (p.x - eye.x) + (q.pz - eye.z) * (p.z - eye.z) > 0
      if (q.active && !was.get(q)) (begun++, assert.ok(d >= START[0] - 0.5 && (!seen || d > START[1] - 3), 'began at ' + d))
      if (!q.active && was.get(q)) (ended++, assert.ok(d > GONE - 1, 'gone at ' + d))
      if (q.active) assert.ok(open(Math.round(q.px)), 'walked where nobody can')
      was.set(q, q.active)
    }
  }
  assert.ok(begun > 10 && ended > 10, begun + ' began, ' + ended + ' ended')
})
test('as many as the street should have, less who is there already; fewer in a quiet city', () => {
  const p = { x: 1000, z: 1000 }, after = (o) => { const pool = crowdPool({ viae: [street(1, 0)], open: () => true, random }); pool.update(p, 0.05, o); return pool.active }
  const all = after({})
  assert.ok(all > 25 && all <= POOL, all + ' out')
  assert.ok(Math.abs(after({ others: 20 }) - (all - 20)) <= 1)
  assert.ok(after({ density: 0.35 }) < all * 0.4)
  assert.equal(after({ others: 500 }), 0)
})
test('after a jump the whole street is full at once', () => {
  const pool = crowdPool({ viae: [street(1, 0), street(0, 1)], open: () => true, random })
  pool.update({ x: 1000, z: 760 }, 0.05)
  const p = { x: 1000, z: 1000 }
  pool.update(p, 0.05)
  assert.ok(about(pool, p, 40) > 12, about(pool, p, 40) + ' near him')
})
test('?pool= sets how many at most; 0 is none', () => {
  assert.deepEqual(['?map=2&pool=0', '?pool=48', '?pool=96', '?map=2', '?pool=x', '?pool=500'].map(poolSize), [0, 48, 96, POOL, POOL, POOL])
  const pool = crowdPool({ viae: [street(1, 0), street(0, 1)], open: () => true, size: 12, random })
  pool.update({ x: 1000, z: 1000 }, 0.05)
  assert.equal(pool.active, 12)
})
test('people stroll in a hall and stand at its posts, out of the same number, and never leave it', () => {
  const inside = (x, z) => Math.abs(x - 1000) < 20 && Math.abs(z - 1000) < 10
  const posts = [{ x: 1004, z: 1003, yaw: 1 }, { x: 990, z: 996, yaw: -2 }]
  const pool = crowdPool({ viae: [], open: () => false, squares: [{ x: 1000, z: 1000, r: 23, people: 10, open: inside, posts }], random })
  const p = { x: 1000, z: 1000 }
  for (let i = 0; i < 4000; i++) {
    pool.update(p, 0.05)
    for (const q of pool.list) if (q.active) assert.ok(Math.abs(q.px - 1000) < 20.6 && Math.abs(q.pz - 1000) < 10.6, q.px + ', ' + q.pz)
  }
  assert.equal(pool.active, 12)
  assert.equal(pool.list.filter((q) => q.active && q.at.post).length, new Set(pool.list.filter((q) => q.active && q.at.post).map((q) => q.at)).size)
  for (const q of pool.list) if (q.active && q.at.post) assert.ok(q.speed === 0 && Math.abs(q.yaw - q.at.yaw) < 0.1)
  pool.update({ x: 1400, z: 1000 }, 0.05)
  assert.equal(pool.active, 0)
  pool.update(p, 0.05)
  assert.equal(pool.active, 12, 'a post is free again when its man has gone')
})
test('from a crowded place to a square in one jump: the square is full, though the old place is still being counted', () => {
  const pool = crowdPool({ viae: [street(1, 0)], open: () => true, random })
  pool.update({ x: 1000, z: 760 }, 0.05, { others: 120 })
  const p = { x: 1000, z: 1000 }
  pool.update(p, 0.05, { others: 120 })
  assert.equal(pool.active, 0)
  pool.update(p, 0.05, { others: 0 })
  assert.ok(about(pool, p, 40) > 12, about(pool, p, 40) + ' near him')
})
test('a hall beside a street does not empty the street', () => {
  const hall = { x: 1030, z: 1000, r: 20, people: 30, open: (x, z) => Math.hypot(x - 1030, z - 1000) < 20 }
  const count = (squares) => {
    const pool = crowdPool({ viae: [street(1, 0)], open: () => true, squares, random })
    let n = 0
    for (let i = 0; i < 8000; i++) if (pool.update({ x: 1000, z: 1000 }, 0.05), i >= 4000) n += pool.list.filter((q) => q.active && !q.at.square).length
    return n / 4000
  }
  const alone = count([]), beside = count([hall])
  assert.ok(alone > 5 && Math.abs(beside - alone) < 1.5, `${alone.toFixed(1)} in the street alone, ${beside.toFixed(1)} beside the hall`)
})
test('at a gate many are about, and they go through it, from the road without to the street within', () => {
  const via = { key: 'out', cls: 'via', half: 5, segs: [{ x: 1000, z: 1000, dx: 1, dz: 0, l: 400 }] }, inner = { key: 'in', cls: 'via', half: 5, segs: [{ x: 600, z: 1000, dx: 1, dz: 0, l: 400 }] }
  const p = { x: 1000, z: 1010 }, make = (gates) => crowdPool({ viae: [via, inner], open: () => true, gates, random }), quiet = make([]), busy = make([{ x: 1000, z: 1000 }])
  quiet.update(p, 0.05), busy.update(p, 0.05)
  assert.ok(busy.active > quiet.active * 2, `${busy.active} at a gate, ${quiet.active} on the open road`)
  const from = new Map(busy.list.map((q) => [q, q.px]))
  let out = 0, back = 0
  for (let i = 0; i < 2400; i++) {
    busy.update(p, 0.05)
    for (const q of busy.list) {
      const was = from.get(q)
      if (q.active && Math.abs(q.px - was) < 1) was < 1000 && q.px >= 1000 ? out++ : was >= 1000 && q.px < 1000 && back++
      from.set(q, q.px)
    }
  }
  assert.ok(out > 5 && back > 5, `${out} went out, ${back} came in`)
})
