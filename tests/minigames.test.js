// Round 13 street events: every mini-game can be won by sensible play, lost by
// neglect or mistakes, runs out of time fairly, and gets harder with skill.
import test from 'node:test'
import assert from 'node:assert/strict'
import { create, tick, input, games, tierOf, reading, balance, weights, escape, N, PEN, shift, ABC } from '../src/minigames/minigames.js'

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
function run(st, bot, max = 120) {
  for (let f = 0; f < max * 60 && st.status === 'play'; f++) {
    bot?.(st)
    tick(st, dt)
  }
  return st
}

// Bots that play like a careful person (with reaction delays).
export const bots = {
  modius(st) {
    if (!st.pouring) input(st, 'press')
    else if (st.fill >= st.lo + st.band * 0.35) input(st, 'release')
  },
  auctio(st) {
    st.seen ??= new Map()
    st.bidders.forEach((b, i) => {
      if (b.gesture !== 'bid') return st.seen.delete(i)
      const at = st.seen.get(i) ?? st.t
      st.seen.set(i, at)
      if (st.t - at > 0.3) input(st, 'tap', i)
    })
  },
  cipher(st) {
    st.wait = (st.wait ?? 0) - dt
    if (st.wait > 0) return
    st.wait = 0.45
    input(st, reading(st) === st.words[st.score].plain ? 'read' : 'right')
  },
  fur(st) {
    st.wait = (st.wait ?? 0.7) - dt
    if (st.wait > 0) return
    st.wait = 0.32
    const path = escape(st)
    if (!path) return
    // Plug the gap on his route first, then any other gap.
    const gap = path.find((k) => st.gaps.includes(k) && !st.grid[k]) ?? st.gaps.find((k) => !st.grid[k])
    if (gap != null) input(st, 'block', gap % N, Math.floor(gap / N))
  },
  ignis(st) {
    st.wait = (st.wait ?? 0) - dt
    if (st.wait > 0 || !st.ready) return
    st.wait = 0.2
    const burning = st.heat.map((h, i) => [h, i]).filter(([h]) => h > 0)
    const hot = burning.filter(([h]) => h > 0.72).sort((a, b) => b[0] - a[0])
    const pick = hot[0] || burning.sort((a, b) => a[0] - b[0])[0]
    if (pick) input(st, 'throw', pick[1])
  },
  tibia(st) {
    const n = st.notes.find((n) => !n.hit && !n.gone)
    if (n && st.t >= n.t + 0.02) input(st, 'tap')
  },
  anseres(st) {
    const g = st.geese
      .filter((g) => !g.penned)
      .sort((a, b) => Math.hypot(a.x - PEN.x, a.y - PEN.y) - Math.hypot(b.x - PEN.x, b.y - PEN.y))[0]
    if (!g) return
    const goal = { x: PEN.x + 0.25, y: PEN.y - 0.2 }
    const dx = g.x - goal.x,
      dy = g.y - goal.y,
      d = Math.hypot(dx, dy) || 1
    input(st, 'target', g.x + (dx / d) * 0.2, g.y + (dy / d) * 0.2)
  },
  libra(st) {
    if (st.hold > 0) return (st.wait = 1.5) // think about the new packet
    st.wait = (st.wait ?? 1.5) - dt
    if (st.wait > 0) return
    st.wait = 0.35
    const plan = solve(st)
    const i = plan.findIndex((p, j) => p !== st.pan[j])
    if (i >= 0) input(st, 'cycle', i)
  },
}
// The fewest-weights arrangement that levels the beam.
export function solve(st) {
  let best = null
  const rec = (i, pan) => {
    if (i === weights.length) {
      const sum = pan.reduce((a, p, j) => a + p * weights[j][1], 0)
      if (sum === st.target && (!best || pan.filter(Boolean).length < best.filter(Boolean).length)) best = pan
      return
    }
    for (const p of st.have[i] ? [0, 1, -1] : [0]) rec(i + 1, [...pan, p])
  }
  rec(0, [])
  return best
}

for (const id of Object.keys(games)) {
  test(id + ': careful play wins at low and high skill', () => {
    for (const level of [1, 12, 25, 60])
      for (let seed = 1; seed <= 12; seed++) {
        const st = run(create(id, { level, random: seeded(seed * 7 + level) }), bots[id])
        assert.equal(st.status, 'won', id + ' level ' + level + ' seed ' + seed + ' ' + st.reason + ' score ' + st.score)
        assert.ok(st.t <= st.limit && st.t > 3, id + ' took ' + st.t.toFixed(1) + 's')
      }
  })
  test(id + ': doing nothing loses, and the clock always stops it', () => {
    const st = run(create(id, { random: seeded(3) }))
    assert.equal(st.status, 'lost')
    assert.ok(st.t <= st.limit + dt * 2)
    assert.ok(st.limit >= 20 && st.limit <= 60, 'between 20 and 60 s: ' + st.limit)
    // Finished games ignore further input and time.
    const frozen = JSON.stringify({ ...st, rand: 0 })
    tick(st, 1)
    input(st, 'tap', 0)
    assert.equal(JSON.stringify({ ...st, rand: 0 }), frozen)
  })
}

