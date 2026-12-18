import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Group, Vector3, PerspectiveCamera } from 'three'
import { sites, walkable, nearest } from '../world.js'
import { elevation } from '../geography.js'
import { replaceSave, fresh, restore, destination, story, level } from '../game.js'
import { jobs } from '../jobs.js'
import { tales, progressTale, taleStep, scene, journal, conversation, trackedExtra } from '../stories.js'
import { catalog, give, setLevel } from '../testing.js'
import { contents } from '../satchel.js'
import { mapTarget } from '../map.js'
import {
  cancelPath,
  streetFov,
  groundMatrix,
  journey,
  radarWidth,
  resizeGesture,
  unproject,
} from '../roads.js'
const read = (k) => readFileSync(new URL(k, import.meta.url), 'utf8')
const round = (s) => restore(JSON.stringify(s), null)
test('Round 9 and 10 records survive with obsolete travel intentions discarded', () => {
  for (const sha of ['a30406d', '1af1a41']) {
    const old = JSON.parse(read('./fixtures/' + sha + '.json'))
    assert.deepEqual(round({ ...old, skip: true, shortcut: {}, pendingJump: 1, teleport: 'baths' }), fresh())
  }
  for (const file of ['main', 'view', 'civic'])
    assert.doesNotMatch(
      read('../' + file + '.js'),
      /shorten|shortcut|\.jump\(|path\.slice\(-|Object.assign\(p, route/i,
    )
})
test('north-up radar scales CSS taps independently of Lucius heading and honours pins', () => {
  const m = { x: 0, z: 3, hw: 240, hh: 156, scale: 480 / 86 }
  const c = {
    width: 480,
    height: 312,
    mapView: m,
    getBoundingClientRect: () => ({ left: 10, top: 8, width: 160, height: 104 }),
    pins: [],
  }
  const e = { clientX: 100, clientY: 58 }
  const point = mapTarget(c, e)
  assert.deepEqual(point, unproject(m, 270, 150))
  const path = journey(fresh(), point, 2)
  assert.deepEqual(path.at(-1), nearest(point))
  assert.ok(path.every((q) => walkable(q.x, q.z)))
  cancelPath(path)
  assert.equal(path.length, 0)
  c.pins.push({ x: 271, y: 150, n: sites.flavia })
  assert.equal(mapTarget(c, e), sites.flavia)
  const water = { x: sites.island.x, z: sites.island.z + 12 }
  assert.ok(journey(fresh(), water, 0))
})
test('resize gestures do not trigger travel, and the preference persists', () => {
  assert.equal(resizeGesture(2, 3, { x: 1, y: 4 }), false)
  assert.equal(resizeGesture(56, 3, { x: 1, y: 4 }), true)
  assert.equal(radarWidth(1, 390, 844), 96)
  assert.equal(radarWidth(500, 390, 844), 234)
  assert.equal(round({ ...fresh(), radar: 162 }).radar, 162)
})
test('Capitoline ascent and descent use one rigid transform per actor and constant street FOV', () => {
  const g = new Group(),
    camera = new PerspectiveCamera(streetFov, 390 / 844)
  let h = elevation(-65, -7)
  for (let i = 0; i <= 112; i++) {
    const z = -7 - Math.min(i, 112 - i) / 4
    g.position.set(-65, 0, z)
    g.rotation.y = i * 0.13
    g.updateMatrix()
    g.matrixAutoUpdate = false
    groundMatrix(g.matrix, -65, z)
    g.updateMatrixWorld(true)
    const scale = g.getWorldScale(new Vector3())
    assert.ok(scale.distanceTo(new Vector3(1, 1, 1)) < 1e-6)
    assert.ok(new Vector3(0, 1, 0).transformDirection(g.matrixWorld).distanceTo(new Vector3(0, 1, 0)) < 1e-8)
    assert.equal(g.matrixWorld.elements[13], elevation(-65, z))
    assert.ok(Math.abs(h - elevation(-65, z)) < 0.13)
    h = elevation(-65, z)
    assert.equal(camera.fov, 34)
  }
  assert.ok(elevation(-65, -21) > elevation(-65, -7) + 2)
})
test('quest arrow follows current supply, job and short story targets', () => {
  const s = fresh()
  s.track = 'main'
  s.step = 1
  assert.equal(destination(s), sites.livia)
  s.errand = 'vendor'
  assert.equal(destination(s), sites.flavia)
  assert.equal(journal(s).job, 'vendor')
  s.focus = 'story1'
  assert.equal(trackedExtra(s)[1], sites.runner)
})
test('each scene fits phone dialogue, including every dispatch, ledger choice, bath and paid job', () => {
  const s = fresh()
  const check = (lines) => {
    assert.ok(lines.length >= 3 && lines.length <= 8)
    assert.ok(
      lines.every((t) => t && t.length <= 140),
      lines.join('/'),
    )
    const d = conversation(lines)
    d.next()
    assert.equal(d.line, lines[1])
    d.skip()
    d.next()
    assert.equal(d.line, lines.at(-1))
    assert.ok(d.last)
  }
  for (let i = 0; i < 96; i++) {
    s.watch.index = i
    check(scene(s, 'watch'))
  }
  for (s.step = 0; s.step < story.length; s.step++) check(scene(s, 'main', story[s.step][0]))
  s.step = 6
  check(scene(s, 'main', 'rufus'))
  for (const key of ['orders', 'nia', 'rufus', ...Object.keys(jobs)]) check(scene(s, key))
  for (const id in jobs) {
    s.errand = id
    check(scene(s, 'deliver'))
  }
  for (s.bath.step = 0; s.bath.step < 4; s.bath.step++) check(scene(s, 'bath'))
})
test('three street comedies follow real paths and pay only once, including after restore', () => {
  let s = fresh()
  const initial = s.gold
  for (const [i, [name, steps]] of tales.entries()) {
    assert.ok(journal(s).active.some((t) => t.name === name))
    for (const [id] of steps) {
      assert.equal(taleStep(s, i)[0], id)
      assert.ok(scene(s, 'story' + i).every((t) => t.length <= 140))
      assert.ok(journey(s, sites[id], 0))
      assert.equal(progressTale(s, i, 'invalid'), false)
      assert.ok(progressTale(s, i, id))
      s = round(s)
    }
    assert.ok(journal(s).done.includes(name))
    assert.equal(progressTale(s, i, steps.at(-1)[0]), false)
  }
  assert.equal(s.gold, initial + 18)
  assert.equal(s.xp.Oratory, 36)
})
test('testing inventory respects stacks and capacity and round-trips every catalogue item', () => {
  for (const id of catalog) {
    const s = fresh()
    assert.equal(give(s, id, 1), '', id)
    assert.ok(contents(s).includes(id))
    assert.equal(round(s).test, true)
  }
  const s = fresh()
  assert.equal(give(s, 'bread', 10), '')
  assert.equal(give(s, 'gladius', 30), 'Inventory full · Make space first')
  assert.equal(give(s, 'gladius', 30 - contents(s).length), '')
  assert.equal(give(s, 'bread', 5), '')
  assert.equal(contents(s).length, 30)
  assert.equal(round(s).bag.bread, 15)
})
test('editor clamps to 1–99, saves the first use and starts each level at its threshold', () => {
  const s = fresh()
  assert.equal(setLevel(s, 'Cooking', -1), 1)
  const t = s.testSince
  assert.equal(setLevel(s, 'Cooking', 400), 99)
  for (const k in s.xp) {
    setLevel(s, k, 9)
    assert.equal(level(s.xp[k]), 9)
    assert.equal(s.xp[k], 1280)
  }
  assert.equal(round(s).testSince, t)
  assert.equal(round(s).test, true)
})
test('backup replacement transfers testing status and deletes it for a clean journey', () => {
  const s = fresh(),
    backup = round({ ...s, radar: 154, test: true, testSince: 456, tales: [1, 0, 0], focus: 'story0' })
  replaceSave(s, backup)
  assert.deepEqual(s, backup)
  replaceSave(s, fresh())
  assert.deepEqual(s, fresh())
})
