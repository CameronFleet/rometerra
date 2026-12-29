// The Roman Forum turned (city-turn.js, 22 Dec 2026): the bigger city only. One function turns every spot; saves turn along.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { LOTS } = await import('../models/map-1.js')
const { toLocal } = await import('../src/city/streetplan.js')
const { fresh, restore, replaceSave } = await import('../src/game/game.js')
const { saveFile, forward, back } = await import('../src/map/mapsave.js')
const { PLAN } = await import('../src/city/city-plan.js')
const { turned, turns, unturned, round, YAW } = await import('../src/city/city-turn.js')
const { elevation } = await import('../src/map/geography.js')
const world = await import('../src/city/world.js')
const { things, SIZE } = await import('../src/city/marks.js')
const { shrines, monuments } = await import('../src/landmarks/monuments.js')
await import('../quests/index.js')
const { places } = await import('../src/game/registry.js')
const { posts } = await import('../src/city/civic.js')
const { directory } = await import('../src/map/map.js').catch(() => ({}))
const { walkable, nearest, route, sites, shopAt } = world
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const open = (s) => restore(JSON.stringify(s), null)
const reaches = (q, to) => { const last = route(q, to).at(-1) || q; return far(last, to) < 0.1 }
// Outside every building on both maps, where only the turn counts.
const lots = LOTS.trim().split(/\s+/).map((s) => s.split(',')).map(([, x, z, w, d, yaw]) => ({ x: +x, z: +z, w: +w, d: +d, yaw: yaw / 1e4 }))
const inOld = (x, z) => lots.some((o) => { const [u, v] = toLocal(o, x, z); return Math.abs(u) < o.w / 2 + 1 && Math.abs(v) < o.d / 2 + 1 })
const clear = (x, z) => PLAN.landmarks.every((o) => far(o, { x, z }) > Math.hypot(o.w, o.d) / 2 + 3) && !shopAt({ x, z })

