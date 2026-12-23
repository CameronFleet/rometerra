// The followed quest's line over the bottom bar, and the flag that untracks it (quest-pill.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fresh, restore, replaceSave, finish } from '../game.js'
import { newJourney, advanceLesson, lessons } from '../tutorial.js'
import { isTracked, untrack, retrack, choosesQuest, pillState, pillClock, plainHint, OPEN_MS } from '../quest-pill.js'
import * as Q from '../quests.js'
import '../quests/index.js'

const again = (s) => restore(JSON.stringify(s), null)
test('an old save is a tracked one; the flag lives through save, reload and backup', () => {
  assert.ok(isTracked(fresh()) && isTracked(newJourney()) && isTracked(again(fresh())))
  assert.ok(isTracked(restore(readFileSync(new URL('./fixtures/v2-veteran.json', import.meta.url), 'utf8'), null)))
  const s = fresh()
  untrack(s)
  const back = again(s)
  assert.equal(back.untracked, true)
  assert.deepEqual([back.track, back.focus, back.errand], [s.track, s.focus, s.errand], 'what he followed is still there')
  const live = fresh()
  replaceSave(live, back)
  assert.equal(live.untracked, true, 'a restored backup')
  replaceSave(live, fresh())
  assert.ok(isTracked(live), 'and the flag goes with a save that has none')
  for (const bad of [false, 0, 1, 'yes', null, {}]) assert.ok(isTracked(again({ ...fresh(), untracked: bad })), String(bad))
})
test('only his own choice tracks again', () => {
  for (const [a, k] of [['follow', 'main'], ['track', 'nia'], ['visit', 'orders'], ['walk', 'story0'], ['unpark'], ['resumeJob'], ['m1', 'begin'], ['m1', 'follow'], ['m1', 'golog']]) assert.ok(choosesQuest(a, k), a + ' ' + k)
  for (const [a, k] of [['go', 'flavia'], ['m1', 'log'], ['m1', 'next'], ['m1', 'now'], ['close'], ['untrack'], ['finish', 'main']]) assert.ok(!choosesQuest(a, k), a + ' ' + k)
  const s = fresh()
  untrack(s)
  assert.equal(retrack(s), true)
  assert.equal(retrack(s), false)
  assert.ok(!('untracked' in s))
})
test('a finished quest hands over to the next and stays untracked', () => {
  const s = fresh()
  Object.assign(s, { track: 'orders', bag: { bread: 2 } })
  untrack(s)
  assert.ok(finish(s, 'board', 'orders'))
  assert.equal(isTracked(s), false)
  Q.start(s, 'prologue')
  s.focus = 'q:prologue'
  Q.complete(s, 'prologue')
  assert.equal(isTracked(s), false)
})
test('the First Day counts on while it is untracked, over a reload too', () => {
  let s = newJourney()
  untrack(s)
  for (const [key, , , , retired] of lessons) {
    if (retired) continue
    if (key === 'eat') s = again(s)
    assert.ok(advanceLesson(s, key), key)
    assert.equal(isTracked(s), false, key)
  }
  assert.ok(s.graduate && s.intro == null)
  for (const [key, hint] of lessons.filter((l) => !l[4])) {
    const said = plainHint([key, hint], s)
    assert.doesNotMatch(said, /tap Go|Tap Train/, key + ': no word of a button that is not there')
    assert.ok(said)
  }
})
test('nothing, one line, the card', () => {
  assert.equal(pillState({ tracked: false, open: true }), '')
  assert.equal(pillState({ tracked: true }), 'slim')
  assert.equal(pillState({ tracked: true, open: true }), 'open')
  assert.equal(pillState({ tracked: false, walk: true }), 'slim', 'a walk to a place picked on the map has its line')
})
test('it opens for four seconds at a new step, after a fight if there is one, and stays open from a tap', () => {
  const c = pillClock()
  assert.equal(c.open(0, false), false)
  c.step()
  assert.equal(c.open(10, true), false, 'not over a fight')
  assert.equal(c.open(1000, false), true)
  assert.equal(c.open(1000 + OPEN_MS - 1, false), true)
  assert.equal(c.open(1000 + OPEN_MS, false), false)
  c.step()
  c.open(10000, false)
  assert.equal(c.open(11000, true), false, 'a fight begins')
  assert.equal(c.open(20000, false), true, 'and it is shown after it')
  c.shut()
  assert.equal(c.open(20001, false), false)
  c.tap()
  assert.equal(c.open(90000, false), true)
  c.tap()
  assert.equal(c.open(90002, false), false)
  c.tap()
  c.away()
  assert.equal(c.open(90004, false), false)
  c.step()
  c.open(90500, false)
  c.tap()
  assert.equal(c.open(99000, false), true, 'a tap in its four seconds keeps it')
  c.tap()
  c.step()
  c.open(91000, false)
  c.away()
  assert.equal(c.open(91500, false), true, 'a tap in the street does not take the news away')
})
