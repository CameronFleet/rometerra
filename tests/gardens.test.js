// The gardens (gardens.js): laid out from their tables, walked into and out of, light enough, and nothing left of the old drawing on their lots.
import assert from 'node:assert/strict'
import test from 'node:test'
process.env.ROME_MAP = '2'
const { greats, without } = await import('../src/landmarks/great.js'), { nearest, route, walkable, objects, sites, streetLines } = await import('../src/city/world.js'), { plan } = await import('../models/gardens-far.js'), { plan: green } = await import('../models/hills-far.js'), { publicFiles } = await import('../files.js'), { nameOf } = await import('../src/map/atlas-names.js')
const all = greats.filter((o) => o.kit), whole = (q) => ({ x: Math.round(q.x), z: Math.round(q.z) }), sum = (list, kit, level) => list.reduce((a, p) => a + kit[p.k][level][1] / 3, 0)
test('the gardens that are switched on stand on their lots, each in the place of the old drawing', () => {
  assert.ok(all.every((o) => ['agrippina', 'domitia', 'hortipompey', 'lucullus', 'maecenas', 'pallas', 'sallust', 'westgardens', 'westvilla'].includes(o.id)))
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
test('a footpath leads from the street to a gate of every garden, over open ground', () => {
  for (const o of all) {
    assert.ok(o.laid.paths.length, `${o.id}: no path`)
    for (const l of o.laid.paths) l.slice(1).forEach((q, i) => { const n = Math.ceil(Math.hypot(q[0] - l[i][0], q[1] - l[i][1])); for (let k = 0; k <= n; k++) { const p = whole(without(o, l[i][0] + ((q[0] - l[i][0]) * k) / n, l[i][1] + ((q[1] - l[i][1]) * k) / n)), e = nearest(p); assert.ok(Math.hypot(e.x - p.x, e.z - p.z) <= 1.5, `${o.id}: the path is shut at ${p.x}, ${p.z}`) } })
    const s = streetLines.nearestPoint(...Object.values(whole(without(o, ...o.laid.paths[0].at(-1)))), 4)
    assert.ok(s && s.d < 1.5, `${o.id}: the path ends off the street`)
  }
})
test('its name is the same at the gate and on the map', () => { for (const o of all) assert.equal(nameOf(o.id, sites[o.id].name), sites[o.id].name) })
test('light enough, and every piece and plant is in its kit', () => {
  for (const o of all) {
    for (const p of o.laid.pieces) assert.ok(plan[p.k], p.k)
    for (const p of o.laid.plants) assert.ok(green[p.k], p.k)
    assert.ok(sum(o.laid.pieces, plan, 'near') < 25000, `${o.id}: ${sum(o.laid.pieces, plan, 'near')} near`)
    assert.ok(sum(o.laid.pieces, plan, 'far') < 2500, `${o.id}: ${sum(o.laid.pieces, plan, 'far')} far`)
  }
})
test('what the browser needs is given out', () => { for (const k of ['gardens.js', 'garden-paths.js', 'garden-view.js', 'gardens-far.js', 'gardens-near.js', 'tools/street/plan/gardens.js', ...all.map((o) => `tools/street/plan/garden-${o.id}.js`)]) assert.ok(publicFiles.has(k), k) })