test('timer expiry is a loss with reason time', () => {
  for (const id of ['modius', 'cipher', 'anseres', 'libra']) {
    const st = create(id, { random: seeded(5) })
    if (id === 'modius') st.pouring = false
    run(st, null)
    assert.equal(st.status, 'lost', id)
    assert.equal(st.reason, 'time', id)
    assert.equal(st.time, 0)
  }
})

test('mistakes lose: spills, false bids, missteps, escapes and fire', () => {
  let st = create('modius', { random: seeded(1) })
  run(st, (s) => input(s, 'press')) // never lets go: three spills
  assert.equal(st.status, 'lost')
  assert.equal(st.reason, 'misses')
  st = create('modius', { random: seeded(1) })
  for (let k = 0; k < 3; k++) input(st, 'press'), tick(st, 0.3), input(st, 'release') // short measures
  assert.deepEqual([st.status, st.misses], ['lost', 3])

  st = create('auctio', { random: seeded(2) })
  run(st, (s) => s.bidders.forEach((b, i) => b.gesture && b.gesture !== 'bid' && input(s, 'tap', i)))
  assert.equal(st.status, 'lost')

  st = create('tibia', { random: seeded(2) })
  for (let k = 0; k < 5; k++) input(st, 'tap') // all before the first beat
  assert.equal(st.status, 'lost')

  st = run(create('fur', { random: seeded(4) }))
  assert.deepEqual([st.status, st.reason], ['lost', 'escaped'])

  st = run(create('ignis', { random: seeded(4) }))
  assert.deepEqual([st.status, st.reason], ['lost', 'spread'])

  st = create('cipher', { random: seeded(4) })
  for (let k = 0; k < 12 && st.status === 'play'; k++) input(st, 'right'), input(st, 'read')
  assert.ok(st.misses > 0 && st.time < st.limit - 4)
})

test('rules: carts never land next to the thief; the uncia vanishes at skill', () => {
  const st = create('fur', { random: seeded(9) })
  st.thief = { x: 5, y: 5 }
  const { x, y } = st.thief
  input(st, 'block', x + 1, y)
  input(st, 'block', x, y)
  assert.equal(st.carts, st.gaps.length + 1)
  assert.equal(st.last, 'dodge')
  input(st, 'block', x + 2, y)
  assert.equal(st.carts, st.gaps.length)
  // Keyboard cursor places too.
  st.cursor = { x: 4, y: 3 }
  input(st, 'move', 0, -1)
  input(st, 'place')
  assert.equal(st.grid[4 + 2 * N], 2, 'cart at the cursor')
  assert.equal(st.carts, st.gaps.length - 1)

  const easy = create('libra', { level: 1, random: seeded(1) }),
    hard = create('libra', { level: 30, random: seeded(1) })
  assert.ok(easy.have[0] && !hard.have[0])
  hard.target = 1
  const plan = solve(hard) // e.g. a quadrans on the right, a sextans beside the packet
  assert.equal(plan[0], 0)
  assert.equal(plan.filter(Boolean).length, 2)
  plan.forEach((p, i) => {
    for (let k = 0; k < (p === 1 ? 1 : p === -1 ? 2 : 0); k++) input(hard, 'cycle', i)
  })
  assert.equal(balance(hard), 0)
  assert.equal(hard.score, 1)

  assert.equal(shift('CAESAR', 3), 'FDHXDV')
  assert.equal(shift(shift('POMPEIVS', 7), -7), 'POMPEIVS')
  assert.equal(ABC.length, 23)
  const c = create('cipher', { random: seeded(2) })
  assert.equal(c.words[0].key, 3)
})

test('difficulty scales a little with the skill level', () => {
  assert.equal(tierOf(1), 0)
  assert.equal(tierOf(25), 1)
  assert.equal(tierOf(99), 1)
  const pair = (id, f) => [f(create(id, { level: 1, random: seeded(1) })), f(create(id, { level: 25, random: seeded(1) }))]
  const less = ([a, b]) => assert.ok(b < a, a + ' -> ' + b)
  const more = ([a, b]) => assert.ok(b > a, a + ' -> ' + b)
  less(pair('modius', (s) => s.band))
  less(pair('auctio', (s) => s.window))
  less(pair('cipher', (s) => s.limit))
  more(pair('fur', (s) => s.gaps.length))
  less(pair('fur', (s) => s.pace))
  more(pair('ignis', (s) => s.grow))
  less(pair('tibia', (s) => s.window))
  more(pair('anseres', (s) => s.geese.length))
  more(pair('libra', (s) => s.need))
})

test('every mini-game fact is in FACTS.md with its source', async () => {
  const { readFile } = await import('node:fs/promises')
  const { info } = await import('../src/minigames/minigames.js')
  const doc = await readFile(new URL('../FACTS.md', import.meta.url), 'utf8')
  for (const [id, f] of Object.entries(info)) {
    assert.ok(doc.includes('| ' + f.fact + ' | ' + f.source), id)
    for (const k of ['goal', 'touch', 'keys']) assert.ok(f[k], id + ' ' + k)
  }
})
