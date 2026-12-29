// M1 slice mini-games: each is solvable by a scripted careful player at every
// level, fails sensibly, is deterministic with a seeded random, gets gentler
// with skill, and takes its words and numbers from `data`.
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  create,
  tick,
  input,
  result,
  games,
  defaults,
  info,
  sliceGames,
  registerAll,
  riteCore,
  ritePattern,
  tracePath,
  glyphs,
  latin,
  tally,
  lit,
  easeOf,
  bandOf,
  chunks,
  lampRadii,
  perStack,
} from '../src/minigames/slice-games.js'

export function seeded(a = 1) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const dt = 1 / 60
function run(st, bot, max = 240) {
  for (let f = 0; f < max * 60 && st.status === 'play'; f++) {
    bot?.(st)
    tick(st, dt)
  }
  return st
}
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

// Where a player who read the tip throws grain: by the hungry (white) hens, well away from the fed ones.
export function feedSpot(st) {
  const hungry = st.hens.filter((h) => h.hungry),
    fed = st.hens.filter((h) => !h.hungry),
    c = hungry.reduce((a, h) => ({ x: a.x + h.x / hungry.length, y: a.y + h.y / hungry.length }), { x: 0, y: 0 })
  let best = [c.x, c.y],
    score = -Infinity
  for (let x = 0.1; x <= 1.35; x += 0.05)
    for (let y = 0.15; y <= 0.85; y += 0.05) {
      const p = { x, y },
        far = Math.min(1, ...fed.map((h) => near(h, p))),
        v = -near(p, c) - (far < 0.5 ? 2 : 0)
      if (v > score) (score = v), (best = [x, y])
    }
  return best
}
// A person following the posting tip, who takes `delay` seconds to look and decide between
// taps: post the nearest empty board, and when a notice is being torn, run at the tough.
export const postingHuman = (delay = 1.5, follow = true) => (st) => {
  st.wait = (st.wait ?? delay) - dt
  if (st.wait > 0) return
  st.wait = delay
  const L = st.lucius
  if (!st.hand) return st.goal?.desk || input(st, 'desk')
  if (follow) {
    const t = st.toughs.filter((t) => t.state === 'tear').sort((a, b) => near(a, L) - near(b, L))[0]
    if (t) return input(st, 'board', t.board)
  }
  const g = st.goal
  if (g && (g.desk || (g.board >= 0 && !st.boards[g.board].up))) return
  const free = st.boards
    .map((b, i) => [b, i])
    .filter(([b]) => !b.up)
    .sort((a, b) => near(a[0], L) - near(b[0], L))[0]
  if (free) input(st, 'board', free[1])
}
// Players who know the rules and think between taps.
export const bots = {
  salutatio(st) {
    st.wait = (st.wait ?? 1) - dt
    if (st.wait > 0) return
    st.wait = 1.2 // read the card
    if (st.phase === 'self') return input(st, 'choose', st.options.findIndex((o) => o.ok))
    input(st, 'assign', st.callers[st.sel].group)
  },
  // Traces at a steady human pace (letter-heights per second), finger a little off the line.
  copy(st, speed = 1.25) {
    st.wait = (st.wait ?? 0.5) - dt
    if (st.wait > 0) return
    if (!st.noticed && st.odd >= 0 && st.t > 1) input(st, 'notice', st.odd)
    const pass = st.line + '/' + st.chunk
    if (st.finger?.pass !== pass || st.finger.at > st.at + 12) st.finger = { pass, j: st.at, f: 0 }
    const pts = st.path.pts,
      F = st.finger
    F.f += speed * dt
    while (F.j < pts.length - 1) {
      const d = pts[F.j + 1].start ? 0.02 : Math.hypot(pts[F.j + 1].x - pts[F.j].x, pts[F.j + 1].y - pts[F.j].y)
      if (F.f < d) break
      F.f -= d
      F.j++
    }
    F.at = st.at
    const p = pts[F.j]
    input(st, 'pen', p.x + 0.08, p.y - 0.06)
    if (st.line + '/' + st.chunk !== pass) st.wait = 0.6 // look at the next words
  },
  posting(st) {
    st.wait = (st.wait ?? 0.4) - dt
    if (st.wait > 0) return
    st.wait = 0.25
    const L = st.lucius
    if (!st.hand) return st.goal?.desk || input(st, 'desk')
    // Run to a notice being torn if it can be saved; otherwise finish the errand in hand.
    const torn = st.toughs
      .filter((t) => t.state === 'tear' && t.wait <= 0)
      .map((t) => st.boards[t.board])
      .filter((b) => b && b.tear > 0.25 && (1 - b.tear) * st.tearTime > near(b, L) / st.speed)
      .sort((a, b) => near(a, L) - near(b, L))[0]
    if (torn) return st.goal?.board === st.boards.indexOf(torn) || input(st, 'board', st.boards.indexOf(torn))
    const g = st.goal
    if (g && (g.desk || (g.board >= 0 && !st.boards[g.board].up))) return
    const free = st.boards
      .map((b, i) => [b, i])
      .filter(([b]) => !b.up)
      .sort((a, b) => near(a[0], L) - near(b[0], L))[0]
    if (free) input(st, 'board', free[1])
  },
  count(st) {
    st.wait = (st.wait ?? 0.6) - dt
    if (st.wait > 0) return
    st.wait = 0.3
    if (st.dark > 0) return
    if (st.phase === 'pile' && st.bright <= 0 && st.light < 0.45) return input(st, 'trim')
    if (st.phase === 'check') return input(st, 'confirm', st.lines.findIndex((l) => l.entered !== l.ledger))
    if (st.phase === 'ledger') return input(st, 'open', st.lines.findIndex((l) => l.entered == null))
    const l = st.lines[st.open]
    const j = l.items.findIndex((it, j) => !it.on && lit(st, it, j))
    if (j >= 0) return input(st, 'mark', j)
    if (l.items.some((it) => !it.on)) return input(st, 'trim')
    input(st, 'enter')
  },
  chickens(st) {
    st.wait = (st.wait ?? 1) - dt
    if (st.wait > 0) return
    st.wait = 0.8
    if (st.phase === 'think') {
      if (st.page < st.evidence.length - 1) return input(st, 'page', 1) // read every card
      if (!st.who) return input(st, 'who', st.answer.feeder)
      if (!st.coop) return input(st, 'coop', st.answer.coop)
      return input(st, 'accuse')
    }
    if (st.piles.some((p) => p.left > 0)) return
    input(st, 'scatter', ...feedSpot(st))
  },
  rite(st) {
    const t = st.t * 1000
    for (const b of st.core.beats) {
      if (b.state === 'due' && t >= b.t + 30 && t <= b.t + st.window) input(st, 'press', b.action)
      if (b.state === 'holding' && t >= b.t + b.hold * 0.8) input(st, 'release', 'words')
    }
    for (const a of ['bean', 'bronze']) if (st.down[a]) input(st, 'release', a)
  },
}

