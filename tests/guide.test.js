// Mini-game guidance: every slice game's nextHint(st) names a legal next move, from a fresh
// state and from mid-game ones, and following the hints alone wins every game without a
// wrong move. Also the guide.js store and trigger.
import test from 'node:test'
import assert from 'node:assert/strict'
import { create, tick, input, nextHint, help, wrongs, games, defaults } from '../slice-games.js'
import { readGuide, markSeen, tracker, hintKey, STORE, neutralDemo } from '../guide.js'
import * as ink2 from '../ink2-games.js'

function seeded(a = 1) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const ids = Object.keys(games)
const make = (id, data, seed = 1) => create(id, { level: 1, random: seeded(seed), data })

// What a tap or drag on a hinted region does: the same mapping as slice-games-ui.js down().
function apply(st, h) {
  const [kind, arg] = h.id.split(' ')
  switch (st.id) {
    case 'salutatio':
      if (kind === 'group') return input(st, 'assign', arg)
      if (kind === 'option') return input(st, 'choose', +arg)
      if (kind === 'caller') return input(st, 'inspect', +arg)
      break
    case 'copy':
      if (kind === 'line') return input(st, 'notice', +arg)
      if (kind === 'trace') {
        input(st, 'pen', h.at.x, h.at.y)
        return input(st, 'pen', h.to.x, h.to.y)
      }
      break
    case 'posting':
      if (kind === 'board') return input(st, 'board', +arg)
      if (kind === 'desk') return input(st, 'desk')
      break
    case 'count':
      if (kind === 'line') return input(st, st.phase === 'check' ? 'confirm' : 'open', +arg)
      if (kind === 'item') return input(st, 'mark', +arg)
      if (['trim', 'enter', 'back', 'hint'].includes(kind)) return input(st, kind)
      break
    case 'chickens':
      if (kind === 'yard') return input(st, 'scatter', h.at.x, h.at.y)
      if (kind === 'next' || kind === 'prev') return input(st, 'page', kind === 'next' ? 1 : -1)
      if (kind === 'who' || kind === 'coop') return input(st, kind, arg)
      if (kind === 'hint' || kind === 'accuse') return input(st, kind)
      break
    case 'rite':
      if (kind === 'act') {
        input(st, 'press', arg)
        return input(st, 'release', arg)
      }
  }
  throw new Error(st.id + ': no move for hint ' + h.id)
}
// A fingerprint of everything a move can change.
const print = (st) => JSON.stringify(st, (k, v) => (k === 'rand' || k === 'data' ? undefined : v === Infinity ? 'inf' : v))

// Follow the hints to the end. Real-time games tick between moves (posting walks, the hens eat).
function follow(st, { dt = 0.1, max = 4000 } = {}) {
  let moves = 0
  for (let i = 0; i < max && st.status === 'play'; i++) {
    const h = nextHint(st)
    if (h) {
      const misses = st.misses,
        key = hintKey(h),
        before = print(st)
      apply(st, h)
      moves++
      assert.equal(st.misses, misses, st.id + ': hint ' + key + ' cost a miss')
      assert.ok(!wrongs(st).includes(st.last), st.id + ': hint ' + key + ' was wrong (' + st.last + ')')
      // A tap-only game must change on every hinted move; real-time ones may still be walking.
      if (st.id !== 'posting' && st.phase !== 'feed') assert.notEqual(print(st), before, st.id + ': hint ' + key + ' changed nothing')
    }
    if (['posting'].includes(st.id) || st.phase === 'feed' || st.id === 'count') tick(st, dt)
  }
  return moves
}

test('every game has a help card and a hint from a fresh state', () => {
  for (const id of ids) {
    const st = make(id)
    const h = help(st)
    assert.ok(h && h.title && h.lines.length >= 2 && h.lines.length <= 3, id + ' help')
    assert.ok(['tap', 'drag'].includes(h.picture), id + ' picture')
    const n = nextHint(st)
    assert.ok(n && typeof n.id === 'string' && ['tap', 'drag'].includes(n.kind), id + ' hint ' + JSON.stringify(n))
  }
  assert.equal(help(make('chickens', { start: 'feed' })).key, 'chickens:feed')
  assert.equal(help(make('copy', { odd: -1 })).lines.length, 2)
})

