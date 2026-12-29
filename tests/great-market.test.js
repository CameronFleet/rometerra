// The three temples at the vegetable market in the bigger city: he gets round each of them, everybody stands on free ground, the
// steps are walked or shut but never a trap, and nobody who saved on the old plots is left standing in a wall. All of it in the
// buildings' own metres, so that it holds wherever the plan sets them down.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, without, floorAt } = await import('../src/landmarks/great.js')
const { walkable, route } = await import('../src/city/world.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const all = ['janus', 'juno', 'spes'].map((id) => great[id])
const near = (o, u, v, r = 1.6) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const steps = (a, b) => { const q = a && b && route(a, b); return q?.length && q.at(-1).x === b.x && q.at(-1).z === b.z ? q.length : 0 }
const start = near(great.juno, 0, 14, 3)
test('they stand in a row, side by side, and none in another', () => {
  for (const o of all) for (const p of all) if (o !== p) {
    const u = (p.x - o.x) * o.c - (p.z - o.z) * o.s, v = (p.x - o.x) * o.s + (p.z - o.z) * o.c
    assert.ok(Math.abs(u) > (o.w + p.w) / 2 || Math.abs(v) > (o.d + p.d) / 2, `${o.id} in ${p.id}`)
  }
})
test('he comes to the front of each, and round it, and to everybody there', () => {
  for (const o of all) for (const [name, [u, v], r] of [['front', o.arrive], ['venue', o.venue, 2.5], ['left', [-o.w / 2 - 1.5, 0], 2], ['right', [o.w / 2 + 1.5, 0], 2], ['back', [0, -o.d / 2 - 1.5], 2], ...o.people.map((q) => ['somebody', q])])
    assert.ok(steps(start, near(o, u, v, r)), `${o.id}: ${name}`)
})
test('he climbs the steps of each and no farther, and can get down again', () => {
  for (const o of all) {
    let n = 0, up = 0
    for (let x = Math.floor(o.x - 13); x < o.x + 13; x++) for (let z = Math.floor(o.z - 13); z < o.z + 13; z++) {
      const u = (x - o.x) * o.c - (z - o.z) * o.s, v = (x - o.x) * o.s + (z - o.z) * o.c
      if (Math.abs(u) > o.w / 2 || Math.abs(v) > o.d / 2 || !walkable(x, z)) continue
      n++; const y = floorAt(o, u, v); if (y > 0.3) up++
      assert.ok(v > o.plan.measures.podium.front || y < 0.3, `${o.id}: in the porch at ${u.toFixed(1)},${v.toFixed(1)}`)
      assert.ok(steps({ x, z }, start), `${o.id} ${u.toFixed(1)},${v.toFixed(1)} at ${y}`)
    }
    assert.ok(up > 0, o.id + ': no way up the steps')
    if (process.env.SAY) console.log(o.id, 'open cells on the lot', n, 'of them up on the steps or porch', up)
  }
})
test('a save made anywhere on the lots comes out on free ground close by', () => {
  for (const o of all) for (let u = -o.w / 2; u <= o.w / 2; u += 1.7) for (let v = -o.d / 2; v <= o.d / 2; v += 1.7) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 16, `${o.id} ${u},${v} -> ${back?.x},${back?.z}`)
    assert.ok(steps({ x: back.x, z: back.z }, start), `${o.id} ${u},${v} is shut in`)
  }
})