for (const id of Object.keys(games)) {
  test(id + ': a careful player wins at every level, in a phone-length time', () => {
    for (const level of [1, 5, 12, 25])
      for (let seed = 1; seed <= 8; seed++) {
        const st = run(create(id, { level, random: seeded(seed * 13 + level) }), bots[id])
        assert.equal(st.status, 'won', id + ' level ' + level + ' seed ' + seed + ' ' + st.reason + ' score ' + st.score + '/' + st.need)
        assert.ok(st.t >= 8 && st.t <= 120, id + ' took ' + st.t.toFixed(1) + 's')
        const r = result(st)
        assert.equal(r.won, true)
        assert.ok(r.quality > 0.5 && r.quality <= 1, id + ' quality ' + r.quality)
        assert.ok(r.xp > 0 && r.xp <= st.data.xp)
        assert.equal(r.skill, info[id].skill)
      }
  })
  test(id + ': the same seed plays the same game', () => {
    const a = run(create(id, { level: 3, random: seeded(42) }), bots[id])
    const b = run(create(id, { level: 3, random: seeded(42) }), bots[id])
    const plain = (s) => JSON.stringify({ ...s, rand: 0, core: s.core && { ...s.core } })
    assert.equal(plain(a), plain(b))
    // Finished games ignore further input and time.
    const frozen = plain(a)
    tick(a, 1)
    input(a, 'tap', 0)
    assert.equal(plain(a), frozen)
  })
  test(id + ': info names the goal, controls and skill', () => {
    for (const k of ['goal', 'touch', 'keys', 'skill', 'fact', 'source']) assert.ok(info[id][k], id + ' ' + k)
  })
}

