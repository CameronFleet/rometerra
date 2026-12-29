// M3 (W3): the barge, the way between the two places, Ostia's map and its neighbours, without a browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { readFileSync } from 'node:fs'
import { fresh, restore } from '../src/game/game.js'
import { newJourney } from '../src/game/tutorial.js'
import { walkable, route, distance, sites } from '../src/city/world.js'
import { regions, regionWalkable, packRegions, unpackSave } from '../src/map/regions.js'
import { savable } from '../src/player/savespot.js'
import { PLACES, blocked } from '../src/ostia/ostia.js'
import { QUAYS, SHOTS, SEEN, canRide, firstRide, markRide, leg, length, shotAt, staging, camera, caption, worldOf } from '../src/ostia/barge.js'
import { catalogue, filters, filterCounts, chartOf, rome } from '../src/map/map.js'
import { charts } from '../src/map/region-map.js'
import { text } from '../quests/text-ostia.js'
import { publicFiles } from '../files.js'
import { imports } from '../src/game/game.js'

test('who may ride: nobody on the First Day, everybody after it, and nothing is written down for it', () => {
  const s = newJourney()
  assert.equal(canRide(s), false)
  assert.equal(canRide({ ...s, quests: { prologue: { done: true } } }), true)
  assert.equal(canRide(fresh()), true, 'a save from before the story')
  assert.equal(canRide({ ...s, unlocks: ['barge'] }), true, 'the unlock of 4.2')
  assert.equal(canRide({ ...s, flags: { [SEEN.down]: true } }), true, 'he has been before')
  const before = JSON.stringify(s)
  canRide(s)
  assert.equal(JSON.stringify(s), before)
})
test('a ride leaves only a flag in the save, and the save goes round', smaller, () => {
  const s = fresh()
  assert.ok(firstRide(s, 'down') && firstRide(s, 'up'))
  markRide(s, 'down')
  assert.ok(!firstRide(s, 'down') && firstRide(s, 'up'))
  Object.assign(s, { x: QUAYS.ostia.x, z: QUAYS.ostia.z })
  const out = JSON.parse(JSON.stringify(savable(packRegions(s))))
  assert.deepEqual([out.x, out.z, out.abroad.id], [-150, 90, 'ostia'])
  const back = restore(JSON.stringify(out), null)
  assert.equal(back.flags[SEEN.down], true)
  assert.equal(back.x, QUAYS.ostia.x)
})
test('both quays can be stood on and walked to', smaller, () => {
  const { rome: r, ostia: o } = QUAYS,
    spot = ({ x, z }) => ({ x, z })
  assert.ok(walkable(r.x, r.z) && regionWalkable(regions.ostia, o.x, o.z))
  assert.ok(route({ x: -150, z: 90 }, spot(r)).length < 160)
  assert.ok(route({ x: 0, z: 12 }, spot(r)))
  assert.ok(distance(r, r.man) < 4.6 && distance(o, o.man) < 4.6)
  assert.ok(!walkable(Math.round(r.barge.x), Math.round(r.barge.z)), 'the hull lies in the water')
  assert.deepEqual(savable(r).x, r.x, 'the older builds open a save made there')
})
test('the arrow finds a way to the quay for a goal in the other world', () => {
  const { rome: r, ostia: o } = QUAYS
  for (const [from, to, quay] of [[{ x: o.x + 60, z: o.z + 14 }, r, o], [{ x: r.x + 20, z: r.z - 40 }, o, r]]) {
    const way = route(from, leg(from, { x: to.x, z: to.z }))
    assert.ok(way?.length && distance(way.at(-1), quay) < 1.6, JSON.stringify(from))
  }
})
test('a goal in the other place becomes this one’s quay, one here stays as it is', () => {
  const home = { x: 0, z: 12 }, there = { x: PLACES.forum.x, z: PLACES.forum.z }
  assert.equal(leg(home, sites.flavia), null)
  assert.equal(leg(there, PLACES.beach), null)
  const out = leg(home, { name: 'The grain office', ...PLACES.office }), back = leg(there, sites.flavia)
  assert.deepEqual([out.x, out.z, out.to], [QUAYS.rome.x, QUAYS.rome.z, 'ostia'])
  assert.deepEqual([back.x, back.z, back.to], [QUAYS.ostia.x, QUAYS.ostia.z, 'rome'])
  assert.equal(back.via, sites.flavia)
  assert.equal(leg(home, null), null)
})
test('the film: about 40 seconds, a caption and a finite camera in every shot', () => {
  assert.ok(Math.abs(length(SHOTS.down) - 40) <= 2)
  assert.ok(length(SHOTS.up) < 15)
  for (const list of Object.values(SHOTS)) {
    assert.equal(shotAt(list, length(list)), null)
    let from = 0
    for (const q of list) {
      assert.equal(shotAt(list, from + 0.01).id, q.id)
      from += q.dur
      assert.ok(caption(q.id)?.[1], q.id)
      for (const k of [0, 0.5, 1]) {
        const { eye, aim } = camera(q.id, k, k * q.dur)
        assert.ok([...eye, ...aim].every(Number.isFinite), q.id)
        assert.ok(eye[1] > 1 && Math.hypot(...eye.map((v, i) => v - aim[i])) > 2, q.id)
        for (const o of staging(q.id, k * q.dur).barges) assert.ok(!walkable(Math.round(o.x), Math.round(o.z)), q.id + ': the barge is on the water')
        for (const o of staging(q.id, k * q.dur).teams) assert.ok(walkable(Math.round(o.x), Math.round(o.z)), q.id + ': the men on the rope are on land')
      }
    }
  }
})
test('Ostia’s map: its own places, all of them reachable, and the way to Rome', () => {
  assert.equal(chartOf(QUAYS.rome), rome)
  assert.equal(chartOf(QUAYS.ostia), charts.ostia)
  const back = leg(PLACES.forum, sites.flavia)
  const list = catalogue({ state: fresh(), goal: back, chart: charts.ostia })
  assert.equal(new Set(list.map((e) => e.key)).size, list.length, 'every key once')
  for (const e of list) {
    assert.ok(!/\s/.test(e.key), e.key)
    assert.equal(worldOf(e), 'ostia', e.name)
    assert.ok(filters.some((f) => f.key === e.f), e.f)
    assert.ok(route(QUAYS.ostia, { x: e.x, z: e.z }), e.name + ' can be walked to')
  }
  assert.ok(list.some((e) => e.key === 'goal' && /barge to Rome/i.test(e.name)))
  const n = filterCounts(list)
  assert.ok(n.landmark > 5 && n.people >= 3 && n.trade === 2 && n.gate === 5 && n.road > 15)
  assert.ok(!list.some((e) => /fight|cove-ship/.test(e.key)))
  // And Rome's says how to reach Ostia, and shows nothing of Ostia's.
  const city = catalogue({ state: fresh(), extras: [{ id: 'q', type: 'quest', name: 'x', x: PLACES.office.x, z: PLACES.office.z }] })
  assert.ok(city.some((e) => e.act === 'abroad barge-rome'))
  assert.ok(city.every((e) => worldOf(e) === 'rome'))
})
test('the neighbours stand on open ground and have something to say; the stall sells what the forge needs', () => {
  for (const [id, o] of Object.entries(text.people)) {
    assert.ok(PLACES[o.where], id)
    assert.ok(o.lines.length && o.lines.every((l) => l.length < 170), id)
    assert.ok(!blocked(PLACES[o.where].x, PLACES[o.where].z), id)
  }
  assert.ok(Object.values(text.people).filter((o) => o.kind === 'talk').length >= 3)
  for (const k of ['copper', 'tin', 'bloom']) assert.ok(imports[k])
})
test('the new files are served, and say nothing with a dash or an emoji', () => {
  for (const f of ['barge.js', 'barge-view.js', 'abroad.js', 'region-map.js', 'quests/text-ostia.js']) assert.ok(publicFiles.has(f), f)
  const words = JSON.stringify(text)
  assert.ok(!/[—–]|\p{Extended_Pictographic}/u.test(words))
})
