// The houses with shops (houses.js, town-mesh.js): they fit their lots, no neighbours match, nothing is in anybody's way.
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { known } from './known-faults.js'
import { homes, bridges, models, covered, homeOf, words } from '../src/buildings/houses.js'
import { shops } from '../src/city/world.js'
import { toLocal } from '../src/city/streetplan.js'
import { plan, take } from '../models/houses-far.js'
import { take as takeNear } from '../models/houses-near.js'
import { room, VERSIONS } from '../src/buildings/town-mesh.js'

// (the lots, words, models and bridges of the smaller city; the bigger one's houses are drawn from its plan, house-kit.js)
test('every lot of the area has a house, and every house its trade, board and counter', smaller, () => {
  for (const q of shops) assert.equal(!!homeOf(q), covered(q.x, q.z))
  const trade = { PANIS: 'bread', OLEVM: 'oil', PISCES: 'fish', HERBAE: 'herbs', CAUPONA: 'tavern', INSVLA: 'insula', DOMVS: 'domus', AEDES: 'shrine' }
  for (const h of homes) {
    if (h.shop) assert.equal(h.trade, trade[h.shop.sign])
    assert.ok(words.includes(h.text))
    assert.ok(h.parts.every((p) => plan[p.k]), h.k)
  }
})
test('a house stays inside its lot, its front at the lot’s own edge', smaller, () => {
  for (const h of homes.filter((h) => h.shop)) {
    const m = plan[h.k]
    assert.ok(Math.max(-m.box[0], m.box[3]) * h.sx <= h.w / 2 + 0.15, h.k + ' is wider than its lot')
    assert.ok(m.d * h.sz <= h.d + 0.01, h.k + ' is deeper than its lot')
    assert.ok(h.front < h.d / 2 && h.front > h.d / 2 - 3)
    assert.ok(h.height > m.box[4] - 0.4, h.k + ': its roof would hide Lucius and not fade')
    for (const b of h.boxes) {
      const [u, v] = toLocal(h, b.x, b.z)
      assert.ok(Math.abs(u) + b.w / 2 <= h.w / 2 + 0.01 && Math.abs(v) + b.d / 2 <= h.d / 2 + 0.01, h.k + ' has a wall outside its lot')
    }
  }
})
test('no two houses close together are the same', () => {
  const same = []
  for (const [i, a] of homes.entries())
    for (const b of homes.slice(i + 1))
      if (Math.hypot(a.x - b.x, a.z - b.z) < 32 && a.k === b.k && a.wall === b.wall) same.push(`${a.k} twice at ${a.x},${a.z} and ${b.x},${b.z}`)
  known('same-houses', same)
})
test('bridges are high, and rest on two houses', smaller, () => {
  assert.ok(bridges.length > 4)
  for (const b of bridges) {
    assert.ok(b.long <= 11.5)
    for (const q of b.boxes) assert.ok(q.up > 4)
    for (const s of [-0.5, 0.5]) {
      const x = b.x + Math.cos(b.yaw) * b.long * s, z = b.z - Math.sin(b.yaw) * b.long * s
      const rests = homes.some((h) => h.boxes.some((q) => { const [u, v] = toLocal(q, x, z); return Math.abs(u) < q.w / 2 + 0.25 && Math.abs(v) < q.d / 2 + 0.25 }))
      assert.ok(rests, `a bridge ends in the air at ${x.toFixed(0)},${z.toFixed(0)}`)
    }
  }
})
test('the arrays: every version fills its own place, and the budget holds', smaller, () => {
  const kit = room(plan), far = take()
  kit.fill('far', far.far)
  kit.fill('mid', far.mid)
  kit.fill('near', takeNear())
  assert.ok((kit.pos.byteLength + kit.normal.byteLength + kit.tint.byteLength + kit.index.byteLength) / 1048576 < 12)
  let end = 0
  for (const v of VERSIONS)
    for (const m of Object.values(kit.models)) {
      assert.equal(m[v][0], end)
      end += m[v][1]
      for (let i = m[v][0]; i < end; i++) {
        const p = kit.index[i] * 4
        for (let k = 0; k < 3; k++) assert.ok(kit.pos[p + k] * m.u >= m.box[k] - 0.02 && kit.pos[p + k] * m.u <= m.box[3 + k] + 0.02)
      }
    }
  assert.equal(take(), null)
  for (const k in models) assert.ok(kit.models[k].near[1] / 3 < 11000 && kit.models[k].mid[1] / 3 <= 1300 && kit.models[k].far[1] / 3 <= 205, k)
})