test('the first hint of each game advances it', () => {
  for (const id of ids) {
    const st = make(id),
      before = print(st)
    apply(st, nextHint(st))
    if (id === 'posting') for (let k = 0; k < 40; k++) tick(st, 0.1)
    assert.notEqual(print(st), before, id)
    assert.equal(st.misses, 0, id)
  }
  // Posting: the hinted board gets its notice.
  const p = make('posting'),
    h = nextHint(p)
  apply(p, h)
  for (let k = 0; k < 100 && !p.boards[+h.id.split(' ')[1]].up; k++) tick(p, 0.1)
  assert.ok(p.boards[+h.id.split(' ')[1]].up)
})

for (const id of ids)
  test(id + ': following the hints alone wins without a wrong move', () => {
    for (const seed of [1, 2, 3]) {
      const st = make(id, undefined, seed)
      const moves = follow(st)
      assert.equal(st.status, 'won', id + ' seed ' + seed + ' ' + st.reason + ' after ' + moves + ' moves')
      assert.equal(nextHint(st), null)
    }
  })

test('chickens: feeding half alone, and the hints read the evidence before naming', () => {
  const st = make('chickens', { start: 'feed' })
  follow(st)
  assert.equal(st.status, 'won')
  const n = make('chickens', { feed: false })
  for (let k = 1; k < n.evidence.length; k++) {
    assert.equal(nextHint(n).id, 'next')
    apply(n, nextHint(n))
  }
  assert.equal(n.page, n.evidence.length - 1)
  assert.equal(nextHint(n).id, 'hint')
})

test('mid-game states: hints recover after wrong moves', () => {
  // Salutatio: a wrong door, then the hint names the right one.
  const s = make('salutatio')
  const c = s.callers[s.sel]
  input(s, 'assign', defaults.salutatio.groups.find((g) => g.id !== c.group).id)
  assert.equal(s.misses, 1)
  assert.equal(nextHint(s).id, 'group ' + c.group)
  follow(s)
  assert.equal(s.status, 'won')
  // Count: a short line entered wrong (as the book says): the hint sends it back for a recount.
  const k = make('count')
  const short = k.lines.findIndex((l) => l.actual < l.ledger)
  k.lines.forEach((l) => (l.entered = l.ledger))
  k.phase = 'check'
  assert.equal(nextHint(k), null, 'every line matches its book: nothing to confirm')
  k.lines[short].entered = k.lines[short].ledger - 1
  assert.equal(nextHint(k).id, 'line ' + short)
  // Chickens: a wrong name, then the hints lead to the answer.
  const ch = make('chickens', { feed: false })
  input(ch, 'who', 'mopsus')
  input(ch, 'coop', 'B')
  input(ch, 'accuse')
  assert.equal(ch.misses, 1)
  follow(ch)
  assert.equal(ch.status, 'won')
  assert.equal(ch.misses, 1)
  // Copy: halfway through a word, the drag starts where the ink stops.
  const cp = make('copy', { odd: -1 })
  for (let j = 0; j < 5; j++) apply(cp, nextHint(cp))
  const h = nextHint(cp)
  assert.equal(h.kind, 'drag')
  assert.deepEqual(h.at, { x: cp.path.pts[cp.at].x, y: cp.path.pts[cp.at].y })
  // Rite: a wrong press, then the hint is still the due beat.
  const r = make('rite')
  const due = nextHint(r).id
  input(r, 'press', due === 'act bean' ? 'bronze' : 'bean')
  assert.equal(r.last, 'miss')
  assert.equal(nextHint(r).id, due)
})

test('guide store: seen cards, junk and off', () => {
  const mem = new Map()
  const store = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) }
  assert.deepEqual(readGuide(store), { seen: {}, off: false })
  markSeen(store, 'copy')
  markSeen(store, 'chickens:feed')
  assert.deepEqual(readGuide(store).seen, { copy: true, 'chickens:feed': true })
  mem.set(STORE, '{not json')
  assert.deepEqual(readGuide(store), { seen: {}, off: false })
  mem.set(STORE, JSON.stringify({ seen: { a: true, b: 'x', c: 1 }, off: true }))
  assert.deepEqual(readGuide(store), { seen: { a: true }, off: true })
  assert.deepEqual(readGuide(null), { seen: {}, off: false })
})

