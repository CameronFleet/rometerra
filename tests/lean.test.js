// The smaller start (lean.js) after a page that died while Rome was loading.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { begin, ARRIVED, CLEAN, MARK, LEAN } from '../src/game/lean.js'
const shelf = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) } }
const visit = (store, build = 'a') => {
  const page = Object.assign(new EventTarget(), { hidden: false }), frame = new EventTarget(), it = begin({ store, build, verse: undefined, page, frame })
  const see = (hidden) => { page.hidden = hidden; page.dispatchEvent(new Event('visibilitychange')) }
  return Object.assign(it, { away: () => see(true), back: () => see(false), leave: () => frame.dispatchEvent(new Event('pagehide')), play(n = ARRIVED) { for (let i = 0; i < n; i++) it.second() } })
}
test('a page that dies while loading, or just after he arrived, starts smaller the next time', () => {
  for (const till of [0, ARRIVED - 1]) {
    const s = shelf(), q = visit(s)
    assert.equal(q.small, false)
    q.play(till)
    assert.equal(visit(s).small, true)
  }
})
test('a goodbye, or twenty seconds of play, is no death; in sight again he is watched again', () => {
  for (const end of [(q) => q.leave(), (q) => q.away(), (q) => q.play()]) { const s = shelf(); end(visit(s)); assert.equal(visit(s).small, false) }
  const s = shelf(), q = visit(s)
  q.away(), q.back()
  assert.ok(s.m.has(MARK))
  q.play(), q.away(), q.back()
  assert.ok(!s.m.has(MARK), 'after that no more')
})
test('after three good visits it is tried in full once: if that goes well all is as before, if it dies it stays smaller', () => {
  for (const dies of [false, true]) {
    const s = shelf()
    visit(s)
    for (let i = 0; i < CLEAN; i++) { const q = visit(s); assert.equal(q.small, true, 'visit ' + i); q.play() }
    const full = visit(s)
    assert.equal(full.small, false)
    if (!dies) { full.play(); assert.ok(!s.m.has(LEAN)); assert.equal(visit(s).small, false); continue }
    for (let i = 0; i < CLEAN + 2; i++) { const q = visit(s); assert.equal(q.small, true); q.play() }
    assert.equal(visit(s, 'b').small, false, 'until the next build')
  }
})
test('leaving before he arrived is no good visit, and no bad one', () => {
  const s = shelf()
  visit(s)
  for (let i = 0; i < 5; i++) visit(s).leave()
  assert.equal(JSON.parse(s.m.get(LEAN)).clean, 0)
})
test('his own choice ends it', () => {
  const s = shelf()
  visit(s)
  const q = visit(s)
  q.drop(), q.play()
  assert.equal(q.small, false)
  assert.equal(visit(s).small, false)
})
test("inside another page's world that page decides, and nothing is written", () => {
  for (const [lean, small] of [[true, true], [undefined, false], [1, false]]) {
    const s = shelf(); s.m.set(MARK, '1')
    const q = begin({ store: s, build: 'a', verse: { lean }, page: new EventTarget(), frame: new EventTarget() })
    assert.equal(q.small, small)
    q.second(), q.drop()
    assert.equal(s.m.size, 1)
  }
})
test('where nothing can be stored it starts as ever', () => {
  const no = () => { throw Error('blocked') }, q = begin({ store: { getItem: no, setItem: no, removeItem: no }, build: 'a', verse: undefined, page: new EventTarget(), frame: new EventTarget() })
  assert.equal(q.small, false)
  assert.doesNotThrow(() => { for (let i = 0; i < 30; i++) q.second(); q.drop() })
})

test('its two names in the browser are nobody else\'s: a mark of another kind there would look like a page that died', () => {
  const root = new URL('..', import.meta.url)
  for (const f of [...readdirSync(root), ...readdirSync(new URL('src/', root), { recursive: true }).map(f => 'src/' + f)].filter((f) => f.endsWith('.js') && f !== 'src/game/lean.js')) {
    const text = readFileSync(new URL(f, root), 'utf8')
    for (const k of [MARK, LEAN]) assert.ok(!text.includes(k), f + ': ' + k)
  }
})