test('salutatio: wrong doors cost standing; the rule decides every caller', () => {
  const d = defaults.salutatio
  assert.ok(d.callers.length >= 8 && d.callers.length <= 10)
  // The doorman's rule, applied mechanically, sorts the default crowd.
  for (const c of d.callers) {
    const g = c.look.toga === 'none' ? 'away' : /broad|narrow/.test(c.look.toga) ? 'first' : c.look.letter ? 'second' : 'wait'
    assert.equal(g, c.group, c.name)
  }
  let st = create('salutatio', { random: seeded(1) })
  run(st, (s) => input(s, 'assign', 'first') || input(s, 'assign', 'away'))
  assert.deepEqual([st.status, st.reason], ['lost', 'misses'])
  assert.equal(st.misses, st.maxMisses)
  // A hint places a caller for free; picking a wrong place for Lucius costs.
  st = create('salutatio', { level: 10, random: () => 0.999 }) // keeps the crowd in order
  assert.equal(st.callers[4].name, 'Quintus')
  assert.equal(st.hints, 3)
  input(st, 'hint')
  assert.equal(st.callers[0].placed, st.callers[0].group)
  assert.equal(st.sel, 1)
  input(st, 'inspect', 4)
  assert.equal(st.sel, 4)
  input(st, 'assign', 'away')
  assert.equal(st.misses, 1)
  assert.match(st.reply, /letter/)
  while (st.phase === 'sort') input(st, 'assign', st.callers[st.sel].group)
  input(st, 'choose', 0)
  assert.equal(st.misses, 2)
  input(st, 'choose', 1)
  assert.equal(st.status, 'won')
  assert.ok(result(st).quality < 1)
})

test('copy: the wax cools, tracing follows the line, the odd hand can be noticed', () => {
  // Every letter of the alphabet has a path; Latin spelling folds J, U and W.
  for (const ch of Object.keys(glyphs)) assert.ok(tracePath(ch).pts.length >= 3, ch)
  assert.equal(latin('Julius, Wu!'), 'IVLIVS VVV')
  // The wax waits while you read the rules; after the first touch it sets on an idle hand.
  let st = run(create('copy', { random: seeded(1) }), null, 30)
  assert.deepEqual([st.status, st.misses, st.started], ['play', 0, false])
  input(st, 'pen', 5, 5)
  assert.equal(st.started, true)
  run(st)
  assert.deepEqual([st.status, st.reason, st.misses], ['lost', 'misses', 3])
  // Long lines are traced a word or two at a time, so the letters can be big.
  assert.deepEqual(chunks('DENT OPERAM CONSVLES'), ['DENT', 'OPERAM', 'CONSVLES'])
  assert.deepEqual(chunks('NE QVID RES PVBLICA'), ['NE QVID', 'RES', 'PVBLICA'])
  assert.deepEqual(chunks('VALE'), ['VALE'])
  for (const l of ['AQVILAE SAL', 'PONDERA CONVENIVNT', 'DETRIMENTI CAPIAT']) assert.ok(chunks(l).length >= 2, l)
  // A finger far from the line does nothing; one on the line moves along it.
  st = create('copy', { random: seeded(1) })
  input(st, 'pen', 5, 5)
  assert.equal(st.at, 0)
  const p = st.path.pts[0]
  input(st, 'pen', p.x, p.y)
  const at = st.at
  assert.ok(at >= 1 && at <= 8, 'moved a little: ' + at)
  // You can't skip ahead: a point far along the line is out of reach.
  const far = st.path.pts[st.path.pts.length - 1]
  input(st, 'pen', far.x, far.y)
  assert.equal(st.at, at)
  // Noticing: a wrong line uses a try; two tries in all.
  input(st, 'notice', 0)
  assert.equal(st.last, 'same')
  input(st, 'notice', 2)
  assert.equal(st.noticed, true)
  // Without noticing, a perfect copy scores lower.
  const a = run(create('copy', { random: seeded(2) }), (s) => ((s.noticed = true), bots.copy(s)))
  const b = run(create('copy', { random: seeded(2) }), (s) => ((s.tries = 0), bots.copy(s)))
  assert.equal(a.status, 'won')
  assert.equal(b.status, 'won')
  assert.ok(result(a).quality > result(b).quality)
  assert.equal(result(b).flags.noticed, false)
  // Too slow a hand lets the wax set at level 1, but not at Scribing 20.
  assert.equal(run(create('copy', { level: 1, random: seeded(3) }), (s) => bots.copy(s, 0.75)).status, 'lost')
  assert.equal(run(create('copy', { level: 20, random: seeded(3) }), (s) => bots.copy(s, 0.75)).status, 'won')
})

