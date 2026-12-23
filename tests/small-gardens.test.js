// The small gardens (small-gardens.js) on open grass: light, clear of all he needs, open to walk through, and nobody shut in or cut off.
import assert from 'node:assert/strict'
import test from 'node:test'
process.env.ROME_MAP = '2'
await import('../yards.js')
const { walkable, sites, zones, nearest, route, shops } = await import('../world.js')
function flood() {
  const seen = new Set(['0,12']), todo = [[0, 12]]
  while (todo.length) { const [x, z] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = x + a + ',' + (z + b); if (!seen.has(k) && walkable(x + a, z + b)) seen.add(k), todo.push([x + a, z + b]) } }
  return seen
}
const before = flood(), { small, inSmall, smallCells } = await import('../small-gardens.js'), after = flood()
const { clearings } = await import('../clearings.js'), { shrines } = await import('../compita.js'), { plan } = await import('../gardens-far.js'), { fresh, restore } = await import('../game.js'), { publicFiles } = await import('../files.js')
const out = (o, u, v) => ({ x: o.x + u * o.c + v * o.s, z: o.z - u * o.s + v * o.c }), whole = (q) => ({ x: Math.round(q.x), z: Math.round(q.z) })
test('a few dozen at most, each light', () => {
  assert.ok(small.length >= 20 && small.length <= 36, small.length + '')
  for (const o of small) for (const [level, most] of [['near', 3000], ['far', 300]]) { const n = o.laid.pieces.reduce((a, p) => a + plan[p.k][level][1] / 3, 0); assert.ok(n < most, `${o.id}: ${n} ${level}`) }
})
test('nowhere is cut off, and places he is sent to stay clear', () => {
  const lost = [...before].filter((k) => !after.has(k) && !smallCells.has(k))
  assert.equal(lost.length, 0, lost.slice(0, 9).join(' '))
  for (const [x, z, r] of clearings) assert.ok(!inSmall(x, z, r), 'clearing ' + x + ',' + z)
  for (const s of shrines) assert.ok(!inSmall(s.at.x, s.at.z, 5), s.id)
  for (const q of [...zones, ...shops, ...Object.values(sites)]) assert.ok(!inSmall(q.x, q.z, 4), q.x + ',' + q.z)
})
test('he walks in and along every way', () => {
  for (const o of small) for (const way of o.laid.ways) for (const q of way) {
    const p = out(o, ...q), e = nearest(whole(p))
    assert.ok(Math.hypot(e.x - p.x, e.z - p.z) < 2.2 && after.has(e.x + ',' + e.z), `${o.id}: ${q}`)
  }
  const o = small[0], a = nearest(whole(out(o, 0, o.d / 2 + 4))), b = nearest(whole(out(o, ...o.laid.ways[0].at(-1))))
  assert.ok(route(a, b).length && route(b, a).length)
})
test('a save parked anywhere on a plot loads whole, moved a few steps at most', () => {
  for (const o of small) for (let u = -o.w / 2; u <= o.w / 2; u += 1.5) for (let v = -o.d / 2; v <= o.d / 2; v += 1.5) {
    const p = whole(out(o, u, v)), e = nearest(p)
    assert.ok(after.has(e.x + ',' + e.z) && Math.hypot(e.x - p.x, e.z - p.z) < 8, `${o.id}: ${u}, ${v}`)
    if (Math.abs(u) > 1 || Math.abs(v) > 1) continue // (one whole save for each plot: loading one is slow)
    const got = restore(JSON.stringify({ ...fresh(), ...p, gold: 1800 }), null)
    assert.ok(got && got.gold === 1800 && after.has(got.x + ',' + got.z) && Math.hypot(got.x - p.x, got.z - p.z) < 8, `${o.id}: ${u}, ${v} -> ${got?.x}, ${got?.z}`)
  }
})
test('what the browser needs is given out', () => { for (const k of ['small-gardens.js', ...['court', 'grove', 'walk', 'nook'].map((q) => `tools/street/plan/garden-small-${q}.js`)]) assert.ok(publicFiles.has(k), k) })
