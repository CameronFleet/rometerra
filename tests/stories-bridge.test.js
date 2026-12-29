import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { register, quests } from '../quests/index.js'
import * as Q from '../src/quests/quests.js'
import { pays } from '../src/ui/journal.js'
import { prepare, view } from '../stories/old.js'
import { registerStory, begin, act, skip } from '../stories/engine.js'
import { reed } from './fixtures/stories/dummies.js'

const id = 'potter', old = 'kiln'
const small = { key: 'load', xp: { Streetwise: 7 } }
const fee = { key: 'urn', denarii: 12, items: { clay: 2 }, xp: { Scribing: 24 }, papers: ['urn-paper'] }
const q = { id: old, name: 'The kiln', series: 'example', tier: 'Optio',
  steps: [{ id: 'carry', type: 'talk', xp: small.xp }, { id: 'sell', type: 'talk' }],
  rewards: { gold: fee.denarii, items: fee.items, xp: fee.xp, papers: fee.papers, unlocks: ['yard'] },
}
register([q])
const reg = { [old]: q }
const action = reed.actions[0]
const paid = (s, key) => s.receipts?.stories?.paid[id + ':' + key]
const wages = {
  legacyRegistry(s, registry) {
    const entry = registry[old]
    if (!entry) return registry
    const steps = entry.steps.map((a, i) => !i && paid(s, 'load') ? { ...a, xp: {} } : a)
    const rewards = paid(s, 'urn') ? { gold: 0, items: {}, xp: {}, papers: [], unlocks: [] } : entry.rewards
    return { ...registry, [old]: { ...entry, steps, rewards } }
  },
  reconcile(s) {
    for (const key of convert(s).paid) s.receipts.stories.paid[id + ':' + key] = 1
    return true
  },
}
function convert(s) {
  const st = s.quests[old]
  return { at: 0, paid: st?.done ? ['load', 'urn'] : st?.at ? ['load'] : [] }
}
const spec = registerStory({ ...reed, id, replaces: [old], convert, wages,
  files: ['stories/potter/story.js', 'stories/potter/wages.js'],
  actions: [{ ...action, award: small }, { ...action, id: 'sell', at: 10, award: fee }],
  skip: () => ({ at: 10, awards: [small, fee] }),
})
function original(s, which = Q) {
  assert.ok(which.start(s, old, reg))
  assert.ok(which.advance(s, old, {}, reg).ok)
  return which.advance(s, old, {}, reg).rewards
}
function story(s, fast = false) {
  assert.ok(begin(s, id))
  if (fast) return assert.ok(skip(s, id, 0).ok)
  assert.ok(act(s, id, 'ask', 0).ok)
  assert.ok(act(s, id, 'sell', 1).ok)
}
const round = s => restore(JSON.stringify(saveFile(s)), null)
const baseline = fresh()
original(baseline)
function same(s) {
  for (const key of ['gold', 'asses', 'xp', 'bag', 'papers', 'kit', 'dignitas'])
    assert.deepEqual(s[key], baseline[key], key)
}

test('the off bridge imports only known receipts, including a paused unpaid slot', async () => {
  const calls = [], read = async key => {
    calls.push(key)
    return { id: key, replaces: [], wages: { ...wages, legacyRegistry: (_, r) => r } }
  }
  const switches = { first: false, next: false, untouched: false }
  const s = fresh()
  await prepare(s, switches, read)
  assert.equal(view(s, quests), quests)
  assert.deepEqual(calls, [])
  s.receipts = { stories: { slots: { first: {}, unknown: {} }, paid: { 'next:fee': 1, '../bad:path': 1 } } }
  await prepare(s, switches, read)
  assert.deepEqual(calls.sort(), ['first', 'next'])
})

for (const fast of [false, true]) test('either side can pay first, including the implicit tier, skip=' + fast, () => {
  const a = fresh(), b = fresh()
  original(a)
  const record = a.quests[old]
  story(a, fast)
  assert.equal(a.quests[old], record)
  same(round(a))
  story(b, fast)
  assert.equal(b.quests[old], undefined)
  const backed = round(b)
  same(backed)
  const filtered = view(backed, reg)
  assert.equal(pays(filtered[old]), '')
  assert.equal(filtered[old].rewards.dignitas, 0)
  assert.equal(view(fresh(), reg), reg)
  assert.ok(pays(q).includes('12 denarii'))
  assert.equal(original(backed).dignitas, 0)
  same(round(backed))
  const direct = round(b)
  assert.equal(Q.complete(direct, old, reg).dignitas, 0)
  same(direct)
  assert.equal(Q.complete(direct, old, reg), null)
})

