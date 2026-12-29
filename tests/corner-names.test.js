// The corner map's names: every spot tried is the one it always was, in the same order, without a list of them being kept.
import { test } from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
globalThis.document ??= { createElement: () => ({ getContext: () => ({ measureText: (s) => ({ width: s.length * 7 }) }) }) }
const { groups, freeSpot } = await import('../src/map/atlas-view.js')
test('a name tries the spots over its own ground from the middle outwards, 7 m by 4 m, and takes the first that is free', () => {
  const all = groups(), wide = all.filter((g) => g.spots.some((s) => s.about?.length > 40))
  assert.ok(all.length > 100 && wide.length > 30, all.length + ' names, ' + wide.length + ' with room')
  for (const g of all) {
    const tried = []
    assert.equal(freeSpot(g, (_, q) => (tried.push([q.x, q.z]), false)), undefined)
    const plain = g.spots.flatMap((s) => {
      if (!s.about) return [[s.x, s.z]]
      const x = Math.max(...s.about.filter((_, i) => i % 2 === 0)), z = Math.max(...s.about.filter((_, i) => i % 2)), spots = []
      for (let a = -x; a <= x; a += 7) for (let b = -z; b <= z; b += 4) spots.push([a, b])
      return spots.sort((i, j) => Math.hypot(...i) - Math.hypot(...j)).map(([a, b]) => [s.x + a, s.z + b])
    })
    assert.deepEqual(tried, plain, g.id)
    let n = 0
    const third = freeSpot(g, () => ++n === 3)
    if (plain.length > 2) assert.deepEqual([third.x, third.z], plain[2], g.id)
  }
  assert.ok(all.reduce((n, g) => n + g.spots.length, 0) < 1000)
})
