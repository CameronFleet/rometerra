import { sourcePath } from '../tools/source.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { games } from './journal-saves.js'
import { rows, plain, about, pays, read, write, feudStatus, KEY, kinds } from '../src/ui/journal.js'
import { errands, finished, witnessesLeft } from '../src/quests/errands.js'
import { stepAt } from '../src/quests/errands.js'
import { journal } from '../src/ui/journal.js'
import { order, finish } from '../src/game/game.js'
import { districts, distance } from '../src/city/world.js'
import { catalogue } from '../src/map/map.js'
import { quests } from '../quests/index.js'
import { onceOnly } from '../src/quests/quest-skip.js'
const saves = await games((f) => import('../' + sourcePath(f))), at = { x: 8, z: 8 }

test('every quest has one line, The Feud among them; none is an errand', () => {
  for (const [name, make] of Object.entries(saves)) {
    const s = make(), all = plain(s), ids = all.map((r) => r.id)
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
const open = (s, extra = {}) => {
  const kept = new Map(); globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) }; globalThis.innerHeight = 659
  const page = journal({ s, reg: quests, btn: () => '', actions: () => '', placeOf: (st) => stepAt(st), placeLine: () => '', distance: (a) => distance(a, at), errands: () => 3, near: () => errands(s, at), doing: () => null, roman: () => '', advice: () => '', stepLines: () => [], hintOf: () => '', lesson: () => null, beginner: () => false, ...extra })
  return { page, kept, lines: () => [...page.list().matchAll(/class="jr (?:fo )?(?:doing )?(\w+)[^>]*data-act="([^"]*)".*?<\/button>/g)].map((m) => ({ kind: m[1], act: m[2], html: m[0], d: +(m[0].match(/>(\d+) m ›/)?.[1] ?? -1) })) }
}
const shut = () => { delete globalThis.localStorage; delete globalThis.innerHeight }
test('one plain list: no heading, started, ready by distance, locked, done; and a tap follows', () => {
  for (const [name, make] of Object.entries(saves)) {
    const s = make(), { page, lines } = open(s), all = lines(), order = ['active', 'ready', 'locked', 'done']
    assert.ok(!/<h\d|Near you|New stories/.test(page.list()), name)
    assert.ok(!/>Go</.test(page.list()), name)
    assert.equal(all.length, rows(s).length, name)
    const rest = all.filter((l) => !/ fo /.test(l.html)).map((l) => order.indexOf(l.kind)); assert.deepEqual(rest, [...rest].sort((a, b) => a - b), name)
    const far = all.filter((l) => l.kind === 'ready' && l.d >= 0).map((l) => l.d); assert.deepEqual(far, [...far].sort((a, b) => a - b), name)
    for (const l of all) assert.match(l.act, ['active', 'ready'].includes(l.kind) && !/ fo /.test(l.html) ? /^m1 track / : /^m1 log /, name + ' ' + l.act)
    shut()
  }
})
test('Started, Ready and Locked show only their own and are never kept; Done is put away; nothing jumps while the page is open', () => {
  const s = saves['the middle'](), { page, kept, lines } = open(s)
  for (const k of ['ready', 'active', 'locked']) {
    page.show(k); assert.deepEqual([...new Set(lines().map((l) => l.kind))], [k]); assert.match(page.list(), new RegExp('jc ' + k + ' on".*?aria-pressed="true"')); assert.equal(kept.size, 0)
  }
  assert.ok(lines().every((l) => /class="e">(needs|from)/.test(l.html)), 'every locked line says what it needs')
  page.show('locked'); assert.ok(new Set(lines().map((l) => l.kind)).size > 2, 'a second tap shows all again')
  page.show('ready'); page.fresh(); assert.ok(new Set(lines().map((l) => l.kind)).size > 2, 'and so does opening the page anew')
  page.show('done'); assert.ok(!lines().some((l) => l.kind === 'done') && kept.size === 1); page.show('done')
  const stood = lines().map((l) => l.act), was = { ...at }; at.x += 400; assert.deepEqual(lines().map((l) => l.act), stood); Object.assign(at, was)
  const doors = page.page('doors'), birds = page.page('birds'); assert.match(doors, /takes place 3 April/); assert.ok(!birds.includes('takes place'))
  assert.equal(birds.split(quests.birds.close.slice(0, 40)).length, 2, 'his words about the birds stand there once')
  shut()
})
test('a new story stands in the list once, in place of its old version', () => {
  const s = saves['the middle'](), row = (o) => ({ id: 'st-x', name: 'New <one>', replaces: ['morning-call', 'main', 'feud'], now: false, old: false, status: 'ready', step: 'Go and see', at: { x: at.x + 5, z: at.z }, act: 'storyTrack x', more: [], ...o })
  s.quests['morning-call'] = { at: 99, done: true }
  const list = (o) => { const p = open(s, { stories: () => [row(o)] }), l = p.lines(); shut(); return l }
  const fresh = list({}); assert.ok(!fresh.some((l) => l.act.endsWith('morning-call')), 'the old one is gone'); assert.equal(fresh.filter((l) => l.act === 'storyTrack x').length, 1)
  assert.match(fresh.find((l) => l.act === 'storyTrack x').html, /New &lt;one&gt;.*5 m ›/)
  s.quests['morning-call'] = { at: 2 }; s.focus = 'q:morning-call'; assert.equal(list({}).filter((l) => l.act === 'm1 log morning-call' && / fo /.test(l.html)).length, 1, 'the old one he is following stays his'); s.focus = 'q:birds'; assert.ok(!list({}).some((l) => /morning-call/.test(l.act)))
  s.quests['morning-call'] = { at: 99, done: true }
  const old = list({ old: true, status: 'done', act: 'storyReplay x' }).find((l) => l.act === 'storyReplay x'); assert.match(old.html, /Finished · Play the new version/)
  const now = list({ now: true, status: 'active' }); assert.match(now[0].html, /New &lt;one&gt;.*Go and see/); assert.equal(now.filter((l) => / fo /.test(l.html)).length, 1, 'one line is his, at the top')
})
