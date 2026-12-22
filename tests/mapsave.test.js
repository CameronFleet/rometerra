// The bigger city and old saves (mapsave.js). This file runs on map 2; the older builds are the real ones, out of git.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
process.env.ROME_MAP = '2'
const { fresh, restore, replaceSave, saveKey } = await import('../game.js')
const { saveFile, forward, sideOf } = await import('../mapsave.js')
const world = await import('../world.js')
const { regions } = await import('../regions.js')
const { toLocal } = await import('../streetplan.js')
const { MAP, LIVE } = await import('../extent.js')
const { walkable, bounds } = world
const root = new URL('..', import.meta.url).pathname
const dirs = []
const builds = {}
// The live builds before this one, and m3 with the barge. Add a build here when it goes live.
for (const id of ['069587c', '8dad558', 'eb2b76f', 'de612cb', '5c060b5']) {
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
    write: (s) => JSON.stringify(spot.savable(regions ? regions.packSave(s) : s)),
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
  assert.equal(readFileSync(join(root, 'map-1.js'), 'utf8') === now, true, 'run tools/freeze-map1.mjs again')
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
        if (o.x === base.x && o.z === base.z) assert.deepEqual([straight.x, straight.z], [s.x, s.z])
        else assert.ok(apart(straight, s) < 90, 'drift of ' + apart(straight, s))
        // Now he walks on in the old build and saves: that is where he is on the new map.
        const walk = old.world.nearest({ x: o.x + 6, z: o.z - 5 })
        Object.assign(o, walk)
        const back = open(old.write(o))
        assert.deepEqual(goods(back), before)
        const at = forward(walk)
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
test('very old saves: the first small city, and before the great walls', () => {
  const first = { ...fresh(), x: 3, z: 4 }
  delete first.cityScale
  delete first.atlas
  delete first.masonry
  assert.ok(apart(open(first), { x: 19, z: 25 }) < 12)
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
    { rome2 } = file.maps
  for (const maps of [null, 5, 'x', [], {}, { rome2: null }, { rome2: {} }, { rome2: { at: ['a', 4, ...at] } }, { rome2: { at: [9e9, 0, ...at] } }, { rome2: { at: [1750, 0, ...at] } }, { rome2: { at: [5, 5, 1, 1] } }, { rome3: { at: [5, 5, ...at] } }, { rome2: { ...rome2, foes: 7, ground: [3] } }, { rome2: { ...rome2, foes: [null, [1, 2]], ground: { 1: 'x', 2: null } } }, { __proto__: { at: 1 }, constructor: { at } }]) {
    const got = open({ ...file, maps })
    assert.ok(got && walkable(got.x, got.z), JSON.stringify(maps))
    assert.deepEqual(goods(got), goods(s))
    assert.ok(apart(got, s) < 30, JSON.stringify(maps) + ' put him ' + apart(got, s) + ' m off')
  }
  // A mark naming ground that has been built on: the nearest free spot.
  const wall = [...Array(400).keys()].map((i) => ({ x: i - 200, z: 0 })).find((p) => !walkable(p.x, p.z))
  const moved = open({ ...file, maps: { rome2: { at: [wall.x, wall.z, ...at] } } })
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
  assert.ok(apart(live, { x: 12, z: 6 }) < 12)
})
test('online, the bigger city has a room of its own', async () => {
  const { serverUrl } = await import('../presence.js')
  assert.equal(serverUrl(new URL('https://rometerra.tirothepa.com/')), 'wss://rometerra.tirothepa.com/mp2')
  assert.equal(serverUrl(new URL('http://127.0.0.1:1/?mp=ws://127.0.0.1:5/mp')), null)
  assert.equal(serverUrl(new URL('http://127.0.0.1:1/?mp=ws://127.0.0.1:5/mp2')), 'ws://127.0.0.1:5/mp2')
})
