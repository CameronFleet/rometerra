// The same journey open in two tabs (one-tab.js): newer progress is never written over unnoticed, and whoever plays in one
// tab never hears of it. The pages themselves are tried in tests/two-tabs.js.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { oneTab, markKey, stoppedKey, words, goes, goAgain, arrived } from '../one-tab.js'
import { publicFiles } from '../files.js'
import { fresh, restore, replaceSave, saveKey } from '../game.js'
import { saveFile } from '../mapsave.js'
import { nearest } from '../world.js'
import { PLACES } from '../ostia.js'
import { markRide } from '../barge.js'

function shop(room = Infinity, m = new Map()) {
  return {
    m,
    getItem: (k) => m.get(k) ?? null,
    removeItem: (k) => void m.delete(k),
    setItem(k, v) {
      let used = String(v).length
      for (const [q, w] of m) if (q !== k) used += w.length
      if (used > room) throw Error('QuotaExceededError')
      m.set(k, String(v))
    },
  }
}
// A page as main.js runs it: reads on loading, Begin, saves, and stops for good when another has gone on.
function page(store) {
  const o = { tab: oneTab(() => store, saveKey), playing: false, wrote: 0 }
  const raw = store.getItem(saveKey)
  o.tab.knows(raw)
  o.s = restore(raw, null) || fresh()
  o.save = () => {
    if (o.tab.stopped || !o.playing) return false
    const text = JSON.stringify(saveFile(o.s))
    if (o.tab.stale()) return o.tab.stop(text), (o.playing = false)
    try {
      store.setItem(saveKey, text)
      o.tab.knows(text)
      return true
    } catch {
      return false
    }
  }
  o.begin = () => {
    if (o.tab.stale()) return false
    o.playing = true
    o.tab.claim()
    o.save()
    return true
  }
  return o
}
const gold = (store) => JSON.parse(store.getItem(saveKey)).gold

