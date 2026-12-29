// The followed quest's line over the bottom bar, and the flag that untracks it (quest-pill.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fresh, restore, replaceSave, finish } from '../src/game/game.js'
import { newJourney, advanceLesson, lessons } from '../src/game/tutorial.js'
import { isTracked, untrack, retrack, choosesQuest, pillState, pillClock, plainHint, OPEN_MS, ON } from '../src/quests/quest-pill.js'
import { keepClear, stack } from '../src/arena/fight-marks.js'
import * as Q from '../src/quests/quests.js'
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
  for (const open of [false, true]) for (const walk of [false, true]) assert.equal(pillState({ tracked: true, open, walk, fight: true }), '', 'never in a fight')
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
  assert.equal(c.open(11000, true), false, 'a story card')
  assert.equal(c.open(20000, false), true, 'and it is shown after it')
  assert.equal(c.open(20100, true, true), false, 'a fight begins')
  assert.equal(c.open(20200, false), false, 'and it comes back small')
  c.tap()
  c.open(20300, true, true)
  assert.equal(c.open(20400, false), false, 'also from a tap')
  c.open(20500, true, true)
  c.step()
  assert.equal(c.open(20600, true, true), false, 'a new step in the fight waits')
  assert.equal(c.open(20700, false), true, 'and opens when the fight is over')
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
test('on a phone an opened card shuts by itself once he walks on; the news keeps its four seconds', () => {
  const c = pillClock()
  c.tap()
  c.walks({ x: 0, z: 0 })
  c.walks({ x: ON - 1, z: 0 })
  assert.equal(c.open(50000, false), true, 'a step or two leaves it')
  c.walks({ x: ON, z: 3 })
  assert.equal(c.open(50100, false), false)
  c.tap()
  c.walks({ x: 40, z: 0 })
  assert.equal(c.open(50200, false), true, 'the next tap counts from where he is then')
  c.shut()
  c.step()
  c.open(60000, false)
  c.walks({ x: 0, z: 0 })
  c.walks({ x: 90, z: 0 })
  assert.equal(c.open(61000, false), true)
  assert.equal(c.open(60000 + OPEN_MS, false), false)
})
test('a name in the street keeps clear of what stands still on the screen', () => {
  const orb = { left: 17, right: 69, top: 83, bottom: 135 }, nav = { left: 10, right: 383, top: 582, bottom: 643, low: true }
  const hits = (q, r) => q.x + 59 > r.left && q.x - 59 < r.right && q.y > r.top && q.y - 46 < r.bottom
  for (const [x, y] of [[99, 158], [80, 120], [62, 140], [70, 175]]) {
    const q = keepClear(x, y, [orb, nav])
    assert.ok(!hits(q, orb), x + ',' + y)
    assert.ok(q.moved < 74 && q.x >= 59)
  }
  assert.deepEqual(keepClear(200, 300, [orb, nav]), { x: 200, y: 300, moved: 0 })
  assert.ok(keepClear(200, 600, [orb, nav]).y < 582)
})
test('two men close together: both names can be read, and they do not change places at every step', () => {
  const lie = (a, b) => Math.abs(a.x - b.x) < 118 && a.y > b.y - b.high && a.y - a.high < b.y
  for (const dx of [0, 40, 90, 117]) for (const dy of [-60, -20, -3, 0, 3, 20, 60]) for (const [h, k] of [[28, 42], [42, 28], [42, 42]]) {
    const l = stack([{ x: 200, y: 300, high: h }, { x: 200 + dx, y: 300 + dy, high: k }, { x: 190, y: 296, high: 28 }])
    for (const a of l) for (const b of l) assert.ok(a === b || !lie(a, b), JSON.stringify(l))
    assert.ok(Math.max(...l.map((q) => q.y)) === Math.max(300, 300 + dy), 'the lowest stays where it was')
  }
  assert.deepEqual(stack([{ x: 100, y: 300, high: 28 }, { x: 260, y: 300, high: 28 }]).map((q) => q.y), [300, 300])
  let up = [false, true], turns = 0
  for (let i = 0; i < 40; i++) {
    const l = stack([{ x: 200, y: 300, high: 28, up: up[0] }, { x: 210, y: 300 + (i % 2 ? 5 : -5), high: 28, up: up[1] }]), now = l.map((q) => q.up)
    if (now[1] !== up[1]) turns++
    up = now
  }
  assert.equal(turns, 0)
})
test('the slim line of every story in the street has room for its name, how far, and the button; only the place may be cut', async () => {
  const { street } = await import('../stories/switch.js'), ids = Object.keys(street).filter((id) => street[id])
  assert.equal(ids.length, 12)
  // Widths at 12.5 px (Cinzel) and 14 px (the button), measured with the fonts themselves and rounded up; the rest as quests.css has it.
  const NAME = 7.5, DOT = 11, FAR = 40, HERE = 28, ARROW = 15, LETTER = 9.1
  for (const id of ids) {
    const { script } = await import('../stories/' + id + (id === 'feud' ? '/onstreet.js' : '/street.js'))
    const verb = Math.max(4, ...script.beats.map((b) => (typeof b.verb === 'string' ? b.verb.length : 0)))
    for (const wide of [390, 360]) {
      const line = Math.min(368, wide - 24) - 8 - 22, name = script.name.length * NAME + DOT, button = Math.max(60, verb * LETTER + 20)
      assert.ok(name + ARROW + FAR <= line, script.name + ' on the way, ' + wide)
      assert.ok(name + HERE + button <= line, script.name + ' at the place, ' + wide)
    }
  }
})

test('where there is nothing to do on the spot the line has no empty button; only Stop, while he walks, may stand there all the same', () => {
  const css = readFileSync(new URL('../styles/quests.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const shows = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, , body]) => /display:(?!\s*none)/.test(body)).flatMap(([, who]) => who.split(',').map((q) => q.trim())).filter((q) => /^\S*\s*#trail\S* #advance/.test(q))
  assert.ok(shows.length >= 3, shows.join(' | '))
  for (const q of shows) assert.ok(q.startsWith('.moving ') || q.includes('#advance:not([hidden])'), q)
})
test('the fights bring in every helper of fight-marks.js that they call', async () => {
  const code = readFileSync(new URL('../src/arena/arena-view.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, ''), brought = /import \{([^}]*)\} from '\.\/fight-marks\.js'/.exec(code)[1].split(',').map((q) => q.trim())
  for (const name of Object.keys(await import('../src/arena/fight-marks.js'))) if (new RegExp('(?<![.\\w])' + name + '\\(').test(code)) assert.ok(brought.includes(name), name)
})
