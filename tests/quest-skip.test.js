// Settings > Testing: every quest started and skipped through, from a new game, from one that is past the First Day and from a rich old one.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import * as Q from '../src/quests/quests.js'
import { quests } from '../quests/index.js'
import { restore, replaceSave, saveKey } from '../src/game/game.js'
import { newJourney } from '../src/game/tutorial.js'
import { placeOf } from '../src/quests/quests-view.js'
import { route, walkable, distance, sites } from '../src/city/world.js'
import { great } from '../src/landmarks/great.js'
import { level } from '../src/player/xp.js'
import { isTracked } from '../src/quests/quest-pill.js'
import { regionOf } from '../src/map/regions.js'
import { questSkip, inOrder, startQuest, finishStep, finishQuest, beside, copyOf, keepCopy, dropCopy, copyKey, since, freshKey, copies, keepForFresh, replaced, onceOnly, forgetPlayer, phoneThings, begun } from '../src/quests/quest-skip.js'

const all = Object.keys(quests)
const past = () => {
  const s = newJourney()
  delete s.intro
  s.quests.prologue = { at: quests.prologue.steps.length, done: true }
  return s
}
// A long game: the feud far on, money, kit, many levels, and (as in older saves) no `opening`.
const rich = () => {
  const s = past()
  delete s.opening
  Object.assign(s, { gold: 98765, calendar: 40, graduate: true, untracked: true, track: 'watch', games: { sand: { bouts: 3, run: 1, best: 2, men: { segomar: [1, 1, 0, 1] }, last: ['segomar'], streak: { segomar: 1 } } } })
  s.watch = { index: 50, turns: 670, trust: 3, decisions: [1, 0, 0, 1, 1, 0], board: null }
  for (const k in s.xp) s.xp[k] = 20000
  Object.assign(s.bag, { bread: 5, grain: 9, wine: 2 })
  return s
}
const kinds = { 'a new game': newJourney, 'past the First Day': past, 'a long game': rich }
// The save is as good after it as before: it loads, and nothing of it is mended or dropped on the way.
function sound(s, why) {
  const text = JSON.stringify(s),
    back = restore(text, null)
  assert.ok(back, why + ': loads')
  for (const k of ['quests', 'flags', 'focus', 'xp', 'bag', 'kit', 'unlocks', 'papers', 'games', 'intro', 'graduate', 'watch', 'vows', 'gold', 'test'])
    assert.deepEqual(back[k], JSON.parse(text)[k], why + ': ' + k)
  const live = {}
  replaceSave(live, back)
  assert.deepEqual(live.quests, back.quests, why)
}
const richer = (now, was, why) => {
  for (const k in was.xp) assert.ok(now.xp[k] >= was.xp[k], why + ' ' + k)
  assert.ok(now.gold >= was.gold && now.calendar >= was.calendar && now.dignitas >= was.dignitas, why)
  for (const k of was.kit.owned) assert.ok(now.kit.owned.includes(k), why)
}
for (const [kind, make] of Object.entries(kinds))
  test('every quest can be started and skipped step by step from ' + kind, () => {
    for (const id of all) {
      const s = make(),
        was = structuredClone(s)
      const why = id + ' from ' + kind
      assert.ok(startQuest(s, id), why)
      assert.ok(Q.started(s, id), why + ' runs')
      assert.equal(s.focus, 'q:' + id, why)
      assert.ok(isTracked(s), why)
      assert.deepEqual(Q.missing(s, quests[id]), [], why + ' has all it asks for')
      if (id !== 'prologue') assert.equal(s.intro, undefined, why)
      richer(s, was, why)
      sound(s, why)
      for (let n = 0; Q.started(s, id); n++) {
        assert.ok(n < 40, why + ' ends')
        const step = Q.current(s, id)
        assert.ok(finishStep(s, id), why + ' past ' + step.id)
        sound(s, why + ' after ' + step.id)
      }
      assert.ok(Q.done(s, id), why)
      assert.equal(s.intro, undefined, why)
      for (const k of quests[id].rewards?.unlocks || []) assert.ok(s.unlocks.includes(k), why + ' opens ' + k)
      assert.notEqual(s.focus, 'q:' + id)
      // Again, all at once.
      startQuest(s, id)
      assert.equal(s.quests[id].at, 0)
      assert.ok(finishQuest(s, id), why + ' again')
      sound(s, why + ' again')
    }
  })
