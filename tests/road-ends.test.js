import test from 'node:test'
import assert from 'node:assert/strict'
import { streets, roadEndContext } from '../world.js'
import { endStatus } from '../roadends.js'
import { viae, above } from '../viae.js'

// Round 3 (20 Dec, Cameron: "roads should NOT end abruptly"; a rounded cap in the grass is not a fix).
test('every street end leads somewhere: a junction, gate, bridge, building, named place or the map edge', () => {
  const dead = []
  for (const st of streets)
    for (const which of ['start', 'end'])
      if (endStatus(streets, st, which, roadEndContext) === 'dead')
        dead.push(st.key + ' ' + which + ' ' + (which === 'start' ? st.pts[0] : st.pts.at(-1)).map(Math.round))
  assert.deepEqual(dead, [])
})

const along = (v, s) => {
  let acc = 0
  for (const q of v.segs) {
    if (s <= acc + q.l) return [q.x + q.dx * (s - acc), q.z + q.dz * (s - acc)]
    acc += q.l
  }
  return [v.segs.at(-1).X, v.segs.at(-1).Z]
}
const inRoad = (w, x, z, pad = 0) =>
  w.segs.some((q) => {
    const t = (x - q.x) * q.dx + (z - q.z) * q.dz
    return t >= -pad && t <= q.l + pad && Math.abs((x - q.x) * -q.dz + (z - q.z) * q.dx) <= w.carriage / 2 + w.kerb + pad
  })
test('no street runs on past a junction in a stub (a T meets, it does not overshoot)', () => {
  const stubs = []
  for (const v of viae)
    for (const which of ['start', 'end']) {
      const [x, z] = along(v, which === 'end' ? v.len : 0)
      // An end whose roadway meets another street is a junction, not a stub.
      if (viae.some((w) => w !== v && inRoad(w, x, z, v.carriage / 2 + v.kerb))) continue
      for (let s = 3; s <= Math.min(30, v.len - 5); s++) {
        const [px, pz] = along(v, which === 'end' ? v.len - s : s)
        const w = viae.find((w) => w !== v && inRoad(w, px, pz))
        if (w) {
          stubs.push(v.key + ' ' + which + ' runs ' + s + ' m past ' + w.key)
          break
        }
      }
    }
  assert.deepEqual(stubs, [])
})

test('where two streets overlap, exactly one is laid on top (one surface, no doubled slabs)', () => {
  let meets = 0
  for (const v of viae)
    for (let s = 0; s <= v.len; s += 1) {
      const [x, z] = along(v, s)
      const here = viae.filter((w) => inRoad(w, x, z))
      if (here.length < 2) continue
      meets++
      const top = here.filter((w) => !above(x, z, w))
      assert.equal(top.length, 1, here.map((w) => w.key).join(' / ') + ' at ' + [x, z].map(Math.round))
    }
  assert.ok(meets > 50, 'junctions sampled: ' + meets)
})