import { bind, credits } from '../stories/old.js'
import { isOpen } from '../src/buildings/gates.js'
import { questList, requirements, canStart, tally } from '../src/quests/quest-status.js'
import { rows } from '../src/ui/journal.js'

const switches = { [id]: false }
bind(spec, wages, switches)
test('no new offers while on, an old start rests only once the story is taken up', () => {
  const s = fresh()
  assert.ok(Q.start(s, old, reg))
  switches[id] = true
  try {
    const blank = fresh()
    assert.deepEqual(Q.available(blank, reg), [])
    assert.equal(canStart(blank, q, reg), false)
    assert.equal(Q.start(blank, old, reg), false)
    assert.equal(Q.advance(blank, old, {}, reg).ok, false)
    assert.equal(Q.complete(blank, old, reg), null)
    assert.deepEqual(blank.quests, {})
    assert.equal(Q.nextBest(s, reg), q)
    assert.ok(Q.advance(s, old, {}, reg).ok)
    const record = s.quests[old]
    assert.ok(begin(s, id))
    assert.equal(Q.current(s, old, reg), null)
    assert.equal(Q.started(s, old), false)
    assert.equal(Q.advance(s, old, {}, reg).ok, false)
    assert.equal(Q.complete(s, old, reg), null)
    assert.equal(Q.nextBest(s, reg), null)
    assert.deepEqual(Q.bySeries(s, reg), [])
    assert.deepEqual(questList(s, {}, reg), [])
    assert.deepEqual(rows(s, reg), [])
    assert.equal(tally(s, reg).total, 0)
    assert.equal(credits(s).size, 0)
    assert.ok(skip(s, id, 0).ok)
    assert.equal(s.quests[old], record)
    assert.deepEqual(record, { at: 1 })
    const next = { requires: { quests: [old], open: ['yard'] } }
    for (const value of [true, false, true]) {
      switches[id] = value
      const copy = round(s)
      assert.equal(Q.done(copy, old), false)
      assert.equal(Q.started(copy, old), !value)
      assert.ok(credits(copy).has(old))
      assert.equal(copy.unlocks.includes('yard'), false)
      assert.ok(isOpen(copy, 'yard'))
      assert.deepEqual(Q.missing(copy, next, reg), [])
      assert.ok(requirements(copy, next, reg).every(x => x.ok))
      same(copy)
    }
    switches[id] = false
    assert.ok(Q.advance(s, old, {}, reg).done)
    same(s)
  } finally { switches[id] = false }
})

test('a private completion also credits the old place without graduating the opening', () => {
  // A private completion left behind by an older build.
  const s = fresh()
  story(s)
  s.intro = 3
  s.receipts.stories.slots[id].data = { at: 10, done: true }
  s.quests['st-' + id] = { at: 0 }
  const saved = round(s)
  assert.equal(saved.intro, 3)
  assert.equal(saved.quests[old], undefined)
  assert.equal(saved.quests['st-' + id].done, undefined)
  assert.ok(credits(saved).has(old))
  assert.ok(isOpen(saved, 'yard'))
})

import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Group } from 'three'
import { runtime } from '../stories/runtime.js'
import { current, follow } from '../stories/engine.js'
import { settleOnce, beforeKey } from '../stories/store.js'
import { reed as street } from './fixtures/stories/play.js'

