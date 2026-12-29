// The cattle market in the bigger city: the four-way arch, the great altar of Hercules and the market with the bronze bull. He goes
// through the arch both ways, up to the altar and all over the market, is never shut in, and an old save comes out on free ground.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, without, within, floorAt } = await import('../src/landmarks/great.js')
const { walkable, route, sites, venues } = await import('../src/city/world.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const all = ['mark48', 'maxima', 'southmarket'].map((id) => great[id])
const near = (o, u, v, r = 1.6) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const steps = (a, b) => { if (a && b && a.x === b.x && a.z === b.z) return 1; const q = a && b && route(a, b); return q?.length && q.at(-1).x === b.x && q.at(-1).z === b.z ? q.length : 0 }
const start = near(great.southmarket, 0, 15.5, 3)
const go = (o, u, v, r) => assert.ok(steps(start, near(o, u, v, r)), `${o.id} ${u},${v}`)
test('through the arch along the lane and across it, in a straight line', () => {
  const o = great.mark48
  for (const [a, b] of [[[0, 9], [0, -9]], [[9, 0], [-9, 0]]]) {
    go(o, ...a); go(o, ...b)
    const n = steps(near(o, ...a), near(o, ...b))
    assert.ok(n && n < 34, `${a} to ${b}: ${n} steps`)
  }
  go(o, 0, 0, 1)
})
test('round the altar, up its steps, and to where people are sent', () => {
  const o = great.maxima
  for (const [u, v] of [o.arrive, [0, -5.4], [6, 0], [-6, 0]]) go(o, u, v, 2)
  go(o, ...o.heart, 1.2)
  assert.ok(Math.abs(floorAt(o, ...o.heart) - 0.65) < 0.02)
})
test('the bull, the pens, the scales and the hall can be walked up to', () => {
  const o = great.southmarket
  for (const [u, v] of [o.arrive, o.venue, o.heart, [-3.6, 9.4], [-12, 0], [9.4, -7.4], [10.6, 7], [-18, 6], [21.8, 0]]) go(o, u, v)
})
test('the sites and meeting places are on free ground', () => {
  for (const id of ['maxima', 'southmarket']) for (const p of [sites[id], venues[id]]) {
    const [u, v] = within(great[id], p.x, p.z)
    go(great[id], u, v, 1.3)
  }
})
test('wherever he can stand on the lots he can get away again', () => {
  for (const o of all) {
    let n = 0
    for (let x = Math.floor(o.x - 24); x < o.x + 24; x++) for (let z = Math.floor(o.z - 24); z < o.z + 24; z++) {
      const [u, v] = within(o, x, z)
      if (Math.abs(u) > o.w / 2 || Math.abs(v) > o.d / 2 || !walkable(x, z)) continue
      n++; assert.ok(steps({ x, z }, start), `${o.id} ${u.toFixed(1)},${v.toFixed(1)}`)
    }
    if (process.env.SAY) console.log(o.id, 'open cells', n)
  }
})
test('a save made anywhere on the lots comes out on free ground close by', () => {
  for (const o of all) for (let u = -o.w / 2; u <= o.w / 2; u += 1.7) for (let v = -o.d / 2; v <= o.d / 2; v += 1.7) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 16, `${o.id} ${u},${v} -> ${back?.x},${back?.z}`)
    assert.ok(steps({ x: back.x, z: back.z }, start), `${o.id} ${u},${v} is shut in`)
  }
})
