// Clarity fixes after the blind test of 21 December 2026 (the Node half; the browser half is
// tests/fix-clarity.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { residents, sites } from '../src/city/world.js'
import { restore } from '../src/game/game.js'
import { newJourney, lessons, lessonFor, lessonNumber, lessonCount, advanceLesson, deliveries, deliveryLines, beginner } from '../src/game/tutorial.js'
import { noticeQueue, GAP, SHORT } from '../src/ui/notices.js'

test('every resident has a name, whole-number coordinates, a job and a line; no key twice', () => {
  for (const [id, r] of Object.entries(residents)) {
    assert.ok(Array.isArray(r) && r.length === 5, id + ' has name, x, z, job, line')
    const [name, x, z, job, line] = r
    for (const [what, v] of [['name', name], ['job', job], ['line', line]]) assert.ok(typeof v === 'string' && v.trim().length > 1, id + ' ' + what + ': ' + v)
    assert.match(name, /^\p{Lu}/u, id + ' name')
    assert.ok(Number.isInteger(x) && Number.isInteger(z), id + ' coordinates ' + x + ', ' + z)
    assert.equal(sites[id].name, name)
    assert.equal(sites[id].job, job)
  }
  // An object literal hides a repeated key (the last one wins), so read the source.
  const src = readFileSync(new URL('../src/city/world.js', import.meta.url), 'utf8')
  const block = src.slice(src.indexOf('export const residents = {'), src.indexOf('for (const [id, [name, x, z, job]] of Object.entries(residents))'))
  const keys = [...block.matchAll(/^ {2}(\w+):/gm)].map((m) => m[1])
  assert.equal(keys.length, Object.keys(residents).length, 'repeated: ' + keys.filter((k, i) => keys.indexOf(k) !== i).join(', '))
})
test('the board over a rival district names the place, not the enemy', () => {
  const src = readFileSync(new URL('../art.js', import.meta.url), 'utf8')
  assert.doesNotMatch(src, /sign\(g, [^\n]*zone\.role/)
})

test('the courier round: three deliveries of four letters, and the save index never moves', () => {
  assert.equal(lessons.length, 13, 's.intro is an index into the old thirteen')
  assert.deepEqual(lessons.map((l) => l[0]), ['walk', 'map', 'talk', 'fight', 'eat', 'equip', 'skills', 'subura', 'baths', 'quay', 'capitol', 'journal', 'track'])
  assert.deepEqual(deliveries, ['subura', 'baths', 'capitol'])
  assert.deepEqual(deliveries.map((k) => deliveryLines(k).give.match(/\d+–\d+/)[0]), ['1–4', '5–8', '9–12'])
  for (const k of deliveries) assert.match(lessons.find((l) => l[0] === k)[1], new RegExp(deliveryLines(k).give.match(/\d+–\d+/)[0]))
  assert.equal(deliveries.filter((k) => deliveryLines(k).choice).length, 1)
  // A save stopped at any old lesson has a live one, is counted out of twelve, and gets to the end.
  for (let i = 0; i < 13; i++) {
    let s = { ...newJourney(), intro: i, quests: { prologue: { at: 2 } } }
    s = restore(JSON.stringify(s), null)
    assert.equal(s.intro, i, 'loads where it was')
    const l = lessonFor(s)
    assert.ok(l && !l[4] && l[1], 'lesson ' + i)
    assert.ok(lessonNumber(s) >= 1 && lessonNumber(s) <= lessonCount)
    for (let k = 0; k < 13 && lessonFor(s); k++) assert.ok(advanceLesson(s, lessonFor(s)[0]))
    assert.equal(s.intro, undefined)
    assert.ok(s.graduate)
  }
  assert.equal(lessonFor({ intro: 9 })[0], 'capitol', 'the old third delivery becomes the last')
  assert.equal(lessonCount, 12)
})
test('only a new player in his first quest is a beginner', () => {
  assert.ok(beginner(newJourney()))
  assert.ok(beginner({ ...newJourney(), intro: undefined, quests: { prologue: { at: 2 } } }), 'the letter is still to come')
  assert.ok(!beginner({ ...newJourney(), quests: { prologue: { at: 3, done: true } } }))
  assert.ok(!beginner({ opening: true, quests: { prologue: { at: 2 }, birds: { at: 1 } } }), 'a save past it')
  for (const f of ['v2-veteran', 'v2-feud-nearly', 'v2-tutorial', 'v3-m1-veteran']) assert.ok(!beginner(restore(readFileSync(new URL('./fixtures/' + f + '.json', import.meta.url), 'utf8'), null)), f)
})
test('big notices take turns, wait behind a card and come back after it', () => {
  let card = false
  const up = new Set(),
    seen = []
  const q = noticeQueue({ blocked: () => card })
  const note = (id, secs = 5, o = {}) => ({ id, secs, show: () => (up.add(id), seen.push(id)), hide: () => up.delete(id), ...o })
  const run = (secs) => {
    for (let t = 0; t < secs; t += 0.05) q.tick(0.05), assert.ok(up.size <= 1, [...up].join())
  }
  q.push(note('account'))
  q.push(note('level'))
  q.push(note('dispatch'))
  q.push(note('dispatch'))
  assert.deepEqual([...up], ['account'], 'the first shows at once')
  run(SHORT + 0.1)
  assert.ok(!up.has('account'), 'shorter while others wait')
  run(GAP + 0.1)
  assert.deepEqual([...up], ['level'])
  card = true
  run(20)
  assert.deepEqual([...up], ['level'], 'held under a card')
  card = false
  run(30)
  assert.deepEqual(seen, ['account', 'level', 'level', 'dispatch'], 'shown again after the card; one storyline card, not two')
  assert.equal(up.size, 0)
  // A stale one is skipped; one being read is kept.
  q.push(note('street', 1, { valid: () => false }))
  run(1)
  assert.ok(!seen.includes('street'))
  q.push(note('fact', 1))
  q.keep('fact', 10)
  q.push(note('late'))
  run(8)
  assert.deepEqual([...up], ['fact'])
  q.drop('fact')
  run(1)
  assert.deepEqual([...up], ['late'])
})

test('a card that must wait for the end of a fight steps aside, lets others pass, and is dropped once stale', () => {
  let fight = true,
    fresh = true
  const up = new Set(),
    q = noticeQueue()
  const note = (id, o = {}) => ({ id, secs: 3, show: () => up.add(id), hide: () => up.delete(id), ...o })
  const card = () => note('dispatch', { wait: () => fight, valid: () => fresh })
  const run = (secs) => { for (let t = 0; t < secs; t += 0.05) q.tick(0.05) }
  q.push(card())
  assert.equal(up.size, 0, 'not during a fight')
  q.push(note('level'))
  assert.deepEqual([...up], ['level'], 'a level gained in it still shows')
  run(4)
  assert.deepEqual([[...up], q.waiting], [[], ['dispatch']])
  fight = false
  run(0.1)
  assert.deepEqual([...up], ['dispatch'], 'after the fight')
  fight = true
  run(0.1)
  assert.deepEqual([[...up], q.waiting], [[], ['dispatch']], 'a fight begins under it: away again')
  fight = fresh = false
  run(1)
  assert.deepEqual([[...up], q.waiting], [[], []], 'the story has moved on')
})
test('a newer notice with the same id waits behind an open panel', () => {
  let panel = false
  const seen = [],
    q = noticeQueue({ blocked: () => panel }),
    place = (name) => ({ id: 'place', secs: 3, show: () => seen.push(name), hide: () => {}, cover: () => {} })
  q.push(place('Ostia'))
  q.tick(0.1)
  panel = true
  q.push(place('The forum'))
  q.tick(0.1)
  assert.deepEqual(seen, ['Ostia'])
  panel = false
  q.tick(0.1)
  assert.deepEqual(seen, ['Ostia', 'The forum'])
})
