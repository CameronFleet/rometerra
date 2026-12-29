// The plan of Ostia (ostia.js), without its art: every street and named place can be walked to, nothing stands in the
// way or on something else, and what the art draws has the size the plan gives it.
import test from 'node:test'
import assert from 'node:assert/strict'
import { regions, regionWalkable, regionNearest } from '../src/map/regions.js'
import { route } from '../src/city/world.js'
import { CX, STREETS, BUILDINGS, PROPS, SHIPS, PLACES, SOLIDS, FOLK, FENCES, WALL, blocked, shore } from '../src/ostia/ostia.js'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { assemble, BAKED } from '../src/ostia/ostia-mesh.js'
import { publicFiles } from '../files.js'
const { ostia } = regions
const open = (x, z) => regionWalkable(ostia, Math.round(x), Math.round(z))
const file = readFileSync(new URL('../ostia-town.json', import.meta.url), 'utf8'),
  town = JSON.parse(file)
const { models, pos, index } = assemble(town)

test('the models are the ones this build names, and are what the bake wrote', () => {
  assert.equal(town.v, BAKED)
  const { v, ...rest } = town
  assert.equal(createHash('sha256').update(JSON.stringify(rest)).digest('hex').slice(0, 10), v)
})
test('every street is open from end to end and can be reached', () => {
  for (const q of STREETS) {
    for (const [x, z] of [q.at[0], q.at.at(-1)]) assert.ok(route(ostia.arrival, { x: Math.round(CX + x), z: Math.round(z) }), q.name + ' can be reached')
    for (let i = 0; i < q.at.length - 1; i++) {
      const [ax, az] = q.at[i], [bx, bz] = q.at[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az))
      for (let j = 0; j <= n; j++) {
        const x = CX + ax + ((bx - ax) * j) / n, z = az + ((bz - az) * j) / n
        if (x < ostia.bounds[1] && z < ostia.bounds[3]) assert.ok(open(x, z), q.name + ' at ' + [x - CX, z].map(Math.round))
      }
    }
  }
})
test('every street leads somewhere: to another street, a gate, the quay or the edge of the map', () => {
  const near = (q, x, z) => q.at.slice(1).some(([bx, bz], i) => {
    const [ax, az] = q.at[i], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)))
    return Math.hypot(x - ax - ux * t, z - az - uz * t) < q.w / 2 + 2.5
  })
  for (const q of STREETS)
    for (const [x, z] of [q.at[0], q.at.at(-1)])
      assert.ok(STREETS.some((o) => o !== q && near(o, x, z)) || CX + x > ostia.bounds[1] - 3 || z > ostia.bounds[3] - 3 || shore(x, z) < 16, q.name + ' ends at ' + [x, z])
})
test('the places of the quests stand on open ground with room round them', () => {
  // The known way in to the four temples: from the main street, between the shops.
  for (let z = -4; z > -36; z--) assert.ok(open(CX + 91, z), 'the way to the four temples is open at ' + z)
  const seen = new Set()
  for (const [id, q] of Object.entries(PLACES)) {
    assert.ok(open(q.x, q.z), id)
    assert.ok(route(ostia.arrival, { x: Math.round(q.x), z: Math.round(q.z) }), id + ' can be reached')
    for (let a = 0; a < 12; a++) for (const r of [q.r * 0.5, q.r]) assert.ok(!blocked(q.x + Math.cos(a / 2) * r, q.z + Math.sin(a / 2) * r, 0.2) && shore(q.x - CX + Math.cos(a / 2) * r, q.z + Math.sin(a / 2) * r) > 0, id + ' has ' + q.r + ' m of room')
    assert.ok(!seen.has(q.name), 'two places called ' + q.name)
    seen.add(q.name)
  }
})
const corners = (o, pad = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
  const a = (u * (o.w - pad)) / 2, b = (v * (o.d - pad)) / 2
  return [o.x + a * o.c + b * o.s, o.z - a * o.s + b * o.c]
})
const clash = (a, b) => {
  const P = corners(a, 0.3), Q = corners(b, 0.3)
  for (const o of [a, b]) for (const [x, z] of [[o.c, -o.s], [o.s, o.c]]) {
    const p = P.map((v) => v[0] * x + v[1] * z), q = Q.map((v) => v[0] * x + v[1] * z)
    if (Math.max(...p) <= Math.min(...q) || Math.max(...q) <= Math.min(...p)) return false
  }
  return true
}
test('no building stands on another', () => {
  const list = BUILDINGS.filter((o) => !/^(wall|oldWall|oldWallLow|roundTower|squareTower|postern|quayGate|gateRoma|gateTown|oldGate)$/.test(o.k)).map((o) => ({ ...o, c: Math.cos(o.yaw), s: Math.sin(o.yaw) }))
  for (const [i, a] of list.entries()) for (const b of list.slice(i + 1)) assert.ok(!clash(a, b), a.k + ' and ' + b.k + ' at ' + [a.x - CX, a.z].map(Math.round))
})
test('nobody stands inside a wall, and nobody is shut in', () => {
  for (const q of FOLK.filter((q) => q.r)) {
    assert.ok(!SOLIDS.some((o) => !(o.x === q.x && o.z === q.z) && !o.r && Math.abs((q.x - o.x) * o.c - (q.z - o.z) * o.s) < o.w / 2 && Math.abs((q.x - o.x) * o.s + (q.z - o.z) * o.c) < o.d / 2), 'someone stands in something at ' + [q.x - CX, q.z])
    const n = regionNearest(ostia, q)
    assert.ok(Math.hypot(n.x - q.x, n.z - q.z) < 3, 'he can walk up to them')
  }
})
test('the town wall has no way through but its gates', () => {
  // From the square outside Porta Romana the forum is reached only through a gate.
  const inside = (x, z) => {
    let on = false
    const r = [...WALL.filter(Boolean), [-159, -140], [184, -140]]
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) on = !on
    return on
  }
  const gates = BUILDINGS.filter((o) => o.name)
  for (let z = -110; z < 130; z++) for (let x = -185; x < 195; x++)
    if (open(CX + x, z)) for (const [u, v] of [[1, 0], [0, 1]])
      if (open(CX + x + u, z + v) && inside(x, z) !== inside(x + u, z + v))
        assert.ok(gates.some((g) => Math.hypot(g.x - CX - x, g.z - z) < g.span / 2 + 3), 'a gap in the wall at ' + [x, z])
})
test('every thing of the plan has a model of its size, within the budget of triangles', () => {
  let far = 0
  for (const o of [...BUILDINGS, ...PROPS, ...SHIPS, ...FENCES.map(() => ({ k: 'fence' }))]) {
    const m = models[o.k]
    assert.ok(m, 'a model for ' + o.k)
    far += m.far[1] / 3
    // A solid prop is no wider than the ground it takes.
    if (Array.isArray(o.r) && !/^(crane|stocks|garden|oxcart|stall|ropewalk|handcart)/.test(o.k)) assert.ok(m.box[3] - m.box[0] < o.r[0] + 1.1 && m.box[5] - m.box[2] < o.r[1] + 1.1, o.k + ' is wider than its room')
  }
  assert.ok(far < 110000, 'the whole town seen from afar: ' + far)
  assert.ok((pos.length * 2 + (pos.length / 4) * 8 + index.length * 4) / 1048576 < 17, 'the shared arrays')
  assert.ok(publicFiles.has('ostia-town.json'))
  for (const f of ['ostia-view', 'ostia-mesh', 'ostia-ground', 'ostia-crowd', 'ostia-signs']) assert.ok(publicFiles.has(f + '.js'), f + '.js is served')
})
