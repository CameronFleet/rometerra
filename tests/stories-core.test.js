import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { finished, registerStories, registerStory, begin, current, goal, act, checkpoint } from '../stories/engine.js'
import { settleOnce } from '../stories/store.js'

const spec = (id) => ({
  id, v: 1, name: 'The errand',
  actors: { porter: {} }, places: { door: {} }, start: { contact: 'porter', place: 'door' },
  actions: [
    { id: 'ask', at: 10, type: 'talk', safe: false, goal: { verb: 'Ask', text: 'Ask the porter', place: 'door' } },
    { id: 'pick', at: 20, type: 'choose', options: ['red', 'blue'], safe: true,
      goal: { verb: 'Pick', text: 'Choose a colour', place: 'door' },
      award: { key: 'fee', denarii: 2, unlocks: ['inside'] } },
  ],
  replaces: [], convert: () => ({}), world: () => { throw Error('must stay lazy') }, files: ['stories/' + id + '/story.js'],
})

test('validate the batch first, prefix local IDs and freeze a detached registration', () => {
  const a = spec('one'), b = spec('two')
  assert.throws(() => registerStories([a, a]), /story IDs/)
  for (const breakIt of [
    (q) => q.actions[0].id = 'pick',
    (q) => q.actions[0].award = { key: 'fee', asses: 1 },
    (q) => q.actors.second = { id: 'porter' },
    (q) => q.places.second = { id: 'door' },
    (q) => q.start.contact = 'unknown',
    (q) => q.actions[0].goal.place = 'unknown',
    (q) => q.actions[1].options = ['red', 'red'],
    (q) => q.actions[0].safe = 1,
    (q) => q.actions[0].type = 'unknown',
    (q) => q.actions[1].award.items = { bogus: 1 },
    ...[-10, 1.5, 20, 30, 1000].map((at) => (q) => q.actions[0].at = at),
  ]) {
    const broken = spec('two')
    breakIt(broken)
    assert.throws(() => registerStories([a, broken]), /Invalid story/)
  }
  const [first, second] = registerStories([a, b])
  assert.throws(() => registerStory(a), /story IDs/)
  assert.deepEqual(first.start, { contact: 'one:porter', place: 'one:door' })
  assert.ok(first.actors['one:porter'] && second.places['two:door'])
  a.actions[1].options.pop()
  assert.throws(() => first.actions[1].options.pop())
  assert.equal(first.actions[1].options.length, 2)
})

test('wrong callback, unsafe checkpoint and late award failure leave every byte in place', () => {
  registerStory(spec('atomic'))
  const s = fresh()
  s.unlocks = Array.from({ length: 201 }, (_, i) => 'gate-' + i)
  const old = s.quests.orders = { at: 3 }
  s.receipts = { old: [{ unknown: [1, 2] }] }
  assert.ok(begin(s, 'atomic'))
  assert.deepEqual(goal(s, 'atomic'), { verb: 'Ask', text: 'Ask the porter', place: 'atomic:door' })
  const first = JSON.stringify(s)
  assert.equal(begin(s, 'atomic'), false)
  assert.equal(checkpoint(s, 'atomic', {}), false)
  assert.equal(act(s, 'atomic', 'pick', 0).ok, false)
  assert.equal(JSON.stringify(s), first)
  assert.equal(act(s, 'atomic', 'ask', 0).next.id, 'pick')
  const data = { row: [1, 'two'] }
  assert.ok(checkpoint(s, 'atomic', data))
  data.row.pop()
  assert.deepEqual(s.receipts.stories.slots.atomic, { token: 1, check: 20, data: { row: [1, 'two'] } })
  const saved = JSON.stringify(s)
  const evidence = { choice: 'blue', checkpoint: { row: [3] } }
  assert.ok(act(s, 'atomic', 'pick', 0, evidence).stale)
  assert.equal(act(s, 'atomic', 'pick', 1, { choice: 'green' }).ok, false)
  assert.equal(act(s, 'atomic', 'pick', 1, evidence).ok, false)
  for (const bad of [[], { row: new Date(0) }, { row: new Set() }, { row: Infinity }, { row: undefined }, { row: 'é'.repeat(1020) }, { at: 30 }, { done: true }])
    assert.equal(checkpoint(s, 'atomic', bad), false)
  assert.equal(JSON.stringify(s), saved)
  s.unlocks.pop()
  assert.equal(act(s, 'atomic', 'pick', 1, evidence).award.denarii, 2)
  assert.deepEqual(s.quests['st-atomic'], { at: 20, flags: { pick: 'blue' }, done: true })
  assert.equal(s.quests.orders, old)
  assert.equal(s.gold, 14)
  assert.deepEqual(s.receipts.old, [{ unknown: [1, 2] }])
  assert.deepEqual(s.receipts.stories.slots.atomic, { token: 2, check: 20, data: { row: [3] } })
  assert.deepEqual(s.receipts.stories.paid, { 'atomic:fee': 1 })
  assert.equal(current(s, 'atomic'), null)
  assert.equal(goal(s, 'atomic'), null)
  const finished = JSON.stringify(s)
  assert.ok(act(s, 'atomic', 'pick', 1, evidence).stale)
  assert.equal(JSON.stringify(s), finished)
})

