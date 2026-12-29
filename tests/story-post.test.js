import test from 'node:test'
import assert from 'node:assert/strict'
import { story } from '../stories/post/story.js'
import { current, act, exit, quest, starts, access, goal } from '../stories/post/rules.js'
import { convert } from '../stories/post/convert.js'
import { lessons, newJourney, advanceLesson, beginner } from '../src/game/tutorial.js'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'

function legacyExit(s) {
  const state = convert(s)
  assert.equal(state.flags.open, true)
  return exit(state, state.flags.skipped)
}
const ids = grants => grants.map(a => a.key)
const play = (p, picks = {}) => {
  const grants = []
  while (!p.done) {
    const a = current(p)
    const id = p.flags.ask ? 'sign' : a.id
    const r = act(p, id, { choice: picks[id] ?? (p.flags.ask ? 'keeper' : a.options?.[0]), result: 'won', phase: 1, dodged: true, hurt: true })
    assert.ok(r.ok, id)
    grants.push(...r.grants)
    p = r.state
  }
  assert.equal(new Set(ids(grants)).size, grants.length)
  return { state: p, grants }
}
test('light registration has stable places, order and unique keys', () => {
  const { actions } = story
  actions.forEach((a, i) => {
    assert.equal(a.at, i * 10)
    assert.ok(story.places[a.goal.place])
  })
  assert.equal(new Set(actions.map(a => a.id)).size, actions.length)
  const keys = actions.flatMap(a => a.award ? [a.award.key] : [])
  assert.equal(new Set(keys).size, keys.length)
})
test('every First Day index, including retired quay and an old save round trip', () => {
  const positions = [0, 10, 10, 10, 40, 50, 60, 60, 140, 190, 190, 290, 290]
  const s = newJourney()
  for (const [i, [key]] of lessons.entries()) {
    const before = structuredClone(s)
    const p = convert({ ...s, intro: i })
    assert.equal(p.at, positions[i], key)
    assert.equal(p.paid.includes('starter'), i >= 4)
    assert.equal(!!p.flags.subura, i >= 8)
    assert.equal(!!p.flags.baths, i >= 9)
    assert.equal(!!p.flags.capitol, i >= 11)
    assert.equal(ids(play(p).grants).includes('bout'), i < 4)
    assert.deepEqual(s, before)
    const raw = { ...s, intro: i, quests: { 'st-post': quest(p) }, receipts: { retained: 1, stories: { v: 1, paid: {}, slots: { post: { token: 2, check: 'test', data: { at: p.at } } } } } }
    const back = restore(JSON.stringify(saveFile(raw)), null)
    assert.equal(back.intro, i)
    assert.deepEqual(back.receipts, raw.receipts)
    assert.deepEqual(back.quests, raw.quests)
    if (i !== 9) assert.ok(advanceLesson(s, key))
  }
  assert.equal(s.graduate, true)
  assert.deepEqual(ids(legacyExit(s).grants), ['wage', 'rome'])
})
test('legacy title skip, paid and unpaid exits and active veterans', () => {
  const s = newJourney()
  delete s.intro
  s.quests.prologue = { at: 0 }
  assert.deepEqual(ids(legacyExit(s).grants), ['starter', 'wage', 'rome'])
  s.quests.prologue.done = true
  assert.deepEqual(ids(legacyExit(s).grants), ['starter', 'rome'])
  for (const save of [fresh(), { veteran: true }, { watch: { index: 1 } }, { ...newJourney(), quests: { birds: { at: 1 } } }]) {
    const r = legacyExit(save)
    assert.equal(r.state.done, true)
    assert.deepEqual(ids(r.grants), ['wage', 'rome'])
  }
})
test('same promised goods and access from every skip, no repeated payments', () => {
  const full = play(convert(), { meal: 'save' })
  const promised = g => g.filter(a => ['starter', 'wage', 'rome'].includes(a.key))
  assert.equal(starts.length, 11)
  const expected = ['grain', 'feud', 'barge', 'pietas', 'story:breakfast', 'story:saturn',
    'story:feud', 'story:water', 'story:widow', 'story:jupiter', 'story:beans', 'story:horse',
    'story:baths', 'story:wall', 'story:hands']
  assert.deepEqual(access, expected)
  assert.deepEqual(full.grants.find(a => a.key === 'rome').unlocks, expected)
  let state = convert(), paid = []
  while (!state.done) {
    const a = current(state)
    const r = exit(state, true)
    assert.deepEqual(promised([...paid, ...r.grants]), promised(full.grants))
    assert.deepEqual(exit(r.state, true).grants, [])
    assert.equal(r.state.flags.witness, state.flags.witness)
    assert.equal(r.state.flags.grain, state.flags.grain)
    assert.equal(r.state.flags.water, state.flags.water)
    const next = act(state, a.id, { result: 'won', phase: 1, dodged: true, hurt: true, choice: a.options?.[0] })
    paid.push(...next.grants)
    state = next.state
  }
  const s = newJourney()
  s.quests['st-post'] = quest(state)
  const old = restore(JSON.stringify(saveFile(s)), null)
  assert.equal(old.quests['st-post'].done, true)
  assert.equal(beginner(old), false)
  // A bare st- quest cannot graduate First Day. The engine owns that exit.
  assert.equal(old.intro, s.intro)
})
test('issued and spent goods, owned parma, signature, fire and existing receipts', () => {
  const s = { intro: 9, issued: true, bag: { bread: 1 }, kit: { owned: ['parma'] }, witness: 'heir', tales: [0, 3] }
  const r = act(convert(s), 'skip')
  assert.equal(r.state.flags.witness, 'heir')
  assert.equal(r.state.flags.rescued, true)
  assert.equal(s.bag.bread, 1)
  assert.deepEqual(ids(r.grants), ['wage', 'rome'])
  assert.equal(exit(convert({ kit: s.kit }), true).grants[0].kit, undefined)
  assert.equal(convert({ intro: 10, signature: 'towel' }).flags.witness, 'keeper')
  assert.equal(goal(convert({ intro: 11 })).text, 'Who signed for the beds?')
  assert.deepEqual(ids(exit(convert({ receipts: { stories: { paid: { 'post:starter': 1, 'post:wage': 1 } } } }), true).grants), ['rome'])
})
test('invalid choices, replayed steps and a stationary fight cannot advance', () => {
  const p = convert({ intro: 3 })
  for (const input of [{ result: 'lost' }, { result: 'won' }, {}]) assert.equal(act(p, 'snatch', input).ok, false)
  assert.equal(act(p, 'door').ok, false)
  assert.equal(exit(p).ok, false)
  assert.equal(act(convert({ intro: 11 }), 'sign', { choice: 'nobody' }).ok, false)
  for (const sign of ['heir', 'keeper']) for (const beds of ['speak', 'show']) {
    const { state } = play(convert(), { sign, beds })
    assert.equal(state.flags.witness, sign)
    assert.equal(state.flags.method, beds)
  }
})

test('partial fire evidence and historic names survive reopening and skipping', () => {
  const p = convert({ intro: 10, signature: 'Prima', tales: [0, 2], issued: true })
  assert.equal(p.flags.fireStep, 2)
  assert.equal(exit(p, true).state.flags.witness, 'Prima')
  assert.equal(p.flags.ask, undefined)
  assert.equal(legacyExit({ graduate: true, issued: true }).state.flags.skipped, false)
  const r = play(convert({ intro: 10, fireRescue: true, signature: 'heir' }))
  assert.equal(r.state.flags.rescued, true)
  assert.equal(r.state.flags.witness, 'heir')
})
test('story packaging has every runtime file and excludes the stage', async () => {
  const { existsSync, readdirSync } = await import('node:fs')
  const dir = new URL('../stories/post/', import.meta.url)
  const files = readdirSync(dir, { recursive: true }).filter(x => x.endsWith('.js') && !['preview.js', 'stage.js'].includes(x))
  assert.deepEqual(files.map(f => 'stories/post/' + f).sort(), [...story.files].sort())
  for (const file of story.files) assert.ok(existsSync(new URL('../' + file, import.meta.url)))
})