test('on, off, archived game pays the outstanding fee, on again for resume or paused skip',
  { skip: !process.env.OLD_GAME }, async () => {
    const load = file => import(pathToFileURL(resolve(process.env.OLD_GAME, file)))
    const prior = await load('game.js'), maps = await load('mapsave.js'), oldQ = await load('quests.js')
    assert.notEqual(oldQ.advance, Q.advance)
    const s = fresh()
    assert.ok(Q.start(s, old, reg))
    switches[id] = true
    try {
      assert.ok(follow(s, id, { key: 'tab', raw: null }))
      assert.ok(act(s, id, 'ask', 0).ok)
      switches[id] = false
      const off = round(s)
      assert.ok(Q.advance(off, old, {}, reg).ok)
      assert.deepEqual(off.xp, s.xp)
      const back = prior.restore(JSON.stringify(saveFile(off)), null)
      assert.equal(oldQ.advance(back, old, {}, reg).rewards.dignitas, 3)
      const raw = JSON.stringify(maps.saveFile(back))
      switches[id] = true
      for (const fast of [true, false]) {
        const live = restore(raw, null), record = live.quests[old]
        assert.equal(paid(live, 'urn'), undefined)
        if (fast) assert.ok(skip(live, id, 1).ok)
        else {
          assert.ok(follow(live, id))
          assert.equal(paid(live, 'urn'), 1)
          assert.ok(act(live, id, 'sell', 1).ok)
        }
        assert.equal(live.quests[old], record)
        same(round(live))
      }
    } finally { switches[id] = false }
  })

test('protected start and automatic resume choose the reconciled step before mounting and save just once', async () => {
  const name = 'catch-up', st = 'st-' + name
  const saved = [], mounted = [], store = new Map()
  let calls = 0
  const story = registerStory({ ...street, id: name, files: ['stories/' + name + '/story.js'],
    wages: {
      legacyRegistry: (_, r) => r,
      reconcile(s) {
        calls++
        assert.ok(store.get(beforeKey('tab')))
        const slot = s.receipts.stories.slots[name]
        if (s.quests[old]?.at && !s.quests[st].at) {
          s.quests[st].at = 10
          slot.token++
          slot.check = null
          assert.equal(settleOnce(s, name + ':retired', { xp: { Scribing: 6 } }).paid, true)
        }
        return true
      },
    },
    world: async () => ({ mount(ctx) {
      mounted.push(ctx.s.quests[st].at)
      return { dispose() {} }
    } }),
  })
  const host = s => ({
    s, p: { ...street.places.stall }, view: { rootAt: () => new Group() },
    source: () => ({ store: { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v) },
      key: 'tab', raw: JSON.stringify(saveFile(s)) }),
    save: () => saved.push(round(s)), hud() {}, close() {}, stop() {},
  })
  const s = fresh(), before = s.xp.Scribing
  const first = runtime(host(s), [story])
  assert.ok(first.start(name))
  await first.ready
  first.dispose()
  const live = round(s)
  live.quests[old] = { at: 1 }
  const second = runtime(host(live), [story])
  await second.ready
  second.dispose()
  assert.equal(calls, 2)
  assert.deepEqual(mounted, [0, 10])
  assert.equal(saved.length, 2)
  assert.equal(current(saved[1], name).at, 10)
  assert.equal(saved[1].xp.Scribing, before + 6)
  assert.equal(saved[1].receipts.stories.paid[name + ':retired'], 1)
  assert.ok(follow(live, name))
  assert.equal(live.xp.Scribing, before + 6)
})

test('a refused hook cannot spend, scribble on a legacy record, advance or erase a receipt', () => {
  let refuse = true
  const name = 'refused', s = fresh()
  s.quests[old] = { at: 1 }
  registerStory({ ...reed, id: name, files: ['stories/' + name + '/story.js'],
    wages: { legacyRegistry: (_, r) => r, reconcile(draft) {
      if (!refuse) return true
      draft.quests[old].done = true
      draft.bag.clay = 99
      draft.gold = 1
      draft.receipts.stories.paid = {}
      return false
    } },
    skip: () => ({ at: 40, awards: [] }),
  })
  const before = structuredClone(s)
  assert.equal(begin(s, name), false)
  assert.deepEqual(s, before)
  refuse = false
  assert.ok(begin(s, name))
  assert.ok(settleOnce(s, name + ':fee', { denarii: 2 }).paid)
  refuse = true
  const saved = structuredClone(s)
  assert.equal(follow(s, name), false)
  assert.equal(skip(s, name, 0).ok, false)
  assert.deepEqual(s, saved)
})
