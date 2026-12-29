// The same journey open in two tabs (one-tab.js): newer progress is never written over unnoticed, and whoever plays in one
// tab never hears of it. The pages themselves are tried in tests/two-tabs.js.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { oneTab, markKey, stoppedKey, keptKey, byKey, gist, time, words, goes, goAgain, arrived } from '../src/network/one-tab.js'
import { publicFiles } from '../files.js'
import { fresh, restore, replaceSave, saveKey } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { nearest } from '../src/city/world.js'
import { PLACES } from '../src/ostia/ostia.js'
import { markRide } from '../src/ostia/barge.js'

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
const read = (text) => restore(text, null)
// A page as main.js runs it: reads on loading, Begin, saves, goes to the background, and stops for good when another was begun.
function page(store) {
  const o = { tab: oneTab(() => store, saveKey, read), playing: false, asked: false, late: false }
  o.s = read(o.tab.open(store.getItem(saveKey))) || fresh()
  o.text = () => JSON.stringify(saveFile(o.s))
  o.other = () => o.tab.other(o.text)
  o.save = () => {
    if (o.tab.stopped || !o.playing) return false
    const other = o.other()
    if (other === 'begun') return o.tab.stop(o.text()), (o.playing = false)
    if (other === 'late') return (o.late = true), (o.playing = false)
    if (other === 'unclear') return (o.asked = true), o.tab.keep(o.text()), (o.playing = false)
    try {
      o.tab.write(o.text())
      return true
    } catch {
      return false
    }
  }
  o.hide = () => o.playing && o.save() && o.tab.keep(o.tab.stored())
  o.begin = () => {
    if (o.tab.moved() || o.tab.pending !== null) return false
    o.playing = true
    o.tab.claim()
    o.save()
    return true
  }
  return o
}
// A page of a build before all this: it writes whatever it holds.
function older(store) {
  const o = { s: read(store.getItem(saveKey)) || fresh() }
  o.save = () => store.setItem(saveKey, JSON.stringify(saveFile(o.s)))
  return o
}
const gold = (store) => JSON.parse(store.getItem(saveKey)).gold
const start = (store) => {
  const o = page(store)
  assert.ok(o.begin())
  return o
}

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
  assert.equal(a.other(), 'begun')
  c.s.gold = 900
  assert.ok(c.save())
  a.s.gold = 51
  assert.equal(a.save(), false)
  assert.ok(a.tab.stopped && !a.playing)
  assert.equal(gold(store), 900)
  assert.equal(JSON.parse(store.getItem(stoppedKey(saveKey))).gold, 51)
  a.playing = true
  assert.equal(a.save(), false, 'never again')
  assert.ok(c.save() && !c.other())
  // The next to stop takes the one place for such a copy.
  const d = page(store)
  d.begin()
  c.s.gold = 901
  c.save()
  assert.equal(JSON.parse(store.getItem(stoppedKey(saveKey))).gold, 901)
  assert.equal([...store.m.keys()].filter((k) => k.includes('stopped')).length, 1)
})
test('a tab that is stopping writes as the next is begun: the next knows it, while nothing has been done there', () => {
  const store = shop(), a = start(store)
  const late = (b) => {
    a.s.gold++
    a.tab.write(a.text()) // (on its way before a saw b's mark)
    return b.other()
  }
  const b = start(store)
  assert.equal(late(b), 'late')
  b.s.played += 2
  assert.equal(b.other(), 'late', 'time alone is nothing done')
  b.s.gold += 40
  assert.equal(b.other(), 'unclear', 'something would be lost: he is asked')
})
test('go on here: the other saves once more, then stops, and says so', () => {
  const store = shop(), a = start(store), b = start(store)
  a.save()
  assert.ok(a.tab.stopped)
  b.s.gold = 640 // (not saved yet)
  let went = 0, hear
  a.tab.request(() => went++, (f) => (hear = f), 5)
  assert.equal(b.other(), 'begun')
  b.save()
  assert.ok(b.tab.stopped)
  assert.equal(gold(store), 640)
  assert.equal(store.getItem(stoppedKey(saveKey)), null, 'nothing to put aside: it is saved')
  assert.equal(went, 0)
  hear({ key: markKey(saveKey), newValue: store.getItem(markKey(saveKey)) })
  hear({ key: markKey(saveKey), newValue: store.getItem(markKey(saveKey)) })
  assert.equal(went, 1)
  const again = start(store)
  assert.equal(again.s.gold, 640)
  assert.equal(again.other(), null)
})
test('go on here with nobody there to answer: it goes on by itself, and one that wakes later writes nothing', async () => {
  const store = shop(), a = start(store), b = start(store)
  b.s.gold = 640
  await new Promise((k) => a.tab.request(k, () => {}, 5))
  const again = start(store)
  again.s.gold = 7
  again.save()
  b.save()
  assert.ok(b.tab.stopped)
  assert.equal(gold(store), 7)
  assert.equal(JSON.parse(store.getItem(stoppedKey(saveKey))).gold, 640)
})
for (const order of ['older first', 'new first'])
  test('a tab of an older build, ' + order, () => {
    const both = () => {
      const store = shop()
      store.setItem(saveKey, JSON.stringify(saveFile({ ...fresh(), gold: 100, played: 50 })))
      let o, a
      if (order === 'older first') (o = older(store)), (a = start(store))
      else (a = start(store)), (o = older(store))
      return { store, o, a }
    }
    // Writes by itself, or as it is closed.
    let { store, o, a } = both()
    a.s.gold = 600
    a.save()
    Object.assign(o.s, { played: 80 }, nearest({ x: 9, z: 9 }))
    o.save()
    assert.equal(a.other(), 'known')
    assert.ok(a.save())
    assert.equal(gold(store), 600)
    // The new one is asleep or gone meanwhile.
    a.hide()
    o.save()
    assert.equal(gold(store), 100)
    let next = page(store)
    assert.equal(next.tab.pending, null)
    assert.equal(next.s.gold, 600)
    assert.equal(gold(store), 100, 'only looked at: nothing written')
    assert.ok(next.begin())
    assert.equal(gold(store), 600)
    assert.equal(store.getItem(keptKey(saveKey)), null)
    // He really played on in the older one.
    ;({ store, o, a } = both())
    a.s.gold = 600
    a.save()
    o.s.gold = 900
    o.save()
    assert.equal(a.save(), false)
    assert.ok(a.asked && !a.tab.stopped)
    assert.equal(gold(store), 900)
    // Closed without an answer: asked at the next start.
    next = page(store)
    assert.equal(read(next.tab.pending).gold, 600)
    assert.equal(next.s.gold, 900)
    assert.equal(next.begin(), false)
    // An older tab that only writes the time again does not hold up Begin; a newer one's save does.
    const t = shop(), p1 = start(t), o2 = older(t), p2 = page(t)
    o2.s.played += 15
    o2.save()
    assert.ok(!p2.tab.moved())
    p1.playing = false
    p1.tab.write(JSON.stringify(saveFile({ ...p1.s, played: 77 })))
    assert.ok(p2.tab.moved())
    // Asked and answered for this tab: the older one's state is not asked about again.
    a.tab.accept(store.getItem(saveKey))
    a.playing = true
    assert.ok(a.save())
    assert.equal(gold(store), 600)
    o.s.played += 15
    o.save()
    assert.equal(a.other(), 'known')
    // ... and the same with the new one gone.
    a.save()
    a.hide()
    o.s.gold = 901
    o.save()
    next = page(store)
    assert.equal(read(next.tab.pending).gold, 600)
  })