test('settleOnce carries change and pays each part once without replacing unrelated receipts', () => {
  const s = fresh(), other = { unknown: [true, 123] }
  s.receipts = { other }
  s.asses = 14
  const award = { denarii: 5, asses: 5, items: { bread: 2 }, kit: ['cap', 'linen'], xp: { Oratory: 12 },
    papers: ['letter'], unlocks: ['door'] }
  const raw = JSON.stringify(s)
  for (const bad of [{ items: { other: 2 } }, { kit: ['no'] }, { kit: null }, { xp: { Other: 1 } }, { asses: -1 }, { denarii: 1e17 }, { gold: 1 }]) {
    assert.equal(settleOnce(s, 'job:fee', { ...award, ...bad }).paid, false)
    assert.equal(JSON.stringify(s), raw)
  }
  assert.deepEqual(settleOnce(s, 'job:fee', award), { paid: true, before: false })
  assert.equal(s.receipts.other, other)
  assert.deepEqual([s.gold, s.asses, s.bag, s.xp.Oratory], [18, 3, { bread: 2 }, 12])
  assert.deepEqual(s.kit.owned, ['linen', 'tunic', 'cap'])
  assert.deepEqual(s.papers, ['letter'])
  assert.deepEqual(s.unlocks, ['door'])
  const paid = JSON.stringify(s)
  assert.deepEqual(settleOnce(s, 'job:fee', award), { paid: false, before: true })
  assert.equal(JSON.stringify(s), paid)
})

test('conversion reads a copy, resumes and honours an old entitlement', () => {
  registerStory({ ...spec('convert'), convert: (evidence) => {
    evidence.watch.index++
    return { at: 20, flags: { asked: true }, paid: ['fee'], recap: 'Paid earlier' }
  } })
  const s = fresh()
  assert.ok(begin(s, 'convert'))
  assert.equal(s.watch.index, 0)
  assert.equal(current(s, 'convert').id, 'pick')
  assert.equal(s.receipts.stories.slots.convert.data.recap, 'Paid earlier')
  assert.ok(act(s, 'convert', 'pick', 0, { choice: 'red' }).repeat)
  assert.equal(s.gold, 12)
  assert.deepEqual(s.quests['st-convert'].flags, { asked: true, pick: 'red' })
})

