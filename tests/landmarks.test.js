// The three landmark buildings (landmarks.js), and saves parked where they changed the ground, both ways: over every
// cell of the map, against the real older builds f629f9c and 069587c taken out of git.
import test from 'node:test'
import assert from 'node:assert/strict'
import { known } from './known-faults.js'
import { smaller } from './old-map.js'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fresh, restore } from '../src/game/game.js'
import { packRegions } from '../src/map/regions.js'
import * as world from '../src/city/world.js'
import '../src/buildings/yards.js'
import '../src/quests/quest-places.js'
import '../src/city/compita.js'
import { savable, unwall, fresh as opened } from '../src/player/savespot.js'
import { landmarks, landmark, landmarkAt, solidAt, outside, inside, deck, boxes } from '../src/landmarks/landmarks.js'
import { elevation } from '../src/map/geography.js'
import { shrines } from '../src/landmarks/monuments.js'
import { directory } from '../src/map/map.js'
const { walkable, route, sites, nearest } = world
const root = new URL('..', import.meta.url).pathname
const EDGE = [1386, 1134]
const every = (fn) => {
  for (let z = -EDGE[1]; z <= EDGE[1]; z++) for (let x = -EDGE[0]; x <= EDGE[0]; x++) fn(x, z)
}
async function past(commit) {
  const dir = mkdtempSync(join(tmpdir(), 'rome-' + commit + '-'))
  test.after(() => rmSync(dir, { recursive: true, force: true }))
  execFileSync('sh', ['-c', 'git archive ' + commit + ' -- "*.js" package.json | tar -x -C "$0"', dir], { cwd: root })
  symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'))
  const load = (f) => import(pathToFileURL(join(dir, f)))
  const game = await load('game.js'),
    w = await load('world.js')
  for (const f of ['yards.js', 'quest-places.js', 'compita.js']) await load(f).catch((e) => assert.equal(e.code, 'ERR_MODULE_NOT_FOUND', f)) // (f629f9c has fewer)
  return { commit, restore: game.restore, fresh: game.fresh, walkable: w.walkable }
}
const builds = [await past('f629f9c'), await past('069587c')]
// Ground joined to the Forum.
const joined = (() => {
  const met = new Set(['0,3']),
    list = [[0, 3]]
  for (let n = 0; n < list.length; n++)
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = list[n][0] + a, z = list[n][1] + b, k = x + ',' + z
      if (!met.has(k) && walkable(x, z)) met.add(k), list.push([x, z])
    }
  return (x, z) => met.has(x + ',' + z)
})()
const around = (o, r) => {
  const out = []
  for (let x = Math.floor(o.x - r); x <= o.x + r; x++) for (let z = Math.floor(o.z - r); z <= o.z + r; z++) out.push([x, z])
  return out
}

