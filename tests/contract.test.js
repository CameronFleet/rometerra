// The public contract is followed only if he chose it; otherwise his line offers the next story. And whatever he picks is tracked again.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { readFileSync } from 'node:fs'
import { fresh, restore, replaceSave, finish, order } from '../src/game/game.js'
import { newJourney } from '../src/game/tutorial.js'
import { saveFile } from '../src/map/mapsave.js'
import { isTracked, untrack, choosesQuest } from '../src/quests/quest-pill.js'
import { chosen, unasked, choose, follow, wanted, atBoard } from '../src/quests/contract.js'
import { offered, plain, journal } from '../src/ui/journal.js'
import { errands } from '../src/quests/errands.js'
import { errandsView } from '../src/quests/errands-view.js'
import { catalogue, frameBoth } from '../src/map/map.js'
import { sites } from '../src/city/world.js'
import { on } from '../stories/switch.js'
import { playable } from '../stories/old.js'
import { registerStories, begin, act, current } from '../stories/engine.js'
import { runtime } from '../stories/runtime.js'
import { said, rows as early } from '../stories/line.js'
import { quests } from '../quests/index.js'

const raw = await playable(on), specs = registerStories(raw), source = { key: 'tab', raw: null }
const reload = (s) => restore(JSON.stringify(saveFile(s)), null)
const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
function game(s) {
  const root = new Group(), p = { x: s.x ?? 9, z: s.z ?? 9 }, files = { tab: null }
  const host = { s, p, hud() {}, close() {}, stop() {}, sound() {}, display() {}, btn: () => '', actions: () => '', notify() {}, inHand() {}, source: () => source,
    save() { files.tab = JSON.stringify(saveFile(s)) }, picked: () => follow(s), travel(to) { p.x = to.x; p.z = to.z; to.arrival?.() }, speech() {}, mapExtras: [],
    view: { rootAt: () => root, faces: 0, renderer: { domElement: { clientWidth: 390 } }, screen: () => [0, 0, 2], storyCast() {} } }
  return { host, files, runs: runtime(host, specs, on) }
}
// A new journey, the opening story played to its end by the engine's own rules.
function afterPost() {
  const s = newJourney()
  assert.ok(begin(s, 'post', source))
  for (let a, n = 0; (a = current(s, 'post')) && n++ < 60; ) {
    const r = act(s, 'post', a.id, s.receipts.stories.slots.post.token, { worked: true, ...(a.id === 'snatch' && { status: 'won', phase: 1, dodged: true, checkpoint: { post: { hurt: true, ate: false } } }), ...(a.options && { choice: a.options[0] }) })
    assert.ok(r.ok, a.id)
  }
  assert.ok(s.quests['st-post'].done)
  delete s.intro
  return s
}

