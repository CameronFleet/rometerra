// Mini-game guidance: every slice game's nextHint(st) names a legal next move, from a fresh
// state and from mid-game ones, and following the hints alone wins every game without a
// wrong move. Also the guide.js store and trigger.
import test from 'node:test'
import assert from 'node:assert/strict'
import { create, tick, input, nextHint, firstWhy, help, wrongs, games, defaults } from '../src/minigames/slice-games.js'
import { readGuide, markSeen, tracker, hintKey, STORE, sameMove, onFirstMove, FIELD_REACH } from '../src/minigames/guide.js'
import * as ink2 from '../src/minigames/ink2-games.js'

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

test('a hint that rings every choice goes at the next tap, and comes back only when he is idle again', () => {
  const tr = tracker({ idleMs: 15000, now: 0 })
  const h = { id: 'place 0', kind: 'tap', any: ['place 0', 'place 1'] }
  assert.equal(tr.update(h, 0, 15000), true)
  tr.tap(h, 16000)
  assert.equal(tr.update(h, 0, 16000), false)
  assert.equal(tr.update(h, 0, 30900), false)
  assert.equal(tr.update(h, 0, 31000), true)
  // One ring stays until its move is made.
  const one = { id: 'group first', kind: 'tap' }
  const other = tracker({ idleMs: 15000, now: 0 })
  assert.equal(other.update(one, 0, 15000), true)
  other.tap(one, 16000)
  assert.equal(other.update(one, 0, 16000), true)
})

// The guided first move (blind test, 21 Dec 2026). The old rule, a ghost on a neutral element, taught
// a wrong move that cost a life; now the first move of a first play is the right one, with a line of why.
test('the guided first move is the right move, costs nothing and says why', () => {
  const plain = (l) => l.length > 10 && l.length <= 200 && !/undefined|NaN|null/.test(l)
  for (const id of ids)
    for (const seed of [1, 2, 3, 4, 5]) {
      const st = make(id, undefined, seed),
        h = nextHint(st),
        misses = st.misses
      assert.ok(plain(firstWhy(st)), id + ' why: ' + firstWhy(st))
      apply(st, h)
      assert.equal(st.misses, misses, id + ': the first move costs no life')
      assert.ok(!wrongs(st).includes(st.last), id + ': the first move is right')
    }
  assert.match(firstWhy(make('chickens', { start: 'feed' })), /hungry/)
  // Salutatio names the caller, the right door and the rule.
  const s = make('salutatio'),
    c = s.callers[s.sel]
  assert.ok(firstWhy(s).includes(c.name) && firstWhy(s).includes(s.groups.find((g) => g.id === c.group).label) && firstWhy(s).includes(c.why))
  for (const id of Object.keys(ink2.ink2Games)) {
    const st = ink2.create(id, { level: 1, random: seeded(1) })
    assert.ok(ink2.nextHint(st), id + ' has a first move')
    assert.ok(plain(ink2.firstWhy(st)), id + ' why: ' + ink2.firstWhy(st))
  }
})
test('copy: the hand follows the real first stroke, from the gold ring to its end', () => {
  const st = make('copy', { odd: -1, lines: ['AQVILAE SAL'] })
  const h = nextHint(st)
  // The first stroke of an A: up the left leg and down the right, not a line across the word.
  assert.deepEqual(h.path[0], h.at)
  assert.ok(h.path.some((p) => p.y < 0.05) && h.path[0].y === 1 && h.path.at(-1).y === 1)
  assert.ok(Math.abs(h.path.at(-1).x - 0.7) < 1e-9, 'it ends at the foot of the A')
  // Tracing that path finishes the stroke, and only then does the hint become another move.
  for (const [i, p] of h.path.entries()) {
    // (a finger near the end counts as there: st.tol)
    if (i < h.path.length * 0.7) assert.ok(sameMove(nextHint(st), h), 'still the first stroke at point ' + i)
    input(st, 'pen', p.x, p.y)
  }
  assert.ok(!sameMove(nextHint(st), h), 'the next stroke is another move')
  assert.equal(st.misses, 0)
})
test('the guided first move takes nothing but itself', () => {
  const tap = { id: 'group third', kind: 'tap', from: 'caller 0' }
  assert.ok(onFirstMove(tap, 'group third'))
  assert.ok(onFirstMove(tap, 'caller 0'), 'picking the caller up is part of it')
  for (const id of ['group first', 'caller 1', 'hint', null, undefined]) assert.equal(onFirstMove(tap, id), false, String(id))
  // A spot in an open field: near the ring only.
  const yard = { id: 'yard', kind: 'tap', at: { x: 1, y: 0.5 } }
  assert.ok(onFirstMove(yard, 'yard', { x: 100, y: 100, at: [120, 110] }))
  assert.equal(onFirstMove(yard, 'yard', { x: 100, y: 100, at: [100 + FIELD_REACH + 1, 100] }), false)
  assert.ok(onFirstMove({ id: 'trace', kind: 'drag' }, 'trace', { x: 0, y: 0, at: [200, 200] }), 'a drag may start short of the ring')
  assert.equal(onFirstMove(null, 'x'), false)
  assert.equal(sameMove(null, null), false)
})