test('two tabs: the one begun last counts, the other writes nothing and puts its own state aside once', () => {
  const store = shop(), a = page(store)
  assert.ok(a.begin())
  const b = page(store)
  a.s.gold = 50
  assert.ok(a.save(), 'a tab only looked at stops nobody')
  assert.equal(b.begin(), false, 'what it read is old: it loads again first')
  const c = page(store)
  assert.ok(c.begin())
  assert.equal(c.s.gold, 50)
  // They hold the very same text now: only the mark tells.
  assert.ok(a.tab.stale())
  c.s.gold = 900
  assert.ok(c.save())
  a.s.gold = 51
  assert.equal(a.save(), false)
  assert.ok(a.tab.stopped && !a.playing)
  assert.equal(gold(store), 900)
  assert.equal(JSON.parse(store.getItem(stoppedKey(saveKey))).gold, 51)
  a.playing = true
  assert.equal(a.save(), false, 'never again')
  assert.ok(c.save() && !c.tab.stale())
  // The next to stop takes the one place for such a copy.
  const d = page(store)
  d.begin()
  c.s.gold = 901
  c.save()
  assert.equal(JSON.parse(store.getItem(stoppedKey(saveKey))).gold, 901)
  assert.equal([...store.m.keys()].filter((k) => k.includes('stopped')).length, 1)
})
test('both write in the same moment: the one begun last knows it, for a moment only', () => {
  const store = shop()
  let time = 0
  const a = oneTab(() => store, 'k', 'a', () => time), b = oneTab(() => store, 'k', 'b', () => time)
  a.claim()
  b.claim()
  store.setItem('k', 'b1')
  b.knows('b1')
  store.setItem('k', 'a1') // (on its way before a saw b's mark)
  a.knows('a1')
  assert.ok(b.stale() && b.crossed)
  assert.ok(a.stale() && !a.crossed, 'the other has only to stop')
  time = 5000
  assert.ok(b.stale() && !b.crossed)
})
test('a tab still running an older build: whatever it writes is noticed', () => {
  const store = shop(), a = page(store)
  a.begin()
  store.setItem(saveKey, JSON.stringify({ ...JSON.parse(store.getItem(saveKey)), gold: 7 }))
  a.s.gold = 500
  assert.equal(a.save(), false)
  assert.equal(gold(store), 7)
  assert.equal(JSON.parse(store.getItem(stoppedKey(saveKey))).gold, 500)
})
test('a tab that slept for days, whatever the clock says', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1e12 })
  const store = shop(), a = page(store)
  a.begin()
  t.mock.timers.setTime(5e11) // (the clock went back)
  assert.ok(!a.tab.stale() && a.save())
  const b = page(store)
  b.begin()
  b.s.gold = 77
  b.save()
  t.mock.timers.setTime(9e12)
  assert.ok(a.tab.stale())
  assert.ok(!b.tab.stale())
})
test('new game and a restored file in one tab stop the other; an emptied store stops nobody', () => {
  const store = shop(), a = page(store)
  a.begin()
  const b = page(store)
  b.tab.claim() // (main.js: chosen in the title or the menu)
  store.setItem(saveKey, JSON.stringify(saveFile({ ...fresh(), gold: 3 })))
  assert.ok(a.tab.stale())
  const lone = shop(), c = page(lone)
  c.begin()
  c.s.gold = 40
  lone.m.clear() // (the browser cleared its data)
  assert.ok(!c.tab.stale() && c.save())
  assert.equal(gold(lone), 40)
})
test('no room, and no store at all: no false notice', () => {
  const store = shop()
  const first = page(store)
  first.begin()
  store.m.delete(markKey(saveKey))
  let used = 0
  for (const v of store.m.values()) used += v.length
  const full = shop(used, store.m)
  const a = page(full)
  assert.ok(a.begin())
  a.s.gold = 123456789
  assert.equal(a.save(), false)
  assert.ok(!a.tab.stopped && !a.tab.stale())
  // An old mark that could not be replaced is nobody new.
  store.m.set(markKey(saveKey), 'x')
  const b = page(full)
  assert.ok(b.begin())
  assert.ok(!b.tab.stale())
  const blocked = oneTab(() => { throw Error('SecurityError') }, saveKey)
  blocked.knows(null)
  blocked.claim()
  assert.ok(!blocked.stale())
  assert.ok(blocked.stop('{}'))
})
test('one tab only, a long game: reloads, Ostia, restored files, new games and cleared data never bring it up', () => {
  let seed = 23, notices = 0, opened = 0
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const store = shop()
  let a = page(store)
  assert.ok(a.begin())
  const again = () => {
    a = page(store)
    opened++
    assert.ok(a.begin(), 'what it has just read is what is there')
  }
  for (let i = 0; i < 6000; i++) {
    const r = rnd()
    a.s.played++
    if (r < 0.6) {
      Object.assign(a.s, nearest({ x: Math.round(rnd() * 600 - 300), z: Math.round(rnd() * 600 - 300) }))
      a.s.gold = Math.floor(rnd() * 9000)
    } else if (r < 0.7) {
      markRide(a.s, 'down')
      Object.assign(a.s, { x: PLACES.market.x, z: PLACES.market.z })
    } else if (r < 0.85) {
      a.save() // (leaving the page)
      again()
    } else if (r < 0.87) again() // (killed before it could save)
    else if (r < 0.9) {
      const file = restore(JSON.stringify(saveFile(a.s)), null)
      replaceSave(a.s, file)
      a.tab.claim()
      const text = JSON.stringify(saveFile(a.s))
      store.setItem(saveKey, text)
      a.tab.knows(text)
      again()
    } else if (r < 0.91) {
      store.removeItem(saveKey) // (a new game)
      again()
    } else if (r < 0.92) store.m.clear()
    if (a.tab.stale()) notices++
    a.save()
    if (a.tab.stopped) notices++
  }
  assert.ok(opened > 800, opened + ' loads')
  assert.equal(notices, 0)
  assert.equal(store.getItem(stoppedKey(saveKey)), null)
})
test('going on here begins by itself, and is counted', () => {
  const store = shop()
  let loads = 0
  goAgain(() => store, () => loads++)
  assert.equal(goes(() => store), 1)
  goAgain(() => store, () => loads++)
  assert.equal(goes(() => store), 2)
  arrived(() => store)
  assert.equal(goes(() => store), 0)
  const blocked = () => { throw Error('SecurityError') }
  goAgain(blocked, () => loads++)
  arrived(blocked)
  assert.equal(goes(blocked), 0)
  assert.equal(loads, 3)
})
test('the words are plain, the file is served, and nothing else in the game writes the save', () => {
  assert.ok(!/[—–]|\p{Extended_Pictographic}/u.test(JSON.stringify(words)))
  assert.ok(publicFiles.has('one-tab.js'))
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
  assert.equal(main.match(/setItem\(saveKey/g).length, 1)
  assert.equal(main.match(/removeItem\(saveKey/g).length, 1)
})
