// The bigger city and old saves (mapsave.js). This file runs on map 2; the older builds are the real ones, out of git.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
process.env.ROME_MAP = '2'
const { fresh, restore, replaceSave, saveKey } = await import('../src/game/game.js')
const { saveFile, forward, sideOf, indoors } = await import('../src/map/mapsave.js')
const world = await import('../src/city/world.js')
const { regions } = await import('../src/map/regions.js')
const { toLocal, toWorld } = await import('../src/city/streetplan.js')
const { MAP, LIVE } = await import('../src/map/extent.js')
const { turned, unturned, turns, YAW } = await import('../src/city/city-turn.js')
const { walkable, bounds, route } = world
const root = new URL('..', import.meta.url).pathname
const dirs = []
const builds = {}
// The live builds before this one, and m3 with the barge. Add a build here when it goes live.
for (const id of ['069587c', '8dad558', 'eb2b76f', 'de612cb', '5c060b5', '2479a72', '9844671', '5920ad7']) {
  const dir = mkdtempSync(join(tmpdir(), 'rome-map-' + id + '-'))
  dirs.push(dir)
  execFileSync('sh', ['-c', 'git archive ' + id + ' -- "*.js" package.json | tar -x -C "$0"', dir], { cwd: root })
  const get = (f) => import(pathToFileURL(join(dir, f)))
  const [game, was, spot, regions] = [await get('game.js'), await get('world.js'), await get('savespot.js'), await get('regions.js').catch(() => null)]
  builds[id] = {
    game,
    world: was,
    regions,
    open: (text) => game.restore(text, null),
    // Exactly what that build's main.js writes.
    write: (s) => JSON.stringify(spot.savable(regions ? (regions.packRegions || regions.packSave)(s) : s)),
  }
}
test.after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })))
const json = (x) => JSON.parse(JSON.stringify(x))
const open = (text) => restore(typeof text === 'string' ? text : JSON.stringify(text), null)
const write = (s) => JSON.stringify(saveFile(s))
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
let seed = 7
const roll = (n) => (seed = (seed * 48271) % 2147483647) % n
const anywhere = (w, n) => {
  const out = [],
    [x0, x1, z0, z1] = w.bounds
  while (out.length < n) {
    const p = { x: x0 + roll(x1 - x0 + 1), z: z0 + roll(z1 - z0 + 1) }
    if (w.walkable(p.x, p.z)) out.push(p)
  }
  return out
}
// A save with something in every place that holds a position.
function full(at, w = world) {
  const s = { ...fresh(), gold: 321, serial: 9, played: 100, ...at, bag: { bread: 2 } }
  s.quests = { prologue: { done: true, at: 9 }, 'long-queue': { at: 2, flags: { met: true } } }
  const by = (dx, dz) => w.nearest({ x: at.x + dx, z: at.z + dz })
  s.ground = [{ id: 1, k: 'coin', n: 3, ...by(2, 1), at: 90 }, { id: 2, k: 'bread', n: 1, ...by(-3, 2), at: 91 }]
  const foe = (dx, dz, side) => ({ ...by(dx, dz), hp: 5, max: 9, cooldown: 0, side })
  s.watch = { index: 0, turns: 0, trust: 0, decisions: [], board: { turn: 1, hp: 7, max: 10, cooldown: 0, foes: [foe(3, 0, 0), foe(0, 4, 1)] } }
  return s
}
// Everything but the places.
const goods = (s) => {
  const t = json(s)
  for (const k of ['x', 'z', 'maps', 'abroad', 'region', 'issued', 'graduate']) delete t[k]
  t.ground = t.ground.map(({ x, z, ...q }) => q)
  if (t.watch.board) t.watch.board.foes = t.watch.board.foes.map(({ x, z, ...e }) => e)
  return t
}

