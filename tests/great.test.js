// The great buildings of the bigger city (great.js): their doors, floors and walls, and saves made inside them.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { greats: every, within, without, greatAt, greatNear, roomIn, shut, barred, doorstep, sunlit, spots, strolls } = await import('../src/landmarks/great.js')
const { shrines, monuments } = await import('../src/landmarks/monuments.js')
const { walkable, route, nearest, sites, venues, objects } = await import('../src/city/world.js')
const { things, clear } = await import('../src/city/marks.js')
const { deck, landmarkAt } = await import('../src/landmarks/landmarks.js')
const { elevation } = await import('../src/map/geography.js')
const { slopeAt } = await import('../src/terrain/stairs.js')
const { roomAt } = await import('../src/graphics/camera.js')
const { lineClear } = await import('../src/player/movement.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { eventSpot } = await import('../src/city/civic.js')
const greats = every.filter((o) => !o.arch && !o.sight), sights = every.filter((o) => o.sight), arches = every.filter((o) => o.arch) // (an arch is no place to go into)
const plot = (o) => {
  const out = [], r = Math.ceil(o.reach) + 2
  for (let x = Math.floor(o.x) - r; x <= o.x + r; x++) for (let z = Math.floor(o.z) - r; z <= o.z + r; z++) if (walkable(x, z) && greatNear(x, z, 2)) out.push([x, z])
  return out
}
const height = (x, z) => slopeAt(x, z)?.y ?? elevation(x, z) + deck(x, z) // (on a stair, the stair's own)

test('each stands at the plan’s place and is a room to walk into', () => {
  assert.ok(greats.length)
  for (const o of greats) {
    assert.equal(greatAt(o.x, o.z), o)
    assert.equal(roomAt(venues[o.id])?.kind, o.id)
    const start = without(o, ...o.arrive)
    const path = route({ x: Math.round(start.x), z: Math.round(start.z) }, sites[o.id])
    assert.ok(path?.length > 5, o.id)
    assert.ok(roomIn(path.at(-1).x, path.at(-1).z), o.id + ': the way ends inside')
  }
})
test('what is only to be seen can be walked up to, and nobody stands in it', () => {
  for (const o of sights) {
    const start = without(o, ...o.arrive), at = route({ x: 0, z: 3 }, sites[o.id])?.at(-1)
    assert.ok(at && Math.hypot(at.x - sites[o.id].x, at.z - sites[o.id].z) < 2 && walkable(Math.round(start.x), Math.round(start.z)), o.id)
    for (const [x, z] of plot(o)) for (const [a, b, w, d, from, , turn = 0] of o.boxes) if (from < 4) { const [u, v] = within(o, x, z), c = Math.cos(turn), s = Math.sin(turn); assert.ok(Math.abs((u - a) * c - (v - b) * s) > w / 2 || Math.abs((u - a) * s + (v - b) * c) > d / 2, `${o.id} ${x},${z}`) }
  }
})
test('no walkable cell is in a wall, and no two that join are a jump apart', () => {
  for (const o of greats)
    for (const [x, z] of plot(o)) {
      const [u, v] = within(o, x, z), h = height(x, z)
      for (const [a, b, w, d, from, to, turn = 0] of o.boxes) {
        if (to < h - o.base + 0.6 || from > h - o.base + 1.6) continue
        const du = u - a, dv = v - b, c = Math.cos(turn), s = Math.sin(turn)
        assert.ok(Math.abs(du * c - dv * s) > w / 2 - 0.05 || Math.abs(du * s + dv * c) > d / 2 - 0.05, `${o.id} ${x},${z} (${u.toFixed(1)}, ${v.toFixed(1)}) is in a wall`)
      }
      for (const [i, j] of [[1, 0], [0, 1], [1, 1], [1, -1]])
        if (walkable(x + i, z + j) && lineClear({ x, z }, { x: x + i, z: z + j }, walkable)) assert.ok(Math.abs(height(x + i, z + j) - h) < (o.jump ?? 0.8) + 0.15, `${o.id}: a jump at ${x},${z}`)
    }
})
test('shut doors keep him out, and let him go on in when they open', () => {
  for (const o of greats) {
    const start = without(o, ...o.arrive), path = route({ x: Math.round(start.x), z: Math.round(start.z) }, sites[o.id])
    const met = () => path.findIndex((q, i) => i && barred(path[i - 1], q))
    assert.equal(met(), -1)
    shut.add(o.id)
    const i = met(), v = venues[o.id]
    if (o.gate(...within(o, v.x, v.z))) assert.ok(i > 0 && !o.gate(...within(o, path[i - 1].x, path[i - 1].z)), o.id + ': he stops outside')
    for (const [x, z] of plot(o)) {
      const step = doorstep({ x, z })
      if (o.gate(...within(o, x, z)) && landmarkAt(x, z) === o) assert.ok(step && walkable(step.x, step.z) && !doorstep(step), o.id)
    }
    shut.delete(o.id)
    assert.equal(doorstep(v), null)
  }
})
test('a save made anywhere inside opens at the same spot', () => {
  for (const o of greats)
    for (const [x, z] of plot(o).filter((q, i) => landmarkAt(...q) === o && i % 7 === 0)) {
      const s = Object.assign(fresh(), { x, z })
      const back = restore(JSON.stringify(saveFile(s)))
      assert.deepEqual([back?.x, back?.z], [x, z], o.id)
    }
})
// People only to look at: the Basilica Aemilia's shopkeepers behind their counters, and those up on its terrace.
const shown = (o, [u, v, , , up]) => o.id === 'aemilia' && (up !== undefined || (v > 5 && v < 8 && o.height(u, v) === null))
test('every spot a job may use can be reached on foot from the Forum, and none is on the seats', () => {
  assert.ok(spots.length > 15)
  assert.ok(!spots.some((q) => /third rank|seat with the view/i.test(q.name)))
  const all = [...spots, ...greats.flatMap((o) => o.people.filter((q) => !shown(o, q)).map(([u, v, , who]) => ({ building: o.id, name: who, ...without(o, u, v) })))]
  for (const q of all) {
    const near = []
    for (let x = Math.floor(q.x) - 1; x <= q.x + 2; x++) for (let z = Math.floor(q.z) - 1; z <= q.z + 2; z++) if (walkable(x, z) && Math.hypot(x - q.x, z - q.z) < 1.6) near.push({ x, z })
    assert.ok(near.some((to) => { const q = route(sites.records.arrive, to)?.at(-1); return q && q.x === to.x && q.z === to.z }), `${q.building}: no way to ${q.name}`)
  }
})
test('every recess and quest spot can be reached', () => {
  const spots = { pantheon: [1, 2, 3, 5, 6, 7].map((k) => [18.6 * Math.sin((k * Math.PI) / 4), -9.7 + 18.6 * Math.cos((k * Math.PI) / 4)]) }
  for (const o of greats)
    for (const at of [...(spots[o.id] || []), ...o.plan.inside.quests.map((q) => q.at)]) {
      if (o.height(...at) === null) continue // (the seats, until they can be climbed)
      const p = without(o, ...at), near = plot(o).filter(([x, z]) => Math.hypot(x - p.x, z - p.z) < 1.2)
      assert.ok(near.length, `${o.id}: nothing to stand on near ${at.map((n) => n.toFixed(1))}`)
      const start = without(o, ...o.arrive)
      assert.ok(near.some(([x, z]) => route({ x: Math.round(start.x), z: Math.round(start.z) }, { x, z })), o.id + ': no way to ' + at)
    }
})
test('the forums open on their neighbours and on the streets', () => {
  for (const [id, name, from, door] of [['forumaugustus', 'Trajan', [-44, 11.1], [-40.6, 11.1]], ['forumaugustus', 'Nerva', [44, 11.1], [40.6, 11.1]], ['forumaugustus', 'the arch to the Forum of Caesar', [13.8, 48], [13.8, 43]], ['caesarforum', 'the street under the Capitol', [-27, 3], [-22.6, 3.05]], ['caesarforum', 'Augustus', [27, 35], [23.1, 35]], ['caesarforum', 'Trajan', [27, -31], [23.1, -31]], ['peace', 'the Sacred Way', [43, -22.5], [38, -22.5]], ['peace', 'the Subura side', [-43, -22.5], [-38, -22.5]], ['nerva', 'the Subura', [6.6, -50], [6.6, -44.5]], ['nerva', 'Peace', [21, 7.35], [16.9, 7.35]]]) {
    const o = greats.find((q) => q.id === id)
    const p = without(o, ...from), q = route({ x: Math.round(p.x), z: Math.round(p.z) }, sites[o.id])
    assert.ok(q.some((c) => { const [u, v] = within(o, c.x, c.z); return Math.hypot(u - door[0], v - door[1]) < 2.5 }), name + ': not through its own door')
  }
})
// The plan's entrances (v3.1): the middle of each, and the way it faces.
const GATES = [
  ['ulpia', -41.1, -259.42, 0.79],
  ['ulpia', -63.82, -236.71, 0.79],
  ['ulpia', -18.35, -282.17, 0.79],
  ['ulpia', -93.58, -261.03, -2.36],
  ['ulpia', -43.59, -311.02, -2.36],
  ['ulpia', -94.57, -312.01, -2.36],
  ['theatre', -569.25, -237.5, 3.14],
  ['theatre', -569.25, -140, 0],
  ['theatre', -503.22, -230.63, 3.14],
  ['theatre', -442.5, -220.2, 1.57],
  ['capitol', -135.9, 29.8, -0.14],
  ['capitol', -192, -41.8, -2.58],
  ['capitol', -155, 39, -1.01],
  ['forumtrajan', 6.78, -174.72, 0.79],
  ['forumtrajan', -33.87, -169.99, -0.79],
  ['forumtrajan', 1.47, -299.06, 2.36],
  ['forumtrajan', -80.74, -216.85, -0.79],
  ['forumtrajan', -41.1, -259.42, -2.36],
  ['colosseum', 329.7, 177.1, -0.28],
  ['pantheon', -425, -455, 3.14],
  ['forumaugustus', 12.9, -123.39, -0.79],
  ['forumaugustus', 22.66, -113.63, -0.79],
  ['forumaugustus', 6.89, -174.66, -2.36],
  ['forumaugustus', 64.17, -117.38, 0.79],
  ['forumaugustus', 63.11, -194.81, 2.36],
  ['forumaugustus', 83.97, -173.95, 2.36],
  ['caesarforum', 13.84, -114.6, 0.79],
  ['caesarforum', 16.1, -116.87, 0.79],
  ['caesarforum', -42.48, -113.19, -0.79],
  ['caesarforum', -69.81, -140.52, -0.79],
  ['caesarforum', 12.8, -123.29, 2.36],
  ['caesarforum', -33.87, -169.95, 2.36],
  ['nerva', 60.37, -89.54, -0.79],
  ['nerva', 53.86, -96.89, -0.79],
  ['nerva', 67.73, -83.03, -0.79],
  ['nerva', 127.05, -148.72, 2.36],
  ['nerva', 64.26, -117.19, -2.36],
  ['nerva', 98.13, -103.54, 0.79],
  ['peace', 98.46, -103.27, -2.36],
  ['peace', 117.62, -36.31, -0.79],
  ['peace', 170.52, -89.2, 2.36],
]
test('every gate in the plan can be walked straight through', () => {
  for (const [id, x, z, facing] of GATES.filter(([id]) => greats.some((o) => o.id === id))) {
    const s = 5 * Math.sin(facing), c = 5 * Math.cos(facing), a = nearest({ x: x + s, z: z + c }), b = nearest({ x: x - s, z: z - c })
    assert.ok(Math.hypot(a.x - x - s, a.z - z - c) < 1.5 && Math.hypot(b.x - x + s, b.z - z + c) < 1.5, `${id} at ${x}, ${z}: something stands before the gate`)
    const n = route(a, b).length
    assert.ok(n && n < 16, `${id}: the gate at ${x}, ${z} is shut (${n} steps round)`)
  }
})
test('every gate of the Colosseum leads to the sand on foot', () => {
  const o = greats.find((q) => q.id === 'colosseum')
  for (const { name, line: way } of o.plan.gates) {
    const line = way.map((q) => [...q])
    const [from, to] = line.map((q) => { const p = without(o, ...q); return { x: Math.round(p.x), z: Math.round(p.z) } })
    while (!walkable(to.x, to.z)) (line[1][0] *= 1.06), (line[1][1] *= 1.06), Object.assign(to, (({ x, z }) => ({ x: Math.round(x), z: Math.round(z) }))(without(o, ...line[1])))
    const path = route(from, to)
    assert.ok(path, name)
    assert.ok(path.length < 60, name + ': straight in, not round by another gate')
  }
})
test('no street event is set up in a great building', () => {
  let tried = 0
  for (const o of every) for (const [x, z] of plot(o)) if (greatNear(x, z, 0)) assert.ok(!eventSpot({ x, z }), `${o.id} at ${x}, ${z}`), tried++
  assert.ok(tried > 20000, tried + ' spots')
})
test('no landmark stands there twice: a mark with a real building has no statue or old arch of its own', () => {
  const kept = shrines.filter((m) => !m.landmark)
  for (const m of kept) { const { x, z } = things.get(m.id) || m; if (!m.gone && (!m.stands || things.has(m.id))) assert.equal(greatAt(x, z), null, m.name + ' stands in a great building') }
  for (const [id, name] of [['arch-titus', /Titi$/], ['arch-constantine', /Arcus Constantini$/], ['ulpia', /Columna Traiani/], ['forumtrajan', /Equus Traiani/], ['capitol', /Capitolinus/], ['theatre', /^Templum Veneris/], ['forumaugustus', /Mars Ultor/], ['caesarforum', /Genetrix/]])
    if (every.some((o) => o.id === id)) assert.ok(!kept.some((m) => name.test(m.name)), id)
  // Nor is a plain building left where a finished one stands.
  const plain = monuments.filter((o) => !every.some((g) => g.id === o.id || g.takes?.includes(o.id)))
  for (const o of plain) assert.equal(greatAt(o.x, o.z), null, o.id)
  for (const o of every) assert.ok(objects.filter((q) => q.kind === o.id).length <= 1, o.id)
  // Nor a statue beside a building of the same name, and the rest are a shrine, a fountain or a stone, out of everybody's way.
  const lone = kept.filter((m) => !m.stands && !m.gone && !m.own && !/Arcus|Porta |Septizodium|Colossus|Obeliscus|Columna|Sepulcrum Cestii|Templum |Bona Dea|Fortis Fortunae|Hercules Custos|Sacellum|Fons|Nymphaeum|Thermae|Castellum|Cloaca|Meta Sudans/.test(m.name))
  assert.deepEqual(lone.map((m) => m.name), [], 'no mark is the plain statue')
  assert.ok(things.size > 35, things.size + ' things')
  for (const [id, t] of things) {
    assert.ok(clear(t.kind, t.x, t.z, [...things.values()].filter((q) => q !== t)), t.name)
    assert.equal(greatAt(t.x, t.z), null, t.name)
    assert.ok(shrines.some((m) => m.id === id && !m.landmark), t.name)
  }
  // Each such mark can still be walked to, and keeps its number.
  shrines.forEach((m, i) => assert.equal(m.id, 'mark' + i))
  for (const m of shrines.filter((m) => m.landmark)) assert.ok(route({ x: 0, z: 3 }, nearest(m.arrive))?.length && Math.hypot(nearest(m.arrive).x - m.arrive.x, nearest(m.arrive).z - m.arrive.z) < 2, m.name)
})
test('the sun on the Pantheon’s floor', () => {
  const o = greats.find((q) => q.id === 'pantheon'), at = (u, v) => { const q = without(o, u, v); return sunlit(o, q.x, q.z) }
  assert.equal(at(...o.plan.inside.sun.at), 1)
  assert.equal(at(0, -12), 0)
})
test('an arch is solid beside the road and open on it', () => {
  for (const o of arches.filter((o) => !o.looks)) {
    const a = without(o, 0, 12), b = without(o, 0, -12), q = route({ x: Math.round(a.x), z: Math.round(a.z) }, { x: Math.round(b.x), z: Math.round(b.z) })
    assert.ok(q.length && q.length < 34, o.id + ': the way through')
    assert.ok(q.some((c) => { const [u, v] = within(o, c.x, c.z); return Math.abs(u) < 2.7 && Math.abs(v) < 1.5 }), o.id + ': not under it')
    for (const [u, v, w, d, from] of o.boxes) if (from < 1 && w > 2 && d > 2) { const c = without(o, u, v); assert.ok(!walkable(Math.round(c.x), Math.round(c.z)), o.id + ': a pier he can walk into') }
    assert.ok(Math.abs(height(Math.round(o.x), Math.round(o.z)) - o.base - o.height(0, 0)) < 0.1, o.id + ': its road, or its own floor up the steps, at the right height')
  }
})
test('he can walk up to the counter of every open shop in the Basilica Aemilia', async () => {
  const { keepers } = await import('../tools/street/plan/aemilia.js'), o = greats.find((q) => q.id === 'aemilia')
  assert.equal(keepers.length, 10)
  for (const { bay, customer: [u, v] } of keepers) {
    const p = without(o, u, v), near = []
    for (let x = Math.floor(p.x) - 1; x <= p.x + 2; x++) for (let z = Math.floor(p.z) - 1; z <= p.z + 2; z++) if (walkable(x, z) && Math.hypot(x - p.x, z - p.z) < 1.1) near.push({ x, z })
    assert.ok(near.some((to) => { const q = route(sites.records.arrive, to)?.at(-1); return q && q.x === to.x && q.z === to.z }), 'bay ' + bay + ': no way to its counter')
  }
})
test('those who stroll and stand in the forums do it on the floor, clear of walls and of each other', () => {
  const all = strolls(walkable)
  assert.ok(all.some((s) => s.building === 'ulpia') && all.some((s) => s.building === 'forumtrajan'))
  for (const s of all) {
    const o = greats.find((g) => g.id === s.building), stand = []
    let cells = 0
    for (let x = Math.floor(s.x - s.r); x <= s.x + s.r; x++) for (let z = Math.floor(s.z - s.r); z <= s.z + s.r; z++) if (s.open(x, z)) cells++, assert.equal(landmarkAt(x, z), o)
    assert.ok(cells > 200, `${o.id}: only ${cells} places to walk`)
    for (const q of s.posts) {
      const [u, v] = within(o, q.x, q.z)
      for (const [a, b] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) assert.ok(o.height(u + a, v + b) !== null, `${o.id}: nobody can stand at ${u.toFixed(1)}, ${v.toFixed(1)}`)
      stand.push([u, v])
    }
    for (const [u, v] of o.people) stand.push([u, v])
    stand.forEach(([a, b], i) => stand.forEach(([c, d], j) => { if (j > i && i < s.posts.length) assert.ok(Math.hypot(a - c, b - d) > 0.9, `${o.id}: two people at ${a.toFixed(1)}, ${b.toFixed(1)}`) }))
  }
})
test('nobody is lifted twice: the last number of a person is metres above the floor he stands on', () => {
  for (const o of every) for (const q of o.people) if (!shown(o, q)) { const [u, v, , who, up] = q; assert.ok(!up || !(o.height(u, v) > 0.5), `${o.id}: the ${who} at ${u}, ${v} would float`) }
})
test('those in a hall stand on its floor, not above it', async () => {
  const { execFileSync } = await import('node:child_process')
  const feet = JSON.parse(execFileSync(process.execPath, ['tests/hall-feet.js'], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, ROME_MAP: '2' }, encoding: 'utf8' }).trim().split('\n').at(-1))
  assert.ok(feet.length > 8, feet.length + ' about')
  assert.ok(feet.every((n) => n > -0.02 && n < 0.15), 'feet above the floor: ' + feet)
})