test('posting: toughs tear notices down; standing by a board saves it; time runs out', () => {
  let st = run(create('posting', { random: seeded(1) }))
  assert.deepEqual([st.status, st.reason], ['lost', 'time'])
  assert.ok(st.limit >= 45 && st.limit <= 90)
  // Post one notice, walk away and let a tough tear it.
  st = create('posting', { random: seeded(1) })
  input(st, 'board', 3)
  run(st, (s) => s.boards[3].up && s.goal === null && input(s, 'go', 0.05, 0.05), 3)
  assert.ok(st.boards[3].up, 'posted')
  run(st, null, 25)
  assert.ok(st.torn >= 1, 'torn ' + st.torn)
  // A tough backs off when Lucius stands by the board.
  st = create('posting', { random: seeded(1) })
  st.boards[0].up = true
  st.toughs[0].state = 'tear'
  st.toughs[0].board = 0
  Object.assign(st.toughs[0], { x: st.boards[0].x, y: st.boards[0].y })
  st.lucius = { x: st.boards[0].x + 0.05, y: st.boards[0].y }
  tick(st, dt)
  assert.equal(st.saved, 1)
  assert.ok(st.boards[0].up)
  // Crowds slow him down: route choice matters.
  const a = create('posting', { random: seeded(1) }),
    b = create('posting', { random: seeded(1) })
  a.lucius = { x: 0.5, y: 0.46 }
  b.lucius = { x: 0.5, y: 0.2 }
  input(a, 'go', 0.9, 0.46)
  input(b, 'go', 0.9, 0.2)
  run(a, null, 0.5)
  run(b, null, 0.5)
  assert.ok(a.lucius.x - 0.5 < b.lucius.x - 0.5, 'crowd slows')
  // A shoved tough keeps away for a while, even from a board Lucius has left.
  st = create('posting', { random: seeded(1) })
  const t = st.toughs[0]
  Object.assign(t, { state: 'walk', x: 0.5, y: 0.5 })
  st.lucius = { x: 0.55, y: 0.5 }
  tick(st, dt)
  assert.equal(t.state, 'fled')
  assert.ok(st.away >= 5)
  st.lucius = { x: 0.07, y: 0.63 }
  run(st, null, st.away - 0.5)
  assert.equal(t.state, 'fled')
  // Running out of copies is a loss.
  st = create('posting', { random: seeded(1) })
  st.copies = 2
  st.hand = 2
  tick(st, dt)
  assert.deepEqual([st.status, st.reason], ['lost', 'copies'])
})

test('posting: a person following the tip, slow to decide, wins at Streetwise 1', () => {
  const rate = (bot, level = 1, n = 100) => {
    let won = 0
    for (let seed = 1; seed <= n; seed++) won += run(create('posting', { level, random: seeded(seed * 7 + 3) }), bot, 90).status === 'won'
    return won / n
  }
  const tip = rate(postingHuman(1.5, true))
  assert.ok(tip >= 0.8, 'tip-follower with a 1.5 s delay wins ' + tip)
  assert.ok(rate(postingHuman(2, true)) >= 0.8)
  // The tip is the best plan, not a trap: it does at least as well as ignoring the toughs.
  assert.ok(tip >= rate(postingHuman(1.5, false)) - 0.02)
  // Doing nothing still loses.
  assert.equal(run(create('posting', { random: seeded(3) })).status, 'lost')
})

