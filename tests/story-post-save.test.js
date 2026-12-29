import test from 'node:test'
import assert from 'node:assert/strict'
import { isDeepStrictEqual } from 'node:util'
import { newJourney, lessonFor, advanceLesson } from '../src/game/tutorial.js'
import { startQuest, finishQuest } from '../src/quests/quest-skip.js'
import { saveFile } from '../src/map/mapsave.js'
import { restore } from '../src/game/game.js'
import { act, begin, skip, current, follow, registerStory } from '../stories/engine.js'
import { registered } from '../stories/index.js'
import { on } from '../stories/switch.js'
import { goods } from '../stories/store.js'
import { bind, playable } from '../stories/old.js'

const [story] = await playable({ post: true })
if (!registered.some(q => q.id === 'post')) registerStory(story) // (the switch registers it by itself)
bind(story)
on.post = false // (what follows plays the old letter as it was, while the story is off)
const read = s => restore(JSON.stringify(saveFile(s)), null)
function changes(a, b, path = '') {
  if (isDeepStrictEqual(a, b)) return []
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a)) return [path]
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  return [...keys].sort().flatMap(k => changes(a[k], b[k], path ? path + '.' + k : k))
}

for (const skipped of [false, true]) test('compare every saved field after ' + (skipped ? 'quest skip' : 'all First Day lessons'), () => {
  const old = newJourney(), s = structuredClone(old)
  if (skipped) assert.ok(startQuest(old, 'prologue') && finishQuest(old, 'prologue'))
  else while (lessonFor(old)) assert.ok(advanceLesson(old, lessonFor(old)[0]))
  assert.ok(begin(s, 'post'))
  for (let step; (step = current(s, 'post'));) {
    const token = s.receipts.stories.slots.post.token
    const proof = { worked: true, status: 'won', phase: 1, dodged: true, choice: step.options?.at(-1) }
    if (step.id === 'shield') proof.effects = [goods(s).equip('parma')]
    const result = skipped ? skip(s, 'post', token) : act(s, 'post', step.id, token, proof)
    assert.ok(result.ok, step.id)
    if (step.id === 'snatch') assert.equal(read(s).issued, true)
  }
  const before = read(old), after = read(s)
  assert.ok(before && after)
  assert.equal(after.graduate, true)
  assert.equal(after.issued, true)
  assert.equal('intro' in after, false)
  assert.deepEqual(after.bag, before.bag)
  assert.deepEqual(after.kit.owned, before.kit.owned)
  const extra = { Athletics: 4, Brawling: 16, Cooking: 2, Harvest: 4, Oratory: 4, Pottery: 2, Scribing: 2, Streetwise: 154 }
  assert.equal(after.gold, before.gold + (skipped ? 0 : 10))
  for (const [skill, n] of Object.entries(extra)) assert.equal(after.xp[skill], before.xp[skill] + (skipped ? 0 : n))
  assert.deepEqual(changes(before, after), skipped ? [
    // (The Morning Call opens by itself only while A Place at Breakfast doesn't replace it.)
    'flags.dev', ...(on.breakfast ? [] : ['focus', 'quests.morning-call']), 'quests.prologue', 'quests.st-post',
    'receipts', 'test', 'testSince', 'unlocks',
  ] : [
    'gold', 'kit.shield', 'quests.st-post', 'receipts', 'unlocks', ...Object.keys(extra).map(k => 'xp.' + k),
  ])
})

test('shared engine publishes the markers and equipment before returning', () => {
  for (const shortcut of [true, false]) {
    const s = newJourney()
    assert.ok(begin(s, 'post'))
    for (let a; (a = current(s, 'post'));) {
      const token = s.receipts.stories.slots.post.token
      const r = shortcut ? skip(s, 'post', token) : act(s, 'post', a.id, token, {
        worked: true, status: 'won', dodged: true, phase: 1, choice: a.options?.[0],
        effects: a.id === 'shield' ? [goods(s).equip('parma')] : [],
      })
      assert.ok(r.ok, a.id)
      if (a.id === 'snatch') assert.equal(s.issued, true)
    }
    const back = read(s)
    assert.equal(back.intro, undefined)
    assert.ok(back.issued && back.graduate && back.quests['st-post'].done)
    if (!shortcut) assert.equal(back.kit.shield, 'parma')
  }
})