test('rooms under the ground have their hole in it, exactly as large as its outline', async () => {
  const { pits } = await import('../src/landmarks/great.js'), { pieces, piece, cutOut, SIDE } = await import('../src/terrain/land.js')
  const area = ({ pos, index }) => { let s = 0; for (let i = 0; i < index.length; i += 3) { const [A, B, C] = [0, 1, 2].map((k) => index[i + k] * 3); s += Math.abs((pos[B] - pos[A]) * (pos[C + 2] - pos[A + 2]) - (pos[B + 2] - pos[A + 2]) * (pos[C] - pos[A])) / 2 } return s }
  let want = 0, gone = 0
  for (const h of pits) want += Math.abs(h.reduce((s, p, i) => { const q = h[(i + 1) % h.length]; return s + p.x * q.z - q.x * p.z }, 0) / 2)
  for (const [x, z] of pieces()) if (pits.some((h) => h.some((p) => p.x >= x && p.x < x + SIDE && p.z >= z && p.z < z + SIDE))) { const g = piece(x, z, () => 1); gone += area(g) - area(cutOut(g, pits)) }
  assert.ok(Math.abs(want - gone) < 0.1, want + ' wanted, ' + gone + ' gone')
})
test('each has its height, and a file for every piece the game may ask for', async () => {
  const { existsSync } = await import('node:fs')
  for (const o of every) {
    assert.ok(o.h > 0, o.id + ' has no height: it would never be drawn in full')
    const { sun } = o.plan.inside
    for (const k of [...Object.keys(o.draw), ...(o.arch ? [] : Object.keys(o.doors || { shut: 1 })), ...[o.inner].flat(), ...(o.plan.crowd ? ['crowd'] : []), ...(sun ? [sun.patch, sun.shaft] : [])]) assert.ok(existsSync(new URL(`../models/great-${o.id}-${k}.js`, import.meta.url)), `${o.id}: no file for ${k}`)
  }
})
test('those who always stand in a great building stand on its floor, on the hills too', async () => {
  const { execFileSync } = await import('node:child_process')
  const out = execFileSync(process.execPath, ['tests/people-feet.js'], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, ROME_MAP: '2' }, encoding: 'utf8', maxBuffer: 1e8 })
  const feet = JSON.parse(out.match(/FEET (.*)/)[1])
  assert.ok(feet.length > 100, feet.length + ' looked at')
  assert.deepEqual(feet.filter((q) => q[4] < -0.02 || q[4] > 0.25), [])
})