test('count: the lamp gutters, darkness hides stacks, the short line must be confirmed', () => {
  const d = defaults.count
  assert.ok(d.lines.length >= 6 && d.lines.length <= 8)
  assert.equal(d.lines.filter((l) => l.actual < l.ledger).length, 1)
  // Leave the lamp untrimmed while counting: it goes out three times. That is its own loss,
  // counted apart from wrong figures.
  let st = create('count', { random: seeded(1) })
  input(st, 'open', 0)
  run(st)
  assert.deepEqual([st.status, st.reason, st.outs, st.misses], ['lost', 'lamp', 3, 0])
  // The lamp mask's radii stay positive at any flicker (WebKit threw on rad 1, flick -5).
  for (const rad of [0, 1, 2, 40, 300])
    for (const flick of [-5, -3, 0, 5]) {
      const [r0, r1] = lampRadii(rad, flick)
      assert.ok(r0 > 0 && r1 > r0, rad + ' ' + flick + ' -> ' + r0 + ', ' + r1)
    }
  // The lamp doesn't burn while you read the ledger.
  st = create('count', { random: seeded(1) })
  run(st, null, 20)
  assert.equal(st.light, 1)
  // Far stacks are dark when the lamp is low, and a hint lights one.
  input(st, 'open', 1)
  st.light = 0.2
  const l = st.lines[1]
  const far = l.items.findIndex((it, j) => !lit(st, it, j))
  assert.ok(far >= 0)
  input(st, 'mark', far)
  assert.equal(st.last, 'dark')
  assert.equal(tally(st), 0)
  input(st, 'hint')
  assert.ok(lit(st, l.items[st.glow], st.glow))
  input(st, 'trim')
  assert.equal(st.light, 1)
  // A fresh trim lights the whole pile for a few seconds, and the lamp holds steady meanwhile.
  assert.ok(l.items.every((it, j) => lit(st, it, j)))
  run(st, null, st.brightTime - 0.5)
  assert.ok(l.items.every((it, j) => lit(st, it, j)))
  assert.equal(st.light, 1)
  run(st, null, 1)
  assert.ok(st.bright <= 0)
  // Entering too low a count shows a false shortfall; confirming it means a recount.
  input(st, 'mark', 0)
  input(st, 'enter')
  st.lines.forEach((k, i) => i !== 1 && (k.entered = k.actual))
  st.phase = 'check'
  input(st, 'confirm', 0)
  assert.equal(st.last, 'matches')
  input(st, 'confirm', 1)
  assert.equal(st.last, 'recount')
  assert.equal(st.misses, 1)
  assert.equal(st.lines[1].entered, null)
  assert.equal(st.phase, 'ledger')
  assert.equal(st.outs, 0)
  // Counting the short line right and confirming it wins and reports it.
  input(st, 'open', 1)
  st.lines[1].items.forEach((it) => (it.on = true))
  input(st, 'enter')
  assert.equal(st.phase, 'check')
  input(st, 'confirm', st.short)
  assert.equal(st.status, 'won')
  assert.deepEqual(result(st).flags, { short: 'Spanish silver', missing: 3 })
  // Long lines come in stacks, so no pile is a slog: 48 bars are 16 stacks of 3, and 45 are 15.
  const big = create('count', { random: seeded(1), data: { lines: [{ label: 'Gold bars', kind: 'bar', ledger: 48, actual: 45 }, { label: 'Sacks', kind: 'sack', ledger: 25, actual: 24 }] } })
  assert.equal(perStack(big.data.lines[0]), 3)
  assert.equal(big.lines[0].items.length, 15)
  assert.equal(big.lines[1].items.length, 12)
  input(big, 'open', 0)
  input(big, 'trim')
  big.lines[0].items.forEach((_, j) => input(big, 'mark', j))
  assert.equal(tally(big), 45)
  for (const l of big.lines) assert.ok(l.items.length <= 16)
})

