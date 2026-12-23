// The gardens (gardens.js): laid out from their tables, walked into and out of, light enough, and nothing left of the old drawing on their lots.
import assert from 'node:assert/strict'
import test from 'node:test'
process.env.ROME_MAP = '2'
const { greats, without } = await import('../great.js'), { nearest, route, walkable, objects } = await import('../world.js'), { plan } = await import('../gardens-far.js'), { plan: green } = await import('../hills-far.js'), { publicFiles } = await import('../files.js')
const all = greats.filter((o) => o.kit), whole = (q) => ({ x: Math.round(q.x), z: Math.round(q.z) }), sum = (list, kit, level) => list.reduce((a, p) => a + kit[p.k][level][1] / 3, 0)
test('nine gardens stand on their lots, each in the place of the old drawing', () => {
  assert.deepEqual(all.map((o) => o.id).sort(), ['agrippina', 'domitia', 'hortipompey', 'lucullus', 'maecenas', 'pallas', 'sallust', 'westgardens', 'westvilla'])
  for (const o of all) assert.ok(objects.some((q) => q.landmark === o), `${o.id}: the old drawing still stands`)
})
test('he walks in at the gate, along every way and out again', () => {
  for (const o of all) {
    const start = nearest(whole(without(o, ...o.arrive)))
    for (const way of o.laid.ways) for (const q of way) {
      const p = without(o, ...q), e = nearest(whole(p))
      assert.ok(Math.hypot(e.x - p.x, e.z - p.z) < 2.6, `${o.id}: ${q} is shut`)
      assert.ok((e.x === start.x && e.z === start.z) || (route(start, e).length && route(e, start).length), `${o.id}: no way to ${q} and back`)
    }
  }
})
test('whoever was saved anywhere on a lot comes out on free ground, with a way to the gate', () => {
  for (const o of all) {
    const gate = nearest(whole(without(o, ...o.arrive)))
    for (let u = -o.plot[0]; u <= o.plot[0]; u += 6) for (let v = -o.plot[1]; v <= o.plot[1]; v += 6) {
      const e = nearest(whole(without(o, u, v)))
      assert.ok(walkable(e.x, e.z) && ((e.x === gate.x && e.z === gate.z) || route(e, gate).length), `${o.id}: shut in at ${u}, ${v}`)
    }
  }
})
test('light enough, and every piece and plant is in its kit', () => {
  for (const o of all) {
    for (const p of o.laid.pieces) assert.ok(plan[p.k], p.k)
    for (const p of o.laid.plants) assert.ok(green[p.k], p.k)
    assert.ok(sum(o.laid.pieces, plan, 'near') < 25000, `${o.id}: ${sum(o.laid.pieces, plan, 'near')} near`)
    assert.ok(sum(o.laid.pieces, plan, 'far') < 2500, `${o.id}: ${sum(o.laid.pieces, plan, 'far')} far`)
  }
})
test('what the browser needs is given out', () => { for (const k of ['gardens.js', 'garden-view.js', 'gardens-far.js', 'gardens-near.js', 'tools/street/plan/gardens.js', ...all.map((o) => `tools/street/plan/garden-${o.id}.js`)]) assert.ok(publicFiles.has(k), k) })