for (const choice of ['light', 'pass', 'skip']) test('lamp payment on the same save · ' + choice, () => {
  const s = newJourney()
  assert.ok(begin(s, 'post'))
  const token = () => s.receipts.stories.slots.post.token
  while (current(s, 'post').id !== 'lamp') {
    const a = current(s, 'post')
    assert.ok(act(s, 'post', a.id, token(), {
      worked: true, status: 'won', dodged: true, phase: 1, choice: a.options?.[0],
    }).ok)
  }
  const before = s.xp.Pietas, lamp = token()
  const light = choice === 'light'
  const proof = { worked: true, choice }
  const result = choice === 'skip' ? skip(s, 'post', lamp) : act(s, 'post', 'lamp', lamp, proof)
  assert.ok(result.ok)
  assert.deepEqual(result.award, light ? { key: 'light', choice: 'light', xp: { Pietas: 2 } } : undefined)
  function check(save) {
    assert.equal(save.xp.Pietas, before + (light ? 2 : 0))
    assert.equal(save.receipts.stories.paid['post:light'], light ? 1 : undefined)
    assert.equal(save.quests['st-post'].flags.lamp, choice === 'skip' ? undefined : choice)
  }
  check(s)
  const back = read(s)
  check(back)
  assert.equal(act(back, 'post', 'lamp', lamp, { worked: true, choice: 'light' }).ok, false)
  if (choice !== 'skip') assert.ok(skip(back, 'post', token()).ok)
  assert.equal(skip(back, 'post', lamp).ok, false)
  check(read(back))
})

test('a saved lamp choice missing its old receipt is honoured only once', () => {
  const s = newJourney()
  assert.ok(begin(s, 'post'))
  const before = s.xp.Pietas
  s.quests['st-post'].flags.lamp = 'light'
  s.receipts.stories.slots.post.data.at = 280
  for (let i = 0; i < 2; i++) {
    assert.ok(follow(s, 'post'))
    assert.equal(s.receipts.stories.paid['post:light'], 1)
    assert.equal(s.xp.Pietas, before + 2)
  }
})

test('resume the five normal phone legs with one shield, one lamp and one final wage', () => {
  let s = newJourney()
  const gold = s.gold, { Streetwise, Pietas } = s.xp
  assert.ok(follow(s, 'post', { key: 'tab', raw: null }))
  const steps = []
  for (const stop of [70, 150, 260, 290, null]) {
    for (let a; (a = current(s, 'post')) && a.at !== stop;) {
      steps.push(a.at)
      const proof = { worked: true, status: 'won', phase: 1, dodged: true, choice: a.options?.[0] }
      if (a.id === 'shield') proof.effects = [goods(s).equip('parma')]
      assert.ok(act(s, 'post', a.id, s.receipts.stories.slots.post.token, proof).ok, a.id)
    }
    s = read(s)
    assert.ok(s)
    const book = s.receipts.stories
    const q = s.quests['st-post']
    const lit = stop === 290 || stop === null
    assert.ok(s.issued)
    assert.equal(book.paid['post:starter'], 1)
    assert.equal(book.paid['post:bout'], 1)
    assert.equal(book.paid['post:rome'], stop ? undefined : 1)
    if (stop === 260 || lit) assert.equal(q.flags.sign, 'heir')
    assert.equal(!!q.done, stop === null)
    assert.equal(s.kit.shield, 'parma')
    assert.equal(s.kit.owned.filter(k => k === 'parma').length, 1)
    assert.equal(book.paid['post:light'], lit ? 1 : undefined)
    assert.equal(s.xp.Pietas, Pietas + (lit ? 2 : 0))
    assert.equal(s.gold, gold + (stop ? 0 : 10))
    assert.equal(s.xp.Streetwise, Streetwise + (lit ? 4 : 0) + (stop ? 0 : 150))
    assert.equal(book.paid['post:wage'], stop ? undefined : 1)
    if (stop) {
      assert.equal(book.slots.post.data.at, stop)
      assert.equal(book.slots.post.data.followed, true)
      assert.ok(follow(s, 'post'))
      assert.equal(current(s, 'post').at, stop)
    }
  }
  assert.deepEqual(steps, story.actions.map(a => a.at))
  assert.ok(s.graduate && s.issued && s.intro == null && s.unlocks.includes('grain'))
})
