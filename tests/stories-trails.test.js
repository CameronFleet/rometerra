import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, task, options, finish, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { taleStep, progressTale } from '../src/quests/stories.js'
import { bind, credits } from '../stories/old.js'
import { registerStory, follow, act } from '../stories/engine.js'
import { dignitas } from '../src/quests/quests.js'
import { reed } from './fixtures/stories/dummies.js'

const trails = { main: ['ask', 'baker', 'queue', 'lights', 'weight', 'cargo', 'ledger'],
  nia: ['promise', 'lamps'], story0: [null, null, 'uncle'] }
const switches = { ferry: false }
function convert(s) {
  const paid = [...trails.main.slice(0, s.step), ...trails.nia.slice(0, s.side.nia),
    ...trails.story0.slice(0, s.tales?.[0] || 0)].filter(Boolean)
  if (s.choice) paid.push('private')
  return { paid }
}
const wages = {
  trails, legacyRegistry: (_, reg) => reg,
  reconcile(s) {
    for (const key of convert(s).paid) s.receipts.stories.paid['ferry:' + key] = 1
    return true
  },
}
const awards = [...trails.main, ...trails.nia, 'uncle'].map((key, i) => {
  const denarii = [0, 0, 15, 15, 20, 25, 45, 0, 48, 6][i]
  return { key, denarii, xp: { Oratory: key === 'uncle' ? 12 : denarii ? 20 : 5 } }
})
awards.push({ key: 'private', choice: 'rufus', denarii: 30 })
const spec = registerStory({ ...reed, id: 'ferry', files: ['stories/ferry/story.js'], wages,
  replaces: Object.keys(trails), convert, actions: [{ ...reed.actions[0], type: 'choose', options: ['flavia', 'rufus'], awards }],
})
bind(spec, wages, switches)
const copy = s => restore(JSON.stringify(saveFile(s)), null)
function seed() {
  const s = fresh()
  Object.assign(s.bag, { bread: 2, tablet: 1, lamp: 3 })
  s.track = 'main'
  return s
}
function old(s, choice, limit = 7) {
  switches.ferry = false
  while (s.step < limit) assert.ok(finish(s, s.step === 6 ? choice : task(s, 'main')[0], 'main'))
  while (s.side.nia < Math.min(limit, 2)) assert.ok(finish(s, 'nia', 'nia'))
  while ((s.tales?.[0] || 0) < Math.min(limit, 3)) assert.ok(progressTale(s, 0, taleStep(s, 0)[0]))
}
function take(s) {
  switches.ferry = true
  assert.ok(follow(s, 'ferry', { key: 'test', raw: null }))
}
for (const choice of ['flavia', 'rufus']) test(choice + ' pays once across every interruption of the three old trails', () => {
  const expected = seed()
  old(expected, choice)
  for (let at = 0; at <= 7; at++) for (const paused of [false, true]) {
    let s = seed()
    if (paused) take(s)
    old(s, choice, at)
    s = copy(s)
    const before = [s.step, s.choice, s.side.nia, s.tales?.[0]]
    switches.ferry = true
    if (!paused && at > 0 && at < 7) assert.ok(task(s, 'main'))
    take(s)
    assert.equal(task(s, 'main'), undefined)
    assert.equal(task(s, 'nia'), undefined)
    assert.equal(taleStep(s, 0), undefined)
    assert.ok(task(s))
    assert.ok(!options(s, 'rufus').some(([k]) => k === 'main'))
    assert.ok(act(s, 'ferry', 'ask', 0, { choice }).ok)
    assert.deepEqual([s.step, s.choice, s.side.nia, s.tales?.[0]], before)
    assert.deepEqual([...credits(s)], Object.keys(trails))
    for (const key of ['gold', 'asses', 'xp', 'papers']) assert.deepEqual(s[key], expected[key])
    assert.equal(dignitas(s), dignitas(expected))
    old(s, choice)
    const end = copy(s)
    for (const key of ['gold', 'asses', 'xp', 'bag', 'papers', 'choice', 'side', 'tales', 'step'])
      assert.deepEqual(end[key], expected[key], key)
    assert.equal(dignitas(end), dignitas(expected))
  }
})