test('a save, a dropped thing or a street fight on ground that is now solid loads on open, joined ground close by', smaller, () => {
  for (const old of builds) {
    let n = 0
    every((x, z) => {
      if (walkable(x, z) || !old.walkable(x, z) || !landmarks.some((o) => Math.hypot(x - o.x, z - o.z) < o.reach + 20)) return
      n++
      const s = { ...old.fresh(), x, z, gold: 41, serial: 9, played: 50, ground: [{ id: 1, k: 'bread', n: 1, x, z, at: 1 }] }
      const got = restore(JSON.stringify(s), null)
      assert.ok(got, `${old.commit}: refused at ${x},${z}`)
      assert.equal(got.gold, 41)
      for (const q of [got, got.ground[0]]) {
        assert.ok(walkable(q.x, q.z) && joined(q.x, q.z), `${x},${z} went to ${q.x},${q.z}`)
        assert.ok(Math.hypot(q.x - x, q.z - z) < 24, `${x},${z} went far, to ${q.x},${q.z}`)
      }
    })
    assert.ok(n > 700, old.commit + ' ' + n)
  }
})
test('a street fight saved on such ground loads with its men on open ground', () => {
  const o = landmark.portunus
  const s = { ...fresh(), x: -172, z: 156 }
  const foes = [{ x: Math.round(o.x), z: Math.round(o.z) }]
  s.watch = { ...s.watch, board: { ...(s.watch?.board || {}), foes } }
  const list = structuredClone(s)
  unwall(list)
  assert.ok(joined(list.watch.board.foes[0].x, list.watch.board.foes[0].z))
})
test('a save made on any ground opened since loads in both older builds, on the spot it names', smaller, () => {
  const missing = {}
  for (const old of builds) {
    let n = 0
    every((x, z) => {
      if (!walkable(x, z) || old.walkable(x, z)) return
      n++
      if (!opened(x, z)) return void (missing[z] ??= new Set()).add(x)
      const s = savable({ ...fresh(), serial: 9, played: 50, x, z, ground: [{ id: 1, k: 'bread', n: 1, x, z, at: 1 }] })
      const file = JSON.stringify(packRegions(s))
      for (const b of builds) {
        const got = b.restore(file, null)
        assert.ok(got, `${b.commit} refuses ${x},${z}`)
        assert.deepEqual([got.x, got.z, got.ground[0].x, got.ground[0].z], [s.x, s.z, s.ground[0].x, s.ground[0].z], `${b.commit} moves ${x},${z}`)
        assert.ok(b.walkable(s.x, s.z), b.commit)
      }
      assert.ok(walkable(s.x, s.z) && Math.hypot(s.x - x, s.z - z) < 24)
    })
    assert.ok(n > 100, old.commit + ' ' + n)
  }
  assert.deepEqual(Object.entries(missing).map(([z, xs]) => z + ':' + [...xs]), [], 'add these rows to FRESH in savespot.js')
})
test('what is drawn is solid, and what he can walk up joins the street without a drop', () => {
  const high = []
  for (const o of landmarks) {
    let up = 0
    for (const [x, z] of around(o, o.reach)) {
      if (landmarkAt(x, z) !== o) continue
      if (solidAt(o, x, z, 0)) assert.ok(!walkable(x, z), `${o.id}: open inside a wall at ${x},${z}`)
      if (!walkable(x, z)) continue
      if (deck(x, z) > 0.2) up++
      // From any cell to the next he never climbs more than a leg's length.
      for (const [a, b] of [[1, 0], [0, 1]]) {
        if (!walkable(x + a, z + b)) continue
        const step = Math.abs(elevation(x, z) + deck(x, z) - elevation(x + a, z + b) - deck(x + a, z + b))
        if (!(step < 0.9)) high.push(`${o.id}: a step of ${step.toFixed(2)} m at ${x},${z}`)
      }
      assert.ok(joined(x, z), `${o.id}: ${x},${z} is cut off`)
    }
    if (o.base === undefined) assert.ok(up > 40, o.id + ' can be climbed: ' + up)
    // The middle of its door is shut by the low gate, and its front can be reached.
    assert.ok(route({ x: 0, z: 3 }, nearest(outside(o, ...o.arrive))), o.id)
    assert.ok(boxes[o.id].length > 1)
  }
  known('high-steps', high)
})
test('he stands on the drawn steps: the heights match the model at the middle of each tread', () => {
  const p = landmark.portunus,
    r = landmark.hercules
  for (let i = 0; i < 13; i++) {
    const q = outside(p, 0, 7.59 + 0.36 * (12 - i) - 0.18)
    assert.ok(Math.abs(deck(q.x, q.z) - (2.5 / 13) * (i + 1)) < 0.02, 'tread ' + i)
  }
  for (const [i, a] of [9.265, 8.8, 8.335].entries()) {
    const q = outside(r, 0, a)
    assert.ok(Math.abs(deck(q.x, q.z) - 0.27 * (i + 1)) < 0.02, 'ring ' + i)
  }
  assert.equal(deck(...Object.values(outside(p, 0, 3))), 2.5)
  assert.equal(deck(-150, 200), 0)
})
test('names, marks and the index list: one temple of Portunus, every other id unchanged', async () => {
  assert.ok(!shrines.some((m) => /Fortuna Virilis/.test(m.name)))
  assert.equal(shrines.filter((m) => /Portunus/.test(m.name)).length, 1)
  assert.deepEqual([shrines[44].name, shrines[44].id], ['XI 5 · Portunus', 'mark44'])
  assert.deepEqual([shrines[45].name, shrines[45].id], ['XI 6 · Hercules Victor', 'mark45'])
  for (const m of shrines.filter((m) => m.landmark)) {
    assert.ok(directory.some((d) => d.name === m.name), m.name)
    assert.ok(route({ x: 0, z: 3 }, m), m.name)
  }
  assert.equal(sites.records.name, 'Tabularium')
  assert.ok(route({ x: 0, z: 3 }, sites.records))
  assert.ok(inside(landmark.records, sites.records.arrive.x, sites.records.arrive.z)[1] > 10)
})