test('the copy: gone with the next save, a new journey or a restored file; and never instead of the save', () => {
  const store = shop(), a = start(store)
  a.s.gold = 600
  a.hide()
  assert.ok(store.getItem(keptKey(saveKey)))
  const same = page(store)
  assert.equal(same.tab.pending, null, 'the copy of what is stored')
  same.begin()
  assert.equal(store.getItem(keptKey(saveKey)), null)
  same.s.gold = 650
  same.hide()
  same.s.gold = 700
  same.save()
  assert.equal(store.getItem(keptKey(saveKey)), null, 'out of date')
  same.hide()
  store.removeItem(saveKey) // (a new journey in an older tab)
  const anew = page(store)
  assert.equal(anew.tab.pending, null)
  assert.equal(anew.s.gold, 12)
  anew.begin()
  assert.equal(store.getItem(keptKey(saveKey)), null)
  // Nearly full: room for the save, not for a copy.
  const text = anew.text().length
  const tight = shop(text + 300), b = page(tight)
  b.begin()
  b.s.gold = 5000
  b.hide()
  assert.equal(gold(tight), 5000)
  assert.equal(tight.getItem(keptKey(saveKey)), null)
  // Room for the copies only while the save does not grow.
  let used = 0
  const small = shop(1e6), c = start(small)
  c.hide()
  small.setItem(stoppedKey(saveKey), c.text())
  for (const v of small.m.values()) used += v.length
  const full = shop(used, small.m), d = page(full)
  d.begin()
  d.hide()
  d.s.gold = 123456789
  d.s.log = undefined
  d.s.bag = { bread: 3 }
  assert.ok(d.save())
  assert.equal(gold(full), 123456789)
  // No room whatever is dropped: the copy stays, and what was stored too.
  const e = shop(1e6), f = start(e)
  f.hide()
  const copy = e.getItem(keptKey(saveKey)), was = e.getItem(saveKey)
  const none = { ...e, setItem: (k, v) => { if (k === saveKey) throw Error('QuotaExceededError'); e.setItem(k, v) } }
  const g = page(none)
  g.begin()
  assert.equal(e.getItem(keptKey(saveKey)), copy)
  assert.equal(e.getItem(saveKey), was)
})
test('a tab that slept for days, whatever the clock says', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1e12 })
  const store = shop(), a = page(store)
  a.begin()
  t.mock.timers.setTime(5e11) // (the clock went back)
  assert.ok(!a.other() && a.save())
  const b = page(store)
  b.begin()
  b.s.gold = 77
  b.save()
  t.mock.timers.setTime(9e12)
  assert.equal(a.other(), 'begun')
  assert.equal(b.other(), null)
})
test('new game and a restored file in one tab stop the other; an emptied store stops nobody', () => {
  const store = shop(), a = page(store)
  a.begin()
  const b = page(store)
  b.tab.claim() // (main.js: chosen in the title or the menu)
  store.setItem(saveKey, JSON.stringify(saveFile({ ...fresh(), gold: 3 })))
  assert.equal(a.other(), 'begun')
  const lone = shop(), c = page(lone)
  c.begin()
  c.s.gold = 40
  lone.m.clear() // (the browser cleared its data)
  assert.ok(!c.other() && c.save())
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
  assert.ok(!a.tab.stopped && !a.other())
  // An old mark that could not be replaced is nobody new.
  store.m.set(markKey(saveKey), 'x')
  const b = page(full)
  assert.ok(b.begin())
  assert.equal(b.other(), null)
  const blocked = oneTab(() => { throw Error('SecurityError') }, saveKey, read)
  blocked.open(null)
  blocked.claim()
  assert.equal(blocked.other(() => '{}'), null)
  blocked.keep('{}')
  assert.throws(() => blocked.write('{}'))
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
      a.tab.forget()
      a.tab.write(a.text())
      again()
    } else if (r < 0.91) {
      store.removeItem(saveKey) // (a new game)
      again()
    } else if (r < 0.92) store.m.clear()
    else if (r < 0.96) a.hide() // (and back again)
    else if (r < 0.98) a.hide(), a.s.played++, again() // (thrown away there)
    if (a.other()) notices++
    a.save()
    if (a.tab.stopped || a.asked || a.late) notices++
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
  assert.equal(main.match(/setItem\(saveKey/g), null)
  assert.equal(main.match(/tab\.write\(/g).length, 3) // save(), the older tab's question at the title, and a copy put back (quest-skip.js)
  assert.equal(main.match(/removeItem\(saveKey/g).length, 1)
})
test('what he has chosen against at the title is not asked about again, though the older tab is still open', () => {
  for (const here of [true, false]) {
    const store = shop(), a = start(store), o = older(store)
    a.s.gold = 600
    a.hide()
    o.s.gold = 900
    o.save()
    const b = page(store), theirs = store.getItem(saveKey), kept = b.tab.pending
    if (here) b.tab.write(kept)
    b.tab.accept(here ? theirs : kept)
    b.tab.keep(here ? kept : theirs)
    const c = start(store)
    assert.equal(c.s.gold, here ? 600 : 900)
    o.s.played += 15
    o.save()
    assert.equal(c.other(), 'known')
    assert.ok(c.save())
    assert.equal(gold(store), here ? 600 : 900)
    o.s.gold = 950
    o.save()
    assert.equal(c.other(), 'unclear')
  }
})
test('what there is to lose: not where he stands, nor the time', () => {
  const s = { ...fresh(), gold: 5 }
  assert.equal(gist(s), gist({ ...s, x: 40, z: 2, played: 99, maps: {} }))
  assert.notEqual(gist(s), gist({ ...s, gold: 6 }))
  assert.notEqual(gist(s), gist({ ...s, bag: { bread: 1 } }))
  assert.equal(gist({ a: { p: 1, q: 2 }, b: 1 }), gist({ b: 1, a: { q: 2, p: 1 } }))
  assert.equal(gist(null), null)
  assert.equal(time(59), '0 min')
  assert.equal(time(3600 * 3 + 125), '3 h 2 min')
})