test('the turn is the plan’s own, there and back', () => {
  assert.ok(Math.abs(YAW + 0.36652) < 1e-4)
  for (const [x, z, X, Z] of [[14, -24, 26.67, -15.35], [10, 16.5, 8.42, 21.03], [-23.58, 47.72, -34.12, 38.14]]) {
    const [a, b] = turned(x, z)
    assert.ok(Math.hypot(a - X, b - Z) < 0.05, [a, b].join())
    assert.ok(Math.hypot(...unturned(a, b).map((n, i) => n - [x, z][i])) < 1e-9)
  }
  assert.deepEqual(turned(300, 300), [300, 300])
})
test('an old save parked in the Forum turns with it, and an older build finds it where it was', () => {
  let some = 0
  for (let x = -60; x <= 70; x += 7) for (let z = -38; z <= 60; z += 7) {
    const q = forward({ x, z }), X = x * 1.25, Z = z * 1.25
    assert.ok(walkable(q.x, q.z), [x, z].join())
    assert.ok(reaches({ x: 0, z: 3 }, q), [x, z].join())
    if (![-2, 2].every((d) => turns(X + d, Z + d) && turns(X + d, Z - d)) || inOld(x, z)) continue
    const [a, b] = round(X, Z)
    if (Math.abs(elevation(a, b) - elevation(X, Z)) > 2 || !clear(a, b) || !walkable(Math.round(a), Math.round(b))) continue
    some++
    assert.ok(far(q, { x: a, z: b }) < 2.5, [x, z, q.x, q.z, a, b].join())
    assert.ok(far(back(q), { x, z }) < 8, [x, z, back(q).x, back(q).z].join())
  }
  assert.ok(some > 15, String(some))
})
test('parked in the Senate house, the Aemilia, the baths and by the start: never stuck', () => {
  for (const [x, z] of [[0, -55], [0, -46], [3, -44], [40, -50], [32, -48], [50, -44], [85, 35], [85, 28], [85, 19], [0, 3], [-50, -17], [15, 30], [105, 217], [414, 45]]) {
    const q = forward({ x, z })
    assert.ok(walkable(q.x, q.z) && reaches(q, { x: 0, z: 3 }), [x, z, q.x, q.z].join())
  }
})
test('a trial save of this map from before the turn turns once, and only once', () => {
  const at = nearest({ x: 6, z: -8 }), was = back(at) // (any spot that both have)
  const old = { ...saveFile({ ...fresh(), x: at.x, z: at.z }) }
  assert.deepEqual(Object.keys(old.maps), ['rome3'])
  const again = open(old)
  assert.deepEqual([again.x, again.z], [at.x, at.z])
  const before = { ...old, maps: { rome2: { at: [14, -10, was.x, was.z] } }, x: was.x, z: was.z }, now = open(before)
  assert.ok(far(now, { x: turned(14, -10)[0], z: turned(14, -10)[1] }) < 3, [now.x, now.z].join())
  const kept = open(JSON.parse(JSON.stringify(saveFile(now))))
  assert.deepEqual([kept.x, kept.z], [now.x, now.z])
})
test('turned exactly once, through reloads, newer builds, an export and an import, and a live save brought across', () => {
  const steps = (s) => { // ways a save is written and read again
    const list = [[s.x, s.z]]
    for (let i = 0; i < 4; i++) {
      const text = JSON.stringify(saveFile(s))
      assert.ok(JSON.parse(text).maps.rome3)
      if (i % 2) s = open(JSON.parse(text))
      else { const live = fresh(); replaceSave(live, open(JSON.parse(text))); s = live } // (what an import does)
      list.push([s.x, s.z])
    }
    return list
  }
  let tried = 0
  for (const [x, z] of [[14, -10], [-20, -6], [22, 20], [-40, 5], [60, 10], [6, 30]]) {
    // A trial save from before the turn, just as that build wrote it: no `lie`.
    const was = { x: Math.round(x / 1.25), z: Math.round(z / 1.25) }
    const s = open({ ...fresh(), ...was, maps: { rome2: { at: [x, z, was.x, was.z] } } })
    const [a, b] = turned(x, z)
    if (walkable(Math.round(a), Math.round(b))) assert.ok(far(s, { x: a, z: b }) < 1.5, [x, z].join()), tried++
    for (const p of steps(s)) assert.deepEqual(p, [s.x, s.z])
    // The same for a live save, which has no `maps` at all.
    const t = open({ ...fresh(), ...was })
    assert.deepEqual([t.x, t.z], Object.values(forward(was)))
    for (const p of steps(t)) assert.deepEqual(p, [t.x, t.z])
  }
  assert.ok(tried > 3, tried + ' tried')
})
test('what is out of the bigger city costs no save anything', () => {
  // The Golden House's visit is put aside and handed back; places seen never count more than there are.
  const s = open({ ...saveFile({ ...fresh(), survey: ['saturn', 'moneta'] }), survey: ['moneta', 'aurea', 'colosseum'] })
  assert.ok(s, 'the save opens')
  assert.ok(!s.survey.includes('aurea') && s.survey.includes('colosseum'))
  assert.ok(JSON.stringify(saveFile(s)).includes('aurea'), 'and is not forgotten')
  assert.ok(!sites.aurea && !monuments.some((o) => o.id === 'aurea'))
  assert.ok(world.districts.every((o) => sites[o.id]?.ward), 'every place that counts can be found')
  assert.equal(posts.length, 12)
  for (const [, id] of posts) assert.ok(reaches({ x: 0, z: 3 }, nearest(sites[id].arrive || sites[id])), id)
  assert.deepEqual(shrines.map((m) => m.id), shrines.map((_, i) => 'mark' + i))
  assert.deepEqual(shrines.filter((m) => m.gone).map((m) => m.name), ['VIII 7 · Rostra nova', 'Templum Florae', 'Arcus Gallieni'])
  assert.equal(shrines.filter((m) => m.name === 'Rostra').length, 1)
})
test('fountains and shrines are solid, with open ground all round them', () => {
  const [x0, x1, z0, z1] = world.bounds
  for (const [id, q] of things) {
    if (q.kind === 'stone') { assert.ok(!q.cells, id); continue }
    assert.ok(q.cells.length, id)
    const r = Math.hypot(...SIZE[q.kind]) / 2 + 1, mine = new Set(q.cells.map(String)), ring = []
    for (let x = Math.ceil(q.x - r); x <= q.x + r; x++) for (let z = Math.ceil(q.z - r); z <= q.z + r; z++) if (Math.hypot(x - q.x, z - q.z) <= r && !mine.has(x + ',' + z)) ring.push({ x, z })
    assert.ok(ring.length > 10 && ring.every((p) => walkable(p.x, p.z)), id + ' ' + q.name)
    assert.ok(route(ring[0], ring.at(-1)).length < 14, id + ' ' + q.name)
    assert.ok(!walkable(q.x, q.z) && far(nearest(q), q) < 4 && q.x > x0 && q.x < x1 && q.z > z0 && q.z < z1, id)
  }
})
test('the start is open paving, and the Forum’s people stand on ground he can reach', () => {
  for (let x = -2; x <= 2; x++) for (let z = 1; z <= 5; z++) assert.ok(walkable(x, z), [x, z].join())
  for (const p of [...Object.values(sites), ...Object.values(places)]) if (Math.hypot(p.x, p.z) < 110) {
    const near = nearest(p.arrive || p)
    assert.ok(far(near, p.arrive || p) < 14 && reaches({ x: 0, z: 3 }, near), p.id)
  }
})