test('broken ledgers and orphaned records are refused, including on payment', () => {
  registerStory(spec('broken'))
  const empty = { v: 1, paid: {}, slots: {} }
  for (const stories of [undefined, null, [], {}, { ...empty, v: 2 }, { ...empty, paid: [] },
    { ...empty, paid: { 'job:fee': 0 } }, { ...empty, slots: { old: { token: -1 } } }, { ...empty, extra: true }]) {
    const s = fresh()
    s.receipts = { stories, other: ['kept'] }
    const before = structuredClone(s)
    assert.equal(begin(s, 'broken'), false)
    assert.equal(settleOnce(s, 'job:fee', { denarii: 1 }).paid, false)
    assert.deepEqual(s, before)
  }
  const s = fresh()
  assert.ok(begin(s, 'broken'))
  s.receipts.stories.slots.broken.token = -1
  const saved = JSON.stringify(s)
  assert.equal(act(s, 'broken', 'ask', -1).ok, false)
  assert.equal(JSON.stringify(s), saved)
  delete s.receipts
  assert.equal(begin(s, 'broken'), false)
  assert.equal(s.receipts, undefined)
})

test('a kit grant keeps every stored and worn copy, including identical pieces', () => {
  const s = fresh()
  s.kit.owned.push('linen')
  s.kit.stored = ['linen']
  assert.ok(settleOnce(s, 'job:kit', { kit: ['linen', 'boots'] }).paid)
  assert.deepEqual(s.kit.owned, ['linen', 'tunic', 'linen', 'boots'])
  const back = restore(JSON.stringify(saveFile(s)), null)
  assert.deepEqual(back.kit, s.kit)
  assert.equal(back.receipts.stories.paid['job:kit'], 1)
})

test('a First Day checkpoint resumes after graduation without writing to old fields', () => {
  registerStory(spec('post'))
  const s = fresh()
  Object.defineProperty(s, 'watch', { writable: false })
  Object.defineProperty(s, 'intro', { value: 4, enumerable: true, configurable: true, writable: false })
  assert.ok(begin(s, 'post'))
  assert.ok(act(s, 'post', 'ask', 0).ok)
  assert.ok(checkpoint(s, 'post', { note: 'parked' }))
  assert.equal(s.quests['st-post'].at, 0)
  assert.equal(s.receipts.stories.slots.post.data.at, 20)
  const back = restore(JSON.stringify(saveFile(s)), null)
  assert.equal(back.intro, 4)
  delete back.intro
  back.graduate = true
  assert.equal(current(back, 'post').id, 'pick')
  assert.ok(act(back, 'post', 'pick', 1, { choice: 'blue' }).ok)
  assert.deepEqual(back.quests['st-post'], { at: 20, flags: { pick: 'blue' }, done: true })
  assert.deepEqual(back.receipts.stories.slots.post.data, { note: 'parked' })
})

test('reject malformed conversion flags or positions before writing a ledger', () => {
  const many = Object.fromEntries(Array.from({ length: 201 }, (_, i) => ['k' + i, true]))
  for (const [i, entry] of [
    { at: 1.5 }, { flags: { row: [1] } }, { flags: many }, { flags: { ['a'.repeat(65)]: 1 } },
    { paid: ['bad:id'] }, { recap: new Date(0) },
  ].entries()) {
    const id = 'bad' + i, s = fresh(), raw = JSON.stringify(s)
    registerStory({ ...spec(id), convert: () => entry })
    assert.equal(begin(s, id), false)
    assert.equal(JSON.stringify(s), raw)
  }
})

test('the checkpoint limit counts UTF-8 bytes including the JSON envelope', () => {
  registerStory(spec('limit'))
  const s = fresh()
  assert.ok(begin(s, 'limit'))
  assert.ok(act(s, 'limit', 'ask', 0).ok)
  const exact = { x: 'é'.repeat(1020) }
  assert.equal(Buffer.byteLength(JSON.stringify(exact)), 2048)
  assert.equal(checkpoint(s, 'limit', exact), false)
  assert.ok(checkpoint(s, 'limit', { x: exact.x.slice(1) + 'x' }))
})

test('a later version may put an action between two old ones, or take one out', () => {
  const s = fresh(), q = spec('moved')
  registerStory(q)
  assert.ok(begin(s, 'moved'))
  s.quests['st-moved'].at = q.actions[0].at + 1 // (written by a version that still had an action there)
  assert.equal(current(s, 'moved').id, q.actions[1].id)
  assert.equal(finished(s, 'moved'), false)
})