test('chickens: reasoning finds the feeder and the coop; wrong names cost; feeding gives the omen', () => {
  const d = defaults.chickens
  assert.ok(d.evidence.filter((e) => e.who).length >= 4 && d.evidence.filter((e) => e.who).length <= 5)
  let st = create('chickens', { random: seeded(1) })
  input(st, 'accuse')
  assert.equal(st.last, 'choose')
  for (const [who, coop] of [
    ['gnaeus', 'A'],
    ['statius', 'B'],
    ['mopsus', 'C'],
  ]) {
    input(st, 'who', who)
    input(st, 'coop', coop)
    input(st, 'accuse')
  }
  assert.deepEqual([st.status, st.reason], ['lost', 'misses'])
  // One hint per level band of five.
  assert.equal(create('chickens', { level: 1 }).hints, 1)
  assert.equal(create('chickens', { level: 5 }).hints, 2)
  assert.equal(create('chickens', { level: 14 }).hints, 3)
  st = create('chickens', { level: 1, random: seeded(1) })
  input(st, 'hint')
  input(st, 'hint')
  assert.equal(st.used, 1)
  assert.equal(st.hint, d.hints[0])
  // The right names open the cage: hungry birds on the right, fed ones on the left.
  st = create('chickens', { random: seeded(2) })
  input(st, 'who', 'statius')
  input(st, 'coop', 'A')
  input(st, 'accuse')
  assert.equal(st.phase, 'feed')
  assert.equal(st.hens.filter((h) => h.hungry).length, 4)
  assert.equal(st.hens.filter((h) => !h.hungry).length, 3)
  // Grain thrown among the fed birds gives no sign: they peck at it and it's gone.
  const fed = st.hens.find((h) => !h.hungry)
  input(st, 'scatter', fed.x, fed.y)
  run(st, null, 12)
  assert.equal(st.score, 0)
  assert.equal(st.piles[0].fed, true)
  // Only the hungry ones crowding in give it.
  input(st, 'scatter', ...feedSpot(st))
  run(st, null, 8)
  assert.equal(st.score, 1)
  // Keep feeding the fed birds and the grain runs out.
  st = create('chickens', { random: seeded(2), data: { start: 'feed' } })
  run(st, (s) => {
    if (s.piles.some((p) => p.left > 0)) return
    const f = s.hens.find((h) => !h.hungry)
    input(s, 'scatter', f.x, f.y)
  })
  assert.deepEqual([st.status, st.reason, st.score], ['lost', 'grain', 0])
  // The quest's split: naming alone wins at the right names; feeding alone starts in the yard.
  st = create('chickens', { random: seeded(2), data: { feed: false } })
  input(st, 'who', 'statius')
  input(st, 'coop', 'A')
  input(st, 'accuse')
  assert.equal(st.status, 'won')
  assert.equal(create('chickens', { data: { start: 'feed' } }).phase, 'feed')
})

test('rite: misses, mashing and silence all fail; the core keeps combos', () => {
  // Hotfix 19 Dec: the rite is in order with no beat and cannot be lost; mashing all three in turn
  // still completes it, but silence does not.
  let st = run(create('rite', { random: seeded(1) }))
  assert.equal(st.status, 'play')
  st = run(create('rite', { random: seeded(1) }), (s) => {
    for (const a of ['bean', 'bronze', 'words']) input(s, 'press', a), input(s, 'release', a)
  })
  assert.equal(st.status, 'won')
  const pattern = ritePattern({ rounds: 9, random: seeded(4) })
  assert.ok(pattern.length >= 27 && pattern.length <= 33)
  assert.equal(new Set(pattern.map((b) => b.round)).size, 9)
  assert.deepEqual(
    pattern.slice(0, 3).map((b) => b.action),
    ['bean', 'words', 'bronze'],
  )
  for (let i = 1; i < pattern.length; i++) assert.ok(pattern[i].t - pattern[i - 1].t >= 600, 'beats are at least 0.6 s apart')
  // The core on its own, as the Lemures boss uses it.
  const core = riteCore({
    free: false,
    pattern: [
      { t: 1000, action: 'bean' },
      { t: 2000, action: 'bronze' },
      { t: 3000, action: 'words', hold: 1000 },
      { t: 5000, action: 'bean' },
    ],
    windowMs: 250,
  })
  assert.deepEqual(core.feed('bean', 1180), { result: 'hit', combo: 1, beat: 0 })
  assert.deepEqual(core.feed('bean', 1500), { result: 'miss', combo: 0, beat: -1 }) // stray
  assert.equal(core.feed('bronze', 2100).combo, 1)
  assert.equal(core.feed('words', 2900).result, 'hold')
  assert.equal(core.feed('release', 3100).result, 'miss') // let go too soon
  assert.deepEqual(core.update(5300), [{ result: 'miss', combo: 0, beat: 3 }])
  assert.equal(core.done, true)
  assert.deepEqual([core.hits, core.misses, core.strays, core.best], [2, 3, 1, 1])
  // Holding long enough finishes on its own.
  const c2 = riteCore({ pattern: [{ t: 500, action: 'words', hold: 800 }] })
  c2.feed('words', 520)
  assert.deepEqual(c2.update(1400), [{ result: 'hit', combo: 1, beat: 0 }])
  assert.equal(c2.done, true)
  // Late phone taps inside the window still count.
  const c3 = riteCore({ pattern: [{ t: 500, action: 'bean' }], windowMs: 260 })
  assert.equal(c3.feed('bean', 750).result, 'hit')
})