// Cameron, 24 Dec 2026: the card over the guests' puzzle had "no clear way to dismiss", and the guided move took no other click.
test('the card always goes away, and any other click ends the guided first move', async () => {
  const { guide } = await import('../src/minigames/guide-ui.js')
  const made = [], heard = {}, kept = {}
  const element = () => {
    const parts = {}
    return { dataset: {}, isConnected: false, setAttribute() {}, on: {}, addEventListener(k, f) { this.on[k] = f }, remove() { this.isConnected = false }, closest: () => null, classList: { add() {}, toggle() {} }, appendChild(c) { made.push(c); c.isConnected = true },
      querySelectorAll() { return ['mgGuideGo', 'mgGuideX'].filter((k) => this.innerHTML.includes(k)).map((k) => (parts[k] ??= element())) }, querySelector: () => null }
  }
  const was = Object.fromEntries(['Path2D', 'document', 'localStorage', 'addEventListener', 'removeEventListener'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]))
  const put = (k, value) => Object.defineProperty(globalThis, k, { value, configurable: true, writable: true })
  put('document', { createElement: element }); put('localStorage', { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) })
  put('addEventListener', (k, f) => (heard[k] = f)); put('removeEventListener', (k, f) => heard[k] === f && delete heard[k])
  try {
    const start = () => {
      for (const k of Object.keys(kept)) delete kept[k]
      const st = make('salutatio'), played = [], E = { tick() {}, draw() {}, hud: () => ({}), regions: () => [{ id: nextHint(st).id, x: 0, y: 0, w: 50, h: 50 }], down: (s, r) => played.push(r?.id), key: (s, k) => played.push(k) }
      const g = guide(st, { mount: element(), engine: E, help, nextHint, why: firstWhy, wrongs })
      g.attach()
      return { st, g, E, played, card: made.at(-1) }
    }
    const ways = {
      Start: (c) => c.querySelectorAll('button')[0].on.click(),
      X: (c) => c.querySelectorAll('button')[1].on.click(),
      'beside it': (c) => heard.click({ target: c, stopImmediatePropagation() {}, preventDefault() {} }),
      'outside the panel': () => heard.click({ target: element(), stopImmediatePropagation() {}, preventDefault() {} }),
      Escape: () => heard.keydown({ key: 'Escape', stopImmediatePropagation() {}, preventDefault() {} }),
      Enter: (c, g, st) => g.engine.key(st, 'enter', true),
    }
    for (const [way, go] of Object.entries(ways)) {
      const { st, g, card } = start()
      assert.ok(g.state.card && card.isConnected, 'the card is open')
      go(card, g, st)
      assert.ok(!g.state.card && !card.isConnected, way + ' puts it away')
      assert.ok(g.state.first, 'and the guided move follows'); assert.deepEqual(heard, {}, 'nothing goes on listening')
    }
    {
      const { st, g, played } = start(), picked = nextHint(st).from
      g.close(); g.engine.down(st, { id: picked }, 300, 300, 400, 400)
      assert.ok(played.length === 1 && g.state.first, 'the guest the hand shows first is picked up, and the door is still to come')
      g.engine.down(st, { id: picked }, 300, 300, 400, 400); assert.match(g.engine.hud(st).note, /^Your turn now/, 'a second time is not the move')
    }
    {
      // A frame that began just before the click on Start: the hand is drawn all the same. And a fault in the guidance never stops the game.
      put('Path2D', class {})
      const { st, g } = start(), ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => {}), set: (o, k, v) => ((o[k] = v), true) })
      g.close()
      assert.doesNotThrow(() => g.engine.draw(ctx, st, 400, 400, { now: performance.now() - 16 })); assert.ok(g.state.first && g.state.ghost, 'the hand is there')
      const said = [], real = console.error; console.error = (e) => said.push(e.message)
      try { assert.doesNotThrow(() => g.engine.draw(new Proxy({}, { get: (o, k) => (k === 'stroke' ? () => { throw Error('no') } : () => {}), set: () => true }), st, 400, 400, { now: performance.now() })) } finally { console.error = real }
      g.engine.draw(ctx, st, 400, 400, { now: performance.now() }); assert.equal(g.state.first, false, 'he plays on without it'); assert.deepEqual(said, ['no'], 'said once'); assert.match(g.engine.hud(st).note, /^Your turn now/)
      const own = start(); own.g.close(); own.E.draw = () => { throw Error('own') }
      assert.throws(() => own.g.engine.draw(ctx, own.st, 400, 400, {}), /own/, 'a fault in the game itself is not hidden')
    }
    for (const act of [(g, st) => g.engine.down(st, { id: 'caller 7' }, 300, 300, 400, 400), (g, st) => g.engine.down(st, undefined, 300, 300, 400, 400), (g, st) => g.engine.key(st, '3', true)]) {
      const { st, g, played } = start()
      g.close(); act(g, st)
      assert.equal(played.length, 0, 'not played: it can cost no life'); assert.match(g.engine.hud(st).note, /^Your turn now/)
      act(g, st); assert.equal(played.length, 1, 'the next one is'); assert.doesNotMatch(g.engine.hud(st).note, /Your turn/)
    }
  } finally {
    for (const [k, d] of Object.entries(was)) d ? Object.defineProperty(globalThis, k, d) : delete globalThis[k]
  }
})
