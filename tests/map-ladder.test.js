import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ladder, ladderHtml, rungs } from '../map-ladder.js'
import { mapKinds } from '../atlas-view.js'

const on = (st) => rungs.map((q) => q.id).filter(st.isOn)
test('the map opens calm: everything but the shops’ signs, and the bank as before', () => {
  const st = ladder(), shown = st.showing()
  assert.deepEqual(on(st), ['quest', 'errand', 'landmark', 'people', 'rival', 'training'])
  for (const k of ['quest', 'errand', 'people', 'trade', 'supplies', 'rival', 'training', 'shortcut', 'event', 'boss', 'player']) assert.ok(shown.has(k), k)
  assert.ok(!shown.has('shops'))
  assert.equal(st.off, 1)
  assert.equal(st.solo, null)
})
test('each rung goes on and off by itself, several at once', () => {
  const st = ladder()
  st.toggle('trade')
  assert.ok(st.showing().has('shops') && st.off === 0)
  st.toggle('landmark'); st.toggle('errand')
  assert.equal(st.off, 2)
  assert.ok(!st.showing().has('landmark') && !st.showing().has('errand') && !st.showing().has('boss') && st.showing().has('quest'))
  st.toggle('trade')
  assert.ok(!st.showing().has('shops') && !st.showing().has('trade'), 'the bank goes with the shops once he has chosen')
  st.toggle('nonsense')
  assert.equal(st.off, 3)
})
test('All and None; only the shops is None and then Shops', () => {
  const st = ladder()
  st.all()
  assert.equal(st.off, 0)
  st.all()
  assert.equal(st.off, 7)
  assert.deepEqual([...st.showing()], ['player'])
  st.toggle('trade')
  assert.equal(st.solo, 'trade')
  st.all()
  assert.equal(st.off, 0)
})
test('one kind asked for by the Find page or the game, and back to what he had chosen', () => {
  const st = ladder()
  st.toggle('rival')
  st.just('errand'); st.just('gate'); st.just('errand')
  assert.deepEqual(on(st), ['errand', 'landmark'])
  assert.equal(st.solo, 'errand')
  st.just(null)
  assert.equal(st.only, null)
  assert.ok(!st.isOn('rival') && st.isOn('quest') && st.showing().has('trade'))
  st.just('gate')
  assert.ok(st.showing().has('gate'))
  st.toggle('quest')
  assert.equal(st.only, null, 'a rung he taps is his own choice again')
  st.reveal('boss')
  assert.ok(st.isOn('errand'))
})
test('seven rungs, Quests at the bottom, the list beside the errands, no kind that the map doesn’t have', () => {
  const html = ladderHtml(), known = new Set([...mapKinds.map(([k]) => k), 'shops'])
  assert.deepEqual([...html.matchAll(/data-act="maprung (\w+)"/g)].map((m) => m[1]), ['quest', 'errand', 'trade', 'landmark', 'people', 'rival', 'training'])
  assert.match(html, /data-act="errands"[^>]*>List</)
  for (const q of rungs) for (const k of q.shows) assert.ok(known.has(k), k)
})
test('beside Cacus the arrow stays', () => {
  assert.doesNotMatch(readFileSync(new URL('../multiplayer.css', import.meta.url), 'utf8'), /inPit #bearing/)
})