test('skill makes each game gentler', () => {
  assert.equal(easeOf(1), 0)
  assert.equal(easeOf(20), 1)
  assert.deepEqual([1, 4, 5, 9, 10].map(bandOf), [0, 0, 1, 1, 2])
  const pair = (id, f) => [f(create(id, { level: 1, random: seeded(1) })), f(create(id, { level: 20, random: seeded(1) }))]
  const more = ([a, b]) => assert.ok(b > a, a + ' -> ' + b)
  const less = ([a, b]) => assert.ok(b < a, a + ' -> ' + b)
  more(pair('salutatio', (s) => s.maxMisses))
  more(pair('salutatio', (s) => s.hints))
  more(pair('copy', (s) => s.cool))
  more(pair('copy', (s) => s.tol))
  more(pair('posting', (s) => s.speed))
  more(pair('posting', (s) => s.tearTime))
  more(pair('posting', (s) => s.copies))
  less(pair('posting', (s) => s.toughSpeed))
  less(pair('count', (s) => s.burn))
  more(pair('count', (s) => s.hints))
  more(pair('chickens', (s) => s.hints))
  more(pair('chickens', (s) => (s.data.start = 'feed', games.chickens.feed(s), s.handfuls)))
  more(pair('rite', (s) => s.window))
})

test('content comes in through data', () => {
  const st = create('salutatio', {
    data: {
      callers: [
        { name: 'A', look: { toga: 'broad' }, clues: ['x'], group: 'first' },
        { name: 'B', look: { toga: 'none' }, clues: ['y'], group: 'away' },
      ],
    },
  })
  assert.equal(st.callers.length, 2)
  assert.equal(st.options.length, 4, 'unset keys keep their defaults')
  const c = create('copy', { data: { lines: ['ROMA', 'Iulius'], odd: -1, xp: 10 } })
  assert.deepEqual(c.lines, ['ROMA', 'IVLIVS'])
  input(c, 'notice', 0)
  assert.equal(c.noticed, false)
  const n = create('count', { data: { lines: [{ label: 'X', kind: 'bar', ledger: 5, actual: 4 }] } })
  assert.equal(n.short, 0)
  assert.equal(n.lines[0].items.length, 4)
  const r = create('rite', { data: { rounds: 3 } })
  assert.equal(new Set(r.core.beats.map((b) => b.round)).size, 3)
  const p = create('posting', { data: { need: 3 } })
  assert.equal(p.need, 3)
})

test('registerAll hands every game to the quest runner', () => {
  const got = new Map()
  const ids = registerAll((id, impl) => got.set(id, impl))
  assert.deepEqual(ids, ['salutatio', 'copy', 'posting', 'count', 'chickens', 'rite'])
  assert.equal(got.size, 6)
  for (const [id, impl] of got) {
    assert.equal(impl, sliceGames[id])
    const st = impl.create({ level: 2, random: seeded(1) })
    assert.equal(st.id, id)
    impl.tick(st, 0.1)
    assert.equal(impl.result(st).won, false)
    assert.equal(impl.info.skill, impl.skill)
  }
})

test('every slice mini-game fact is in FACTS.md with its source', async () => {
  const { readFile } = await import('node:fs/promises')
  const doc = await readFile(new URL('../FACTS.md', import.meta.url), 'utf8')
  for (const [id, f] of Object.entries(info)) assert.ok(doc.includes('| ' + f.fact + ' | ' + f.source), id)
})
