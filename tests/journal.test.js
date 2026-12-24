import test from 'node:test'
import assert from 'node:assert/strict'
import { games } from './journal-saves.js'
import { rows, groups, about, pays, read, write, feudStatus, KEY, kinds } from '../journal.js'
import { errands, finished, witnessesLeft } from '../errands.js'
import { stepAt } from '../errands.js'
import { journal } from '../journal.js'
import { order, finish } from '../game.js'
import { districts, distance } from '../world.js'
import { catalogue } from '../map.js'
import { quests } from '../quests/index.js'
import { onceOnly } from '../quest-skip.js'
const saves = await games((f) => import('../' + f)), at = { x: 8, z: 8 }

test('every quest has one line, in its story line, The Feud among them; none is an errand', () => {
  for (const [name, make] of Object.entries(saves)) {
    const s = make(), all = groups(s).flatMap((g) => g.rows), ids = all.map((r) => r.id)
    assert.equal(new Set(ids).size, ids.length, name)
    for (const id of [...Object.keys(quests), 'feud']) assert.ok(ids.includes(id), name + ' ' + id)
    for (const r of all) assert.ok(kinds.includes(r.status) && (r.status === 'locked') === !!r.need, r.id + ' ' + r.status + ' ' + r.need)
    assert.ok(!errands(s, at).some((e) => /Feud|Muster/.test(e.name)))
  }
  assert.equal(feudStatus(saves['the middle']()), 'active')
  assert.ok(rows(saves['the middle']()).find((r) => r.id === 'name-on-the-wall').group === 'sand')
})
test('the errands: nearest first, once each, and on the map once', () => {
  for (const [name, make] of Object.entries(saves)) {
    const s = make(), list = errands(s, at)
    assert.deepEqual(list.map((e) => e.d), list.map((e) => e.d).sort((a, b) => a - b), name)
    const map = catalogue({ state: s, p: at }), keys = map.map((e) => e.key)
    assert.equal(new Set(keys).size, keys.length)
    assert.deepEqual(map.filter((e) => e.errand).map((e) => e.errand.id).sort(), list.map((e) => e.id).sort())
    assert.ok(!map.some((e) => e.f === 'quest' && /Job|Story/.test(e.sub)), 'nor under Quests')
    assert.equal(map.filter((e) => /Cacus/.test(e.name)).length, 1)
  }
})
test('a story that is over goes to Done, and is no errand any more', () => {
  const s = saves['nearly done'](), over = finished(s).map((o) => o.name)
  assert.deepEqual(over, ['A City Divided', 'A Light for Home', 'A Long Road South', 'The double toll', 'Uncle on the roll', 'Fireproof, mostly'])
  assert.ok(!errands(s, at).some((e) => over.includes(e.name)))
  assert.ok(over.every((n) => rows(s).some((r) => r.name === n && r.status === 'done')))
})
test('what is put away is kept on the phone, with what was done by then; nothing of it in the save; and forgotten by Start fresh', () => {
  const kept = new Map(), store = () => ({ getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) })
  assert.equal(read(store).off.size, 0)
  write(store, new Set(['done', 'locked']), ['birds'])
  assert.deepEqual([[...read(store).off], [...read(store).known]], [['done'], ['birds']])
  write(store, new Set(), ['birds'])
  assert.equal(kept.size, 0)
  kept.set(KEY, 'nonsense done x')
  assert.deepEqual([...read(store).off], ['done'])
  const shut = () => { throw new Error('no store') }
  write(shut, new Set(['done']), [])
  assert.ok(read(shut).off.has('done'), 'a browser that keeps nothing: for as long as the page is open')
  write(shut, new Set(), [])
  assert.ok(onceOnly.includes(KEY))
})
test('every quest says what it is about and what it pays, from its own words, and without the date', () => {
  for (const q of Object.values(quests)) {
    assert.ok(about(q).length > 15 && !/Ides|Nones|Kalends|undefined/.test(about(q)), q.id + ' ' + about(q))
    assert.ok(/XP/.test(pays(q)) && !/undefined/.test(pays(q)), q.id + ' ' + pays(q))
    if (q.rewards.gold) assert.ok(pays(q).startsWith(q.rewards.gold + ' denarii'), q.id)
  }
})
test('a contract says its pay before and after; a witness says how many are left', () => {
  const s = saves['the middle'](), e = errands(s, at).find((q) => q.id === 'orders'), t = order(s)
  assert.ok(e.text.includes('It pays ' + t[6] + ' denarii and 20 XP in Oratory'), e.text)
  s.bag = { ...s.bag, ...t[5] }; const gold = s.gold, said = finish(s, 'board', 'orders')
  assert.equal(said, 'Delivery complete · +' + t[6] + ' denarii · +20 Oratory XP'); assert.equal(s.gold, gold + t[6])
  s.survey = districts.slice(1).map((n) => n.id); assert.match(witnessesLeft(s, at), /heard: \d+ of \d+\. The next is at .+, \d+ m/)
  s.survey = districts.map((n) => n.id); assert.match(witnessesLeft(s, at), /last of the \d+ witnesses/)
})
test('Started, Ready and Locked show only their own, are never kept, and Near you is three at most, nearest first', () => {
  const s = saves['the middle'](), kept = new Map(); globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) }
  globalThis.innerHeight = 659
  let rome = true, his = null
  const page = journal({ s, reg: quests, btn: () => '', actions: () => '', placeOf: (st) => stepAt(st), placeLine: () => '', distance: (a) => distance(a, at), errands: () => 3, near: () => (rome ? errands(s, at) : null), doing: () => his, roman: () => '', advice: () => '', stepLines: () => [], hintOf: () => '', lesson: () => null, beginner: () => false })
  const near = () => page.list().split('Near you')[1]?.split('<h2')[0] || '', far = [...near().matchAll(/(\d+) m ›/g)].map((m) => +m[1])
  assert.equal(far.length, 3); assert.deepEqual(far, [...far].sort((a, b) => a - b))
  for (const k of ['ready', 'active', 'locked']) {
    page.show(k); const html = page.list(), seen = new Set([...html.matchAll(/class="jr (\w+)/g)].map((m) => m[1]))
    assert.deepEqual([...seen], [k]); assert.ok(!html.includes('Near you')); assert.match(html, new RegExp('jc ' + k + ' on".*?aria-pressed="true"')); assert.equal(kept.size, 0)
  }
  page.show('locked'); assert.ok(page.list().includes('Near you'), 'a second tap shows all again')
  page.show('ready'); page.fresh(); assert.ok(page.list().includes('Near you'), 'and so does opening the page anew')
  page.show('done'); assert.ok(!page.list().includes('class="jr done"') && kept.size === 1); page.show('done')
  his = { said: ['A quorum of cushions', 'Find Rufus'], at: { x: at.x + 30, z: at.z } }; const top = near()
  assert.match(top, /You’re doing:<\/span> A quorum of cushions<small>Find Rufus<\/small><\/b><span class="e">30 m ›/); assert.equal(top.match(/<button/g).length, 3, 'his own is one of the three'); his = null
  assert.ok(!/class="jr done(?:(?!<\/button>).)*[^›]<\/span><\/button>/.test(page.list()), 'a finished line has its › too')
  const doors = page.page('doors'), birds = page.page('birds'); assert.match(doors, /takes place 3 April/); assert.ok(!birds.includes('takes place'))
  assert.equal(birds.split(quests.birds.close.slice(0, 40)).length, 2, 'his words about the birds stand there once')
  rome = false; assert.ok(!page.list().includes('Near you'), 'not in Ostia')
  assert.ok(!/"e">(?!needs|from)[^<]*<\/span><\/button>/.test((page.show('locked'), page.list()).split('jr locked').slice(1).map((x) => x.split('</button>')[0] + '</button>').join('')), 'every locked line says needs')
  delete globalThis.localStorage; delete globalThis.innerHeight
})
test('Cameron\u2019s own page: what he can do first, the locked folded in the heading\u2019s line, and nothing jumps while it is open', () => {
  const s = saves['his own'](), n = {}; for (const r of rows(s)) n[r.status] = (n[r.status] || 0) + 1
  assert.deepEqual(n, { done: 2, ready: 3, locked: 14, active: 1 })
  const kept = new Map(); globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) }; globalThis.innerHeight = 659
  const page = journal({ s, reg: quests, btn: () => '', actions: () => '', placeOf: (st) => stepAt(st), placeLine: () => '', distance: (a) => distance(a, at), errands: () => 0, near: () => errands(s, at), doing: () => null, roman: () => '' })
  const heads = () => [...page.list().matchAll(/<h2 class="jh">([^<]+)/g)].map((m) => m[1]), shown = () => page.list().split('jh">').slice(2).join('').match(/class="jr \w+/g).map((x) => x.slice(10))
  page.fresh()
  assert.deepEqual(heads(), ['Near you', 'Act I · The Flight', 'Ink and Wax', 'The Games', 'The Hearth', 'The Long Road', 'Stories of the street'])
  assert.deepEqual(shown(), ['active', 'done', 'ready', 'ready', 'ready', 'done'])
  assert.deepEqual([...page.list().matchAll(/aria-expanded="false"[^>]*><span>([^<]+)/g)].map((m) => m[1]), ['2 locked', '7 locked', '4 locked', '1 locked'])
  page.unfold('hearth'); assert.equal(shown().filter((k) => k === 'locked').length, 4); page.unfold('hearth'); assert.ok(!shown().includes('locked'), 'a second tap closes them')
  s.quests['morning-call'] = { at: 99, done: true }; assert.equal(heads()[2], 'Ink and Wax', 'it stays where it stood'); const moved = (page.fresh(), heads()); assert.ok(moved.length === 7); delete s.quests['morning-call']
  page.show('locked'); assert.equal(page.list().match(/class="jr locked/g).length, 14, 'Locked shows them all'); page.show('locked')
  page.show('done'); assert.ok(!shown().includes('done')); assert.ok(page.list().includes('<span>1 done</span>'), 'a line whose only quest is done'); page.show('done')
  globalThis.innerHeight = 553; page.fresh(); assert.ok(!shown().includes('done')); assert.ok(page.list().includes('<span>1 done · 2 locked</span>')); assert.equal(page.list().split('Near you')[1].split('<h2')[0].match(/<button/g).length, 2)
  delete globalThis.localStorage; delete globalThis.innerHeight
})
