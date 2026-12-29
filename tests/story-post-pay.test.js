import test from 'node:test'
import assert from 'node:assert/strict'
import { exit } from '../stories/post/rules.js'
import { story } from '../stories/post/story.js'
import { newJourney, advanceLesson, lessonFor } from '../src/game/tutorial.js'
import { advance, quest } from '../src/quests/quests.js'
import { finish, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { legacyRegistry, reconcile } from '../stories/post/wages.js'
import { goods } from '../stories/store.js'
import { act, begin, skip, registerStory } from '../stories/engine.js'
import { registered } from '../stories/index.js'
import { on } from '../stories/switch.js'

if (!registered.some(q => q.id === 'post')) registerStory(story) // (the switch registers it by itself)
on.post = false // (what follows plays the old letter as it was, while the story is off)
const reopen = s => restore(JSON.stringify(saveFile(s)), null)
function unpaid() {
  const s = newJourney()
  for (let i = 0; i < 2; i++) assert.ok(advance(s, 'prologue').ok)
  while (lessonFor(s)) assert.ok(advanceLesson(s, lessonFor(s)[0]))
  assert.ok(finish(s, 'board', 'orders'))
  return reopen(s)
}

test('J1 · an order, graduation or a later quest never receipts the letter', () => {
  const s = unpaid()
  for (const save of [s, { graduate: true }, { quests: { birds: { at: 2 } } }]) {
    const wage = exit(story.convert(save)).grants.find(g => g.key === 'wage')
    assert.deepEqual(wage, { key: 'wage', denarii: 10, xp: { Streetwise: 150 } })
  }
  assert.equal(advance(s, 'prologue').rewards.gold, 10)
  assert.ok(!exit(story.convert(reopen(s))).grants.some(g => g.key === 'wage'))
})

for (const first of ['old', 'post']) test('J1 · switch on, off, on with ' + first + ' paying first', () => {
  let s = unpaid()
  const gold = s.gold, xp = s.xp.Streetwise
  const dig = s.dignitas
  const switches = { post: true }
  assert.ok(begin(s, 'post'))
  function collect() {
    assert.ok(switches.post)
    return act(s, 'post', 'pay', 0, { worked: true })
  }
  if (first === 'post') assert.ok(collect().ok)
  switches.post = false
  s = reopen(s)
  const q = quest('prologue')
  const registry = { prologue: q, birds: {} }
  const view = legacyRegistry(s, registry)
  assert.equal(view.birds, registry.birds)
  assert.equal(view.prologue.steps, q.steps)
  const old = advance(s, 'prologue', {}, view)
  assert.equal(old.rewards.gold, first === 'old' ? 10 : 0)
  switches.post = true
  s = reopen(s)
  assert.ok(reconcile(s))
  assert.equal(s.dignitas, dig)
  assert.equal(collect().ok, false)
  s = reopen(s)
  assert.equal(s.gold, gold + 10)
  assert.equal(s.xp.Streetwise, xp + 150)
  assert.equal(s.receipts.stories.paid['post:wage'], 1)
  assert.ok(s.unlocks.includes('barge'))
  assert.equal(s.quests.prologue.done, true)
})

for (const at of [4,5]) test('J10 · spent food or banked parma at lesson ' + at, async () => {
  const { preview, theatre } = await import('../stories/post/stage.js')
  const { convert } = await import('../stories/post/convert.js')
  const s = newJourney()
  while (s.intro < at) assert.ok(advanceLesson(s, lessonFor(s)[0]))
  if (at === 4) assert.ok(finish(s, 'board', 'orders'))
  else s.kit.stored = ['parma']
  const back = reopen(s)
  const ctx = theatre(390, 844, () => {})
  const p = preview(ctx)
  p.restore({ s: back, data: convert(back) })
  if (at === 4) {
    assert.ok(ctx.act('meal', { choice: 'eat' }).ok)
    assert.ok(ctx.s.meal > 0)
    assert.ok(!ctx.s.bag.bread)
  } else {
    assert.ok(ctx.act('shield').ok)
    assert.ok(ctx.data.flags.borrowedShield)
    assert.ok(!ctx.data.flags.equipped)
    assert.deepEqual(ctx.s.kit, back.kit)
  }
  p.dispose()
})

test('J10 · drafts debit spare bread and wear the parma only on accepted actions', () => {
  const s = newJourney()
  while (s.intro < 4) advanceLesson(s, lessonFor(s)[0])
  assert.ok(begin(s, 'post'))
  const before = structuredClone(s)
  assert.equal(act(s, 'post', 'meal', 1, { worked: true, choice: 'eat', effects: [goods(s).eat()] }).ok, false)
  assert.deepEqual(s, before)
  assert.ok(act(s, 'post', 'meal', 0, { worked: true, choice: 'eat', effects: [goods(s).eat()] }).ok)
  assert.equal(s.bag.bread, before.bag.bread - 1)
  assert.ok(s.meal > 0)
  assert.ok(act(s, 'post', 'shield', 1, { worked: true, effects: [goods(s).equip('parma')] }).ok)
  assert.equal(reopen(s).kit.shield, 'parma')
})

test('title, journal and veteran exits settle without advancing any lesson', () => {
  for (const old of [false,true]) {
    let s = old ? unpaid() : newJourney()
    const before = structuredClone(s)
    assert.ok(begin(s, 'post') && reconcile(s))
    if (!old) assert.ok(skip(s, 'post', 0).ok && reconcile(s))
    assert.equal(s.intro, undefined)
    assert.deepEqual(s.quests.prologue, before.quests.prologue)
    assert.equal(s.gold, before.gold + 10)
    assert.equal(s.xp.Streetwise, before.xp.Streetwise + 150)
    assert.equal(s.bag.bread || 0, old ? 0 : 2)
    s = reopen(s)
    assert.ok(s.quests['st-post'].done)
    const after = structuredClone(s)
    assert.ok(reconcile(s))
    assert.equal(skip(s, 'post', 0).ok, false)
    assert.deepEqual(s, after)
  }
})

test('journal exit uses the live signature and never pays again on a stale token', () => {
  const s = newJourney()
  s.intro = 11
  s.issued = true
  assert.ok(begin(s, 'post'))
  s.receipts.stories.slots.post.data.post = { ask: false, witness: 'keeper' }
  assert.ok(skip(s, 'post', 0).ok)
  const saved = reopen(s)
  assert.equal(saved.quests['st-post'].flags.witness, 'keeper')
  assert.equal(saved.quests['st-post'].flags.ask, undefined)
  assert.equal(act(saved, 'post', 'river', 0, { worked: true }).ok, false)
  assert.ok(!saved.bag.bread)
})

test('independent kit leaves the prologue alone, wage clears every final grant including tier Dignitas', () => {
  const s = newJourney()
  s.issued = true
  assert.ok(begin(s, 'post'))
  const prologue = { ...quest('prologue'), tier: 'Miles', rewards: {
    items: { bread: 1 }, papers: ['test'], xp: { Streetwise: 150 }, gold: 10, unlocks: ['test'],
  } }
  const reg = { prologue }
  const before = structuredClone(prologue.rewards)
  assert.equal(legacyRegistry(s, reg), reg)
  assert.ok(skip(s, 'post', 0).ok)
  const reduced = legacyRegistry(s, reg)
  assert.deepEqual(reduced.prologue.rewards, { dignitas: 0 })
  assert.deepEqual(prologue.rewards, before)
  const empty = {}
  assert.equal(legacyRegistry(s, empty), empty)
  for (let i = 0; i < 2; i++) assert.ok(advance(s, 'prologue', {}, reduced).ok)
  const dig = s.dignitas
  assert.equal(advance(s, 'prologue', {}, reduced).rewards.dignitas, 0)
  assert.equal(s.dignitas, dig)
})

test('resume after an old delivery moves forward once and retires the stale token', () => {
  const s = newJourney()
  assert.ok(begin(s, 'post'))
  while (s.intro < 9) advanceLesson(s, lessonFor(s)[0])
  const before = structuredClone(s.bag)
  assert.ok(reconcile(s))
  const slot = s.receipts.stories.slots.post
  assert.equal(slot.token, 1)
  assert.equal(slot.check, 190)
  assert.equal(slot.data.at, 190)
  assert.equal(s.receipts.stories.paid['post:starter'], 1)
  assert.equal(s.receipts.stories.paid['post:wage'], undefined)
  assert.equal(skip(s, 'post', 0).ok, false)
  assert.ok(reconcile(s))
  assert.deepEqual(s.receipts.stories.slots.post, slot)
  assert.deepEqual(s.bag, before)
})

for (const free of [0, 2]) test('capped final award settles once with ' + free + ' unlocks free', () => {
  const s = unpaid()
  assert.ok(begin(s, 'post'))
  s.unlocks = Array.from({ length: 200 - free }, (_, i) => 'other' + i)
  const { unlocks, gold } = s, token = s.receipts.stories.slots.post.token
  assert.ok(reconcile(s))
  assert.deepEqual(s.unlocks, [...unlocks, ...['grain', 'feud'].slice(0, free)])
  assert.equal(s.gold, gold + 10)
  assert.equal(s.receipts.stories.slots.post.token, token + 1)
  assert.equal(s.receipts.stories.paid['post:rome'], 1)
  assert.equal(s.receipts.stories.paid['post:wage'], 1)
  const settled = structuredClone(s)
  assert.ok(reconcile(s))
  assert.deepEqual(s, settled)
})