test('a choice, a hiding place and the big bout leave what playing them leaves', () => {
  let s = newJourney()
  startQuest(s, 'doors')
  finishQuest(s, 'doors')
  assert.equal(s.quests.doors.flags.hide, 'decrees')
  s = newJourney()
  startQuest(s, 'seven-copies')
  while (Q.current(s, 'seven-copies').type !== 'choose') finishStep(s, 'seven-copies')
  const [, second] = Q.current(s, 'seven-copies').options
  assert.ok(finishStep(s, 'seven-copies', second.id))
  assert.equal(s.quests['seven-copies'].flags.tribunes, second.id)
  if (!great.colosseum) return
  s = newJourney()
  startQuest(s, 'name-on-the-wall')
  assert.ok(level(s.xp.Brawling) >= 5)
  finishQuest(s, 'name-on-the-wall')
  assert.equal(s.games.sand.men.segomar[2], 1)
})
test('the games stand first, then the story as it is told', () => {
  const list = inOrder().map((q) => q.id)
  assert.equal(list.length, all.length)
  if (great.colosseum) assert.equal(list[0], 'name-on-the-wall')
  assert.ok(list.indexOf('prologue') < list.indexOf('morning-call') && list.indexOf('morning-call') < list.indexOf('birds'))
  const more = { ...quests, 'both-hands': { id: 'both-hands', side: true, chapter: 9, steps: [] } }
  if (great.colosseum) assert.deepEqual(inOrder(more).slice(0, 2).map((q) => q.id), ['name-on-the-wall', 'both-hands'])
})
test('he is put down on open ground beside every step, with a way there', () => {
  const seen = new Set()
  for (const q of Object.values(quests))
    for (const step of q.steps) {
      const at = placeOf(step)
      if (!at || regionOf(at) || seen.has(at.x + ',' + at.z)) continue
      seen.add(at.x + ',' + at.z)
      const p = beside(at),
        why = q.id + ' ' + step.id
      assert.ok(walkable(p.x, p.z), why)
      assert.ok(distance(p, at) <= 6, why + ' ' + distance(p, at))
      assert.ok(route(p, sites.flavia), why + ' has a way out')
    }
})
test('the copy is the save letter for letter, kept until it is put back, and never half made', () => {
  const kept = new Map(),
    store = { room: Infinity, getItem: (k) => kept.get(k) ?? null, removeItem: (k) => kept.delete(k), setItem(k, v) { if (v.length > this.room) throw Error('full'); kept.set(k, v) } }
  const raw = JSON.stringify(rich(), null, 1) + '\n'
  assert.equal(keepCopy(store, saveKey), false, 'no save, no copy')
  store.setItem(saveKey, raw)
  store.room = 10
  assert.equal(keepCopy(store, saveKey), false)
  assert.equal(kept.size, 1, 'no room: nothing is left behind')
  store.room = Infinity
  assert.ok(keepCopy(store, saveKey, 1000))
  store.setItem(saveKey, 'later')
  assert.ok(keepCopy(store, saveKey, 2000))
  assert.deepEqual(copyOf(store, saveKey), { at: 1000, raw, place: copyKey })
  dropCopy(store, saveKey)
  assert.equal(copyOf(store, saveKey), null)
  assert.notEqual(copyKey(saveKey), saveKey)
})
test('the question names the time of the copy, and the day if it was another', () => {
  const at = new Date(2026, 11, 24, 7, 34).getTime()
  assert.equal(since(at, at + 3600e3), '07:34')
  assert.match(since(at, at + 24 * 3600e3), /24 December.*07:34/)
})
const shop = (first = {}) => {
  const kept = new Map(Object.entries(first))
  return { kept, room: Infinity, getItem: (k) => kept.get(k) ?? null, removeItem: (k) => kept.delete(k), setItem(k, v) { if (v.length > this.room) throw Error('full'); kept.set(k, String(v)) } }
}
test('before a fresh start the game is always copied: the older copy stays, the newer makes way, a skip touches neither', () => {
  const store = shop({ [saveKey]: 'real' })
  assert.ok(keepForFresh(store, saveKey, 1))
  assert.equal(store.getItem(copyKey(saveKey)), '1\nreal', 'into the free place that drop61 knows')
  store.setItem(saveKey, 'second')
  assert.ok(keepCopy(store, saveKey, 2), 'a skip: the copy there is will do')
  assert.equal(replaced(store, saveKey), null)
  assert.ok(keepForFresh(store, saveKey, 3))
  assert.deepEqual(copies(store, saveKey).map((c) => c.raw), ['real', 'second'])
  store.setItem(saveKey, 'third')
  assert.ok(keepCopy(store, saveKey, 4))
  assert.deepEqual(copies(store, saveKey).map((c) => c.raw), ['real', 'second'])
  assert.equal(replaced(store, saveKey).raw, 'second')
  store.room = 3
  assert.equal(keepForFresh(store, saveKey, 5), false)
  assert.deepEqual(copies(store, saveKey).map((c) => c.raw), ['real', 'second'], 'no room: both as they were')
  store.room = Infinity
  assert.ok(keepForFresh(store, saveKey, 5))
  assert.deepEqual(copies(store, saveKey).map((c) => c.raw), ['real', 'third'])
  // One put back: the other stays, and is then the older of the two.
  dropCopy(store, saveKey)
  assert.deepEqual(copies(store, saveKey).map((c) => c.raw), ['third'])
  store.setItem(saveKey, 'fourth')
  assert.ok(keepForFresh(store, saveKey, 6))
  assert.deepEqual(copies(store, saveKey).map((c) => c.raw), ['third', 'fourth'])
  assert.equal(replaced(store, saveKey).raw, 'fourth')
  assert.equal(copyOf(store, saveKey, freshKey).raw, 'third')
})
test('a fresh start forgets what a new player is shown, and keeps what belongs to the phone', () => {
  const local = shop(Object.fromEntries([...onceOnly, 'via-sacra-name', 'rometerra.detail'].map((k) => [k, 'x']))), session = shop()
  forgetPlayer(local, session, { ...rich(), sound: false, volume: 20, stick: false })
  assert.deepEqual([...local.kept.keys()], ['via-sacra-name', 'rometerra.detail'])
  const s = Object.assign(newJourney(), phoneThings(() => session))
  assert.deepEqual([s.sound, s.volume, s.stick], [false, 20, false])
  assert.deepEqual({ ...s, sound: true, volume: 65, stick: undefined }, { ...newJourney(), stick: undefined }, 'and nothing else')
  begun(() => session)
  assert.deepEqual(phoneThings(() => session), {})
  // Every key the game keeps in the browser is in one of the lists: a new one has to be put in its place.
  const known = [...onceOnly, 'via-sacra-name', 'rometerra.detail', 'rometerra.loading', 'rometerra.reload', 'rometerra.stats', 'rometerra.fresh', 'rometerra.go', 'rometerra.starting', 'rometerra.lean'] // (the last two, lean.js: this phone's, they stay)
  const root = new URL('..', import.meta.url)
  for (const f of [...readdirSync(root), ...readdirSync(new URL('src/', root), { recursive: true }).map(f => 'src/' + f)].filter((f) => f.endsWith('.js') && !f.startsWith('build')))
    for (const [, k] of readFileSync(new URL(f, root), 'utf8').matchAll(/'((?:rometerra[.-]|via-sacra-)[a-z-]+)'/g)) assert.ok(known.includes(k) || /^via-sacra-1/.test(k), f + ': ' + k)
})

test('Settings remains available when a sandbox denies storage and no skip can change the save', (t) => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, 'localStorage', prior)
    else delete globalThis.localStorage
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new DOMException('Sandboxed', 'SecurityError') },
  })
  const skip = questSkip({ saved() { assert.fail('must not mutate the save') } })
  assert.match(skip.panel(), /unavailable/)
  assert.doesNotMatch(skip.panel(), /button/)
  skip.act('freshYes')
  skip.act('done', 'prologue')
})