test('hint trigger: idle, two wrong moves in a row, cleared by progress', () => {
  const tr = tracker({ idleMs: 15000, now: 0 })
  const h = { id: 'group first', kind: 'tap' }
  assert.equal(tr.update(h, 0, 14000), false)
  assert.equal(tr.update(h, 0, 15000), true)
  assert.equal(tr.why, 'idle')
  // Doing the hinted thing (the hint moves on) clears it and restarts the idle clock.
  assert.equal(tr.update({ id: 'group wait', kind: 'tap' }, 1, 15100), false)
  assert.equal(tr.update({ id: 'group wait', kind: 'tap' }, 1, 29000), false)
  // Two wrong moves in a row.
  tr.activity(20000)
  tr.result('wrong', ['wrong'], { misses: 0, score: 1 }, { misses: 1, score: 1 })
  assert.equal(tr.update({ id: 'group wait', kind: 'tap' }, 1, 20100), false)
  tr.result('', [], { misses: 1, score: 1 }, { misses: 2, score: 1 })
  assert.equal(tr.update({ id: 'group wait', kind: 'tap' }, 1, 20200), true)
  assert.equal(tr.why, 'wrong')
  // A point scored clears it.
  assert.equal(tr.update({ id: 'group away', kind: 'tap' }, 2, 20300), false)
  // A right move between two wrong ones breaks the streak.
  tr.result('wrong', ['wrong'], { misses: 2, score: 2 }, { misses: 3, score: 2 })
  tr.result('right', ['wrong'], { misses: 3, score: 2 }, { misses: 3, score: 3 })
  tr.result('wrong', ['wrong'], { misses: 3, score: 3 }, { misses: 4, score: 3 })
  assert.equal(tr.update({ id: 'group away', kind: 'tap' }, 3, 20400), false)
})

// M2-W10 (the blind review): the first-play ghost shows how to play on a neutral element, never the
// answer. The answer (nextHint) is yellow, after 15 s idle or two wrong moves (the trigger above).
test('the ghost demo is never the answer', () => {
  assert.deepEqual(neutralDemo({ id: 'place 2', kind: 'tap' }, ['place 0', 'place 1', 'place 2', 'go']), { id: 'place 0', kind: 'tap', neutral: true })
  assert.equal(neutralDemo({ id: 'slide -1', kind: 'tap' }, ['word 0', 'slide -1', 'slide 1']).id, 'slide 1')
  // A commit button (accuse, skip) is never demonstrated; nor is the first tap of a two-tap move.
  assert.equal(neutralDemo({ id: 'open', kind: 'tap' }, ['open', 'accuse', 'bidder 0']).id, 'bidder 0')
  assert.equal(neutralDemo({ id: 'b', kind: 'tap', from: 'a' }, ['a', 'b', 'c']).id, 'c')
  // A drag is shown as a plain stroke (no at/to: not the answer's path).
  const d = neutralDemo({ id: 'wax', kind: 'drag', at: [1, 2], to: [3, 4] }, ['wax'])
  assert.ok(d.kind === 'drag' && !d.at && !d.to)
  // Only one thing to tap: nothing to give away.
  assert.equal(neutralDemo({ id: 'ride', kind: 'tap' }, ['ride']).id, 'ride')
  assert.equal(neutralDemo(null, ['a']), null)
  // The M2 games' first hints (the right hiding place, the cipher's slide, the right number, the right
  // bearer) against their own tap regions: the demo is another element.
  const ids = {
    greek: ['word 0', 'word 1', 'slide -1', 'slide 1', 'key'],
    bearers: ['party 0', 'party 1', 'party 2', 'term food', 'propose'],
    auction: ['bidder 0', 'bidder 1', 'bidder 2', 'open', 'accuse'],
    hide: ['place 0', 'place 1', 'place 2', 'place 3', 'go', 'map'],
    inventory: ['ledger', 'call 0', 'call 1', 'call 2', 'hint', 'vault'],
    petitions: ['pile routine', 'pile urgent', 'pile bribe', 'pile reject'],
  }
  for (const [id, regions] of Object.entries(ids)) {
    const st = ink2.create(id, { seed: 1 })
    const h = ink2.nextHint(st)
    if (!h) continue
    const all = regions.includes(h.id) ? regions : [...regions, h.id]
    const demo = neutralDemo(h, all)
    assert.ok(demo && demo.id !== h.id, id + ': the ghost shows ' + demo?.id + ', not the answer ' + h.id)
  }
})
