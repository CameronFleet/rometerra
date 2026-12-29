// The city, the arena and the shortcuts must know a story that has replaced a quest.
import test from 'node:test'
import assert from 'node:assert/strict'
import { cityMood } from '../src/city/city-mood.js'
import { fresh } from '../src/game/game.js'
import { fulfilled } from '../src/quests/quests.js'
import * as Q from '../src/quests/quests.js'
import { quests } from '../quests/index.js'
import { bind } from '../stories/old.js'
import * as SC from '../src/map/shortcuts.js'
import { sliceIds, sliceOver } from '../src/quests/quests-view.js'

const slots = (id, done) => ({ stories: { v: 1, paid: {}, slots: { [id]: { token: 3, data: done ? { done: true } : {}, check: null } } } })

test('the flight and the arrival end with the story that tells them', () => {
  const s = { ...fresh(), flags: { 'rubicon-news': true }, quests: { 'st-saturn': { at: 90 } }, receipts: slots('saturn') }
  assert.equal(cityMood(s).id, 'flight')
  s.receipts.stories.paid['saturn:junior'] = 1
  assert.equal(cityMood(s).id, 'normal')
  s.quests.doors = { at: 14 }
  assert.equal(cityMood(s).id, 'arrival')
  s.receipts.stories.paid['saturn:book'] = 1
  assert.equal(cityMood(s).id, 'normal', 'an old record left unfinished must not empty the city for good')
})

test('a finished story opens what its old quests opened, under its own name', () => {
  const switches = { saturn: true, post: true }
  bind({ id: 'saturn', name: 'Dust at Saturn', replaces: ['open-door', 'doors', 'lepidus'] }, undefined, switches)
  bind({ id: 'post', name: 'A Dead Man’s Post', replaces: ['prologue'] }, undefined, switches)
  const rope = SC.shortcuts.find((c) => c.id === 'tarpeian-descent')
  const s = { ...fresh(), quests: { 'st-saturn': { at: 0 } }, receipts: slots('saturn') }
  s.xp.Athletics = 1e7
  assert.deepEqual(SC.missing(s, rope).map((m) => m.text), ['Dust at Saturn'])
  assert.match(SC.lockedText(rope), /Dust at Saturn/)
  assert.doesNotMatch(SC.lockedText(rope) + SC.requirement(rope), /Open Door/)
  const needy = Object.values(quests).find((q) => q.requires?.quests?.includes('open-door') && q.id !== 'doors')
  assert.ok(Q.missing(s, needy).some((m) => m.text === 'Finish Dust at Saturn'))
  s.quests['st-saturn'] = { at: 250, done: true }
  assert.ok(SC.open(s, rope))
  assert.ok(!fulfilled(s, 'prologue'))
  s.quests['st-post'] = { at: 130, done: true }
  s.receipts.stories.slots.post = { token: 1, data: { done: true }, check: null }
  assert.ok(fulfilled(s, 'prologue'))
  for (const id of sliceIds) if (!['prologue', 'open-door'].includes(id)) s.quests[id] = { at: 1, done: true }
  assert.ok(sliceOver(s))
  switches.saturn = false
  assert.ok(SC.open(s, rope), 'still open when the story is paused')
  assert.equal(Q.knownAs('open-door'), undefined)
})
