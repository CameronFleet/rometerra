import test from 'node:test'
import assert from 'node:assert/strict'
import { known } from './known-faults.js'
import { streets, roadEndContext } from '../src/city/world.js'
import { endStatus } from '../src/map/roadends.js'
import { viae, above } from '../src/map/viae.js'

// Round 3 (20 Dec, Cameron: "roads should NOT end abruptly"; a rounded cap in the grass is not a fix).
test('every street end leads somewhere: a junction, gate, bridge, building, named place or the map edge', () => {
  const dead = []
  for (const st of streets)
    for (const which of ['start', 'end'])
      if (endStatus(streets, st, which, roadEndContext) === 'dead')
        dead.push(st.key + ' ' + which + ' ' + (which === 'start' ? st.pts[0] : st.pts.at(-1)).map(Math.round))
  known('street-ends', dead)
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
  known('street-stubs', stubs)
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

// Every meeting of two streets (not one running along the other) is laid as one junction pad (junctions.js):
// one surface, the streets' own kerbs stopping at it and the pad's kerbs turning the corners.
test('every place where two streets cross or meet is inside a junction pad', async () => {
  const { padAt, junctions } = await import('../src/map/junctions.js')
  const loose = []
  for (const v of viae) {
    const L = v.drawn || v.segs
    for (const q of L)
      for (let t = 0; t <= q.l; t += 1) {
        const x = q.x + q.dx * t,
          z = q.z + q.dz * t
        for (const w of viae) {
          if (w === v) continue
          const s = (w.drawn || w.segs).find((r) => {
            const u = (x - r.x) * r.dx + (z - r.z) * r.dz
            return u >= 0 && u <= r.l && Math.abs((x - r.x) * -r.dz + (z - r.z) * r.dx) <= w.carriage / 2 + w.kerb
          })
          if (!s || Math.abs(s.dx * q.dx + s.dz * q.dz) > 0.97) continue
          if (!padAt(x, z, 0.5)) loose.push(v.key + ' / ' + w.key + ' at ' + [x, z].map(Math.round))
        }
      }
  }
  assert.ok(junctions.length > 20)
  assert.deepEqual([...new Set(loose)].slice(0, 10), [])
})

test('streets cross the river only on a bridge, and every bridge end meets a street', async () => {
  const { decks } = await import('../src/map/geography.js')
  const wetRuns = []
  for (const st of streets)
    for (let i = 1; i < st.pts.length; i++) {
      const [ax, az] = st.pts[i - 1],
        [bx, bz] = st.pts[i]
      const l = Math.hypot(bx - ax, bz - az)
      for (let t = 0; t <= l; t += 2)
        if (roadEndContext.wet(ax + ((bx - ax) * t) / l, az + ((bz - az) * t) / l)) {
          wetRuns.push(st.key)
          break
        }
    }
  known('street-in-river', wetRuns)
  const loose = []
  for (const d of decks)
    for (const s of [1, -1]) {
      const ex = d.x + (s * d.dx * d.length) / 2,
        ez = d.z + (s * d.dz * d.length) / 2
      const island = decks.some((o) => o !== d && [1, -1].some((k) => Math.hypot(o.x + (k * o.dx * o.length) / 2 - ex, o.z + (k * o.dz * o.length) / 2 - ez) < 3))
      if (island) continue
      const met = viae.some((v) => v.segs.some((q) => {
        const t = Math.max(0, Math.min(q.l, (ex - q.x) * q.dx + (ez - q.z) * q.dz))
        return Math.hypot(q.x + q.dx * t - ex, q.z + q.dz * t - ez) <= v.half + 2
      }))
      if (!met) loose.push([ex, ez].map(Math.round).join(','))
    }
  known('bridge-ends', loose)
})

test('arches straddle their street: centred on it, piers off every roadway, never on top of another arch', async () => {
  const { archSites } = await import('../art.js')
  const { roadwayAt } = await import('../src/map/viae.js')
  const list = [...archSites.values()].filter(Boolean)
  assert.ok(list.length > 15)
  const piers = []
  for (const a of list) {
    assert.ok(roadwayAt(a.x, a.z), 'arch at ' + [a.x, a.z].map(Math.round) + ' is on its street')
    const lx = Math.cos(a.yaw),
      lz = -Math.sin(a.yaw)
    for (const s of [-1, 1]) {
      const r = 3.3 * a.scale + 1.2 * a.scale
      if (roadwayAt(a.x + lx * s * r, a.z + lz * s * r)) piers.push([a.x, a.z].map(Math.round) + (s < 0 ? ' one pier' : ' other pier'))
    }
    for (const b of list) if (b !== a) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 3.3 * (a.scale + b.scale), 'arches apart')
  }
  known('arch-piers', piers)
})