test('a new journey: A Dead Man’s Post over, two loaves in the bag, and the line offers the next story, not the contract', () => {
  const s = reload(afterPost())
  assert.equal(s.track, 'orders')
  assert.equal(s.contract, false)
  assert.ok(s.bag.bread >= 2, 'the loaves the first contract asks for')
  assert.ok(unasked(s))
  const { runs } = game(s), next = offered(s, undefined, runs.rows())
  assert.match(next.act, /^storyTrack /)
  assert.deepEqual(offered(s, undefined, early(s, raw)), next, 'the title page names the same one before the stories are there')
  assert.ok(!errands(s, sites.board).some((e) => e.on), 'nothing under Errands says he is at it')
  assert.ok(errands(s, sites.board).find((e) => e.id === 'orders'), 'but it is there to be chosen')
  runs.dispose()
})
test('the offer is one and the same wherever he stands, and first of what he can start on the Quests page', () => {
  const s = afterPost(), { runs, host } = game(s), next = offered(s, undefined, runs.rows())
  for (const [x, z] of [[0, 0], [-270, -16], [200, 150], [-139, 16]]) {
    Object.assign(host.p, { x, z })
    assert.deepEqual(offered(s, undefined, runs.rows()), next)
    const far = (r) => (r.at ? Math.hypot(r.at.x - x, r.at.z - z) : null)
    const page = plain(s, undefined, runs.rows(), far, next.id), ready = page.filter((r) => r.status === 'ready')
    assert.equal(ready[0].id, next.id)
    const rest = ready.slice(1).map((r) => r.d ?? 1e9)
    assert.deepEqual(rest, [...rest].sort((a, b) => a - b), 'the others nearest first, as before')
    assert.equal(new Set(page.map((r) => r.id)).size, page.length)
  }
  const html = journal({ s, p: host.p, reg: quests, btn: () => '', actions: () => '', placeOf: () => null, placeLine: () => '', beginner: () => false, lesson: () => null, stories: () => runs.rows(), next: () => next, doing: () => null, near: () => null, errands: () => 0, roman: () => '', distance: () => 5 }).list()
  assert.equal(html.match(/class="jr ready[^>]*data-act="([^"]+)"/)[1], next.act)
  runs.dispose()
})
test('whether he chose it: told by the save, or worked out for an older one and never written', () => {
  const s = Object.assign(fresh(), { track: 'orders' })
  assert.ok(!chosen(s) && unasked(s), 'nothing filled, nothing carried')
  assert.ok(!('contract' in s))
  for (const k of ['bread', 'grain', 'water']) assert.ok(wanted(s).has(k), k)
  for (const k of wanted(s)) assert.ok(chosen({ ...s, bag: { [k]: 1 } }), k)
  assert.ok(!chosen({ ...s, bag: { clay: 1 } }) && chosen({ ...s, orders: 1 }))
  const old = JSON.stringify(saveFile({ ...s, bag: { grain: 1 } }))
  assert.equal(JSON.stringify(saveFile(reload({ ...s, bag: { grain: 1 } }))), JSON.stringify(saveFile(restore(old, null))))
  assert.ok(!('contract' in restore(old, null)))
  for (const bad of [0, 1, 'true', null, {}, []]) {
    const back = restore(JSON.stringify({ ...saveFile(s), contract: bad }), null)
    assert.ok(back && !('contract' in back), JSON.stringify(bad))
    assert.equal(chosen({ ...s, contract: bad, orders: 2 }), true, 'and counts as not there')
  }
  for (const v of [true, false]) {
    const back = reload({ ...s, contract: v }), live = fresh()
    assert.equal(back.contract, v)
    replaceSave(live, back)
    assert.equal(live.contract, v, 'a restored backup')
  }
})
test('he follows the contract when he picks it, until he picks something else or untracks it', () => {
  const s = afterPost()
  assert.match(main, /if \(choosesQuest\(a, k\)\) picked\(a !== 'm1' && k === 'orders'\)/)
  follow(s, true)
  assert.ok(chosen(s) && !unasked(s) && errands(s, sites.board).find((e) => e.id === 'orders').on)
  s.bag.bread = 2
  assert.ok(finish(s, 'board', 'orders'))
  assert.ok(chosen(s) && s.track === 'orders', 'the next one after it')
  follow(s)
  assert.ok(!chosen(s))
  choose(s, true)
  assert.ok(atBoard(s))
  choose(s, false)
  untrack(s)
  assert.ok(!unasked(s), 'untracked: nothing is offered')
  assert.ok(!unasked(reload(s)) && !isTracked(reload(s)), 'nor after a reload')
})
test('nothing else to offer: the contract stands on the line, and the map and the errands say so', () => {
  const s = afterPost()
  assert.ok(!errands(s, s).some((e) => e.on))
  assert.equal(errands(s, s, { board: true }).find((e) => e.on).id, 'orders')
  const goal = catalogue({ state: s, goal: sites.board, p: s, board: true }).find((e) => e.key === 'goal')
  assert.equal(goal.errand.id, 'orders')
})
test('the map: the goal of a story has the story’s card, and the contract its own pin at the board', () => {
  const thief = { x: 12, z: 13, name: 'Cutpurse' }, story = ['A Dead Man’s Post', 'Stop the thief']
  for (const make of [newJourney, () => ({ ...newJourney(), contract: true }), () => Object.assign(fresh(), { track: 'orders', orders: 3 }), () => Object.assign(fresh(), { track: 'orders', bag: { grain: 2 } })]) {
    const s = make(), before = JSON.stringify(s), list = catalogue({ state: s, goal: thief, p: { x: 0, z: 60 }, story }), goal = list.find((e) => e.key === 'goal'), board = list.filter((e) => e.errand?.id === 'orders')
    assert.deepEqual([goal.story, goal.errand, goal.f, goal.x, goal.z], [story, undefined, 'quest', 12, 13])
    assert.equal(board.length, 1)
    assert.deepEqual([board[0].x, board[0].z, board[0].errand.on], [sites.board.x, sites.board.z, false])
    const html = errandsView({ s, p: s, btn: (t, a) => '[' + t + '|' + a + ']', actions: (q) => q, needs: () => '', needsOf: () => 'board', abroad: () => false }).card(board[0].errand)
    assert.match(html, /\[Track\|track orders\]/)
    assert.equal(JSON.stringify(s), before)
  }
  const s = { ...newJourney(), contract: true }
  delete s.intro
  const mark = catalogue({ state: s, goal: { x: 40, z: 40, name: 'Marked place' }, p: s, picked: true, story })
  assert.ok(!mark.find((e) => e.key === 'goal').story && !mark.find((e) => e.key === 'goal').errand, 'a place he marked himself is neither')
  // Both kinds of card draw it before they look for an errand, and all three ways of opening the map come to it.
  assert.match(main, /function grandCard\(el, n\) \{\n  if \(n\.story\)/)
  assert.ok(main.indexOf('if (n.story)', main.indexOf('function mapCard')) < main.indexOf('if (n.errand)', main.indexOf('function mapCard')))
  assert.equal(main.match(/[^n] storyOnMap\(\)/g).length, 3)
})
test('the map opened on a story has him and the goal above its card, on a phone and on a laptop', () => {
  for (const [W, H, card] of [[390, 844, 170], [320, 568, 170], [844, 390, 150], [1440, 900, 170]])
    for (const [a, b] of [[{ x: 0, z: 0 }, { x: 12, z: 13 }], [{ x: -200, z: 90 }, { x: 180, z: -160 }], [{ x: 0, z: 0 }, { x: 0, z: 400 }]]) {
      const f = frameBoth(W, H, card, a, b, 2.4)
      assert.ok(f.k > 0 && f.k <= 2.4)
      for (const q of [a, b]) {
        const x = W / 2 + (q.x - f.x) * f.k, y = H / 2 + (q.z - f.z) * f.k
        assert.ok(x > 30 && x < W - 30 && y > 100 && y < H - card - 40, [W, H, x, y].map(Math.round).join())
      }
    }
})
test('the title page names the story he follows, or has set out for', () => {
  const s = afterPost(), { runs, files } = game(s), next = offered(s, undefined, runs.rows()), id = next.act.split(' ')[1]
  assert.equal(said(s, raw), null)
  assert.ok(runs.track(id))
  assert.equal(said(restore(files.tab, null), raw)[0], next.name)
  const spec = raw.find((q) => q.id === id)
  assert.ok(runs.start(id, true))
  assert.deepEqual(said(restore(files.tab, null), raw), [spec.name, spec.actions[0].goal.text])
  runs.pause()
  assert.equal(said(restore(files.tab, null), raw), null)
  runs.dispose()
})
// Every way in, each with a save, a reload and another look.
test('picked again after Untrack: from the list, the pin, the line, by a talk and by a replay', () => {
  const id = 'breakfast'
  const ways = {
    'a tap in the quest list, on its pin or on the line (storyTrack)': (g) => g.runs.track(id),
    'talk to whoever starts it': (g) => { Object.assign(g.host.p, g.runs.rows().find((r) => r.id === 'st-' + id).at); return g.runs.contact(id) },
    'the story he is at already, once more': (g) => { assert.ok(g.runs.track(id)); untrack(g.host.s); return g.runs.track(id) },
    'one begun and left': (g) => { assert.ok(g.runs.start(id, true)); g.runs.pause(); untrack(g.host.s); return g.runs.track(id) },
    'the title page’s Continue on it': (g) => g.runs.start(id, true),
  }
  for (const [name, go] of Object.entries(ways)) {
    const s = afterPost()
    untrack(s)
    s.contract = true
    const g = game(s)
    assert.ok(go(g) !== false, name)
    const back = restore(g.files.tab, null)
    assert.ok(isTracked(back) && !('untracked' in back), name + ': the mark is gone from the save')
    assert.equal(back.contract, false, name)
    const h = game(back)
    assert.ok(h.runs.goal && said(back, raw)[0], name + ': still followed after the reload')
    g.runs.dispose(); h.runs.dispose()
  }
  const s = afterPost(), g = game(s)
  s.receipts.stories.slots.breakfast = { token: 1, check: null, data: { done: true } }
  s.quests['st-breakfast'] = { at: 999, done: true }
  untrack(s)
  if (g.runs.replayStory('breakfast', 1)) assert.ok(isTracked(restore(g.files.tab, null)), 'a replay')
  g.runs.dispose()
  // Quests, errands and the contract go through one gate in main.js; what a talk or a door starts tells it too.
  for (const [a, k] of [['m1', 'track'], ['m1', 'follow'], ['m1', 'begin'], ['m1', 'golog'], ['follow', 'story0'], ['track', 'orders'], ['visit', 'orders'], ['walk', 'legion'], ['unpark'], ['resumeJob']]) assert.ok(choosesQuest(a, k), a + ' ' + k)
  const accept = main.slice(main.indexOf("if (a === 'accept' && person?.id === k"))
  assert.match(accept.slice(0, 200), /picked\(\)/)
  assert.match(main, /if \(s\.focus === 'story' \+ k\) picked\(\)/)
  assert.match(main, /k === 'climb'\) picked\(\)/)
})
test('Untrack holds through a reload when nothing new was picked', () => {
  const s = afterPost(), g = game(s)
  untrack(s)
  g.host.save()
  for (let i = 0, back = s; i < 3; i++) {
    back = reload(back)
    assert.equal(back.untracked, true)
    const h = game(back)
    assert.equal(h.runs.goal, null)
    assert.ok(!unasked(back))
    h.runs.dispose()
  }
  g.runs.dispose()
})