test('this file is on map 2, which has a slot of its own until it is live', () => {
  assert.equal(MAP.version, 2)
  assert.equal(saveKey, LIVE === 2 ? 'via-sacra-1' : 'via-sacra-1:trial-map2')
})
test('the frozen buildings are those of the last build of map 1 (tools/freeze-map1.mjs)', () => {
  const now = execFileSync(process.execPath, ['tools/freeze-map1.mjs'], { cwd: root, env: { ...process.env, ROME_MAP: '1' }, encoding: 'utf8' })
  assert.equal(readFileSync(join(root, 'models/map-1.js'), 'utf8') === now, true, 'run tools/freeze-map1.mjs again')
})
test('a map 1 save opens on map 2: open ground, the same side of the river and walls, near where it was', () => {
  const m3 = builds['5c060b5']
  let far = 0,
    crossed = 0
  const places = anywhere(m3.world, 1500)
  for (const p of places) {
    const q = forward(p)
    assert.ok(Number.isInteger(q.x) && walkable(q.x, q.z), JSON.stringify([p, q]))
    if (sideOf(p, 1) !== sideOf(q)) crossed++
    if (apart(q, { x: p.x * 1.25, z: p.z * 1.25 }) > 40) far++
  }
  assert.ok(crossed <= 3, crossed + ' changed side')
  assert.ok(far <= places.length * 0.01, far + ' went far')
})
test('converted once, never twice', () => {
  for (const p of anywhere(builds['5c060b5'].world, 40)) {
    const file = builds['5c060b5'].write(full(p, builds['5c060b5'].world))
    const s = open(file)
    assert.ok(s, 'opens at ' + JSON.stringify(p))
    let text = write(s)
    for (let i = 0; i < 5; i++) {
      const again = open(text)
      assert.deepEqual(json(again), json(s))
      text = write(again)
    }
    assert.equal(open(file).x, s.x, 'and the old file opens in the same place every time')
  }
})
for (const [id, old] of Object.entries(builds)) {
  test('rolled back to ' + id + ' and forward again, over and over: nothing is lost', () => {
    let near = 0,
      wide = 0,
      side = 0,
      n = 0
    for (const p of anywhere(world, 60)) {
      let s = full(p)
      const before = goods(s)
      for (let turn = 0; turn < 4; turn++) {
        const text = write(s)
        assert.ok(text.length < 40000)
        const o = old.open(text)
        assert.ok(o, id + ' refuses ' + JSON.stringify(p))
        n++
        assert.deepEqual([o.gold, o.bag, o.quests, o.ground.length, o.watch.board.foes.length], [s.gold, s.bag, s.quests, 2, 2])
        assert.ok(old.world.walkable(o.x, o.z))
        if (apart(o, { x: s.x / 1.25, z: s.z / 1.25 }) <= 40) near++
        if (sideOf(o, 1) === sideOf(s)) side++
        // Not a step taken there: back exactly where he was, unless that build had to move him off a wall of its own.
        const straight = open(old.write(o))
        assert.deepEqual(goods(straight), before)
        const base = JSON.parse(text)
        const kept = JSON.parse(old.write(o))
        if (kept.x === base.x && kept.z === base.z) assert.deepEqual([straight.x, straight.z], [s.x, s.z])
        else assert.ok(apart(straight, s) < 90, 'drift of ' + apart(straight, s))
        // Now he walks on in the old build and saves: that is where he is on the new map.
        Object.assign(o, old.world.nearest({ x: o.x + 6, z: o.z - 5 }))
        const left = old.write(o),
          back = open(left)
        assert.deepEqual(goods(back), before)
        const at = forward(JSON.parse(left)) // (that build's file can be a step beside him: savespot.js, FRESH)
        assert.deepEqual([back.x, back.z], [at.x, at.z])
        if (apart(back, s) < 60) wide++
        s = back
      }
    }
    assert.ok(near >= n * 0.97, near + ' of ' + n + ' sensible in the old build')
    assert.ok(side >= n * 0.97, side + ' of ' + n + ' on the same side')
    assert.ok(wide >= n * 0.95, wide + ' of ' + n + ' close by after a round trip')
  })
  test(id + ': its own export and import, with a map 2 save', () => {
    const s = full(world.nearest({ x: 200, z: -300 }))
    const live = old.game.fresh()
    old.game.replaceSave(live, old.open(write(s))) // an import keeps only the keys it knows
    const back = open(old.write(live))
    assert.deepEqual(goods(back), goods(s))
    assert.ok(apart(back, s) < 12, 'about where he was')
  })
}
test('whatever a live save names still opens whole: every id the live build lets a save hold', () => {
  for (const [id, was] of Object.entries(builds)) {
    const w = was.world, all = {
      survey: Object.values(w.sites).filter((q) => q.ward).map((q) => q.id), // places seen
      heard: Object.keys(w.residents), // people heard
    }
    assert.ok(all.survey.length > 90 && all.heard.length > 9, id)
    const s = { ...full(w.nearest({ x: 6, z: -8 }), w), survey: all.survey, heard: all.heard }
    const text = was.write(s), there = was.open(text)
    assert.ok(there && there.survey.length === all.survey.length, id + ' opens its own')
    // Whole, not a new game; what the bigger city has not got is put aside, none of it lost, and no more is counted than there is.
    const got = open(text)
    assert.equal(got?.gold, 321, id)
    const aside = got.later?.survey || [], wards = world.districts.map((q) => q.id)
    assert.deepEqual([...got.survey, ...aside].sort(), [...all.survey].sort(), id)
    assert.ok(got.survey.every((k) => wards.includes(k)) && got.survey.length <= wards.length && aside.every((k) => !world.sites[k]), id)
    assert.deepEqual(got.heard, all.heard)
    // Each id by itself too, so that one bad one is named.
    for (const k of all.survey) assert.equal(open(was.write({ ...s, survey: [k] }))?.gold, 321, id + ': a save that has seen ' + k)
    // Saved here, opened here again and in the build he came from: all of it is there.
    const again = open(write(got))
    assert.deepEqual([again.survey, again.later?.survey || []], [got.survey, aside])
    const home = was.open(write(got))
    assert.equal(home?.gold, 321, id)
    assert.deepEqual([...home.survey, ...(home.later?.survey || [])].filter((k) => all.survey.includes(k)).sort(), [...all.survey].sort(), id)
  }
})
test('the Salt Quay moves with the city, and Ostia does not', () => {
  const quay = regions.ostia.city
  const s = { ...full(quay), watch: fresh().watch }
  const o = builds['5c060b5'].open(write(s))
  assert.deepEqual([o.x, o.z], [-150, 90])
  const there = { ...fresh(), gold: 5, serial: 3, played: 9, ...regions.ostia.arrival, ground: [{ id: 2, k: 'coin', n: 1, ...regions.ostia.arrival, at: 5 }] }
  const text = write(there)
  assert.ok(Math.abs(JSON.parse(text).x) <= 1386 && Math.abs(JSON.parse(text).z) <= 1134, 'no old build ever sees an Ostia position')
  assert.deepEqual(json(open(text)), json(there))
  // Made in Ostia by m3, on map 1.
  const m3 = builds['5c060b5']
  assert.deepEqual(json(open(m3.write(there))), json(there))
  // Through each older build, untouched there: still in Ostia. Having walked on from the quay: in Rome.
  for (const [id, old] of Object.entries(builds)) {
    const got = old.open(text)
    assert.ok(got, id)
    // 8dad558 already reads \`region\` and knows a bare Ostia; it must open the save whole wherever it puts him.
    assert.equal(got.gold, 5, id)
    const back = open(old.write(got))
    assert.deepEqual([back?.gold, back?.x, back?.z, back?.ground.length], [5, there.x, there.z, 1], id)
    Object.assign(got, old.world.nearest({ x: -140, z: 80 }))
    const walked = open(old.write(got))
    assert.deepEqual([walked.x, walked.z], [forward(got).x, forward(got).z], id)
  }
})
test('indoors: the same spot on the floor while the house stands, or else outside its door', () => {
  const was = builds['5c060b5'].world
  let kept = 0,
    out = 0
  for (const shop of was.shops.filter((_, i) => i % 7 === 0)) {
    const p = { x: Math.round(shop.x), z: Math.round(shop.z) }
    if (was.shopAt(p) !== shop || !was.walkable(p.x, p.z)) continue
    const q = forward(p),
      now = world.shopAt(q)
    if (now) {
      kept++
      const [a, b] = toLocal(shop, p.x, p.z),
        [u, v] = toLocal(now, q.x, q.z)
      assert.ok(Math.hypot(a - u, b - v) < 4, 'the same part of the room')
      assert.ok(Math.abs(now.w - shop.w) <= 1 && Math.abs(now.d - shop.d) <= 1)
    } else {
      out++
      assert.ok(apart(q, { x: shop.x * 1.25, z: shop.z * 1.25 }) < 40)
    }
  }
  assert.ok(kept + out > 80 && out > 5, kept + ' kept, ' + out + ' outside')
  // The Baths' rooms, whose own positions are kept from the door.
  const b = forward({ x: 85, z: 40 })
  assert.deepEqual(b, { x: world.bathOrigin.x, z: world.bathOrigin.z + 5 })
  assert.deepEqual(open({ ...fresh(), x: 85, z: 35, bath: { step: 2, inside: true, x: 0.5, z: -7 } }).bath, { step: 2, inside: true, x: 0.5, z: -7 })
})
test('from the old palace on the Palatine, where the houses stand now: free ground close by, and a way on', () => {
  const was = builds['de612cb'].world, a = was.landmarkLots.find((o) => o.kind === 'palatine')
  let n = 0, most = 0
  for (let x = a.x - 80; x <= a.x + 80; x++)
    for (let z = a.z - 80; z <= a.z + 80; z++) {
      const [u, v] = toLocal(a, x, z)
      if ((x + z) % 7 || Math.abs(u) > a.w / 2 || Math.abs(v) > a.d / 2 || !was.walkable(x, z)) continue
      const q = forward({ x, z })
      assert.ok(walkable(q.x, q.z) && route(q, { x: 0, z: 3 })?.length, [x, z, q.x, q.z].join())
      most = Math.max(most, apart(q, { x: x * 1.25, z: z * 1.25 }))
      n++
    }
  assert.ok(n > 300 && most < 30, n + ' spots, ' + most + ' m at most')
})
test('in a great building: every spot he can stand on keeps its place in the building, and so do things dropped there', async () => {
  const { landmarkPlots } = await import('../src/landmarks/landmarks.js'),
    was = builds['de612cb'].world
  const now = [...world.landmarkLots.filter((o) => !landmarkPlots.some((l) => l.kind === o.kind)), ...landmarkPlots]
  const count = {}
  const plots = was.landmarkLots.filter((o) => !['records', 'palatine'].includes(o.kind) && now.some((n) => n.kind === o.kind)) // (the Golden House is not in the bigger city)
  for (const a of plots) {
    const b = now.find((o) => o.kind === a.kind),
      end = world.sites[a.kind]?.arrive || world.venues[a.kind] || world.sites[a.kind] || b
    const r = Math.hypot(a.w, a.d) / 2 + 1,
      n = (count[a.kind] = { spots: 0, same: 0, arrival: 0 })
    for (let x = Math.ceil(a.x - r); x <= a.x + r; x++)
      for (let z = Math.ceil(a.z - r); z <= a.z + r; z++) {
        const [u, v] = toLocal(a, x, z)
        if (Math.abs(u) > a.w / 2 || Math.abs(v) > a.d / 2 || !was.walkable(x, z)) continue
        if ((x + z) % 5 && !['colosseum', 'pantheon'].includes(a.kind)) continue // (every spot in the two; one in five elsewhere)
        // (A smaller plot inside it, a shop or the quay goes by its own.)
        if (was.shopAt({ x, z }) || plots.some((o) => o.w * o.d < a.w * a.d && Math.max(...toLocal(o, x, z).map((d, i) => Math.abs(d) - [o.w, o.d][i] / 2)) <= 0.2) || Math.hypot(x + 150, z - 90) <= 8) continue
        const q = forward({ x, z }),
          [i, j] = toLocal(b, q.x, q.z),
          [k, l] = [b.w / a.w, b.d / a.d], // (the plan may have it larger or smaller)
          [g, h] = b.heart || [0, 0] // (or say where its old middle is now: then metres count from there; ground that is wall now, from the plot's middle)
        assert.ok(walkable(q.x, q.z), a.kind)
        n.spots++
        if (Math.min(b.heart ? Infinity : Math.hypot(i - u * k, j - v * l), Math.hypot(i - u - g, j - v - h), Math.hypot(i - u, j - v)) <= 2.5) n.same++
        else if (apart(q, end) < 12) n.arrival++
        // (One spot of the Portico of Octavia: a temple stands there now, and he comes out in the court beside it, 5 m off, free to go on.)
        else if (a.kind === 'octavia' && Math.hypot(i - u, j - v) < 5.1 && Math.abs(i) < b.w / 2 && Math.abs(j) < b.d / 2 && world.route(q, { x: 0, z: 3 })?.length) n.beside = (n.beside || 0) + 1
        // (One spot of the Gardens of Agrippina, by its place in the small city: the garden is larger now, and he comes out 7 m off, on open ground, free to go on.)
        else if (a.kind === 'agrippina' && x === -1065 && z === -415 && Math.hypot(i - u, j - v) < 7.1 && Math.abs(i) < b.w / 2 && Math.abs(j) < b.d / 2 && world.route(q, { x: 0, z: 3 })?.length) n.beside = (n.beside || 0) + 1
        else if (!was.landmarkLots.some((o) => o !== a && Math.max(...toLocal(o, x, z).map((d, k) => Math.abs(d) - [o.w, o.d][k] / 2)) <= 0.2)) assert.fail(a.kind + JSON.stringify([x, z, u, v, q]))
      }
  }
  assert.ok((count.octavia?.beside || 0) <= 1, count.octavia?.beside + ' beside a temple of Octavia')
  assert.ok(count.colosseum.spots > 3300 && count.pantheon.spots > 800, JSON.stringify(count.colosseum))
  console.log('great buildings:', JSON.stringify({ colosseum: count.colosseum, pantheon: count.pantheon, all: Object.values(count).reduce((s, n) => [s[0] + n.spots, s[1] + n.same, s[2] + n.arrival], [0, 0, 0]) }))
  // From the Pantheon's round hall to its round hall, and back to the same spot.
  const { back } = await import('../src/map/mapsave.js')
  const [hall, rotunda] = [was, { landmarkLots: now }].map((m) => m.landmarkLots.find((o) => o.kind === 'pantheon'))
  if (rotunda.heart)
    for (let u = -8; u <= 8; u += 2)
      for (let v = -10; v <= 6; v += 2) {
        const [x, z] = toWorld(hall, u, v).map(Math.round)
        if (Math.hypot(u, v + 2) > 8.5 || !was.walkable(x, z)) continue
        const q = forward({ x, z }), [i, j] = toLocal(rotunda, q.x, q.z)
        assert.ok(Math.hypot(i, j + 9) <= 15, JSON.stringify([x, z, q]))
        assert.ok(apart(back(q), { x, z }) <= 3, JSON.stringify([x, z, q, back(q)]))
      }
  // A whole save on the arena floor, with purses lying about: opened, written, opened again.
  const arena = was.landmarkLots.find((o) => o.kind === 'colosseum'),
    twin = now.find((o) => o.kind === 'colosseum')
  for (const [du, dv] of [[0, 3], [20, 0], [-18, 9], [6, -12]]) {
    const p = was.nearest({ x: arena.x + du, z: arena.z + dv }),
      s = full(p, was),
      b = open(s)
    for (const [k, e] of [[b, s], ...b.ground.map((q, i) => [q, s.ground[i]])]) {
      const [u, v] = toLocal(arena, e.x, e.z), [i, j] = toLocal(twin, k.x, k.z)
      assert.ok(Math.min(Math.hypot((u * twin.w) / arena.w - i, (v * twin.d) / arena.d - j), Math.hypot(u - i, v - j)) <= 2.5, JSON.stringify([e, k]))
    }
    const c = open(write(b))
    assert.deepEqual([c.x, c.z, c.ground.map((q) => [q.x, q.z])], [b.x, b.z, b.ground.map((q) => [q.x, q.z])])
  }
})
test('a great building laid out again: his place in it if the new floor has it, or where "walk here" ends', () => {
  const site = { kind: 'arena', x: 276, z: 99, w: 108, d: 84, yaw: -0.2793 },
    twin = { kind: 'arena', x: 345, z: 123.75, w: 108, d: 84, yaw: 0.6 } // moved and turned
  const end = { x: 1, z: 2 }
  // The new floor: only a ring of it, from 10 to 30 metres out.
  const floor = (x, z) => { const [u, v] = toLocal(twin, x, z); return Math.hypot(u, v) > 10 && Math.hypot(u, v) < 30 }
  let kept = 0, sent = 0
  for (let x = 240; x <= 312; x++) for (let z = 62; z <= 136; z++) {
    const [u, v] = toLocal(site, x, z), r = Math.hypot(u, v), q = indoors({ x, z }, site, twin, floor, () => end)
    if (q === end) { sent++; assert.ok(r < 11.5 || r > 28.5) } else { kept++; const [i, j] = toLocal(twin, q.x, q.z); assert.ok(Math.hypot(i - u, j - v) <= 2.5 && floor(q.x, q.z)) }
  }
  assert.ok(kept > 2000 && sent > 1000)
  // Its middle moved within its plot (the Pantheon's porch counts now): there and back.
  const porch = { ...twin, w: 200, d: 200, heart: [0, -11] },
    there = indoors({ x: 290, z: 110 }, site, porch, () => true, () => end),
    home = indoors(there, porch, site, () => true, () => end)
  assert.ok(Math.hypot(home.x - 290, home.z - 110) <= 1.5)
  assert.ok(Math.abs(toLocal(porch, there.x, there.z)[1] - (toLocal(site, 290, 110)[1] - 11)) < 1)
  // Its middle far off the plot's, on either map: never outside the building he was in, going or coming back.
  for (const heart of [[0, -7], [0, 30], [-25, 12], [40, -38]])
    for (const [a, b] of [[site, { ...twin, w: 135, d: 126, heart }], [{ ...twin, w: 135, d: 126, heart }, site], [site, { ...twin, w: 60, d: 50, heart }], [{ ...twin, w: 60, d: 50, heart }, site]])
      for (let s = -1; s <= 1; s += 0.25)
        for (let t = -1; t <= 1; t += 0.25) {
          const [x, z] = toWorld(a, (s * a.w) / 2, (t * a.d) / 2),
            q = indoors({ x, z }, a, b, () => true, () => end),
            [i, j] = toLocal(b, q.x, q.z)
          assert.ok(Math.abs(i) <= b.w / 2 + 1 && Math.abs(j) <= b.d / 2 + 1, JSON.stringify([heart, a.w, b.w, s, t, i, j]))
        }
  // A larger one: the same part of it, there and back.
  const large = { ...twin, w: 135, d: 126 }
  for (const [x, z] of [[230, 88], [320, 110], [276, 99], [290, 130]]) {
    const q = indoors({ x, z }, site, large, () => true, () => end),
      [i, j] = toLocal(large, q.x, q.z),
      [u, v] = toLocal(site, x, z)
    assert.ok(Math.hypot(i - u * 1.25, j - v * 1.5) < 1.42)
    const home = indoors(q, large, site, () => true, () => end)
    assert.ok(Math.hypot(home.x - x, home.z - z) < 2)
  }
  // A smaller plot: still inside it.
  const small = { ...twin, w: 60, d: 50 }
  for (const [x, z] of [[225, 85], [325, 112], [276, 99], [290, 135]]) { const [i, j] = toLocal(small, ...Object.values(indoors({ x, z }, site, small, () => true, () => end))); assert.ok(Math.abs(i) <= 31 && Math.abs(j) <= 26, JSON.stringify([x, z, i, j])) }
})
test('a step beside him: where an older build writes the save next to him, he comes back close by, never across a wall', async () => {
  const { fresh: opened } = await import('../src/player/savespot.js') // (the same list in the last builds)
  const { back } = await import('../src/map/mapsave.js')
  const old = builds['2479a72']
  // How many steps from a to b, up to `most`.
  const steps = (a, b, most) => {
    const seen = new Set([a.x + ',' + a.z])
    let now = [a]
    for (let n = 0; n <= most && now.length; n++) {
      if (now.some((q) => q.x === b.x && q.z === b.z)) return n
      const next = []
      for (const q of now)
        for (let i = -1; i <= 1; i++)
          for (let j = -1; j <= 1; j++) {
            const c = { x: q.x + i, z: q.z + j },
              k = c.x + ',' + c.z
            if (!seen.has(k) && walkable(c.x, c.z)) seen.add(k), next.push(c)
          }
      now = next
    }
    return Infinity
  }
  let n = 0
  const far = []
  for (let x = old.world.bounds[0]; x <= old.world.bounds[1]; x++)
    for (let z = old.world.bounds[2]; z <= old.world.bounds[3]; z++) {
      if (!opened(x, z) || !old.world.walkable(x, z)) continue
      const p = forward({ x, z }),
        was = back(p)
      if (!opened(was.x, was.z)) continue
      n++
      const q = open(old.write(old.open(write({ ...fresh(), ...p }))))
      assert.ok(walkable(q.x, q.z) && sideOf(q) === sideOf(p), JSON.stringify([p, q]))
      // Two are accepted beyond a building, 27 steps round on plan v3.1: first-map (-427, -112) and (-359, -111). If a plan
      // takes one of them past 30, name it here; don't raise the limit (docs/BIGGER-ROME.md).
      // Two at the Basilica of Constantine: the older build's step aside lies across the wall of the hall, which can be walked into here.
      // He stands on free ground 9 and 4 m off, with a way back round by the doors (72 and 32 steps). These two spots only.
      if (['177,43', '184,13'].includes(p.x + ',' + p.z) && walkable(q.x, q.z) && apart(p, q) < 10 && steps(p, q, 90) <= 90) continue
      if (!(apart(p, q) < 25 && steps(p, q, 30) <= 30)) far.push([[p.x, p.z], [q.x, q.z], apart(p, q).toFixed(1), steps(p, q, 90)])
    }
  assert.ok(n > 300, n + ' tried')
  // (Plan v3.4.1 had two, on the stair up to the Asylum: he came back at its foot. Since the Temple of Concord stands beside it there are none.)
  assert.deepEqual(far, [])
})
test('a great building put where open ground was (plan v3.4.2): an older trial save comes out beside it, one made inside stays inside', async () => {
  const { greatAt } = await import('../src/landmarks/great.js')
  for (const id of ['curia', 'aemilia', 'arch-severus']) {
    let inside = 0
    for (let x = -110; x <= 80; x++)
      for (let z = -110; z <= 10; z++) {
        if (greatAt(x, z)?.id !== id || !walkable(x, z)) continue
        if (inside++ % 7) continue
        const file = saveFile({ ...fresh(), x, z })
        const same = open(json(file))
        assert.deepEqual([same.x, same.z], [x, z], 'saved in ' + id)
        const [u, v] = unturned(x, z).map(Math.round)
        if (Math.hypot(...turned(u, v).map((n, i) => n - [x, z][i])) > 2) continue
        file.maps = { rome2: { at: [u, v, file.x, file.z] } } // as the build before wrote it, when that spot was open ground
        const out = open(json(file))
        assert.ok(walkable(out.x, out.z) && !greatAt(out.x, out.z), `${id}: ${x}, ${z} opens at ${out.x}, ${out.z}`)
        assert.ok(apart(out, { x, z }) < 30 && route(out, { x: 0, z: 3 })?.length, `${id}: ${x}, ${z}, no way on from ${out.x}, ${out.z}`)
      }
    assert.ok(inside > 20, id + ': ' + inside + ' spots')
  }
})
test('ground that is a cliff now: he comes out at about the height he stood at, if there is any such ground near', async () => {
  const { elevation } = await import('../src/map/geography.js')
  const old = builds['2479a72'].world,
    [x0, x1, z0, z1] = old.bounds
  let moved = 0
  for (let x = x0; x <= x1; x++)
    for (let z = z0; z <= z1; z++) {
      if ((x * 3 + z) % 23 || !old.walkable(x, z) || old.shopAt({ x, z })) continue
      if (old.landmarkLots.some((o) => toLocal(o, x, z).every((v, i) => Math.abs(v) <= [o.w, o.d][i] / 2 + 0.2))) continue
      const at = { x: Math.round(x * 1.25), z: Math.round(z * 1.25) }
      if (walkable(at.x, at.z) && !world.shopAt(at)) continue
      moved++
      const q = forward({ x, z }),
        h = elevation(x * 1.25, z * 1.25)
      if (Math.abs(elevation(q.x, q.z) - h) <= 6 || Math.hypot(x + 150, z - 90) <= 8) continue
      for (let i = -8; i <= 8; i++)
        for (let j = -8; j <= 8; j++) {
          const c = { x: at.x + i, z: at.z + j }
          assert.ok(!walkable(c.x, c.z) || world.shopAt(c) || sideOf(c) !== sideOf({ x, z }, 1) || Math.abs(elevation(c.x, c.z) - h) > 2, JSON.stringify([{ x, z }, q, c]))
        }
    }
  assert.ok(moved > 500, moved + ' moved')
})
test('opened, saved and rolled back without a step: every place in the file is the very one it had', () => {
  const old = builds['2479a72']
  for (const p of [{ x: 230, z: 155 }, ...anywhere(old.world, 300)]) {
    const s = full(old.world.nearest(p), old.world),
      file = JSON.parse(old.write(s)),
      spots = (f) => [f, ...f.ground, ...f.watch.board.foes].map((q) => [q.x, q.z])
    let now = open(json(file))
    for (let i = 0; i < 3; i++) {
      const text = write(now)
      assert.deepEqual(spots(JSON.parse(text)), spots(file))
      now = open(text)
    }
    // A step, and it is his new place that counts.
    const to = world.nearest({ x: now.x + 9, z: now.z + 7 })
    if (apart(to, now) > 4) assert.notDeepEqual(spots(JSON.parse(write({ ...now, ...to })))[0], spots(file)[0])
  }
})
test('things put aside for a later build are converted with the rest', () => {
  const at = world.nearest({ x: 250, z: 300 })
  const s = { ...full(at), later: { ground: [{ id: 7, k: 'unheardof', n: 1, ...at, at: 95 }], bag: { unheardof: 2 } } }
  const file = JSON.parse(write(s))
  assert.ok(apart(file.later.ground[0], { x: at.x / 1.25, z: at.z / 1.25 }) < 20)
  assert.deepEqual(json(open(file)).later, json(s).later)
})
test('a fight keeps its shape', () => {
  const was = builds['5c060b5'].world
  for (const p of anywhere(was, 60)) {
    const s = full(p, was),
      b = open(s)
    for (const [i, e] of b.watch.board.foes.entries()) assert.ok(Math.abs(apart(e, b) - apart(s.watch.board.foes[i], s)) < 14, JSON.stringify([p, b.x, b.z]))
  }
})
test('a foe across a wall or the river from him stays on his own side, and near where he stood', () => {
  const was = builds['9844671'].world
  let across = 0
  for (const p of anywhere(was, 3000)) {
    const q = was.nearest({ x: p.x + roll(101) - 50, z: p.z + roll(101) - 50 })
    if (apart(p, q) > 58 || sideOf(p, 1) === sideOf(q, 1) || sideOf(q, 1) === 'island') continue
    const s = full(p, was)
    Object.assign(s.watch.board.foes[0], q)
    const foe = open(s).watch.board.foes[0]
    assert.equal(sideOf(foe), sideOf(q, 1), JSON.stringify([p, q, foe]))
    assert.ok(apart(foe, { x: q.x * 1.25, z: q.z * 1.25 }) < 45, JSON.stringify([p, q, foe]))
    across++
  }
  assert.ok(across > 40, across + ' across')
  // The review's own case (22 Dec): both foes came out on one spot, far off and outside the wall they stood inside.
  const s = full({ x: -746, z: -169 }, was), at = [{ x: -688, z: -168 }, { x: -691, z: -171 }]
  s.watch.board.foes.forEach((e, i) => Object.assign(e, at[i]))
  const b = open(s), foes = b.watch.board.foes
  foes.forEach((e, i) => assert.ok(apart(e, { x: at[i].x * 1.25, z: at[i].z * 1.25 }) < 25 && sideOf(e) === sideOf(at[i], 1) && apart(e, b) < 90, JSON.stringify([b.x, b.z, e])))
  assert.ok(apart(...foes) > 0, 'two foes, two spots')
})
test('things lying in the south of Ostia outlast every older build', () => {
  for (const id in builds) {
    const s = full(world.nearest({ x: 0, z: 12 }))
    s.ground.push({ id: 3, k: 'coin', n: 4, x: 2230, z: 250, at: 92 })
    const back = open(builds[id].write(builds[id].open(write(s))))
    assert.deepEqual(back.ground.filter((q) => q.id === 3).map((q) => [q.x, q.z, q.n]), [[2230, 250, 4]], id)
  }
})
test('a fight at the very edge of the map: the file stays one that every build opens', () => {
  const { nearest } = world
  for (const [x, z] of [[1717, 0], [1700, 300], [-1732, 0], [-1712, 0], [-1705, -200], [0, 1325], [0, -1417], [0, -1398], [200, -1390], [1717, 1325]]) {
    const s = full(nearest({ x, z }))
    s.watch.board.foes.forEach((e, i) => Object.assign(e, nearest({ x: s.x + Math.sign(s.x) * 25 * (1 - i), z: s.z + Math.sign(s.z) * 25 * i })))
    const file = saveFile(s)
    for (const e of file.watch.board.foes) assert.ok(e.x >= -1386 && e.x <= 1374 && e.z >= -1134 && e.z <= 1060, x + ', ' + z)
    const text = JSON.stringify(file)
    assert.ok(open(text), 'this build')
    for (const id in builds) assert.ok(builds[id].open(text), id)
  }
})
test('a main.js from before the bigger map cannot start with this build (it asks for packSave)', async () => {
  assert.ok(!('packSave' in (await import('../src/map/regions.js'))))
})
test('very old saves: the first small city, and before the great walls', () => {
  const first = { ...fresh(), x: 3, z: 4 }
  delete first.cityScale
  delete first.atlas
  delete first.masonry
  // (Inside the walls of what is now the Temple of Castor: beside it, or before its steps.)
  const castor = world.landmarkLots.find((o) => o.kind === 'castor'),
    beside = open(first)
  assert.ok(walkable(beside.x, beside.z) && apart(beside, castor) < Math.hypot(castor.w, castor.d) / 2 + 4)
  assert.equal(open({ ...first, x: 40 }), null)
  const seven = { ...fresh(), x: 800, z: 10, atlas: 7, masonry: undefined }
  assert.ok(apart(open(json(seven)), { x: 1000, z: 13 }) < 40)
  assert.equal(open(json({ ...seven, x: 900 })), null)
  assert.ok(open(json({ ...fresh(), masonry: 1, x: -400, z: 300 })))
})
test('hand-edited and damaged saves: a bad place costs what it always did, a bad mark costs nothing', () => {
  const s = full(world.nearest({ x: -100, z: 150 })),
    file = JSON.parse(write(s))
  const at = [file.x, file.z],
    rome2 = file.maps.rome3
  for (const maps of [null, 5, 'x', [], {}, { rome2: null }, { rome2: {} }, { rome2: { at: ['a', 4, ...at] } }, { rome2: { at: [9e9, 0, ...at] } }, { rome2: { at: [1750, 0, ...at] } }, { rome2: { at: [5, 5, 1, 1] } }, { rome3: { at: [5, 5, 1, 1] } }, { rome3: { at: [9e9, 0, ...at] } }, { rome4: { at: [5, 5, ...at] } }, { rome2: { ...rome2, foes: 7, ground: [3] } }, { rome2: { ...rome2, foes: [null, [1, 2]], ground: { 1: 'x', 2: null } } }, { __proto__: { at: 1 }, constructor: { at } }]) {
    const got = open({ ...file, maps })
    assert.ok(got && walkable(got.x, got.z), JSON.stringify(maps))
    assert.deepEqual(goods(got), goods(s))
    assert.ok(apart(got, s) < 30, JSON.stringify(maps) + ' put him ' + apart(got, s) + ' m off')
  }
  // A mark naming ground that has been built on: the nearest free spot.
  const wall = [...Array(400).keys()].map((i) => ({ x: i - 200, z: 0 })).find((p) => !walkable(p.x, p.z))
  const moved = open({ ...file, maps: { rome3: { at: [wall.x, wall.z, ...at] } } })
  assert.ok(walkable(moved.x, moved.z) && apart(moved, wall) < 30)
  for (const bad of [{ x: 1500 }, { x: -1700 }, { z: 1300 }, { x: 1.5 }, { x: '5' }, { x: null }, { atlas: 9 }, { cityScale: 0, x: 50 }]) assert.equal(open({ ...file, ...bad }), null, JSON.stringify(bad))
  assert.equal(open({ ...file, ground: [{ id: 1, k: 'coin', n: 1, x: 1600, z: 0, at: 1 }] }), null)
  for (const text of ['', '{', 'null', '7', '[]', '"x"']) assert.equal(open(text), null)
})
test('a new journey and an import start clean', () => {
  const s = fresh()
  assert.ok(walkable(s.x, s.z))
  const live = full(world.nearest({ x: 700, z: 0 }))
  replaceSave(live, open(builds['8dad558'].write({ ...builds['8dad558'].game.fresh(), x: 10, z: 5, gold: 3 })))
  assert.equal(live.gold, 3)
  const [x, z] = turned(12, 6) // (with the Forum)
  assert.ok(apart(live, { x, z }) < 3)
})
test('online, the bigger city has a room of its own', async () => {
  const { serverUrl, alone, TOGETHER } = await import('../src/network/presence.js')
  // Until TOGETHER says so, the bigger map opens no connection whatever the address: never /mp2, and never /mp.
  assert.equal(alone, !TOGETHER)
  for (const at of ['https://rometerra.tirothepa.com/', 'https://rometerra.tirothepa.com/?mp=ws://127.0.0.1:5/mp', 'http://127.0.0.1:1/?mp=ws://127.0.0.1:5/mp2']) assert.equal(serverUrl(new URL(at)), TOGETHER ? serverUrl(new URL(at), false) : null)
  assert.equal(serverUrl(new URL('https://rometerra.tirothepa.com/'), false), 'wss://rometerra.tirothepa.com/mp2')
  assert.equal(serverUrl(new URL('http://127.0.0.1:1/?mp=ws://127.0.0.1:5/mp'), false), null)
  assert.equal(serverUrl(new URL('http://127.0.0.1:1/?mp=ws://127.0.0.1:5/mp2'), false), 'ws://127.0.0.1:5/mp2')
})
