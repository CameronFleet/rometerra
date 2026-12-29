// 22 Dec 2026: the sheds, gardens, carts and wells on the open ground (yards.js) never get in the way.
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { walkable, sites, zones, objects } from '../src/city/world.js'
import { arena } from '../src/arena/boss-data.js'
import { clearings } from '../src/city/clearings.js'
import { shrines } from '../src/city/compita.js'
import { fresh, restore } from '../src/game/game.js'
import { PLAN } from '../src/city/city-plan.js'
function flood() {
  const seen = new Set(['0,12'])
  let edge = [[0, 12]]
  while (edge.length) {
    const next = []
    for (const [x, z] of edge)
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = x + a + ',' + (z + b)
        if (!seen.has(k) && walkable(x + a, z + b)) seen.add(k), next.push([x + a, z + b])
      }
    edge = next
  }
  return seen
}
for (const f of ['src/city/marks', 'src/quests/quest-places', 'src/terrain/small-gardens']) await import(`../${f}.js`) // (what stands there before the yards, and blocks its own ground)
const before = flood()
const { yards, yardCells, paths } = await import('../src/buildings/yards.js')
test('nowhere is cut off by a yard', () => {
  const after = flood()
  const lost = [...before].filter((k) => !after.has(k) && !yardCells.has(k))
  assert.equal(lost.length, 0, lost.length + ' cells: ' + lost.slice(0, 12).join(' '))
})
test('quest places, shrines, shops and fighting grounds stay clear', () => {
  const near = (x, z, r) => yards.filter((y) => y.solid && Math.hypot(y.x - x, y.z - z) < r)
  for (const [x, z, r] of clearings) assert.equal(near(x, z, r).length, 0, x + ',' + z)
  for (const s of shrines) assert.equal(near(s.at.x, s.at.z, 5).length, 0, s.id)
  for (const z of zones) assert.equal(near(z.x, z.z, 20).length, 0)
  assert.equal(near(arena.x, arena.z, 24).length, 0, 'Cacus')
  for (const [k, s] of Object.entries(sites)) assert.equal(near(s.x, s.z, 4).length, 0, k)
  assert.ok(objects.length > 0)
})
test('the quarters that were lawn are lived in', () => {
  assert.ok(yards.length > 3000 && paths.length > 300)
  for (const kind of ['garden', 'shed', 'stall', 'cart', 'timber', 'line', 'well', 'jars', 'weeds']) assert.ok(yards.some((y) => y.kind === kind), kind)
  assert.ok(yards.filter((y) => Math.hypot(y.x + 90, y.z + 430) < 60).length > 12, 'Via Lata')
})
test('a save parked on any yard loads whole, moved a step or two', smaller, () => {
  const list = [...yardCells]
  for (let i = 0; i < list.length; i += 40) {
    const [x, z] = list[i].split(',').map(Number)
    const got = restore(JSON.stringify({ ...fresh(), x, z, gold: 1800 }), null)
    assert.ok(got && got.gold === 1800 && walkable(got.x, got.z) && Math.hypot(got.x - x, got.z - z) < 8, list[i])
  }
})
// 26 Dec 2026: the stalls and sheds drawn like the street's own.
test('a stall stands at a street by houses; what took the place of the others closes no new ground', { skip: !PLAN }, async () => {
  const { streetLines, wasStall } = await import('../src/city/world.js'), { emptied } = await import('../src/buildings/yards.js')
  const stalls = yards.filter((y) => y.kind === 'stall')
  assert.ok(stalls.length > 150)
  for (const y of stalls) assert.ok(streetLines.nearestPoint(y.x, y.z, 40).d <= 5, y.x + ',' + y.z)
  for (const y of yards) if (y.instead) assert.ok(y.kind === 'logs' ? y.solid : !y.solid, y.kind)
  for (const y of [...emptied, ...yards.filter((q) => q.instead && !q.solid)]) assert.ok(wasStall(Math.round(y.x), Math.round(y.z)) && walkable(Math.round(y.x), Math.round(y.z)), y.x + ',' + y.z)
})
test('every model is whole, keeps to its ground and stays small; its distant version is a few faces', async () => {
  const { VARIANTS, model } = await import('../src/buildings/yards-models.js')
  for (const [kind, list] of Object.entries(VARIANTS)) for (const v of list) {
    const near = model(kind, v).apart, far = model(kind, v, true).apart
    assert.ok(near.idx.length / 3 < 950 && far.idx.length / 3 < 25, kind + ' ' + v)
    for (const m of [near, far]) {
      assert.ok(m.at.every(Number.isFinite) && m.col.every((c) => c >= 0) && m.idx.every((i) => i < m.slot.length), kind + ' ' + v)
      for (let i = 0; i < m.at.length; i += 3) assert.ok(Math.abs(m.at[i]) < (kind === 'line' ? 2.8 : 2.05) && Math.abs(m.at[i + 2]) < 1.55 && m.at[i + 1] > -0.25 && m.at[i + 1] < 2.75, kind + ' ' + v + ' ' + m.at.slice(i, i + 3))
    }
  }
})
