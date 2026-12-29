// M2 set-piece mini-games (Ink and Wax 1.4–1.8) and the repeatable jobs built on
// them: each game is solvable by a scripted careful player at Skill 1, 10 and 20,
// within a phone-sized tap budget; fails sensibly with a true reason; is
// deterministic with a seeded random; reads its words from W2's text; and takes
// replacement content through `data`.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { create, tick, input, result, why, games, info, help, nextHint, ink2Games, registerAll, encode, shapeOf, tally, groupsOf, YOU, bearerTiles } from '../src/minigames/ink2-games.js'
import { jobs, jobReward, jobPlan, jobDone, copyPool } from '../src/quests/ink2-jobs.js'
import * as slice from '../src/minigames/slice-games.js'
import { text as T } from '../quests/text-ink2.js'
import { make, seeded } from './ink2-players.js'

const dt = 1 / 60
// Play with a player who acts every `every` seconds of game time (a person's pace).
function play(st, player, { every = 0.25, max = 400, step = { tick, input } } = {}) {
  let wait = 0
  for (let f = 0; f < max * 60 && st.status === 'play'; f++) {
    wait -= dt
    if (player && wait <= 0) {
      const cmd = player(st)
      if (cmd) {
        step.input(st, ...cmd)
        wait = every
      }
    }
    step.tick(st, dt)
  }
  return st
}
const ids = Object.keys(games)
const BUDGET = 30 // the most taps a careful player needs

for (const id of ids) {
  test(id + ': a careful player wins at Skill 1, 10 and 20, within ' + BUDGET + ' taps', () => {
    for (const level of [1, 10, 20])
      for (let seed = 1; seed <= 6; seed++) {
        const st = play(create(id, { level, random: seeded(seed) }), make(id))
        const r = result(st)
        assert.equal(r.won, true, id + ' level ' + level + ' seed ' + seed + ': ' + JSON.stringify({ reason: r.reason, why: r.why, flags: r.flags }))
        assert.ok(r.quality > 0.4, id + ' quality ' + r.quality)
        assert.ok(r.taps <= BUDGET, id + ' took ' + r.taps + ' taps')
        assert.ok(r.seconds < 180, id + ' took ' + r.seconds + ' s')
      }
  })
  test(id + ': the same seed plays the same game', () => {
    const a = result(play(create(id, { level: 5, random: seeded(7) }), make(id)))
    const b = result(play(create(id, { level: 5, random: seeded(7) }), make(id)))
    assert.deepEqual(a, b)
  })
  test(id + ': info names the goal, controls, skill and a sourced fact', () => {
    const i = info[id]
    for (const k of ['goal', 'touch', 'keys', 'fact', 'source', 'skill']) assert.ok(i[k], id + ' ' + k)
    assert.equal(i.skill, games[id].skill)
  })
}

test('the games read their words from W2’s text', () => {
  const st = create('road')
  assert.deepEqual(st.events.map((e) => e.id), T.formiae.road.events.map((e) => e.id))
  assert.equal(st.events[0].intro[0].line, T.formiae.road.events[0].intro[0][1])
  assert.equal(st.events[0].intro[0].who, 'Statius')
  assert.equal(st.stages.length, T.formiae.road.stages.length)
  // The cipher the game builds is exactly the text's.
  const g = create('greek')
  assert.deepEqual(g.cipherLines.map((l) => l.replace(/ /g, '·')), T.formiae.cipher.lines)
  const b = create('bearers')
  assert.deepEqual(b.terms.map((t) => t.id), T.bearers.negotiation.issues.map((i) => i.id))
  // Exactly one offer per issue suits all three parties (W2's design).
  for (const t of b.terms) assert.equal(t.options.filter((_, j) => b.parties.every((p) => p.acc[t.id].includes(j))).length, 1, t.id)
  const a = create('auction')
  assert.equal(a.shills, T.auction.bidders.filter((x) => x.shill).length)
  assert.equal(a.lots.length, T.auction.lots.length)
  const h = create('hide')
  assert.deepEqual(h.places.map((p) => p.id), T.doors.hiding.map((p) => p.id))
  const inv = create('inventory')
  assert.equal(inv.lines.length, T.doors.count.lines.length)
  const pet = create('petitions')
  assert.equal(pet.items.length, T.lepidus.petitions.length)
  assert.equal(pet.items.filter((p) => p.clerk).length, 1)
})

test('road: a failed talk costs a day and raises the price; a spent road is seized; no clock on the card', () => {
  const st = create('road', { level: 1, random: () => 0.99, data: { purse: 1, stamina: 1 } })
  input(st, 'ride')
  assert.equal(st.phase, 'event')
  const price = st.events[0].price
  input(st, 'talk')
  assert.equal(st.phase, 'after')
  assert.equal(st.days, 1)
  assert.ok(st.events[0].price > price)
  assert.ok(st.outcome.after, 'the text’s consequence line is shown')
  input(st, 'next')
  assert.equal(st.phase, 'event')
  input(st, 'talk')
  assert.equal(st.last, 'closed')
  input(st, 'bribe')
  assert.equal(st.purse, 1)
  input(st, 'outrun') // no timing: a roll on the Athletics odds (random 0.99 fails it)
  assert.equal(st.stamina, 0)
  assert.equal(st.outcome.pass, false)
  input(st, 'next')
  assert.equal(st.status, 'lost')
  assert.equal(st.reason, 'seized')
  assert.match(why(st), /packet/)
  assert.deepEqual(result(st).flags.choices.map((c) => c.choice + ':' + c.ok), ['talk:false', 'outrun:false'])
  const card = create('road', { random: seeded(2) })
  input(card, 'ride')
  for (let k = 0; k < 600; k++) tick(card, 0.5)
  assert.equal(card.status, 'play')
  assert.equal(card.phase, 'event')
  assert.ok(create('road', { level: 20 }).athEase > create('road', { level: 1 }).athEase)
})

test('road: bribes spend denarii and show in the result', () => {
  const st = create('road', { random: seeded(3) })
  for (let k = 0; k < 3; k++) {
    input(st, 'ride')
    input(st, 'bribe')
    input(st, 'next')
  }
  play(st, null, { max: 30 })
  const r = result(st)
  assert.equal(r.won, true)
  assert.equal(r.flags.spent, 3)
  assert.equal(r.flags.purse, 1)
})

test('greek: sliding the key back three reads the letter; wrong readings wipe letters and cost slips', () => {
  assert.equal(encode('ABC', 3, 'ABCDE', 'ΑΒΓΔΕ'), 'ΔΕΑ')
  assert.equal(shapeOf('AQVILA'), shapeOf('ΔΤΨΜΞΔ'))
  const st = create('greek', { random: seeded(1) })
  input(st, 'check')
  assert.equal(st.last, 'gaps')
  assert.equal(st.misses, 0)
  input(st, 'slide', -1)
  input(st, 'slide', -1)
  assert.equal(st.slide, 2)
  input(st, 'check')
  assert.equal(st.misses, 1)
  assert.match(st.reply, /Eros: /)
  assert.ok(st.symbols.some((g) => !st.key[g]))
  input(st, 'slide', -1)
  input(st, 'slide', 1)
  input(st, 'slide', -1)
  assert.equal(st.slide, 3)
  input(st, 'check')
  assert.equal(st.status, 'won')
  assert.match(result(st).flags.english, /inner treasury/)
  const bad = create('greek', { random: seeded(1) })
  for (let k = 0; k < 3; k++) {
    input(bad, 'slide', 1)
    input(bad, 'check')
  }
  assert.equal(bad.status, 'lost')
  assert.match(why(bad), /wrong readings/)
})

test('greek: words you know fit cipher words of the same shape; single letters; hints give the text’s advice', () => {
  const st = create('greek', { random: seeded(1), data: { known: [{ word: 'AERARIO', clue: 'From the treasury' }] } })
  const short = st.words.findIndex((w) => w.cipher.length === 2)
  input(st, 'crib', 0)
  input(st, 'word', short)
  assert.equal(st.last, 'nofit')
  assert.match(st.reply, /7 letters/)
  const aer = st.words.findIndex((w) => w.plain === 'AERARIO')
  input(st, 'word', aer)
  assert.equal(st.last, 'fit')
  assert.equal(st.key[st.words[aer].cipher[0]], 'A')
  const last = st.latin.at(-1)
  input(st, 'symbol', st.symbols[0])
  input(st, 'letter', last)
  input(st, 'symbol', st.symbols[1])
  input(st, 'letter', last)
  assert.equal(Object.values(st.key).filter((L) => L === last).length, 1)
  input(st, 'view')
  assert.equal(st.view, 'key')
  input(st, 'view')
  assert.equal(st.view, 'msg')
  const h = create('greek', { random: seeded(1) })
  input(h, 'hint')
  assert.ok(h.reply.startsWith(T.formiae.cipher.hints[0]))
  assert.ok(create('greek', { level: 20 }).hints > create('greek', { level: 1 }).hints)
  assert.equal(create('greek', { data: { freeHints: 1 } }).hints, 2) // a seal mould
})

test('bearers: refusals in character; hearing a party; walk-outs; rounds; Oratory; W2’s deal', () => {
  const st = create('bearers', { random: seeded(1) })
  input(st, 'hear', 0)
  assert.equal(st.heard, 0)
  input(st, 'propose')
  const b = st.parties.find((p) => p.id === 'bearers')
  assert.ok(b.asks.length > 0)
  assert.equal(b.says, T.bearers.negotiation.refuse.bearers)
  assert.ok(b.mood < 60)
  const slow = create('bearers', { random: seeded(1) })
  for (let k = 0; k < slow.rounds && slow.status === 'play'; k++) input(slow, 'propose')
  assert.equal(slow.status, 'lost')
  assert.ok(['rounds', 'walk'].includes(slow.reason))
  assert.ok(why(slow).length > 10)
  const ranged = {
    ranged: true,
    terms: [
      { id: 'food', label: 'Food', options: ['None', 'Bread', 'Oil', 'Full'], up: 'More food', down: 'Less food' },
      { id: 'rest', label: 'Rest', options: ['None', '1', '2', '4'], up: 'More rest', down: 'Less rest' },
    ],
    parties: [
      { id: 'a', name: 'Bearers', want: { food: [3, 3], rest: [3, 3] }, lines: { refuse: 'No.', walk: 'They walk.' } },
      { id: 'b', name: 'Stewards', want: { food: [0, 3], rest: [0, 3] }, lines: { refuse: 'No.', walk: 'They go.' } },
    ],
  }
  const w = create('bearers', { random: seeded(1), data: ranged })
  input(w, 'propose')
  assert.deepEqual(w.parties[0].asks.map((a) => a.term + (a.dir > 0 ? '+' : '-')), ['food+', 'rest+'])
  input(w, 'propose')
  assert.equal(w.status, 'lost')
  assert.equal(w.reason, 'walk')
  assert.equal(why(w), 'They walk.')
  const span = (s) => s.parties.reduce((a, p) => a + Object.values(p.acc).reduce((x, v) => x + v.length, 0), 0)
  assert.ok(span(create('bearers', { level: 20, data: ranged })) > span(create('bearers', { level: 1, data: ranged })))
  assert.ok(create('bearers', { level: 20 }).rounds > create('bearers', { level: 1 }).rounds)
  const won = play(create('bearers', { random: seeded(2) }), make('bearers'))
  assert.deepEqual(result(won).flags.terms, { food: 'earned', fares: 'rate', purse: 'fifth', return: 'home', tonight: 'freeTonight' })
})

test('auction: shills bid when looked at and stop at the figure; tells are noted; the clerk needs evidence', () => {
  const st = create('auction', { random: seeded(4) })
  input(st, 'open')
  assert.equal(st.phase, 'bid')
  const shill = st.bidders.find((b) => b.shill)
  input(st, 'accuse', shill.i)
  assert.equal(st.last, 'grounds')
  assert.equal(shill.exposed, false)
  let shillBids = 0,
    lookFirst = 0
  for (let f = 0; f < 90 * 60 && st.lot < 4; f++) {
    const before = st.price,
      gaze = st.gaze
    tick(st, dt)
    if (st.price > before && st.high >= 0 && st.bidders[st.high].shill) {
      shillBids++
      if (gaze === st.high) lookFirst++
      assert.ok(st.price <= st.lots[st.lot].reserve)
    }
    if (st.phase === 'lot' && st.status === 'play') input(st, 'open')
  }
  assert.ok(shillBids >= 3, 'shills bid ' + shillBids)
  assert.equal(lookFirst, shillBids)
  const honest = st.bidders.find((b) => !b.shill)
  input(st, 'note', honest.i)
  assert.equal(honest.ev, 0)
  honest.ev = 2
  input(st, 'accuse', honest.i)
  assert.equal(st.misses, 1)
  assert.equal(st.last, 'wrongful')
  const n = create('auction', { random: seeded(5) })
  input(n, 'open')
  for (let f = 0; f < 60 * 60 && n.last !== 'noted'; f++) {
    tick(n, dt)
    const t = n.bidders.find((b) => b.tell && !b.noted)
    if (t) input(n, 'note', t.i)
    if (n.phase === 'lot') input(n, 'open')
  }
  assert.ok(T.auction.bidders.some((b) => b.tells.includes(n.reply)), n.reply)
})

test('auction: a player who never notes the shills loses when the last lot is sold, with a true reason', () => {
  const st = create('auction', { random: seeded(2) })
  for (let k = 0; k < 20 && st.status === 'play'; k++) {
    input(st, 'open')
    input(st, 'pass')
  }
  assert.equal(st.status, 'lost')
  assert.equal(st.reason, 'lots')
  assert.match(why(st), /3 shills never named/)
})

test('auction: with a purse, a target lot bought one bid past where the shills stop wins', () => {
  const data = {
    purse: 60,
    lots: [
      { id: 'a', name: 'A lamp', value: 20, start: 5, reserve: 25, step: 5 },
      { id: 'box', name: 'A strongbox of debt tablets', value: 80, start: 10, reserve: 40, fair: 50, step: 5, target: true },
    ],
  }
  const st = create('auction', { random: seeded(3), data })
  input(st, 'open')
  input(st, 'pass')
  input(st, 'open')
  const l = st.lots[st.lot]
  for (let f = 0; f < 60 * 120 && st.status === 'play'; f++) {
    if (st.high !== YOU && st.quiet > 1.6 && st.price + st.step <= l.fair) input(st, 'bid')
    tick(st, dt)
  }
  const r = result(st)
  assert.equal(r.won, true)
  assert.equal(r.flags.target, true)
  assert.deepEqual(r.flags.exposed, [])
  assert.ok(r.flags.spent <= l.fair && r.flags.spent > l.start)
})

test('hide: reading is untimed; the clock starts with the first step; the unsafe places are found', () => {
  const st = create('hide', { random: seeded(1) })
  input(st, 'pick', 0)
  for (let k = 0; k < 100; k++) tick(st, 0.5)
  assert.equal(st.status, 'play')
  assert.equal(st.time, Infinity)
  const plate = st.places.findIndex((p) => p.id === 'plate')
  input(st, 'pick', plate)
  input(st, 'go')
  assert.equal(st.time, st.clock)
  play(st, null, { max: 60 })
  assert.equal(st.status, 'lost')
  assert.equal(st.reason, 'found')
  assert.ok(why(st).includes(T.doors.hiding.find((h) => h.id === 'plate').why))
  const slow = create('hide', { random: seeded(1) })
  const at = (i) => slow.places.findIndex((p) => p.id === i)
  for (let k = 0; k < 6 && slow.status === 'play'; k++) {
    input(slow, 'go', at(k % 2 ? 'oil' : 'sacks'))
    play(slow, null, { max: 1.5 })
  }
  play(slow, null, { max: 20 })
  assert.equal(slow.status, 'lost')
  assert.equal(slow.reason, 'time')
  assert.match(why(slow), /doors gave way/)
  const one = create('hide', { level: 1 })
  for (const p of one.places) if (p.safe) assert.ok(Math.hypot(one.lucius.x - p.x, one.lucius.y - p.y) / one.speed + p.hide < one.clock - 1, p.id)
  const won = play(create('hide', { random: seeded(2) }), make('hide'))
  assert.equal(result(won).flags.place, 'decrees')
})

test('inventory: the lines add up to Pliny’s totals; the ledger’s figure is offered and wrong; nerves', () => {
  const st = play(create('inventory', { random: seeded(1) }), make('inventory'))
  assert.equal(st.status, 'won')
  for (const t of tally(st)) assert.equal(t.called, t.total, t.label)
  assert.deepEqual(tally(st).map((t) => t.total), [15000, 30000, 30000000])
  for (const l of st.lines) {
    assert.ok(groupsOf(l.count).every((n) => n <= 20), l.id)
    assert.equal(new Set(l.options).size, 3)
    if (l.ledger) assert.ok(l.options.includes(l.ledger))
  }
  const bad = create('inventory', { random: seeded(1) })
  const short = bad.lines.findIndex((l) => l.ledger)
  bad.cur = short
  input(bad, 'call', bad.lines[short].options.indexOf(bad.lines[short].ledger))
  assert.equal(bad.misses, 1)
  assert.match(bad.reply, /Herennius: /)
  input(bad, 'look')
  input(bad, 'look')
  input(bad, 'look')
  assert.equal(bad.status, 'lost')
  assert.equal(bad.reason, 'nerves')
  assert.match(why(bad), /old decrees/)
  const idle = play(create('inventory', { random: seeded(1) }), null, { max: 400 })
  assert.equal(idle.reason, 'nerves')
  assert.ok(idle.t > 60, 'idle for ' + idle.t.toFixed(0) + ' s before the nerves go')
  // A slow but careful person (6 s to count each pile) still makes it at Skill 1.
  const slow = create('inventory', { level: 1, random: seeded(3) })
  const p = make('inventory')
  let line = -1
  play(
    slow,
    (s) => {
      if (s.cur !== line) {
        line = s.cur
        s.counting = 6
      }
      if ((s.counting -= 1) > 0) return null
      return p(s)
    },
    { every: 1, max: 300 },
  )
  assert.equal(slow.status, 'won', slow.reason + ' nerves ' + slow.nerves)
  const three = create('inventory', { random: seeded(1) })
  for (let k = 0; k < 3; k++) {
    const l = three.lines[three.cur]
    input(three, 'call', l.options.findIndex((v, i) => v !== l.count && !l.gone.includes(i)))
    if (three.status === 'play' && l.gone.length >= 2) three.cur++
  }
  assert.equal(three.reason, 'misses')
  assert.match(why(three), /wrong counts/)
  const h = create('inventory', { random: seeded(1) })
  input(h, 'hint')
  assert.equal(h.lines[0].gone.length, 1)
  assert.notEqual(h.lines[0].options[h.lines[0].gone[0]], h.lines[0].count)
})

test('petitions: wrong piles cost slips; the clerk’s plea is recorded wherever it goes', () => {
  const st = create('petitions', { random: seeded(1) })
  assert.ok(st.items.findIndex((p) => p.clerk) >= 3)
  const p = st.items[0]
  input(st, 'file', st.piles.find((k) => k.id !== p.pile).id)
  assert.equal(st.misses, 1)
  assert.match(st.reply, /Philargyrus: /)
  assert.equal(st.cur, 0)
  const lose = create('petitions', { random: seeded(1) })
  while (lose.status === 'play') {
    const q = lose.items[lose.cur]
    input(lose, 'file', q.clerk ? 'urgent' : q.pile === 'false' ? 'bribe' : 'false')
  }
  assert.equal(lose.reason, 'misses')
  assert.match(why(lose), /misfiled/)
  for (const pile of ['routine', 'urgent', 'false']) {
    const c = create('petitions', { random: seeded(2) })
    while (c.status === 'play') {
      const q = c.items[c.cur]
      input(c, 'file', q.clerk ? pile : q.pile)
    }
    assert.equal(c.status, 'won')
    assert.equal(result(c).flags.clerk, pile)
  }
})

test('content comes in through data', () => {
  const road = create('road', {
    random: seeded(1),
    data: { stages: [{ name: 'A' }, { name: 'B' }], events: [{ id: 'x', at: 0.5, name: 'Geese', intro: [{ who: '', line: 'Geese.' }], talk: { odds: 0.9, win: [], lose: [] }, bribe: { price: 1, win: [] }, outrun: { win: [], lose: [] } }] },
  })
  assert.equal(road.need, 1)
  assert.equal(play(road, make('road')).status, 'won')
  const greek = create('greek', { random: seeded(1), data: { plain: ['CAESAR ROMAE'], shift: 5, english: [] } })
  assert.equal(greek.words[0].cipher, encode('CAESAR', 5, greek.latin, greek.greek))
  assert.equal(play(greek, make('greek')).status, 'won')
  const bearers = create('bearers', {
    random: seeded(1),
    data: { terms: [{ id: 'wine', label: 'Wine', options: ['No', 'Yes'] }], parties: [{ id: 'a', name: 'A', want: { wine: [1] }, lines: { refuse: 'r', walk: 'w' } }] },
  })
  assert.equal(play(bearers, make('bearers')).status, 'won')
  const auction = create('auction', {
    random: seeded(1),
    data: {
      lots: [1, 2, 3, 4, 5].map((k) => ({ id: 'pot' + k, name: 'A pot', value: 20, start: 5, reserve: 25, step: 5 })),
      bidders: [{ name: 'X', shill: true }, { name: 'Y' }, { name: 'Z' }],
    },
  })
  assert.equal(auction.shills, 1)
  assert.equal(play(auction, make('auction')).status, 'won')
  const hide = create('hide', { random: seeded(1), data: { places: [{ id: 'a', name: 'A', x: 0.6, y: 0.6, hide: 1 }, { id: 'b', name: 'B', x: 0.9, y: 0.6, hide: 1 }], orders: [{ call: 'Look in A', search: ['a'] }] } })
  const h = play(hide, make('hide'))
  assert.equal(h.status, 'won')
  assert.equal(result(h).flags.place, 'b')
  const inv = create('inventory', {
    random: seeded(1),
    data: { totals: [{ key: 'lead', label: 'Lead', total: 250 }], lines: [{ label: 'Lead', of: 'lead', count: 250, units: ['', '', '', ''] }], spot: { name: 'the shelf', x: 0.1, y: 0.1 } },
  })
  assert.equal(play(inv, make('inventory')).status, 'won')
  assert.equal(tally(inv)[0].called, 250)
  const pet = create('petitions', { random: seeded(1), data: { items: [{ from: 'X', text: 'T', pile: 'urgent' }] } })
  assert.equal(pet.need, 1)
  assert.equal(play(pet, make('petitions')).status, 'won')
})

test('registerAll hands every game to the quest runner', () => {
  const got = new Map()
  const names = registerAll((id, impl) => got.set(id, impl))
  assert.deepEqual(names, ids)
  for (const [id, impl] of got) {
    for (const k of ['create', 'tick', 'input', 'info', 'result']) assert.ok(impl[k], id + ' ' + k)
    assert.equal(impl.ui, './ink2-games-ui.js')
    assert.equal(impl.create({ level: 3, random: seeded(1) }).id, id)
  }
})

test('every ink2 mini-game fact is in FACTS.md with its source', async () => {
  const doc = await readFile(new URL('../FACTS.md', import.meta.url), 'utf8')
  for (const [id, f] of Object.entries(info)) assert.ok(doc.includes('| ' + f.fact + ' | ' + f.source), id)
})

// ---------------------------------------------------------------- jobs
test('jobReward pays what docs/PROGRESSION.md says', () => {
  assert.deepEqual(jobReward('copywork', 1), { skill: 'Scribing', xp: 40, denarii: 2 })
  assert.deepEqual(jobReward('clerks', 10), { skill: 'Scribing', xp: 100, denarii: 4 })
  assert.deepEqual(jobReward('clerks', 15), { skill: 'Scribing', xp: 115, denarii: 5 })
  assert.deepEqual(jobReward('clerks', 22), { skill: 'Scribing', xp: 136, denarii: 6 })
  assert.deepEqual(jobReward('auctions', 15), { skill: 'Streetwise', xp: 95, denarii: 3 })
  assert.deepEqual(jobReward('auctions', 25), { skill: 'Streetwise', xp: 125, denarii: 3 })
  assert.equal(jobs.clerks.min, 10)
  assert.equal(jobs.auctions.min, 15)
  assert.throws(() => jobReward('nope', 1))
})

const runners = { slice: { create: slice.create, tick: slice.tick, input: slice.input, result: slice.result }, ink2: { create, tick, input, result } }
// A careful copyist: trace each pass a little ahead of the ink.
const copyist = (st) => {
  const p = st.path.pts[Math.min(st.at + 2, st.path.pts.length - 1)]
  return ['pen', p.x, p.y]
}
function runJob(kind, level, seed) {
  const random = seeded(seed),
    results = []
  for (const s of jobPlan(kind, { level, random })) {
    const R = runners[s.kind],
      st = R.create(s.game, { level, random, data: s.data })
    play(st, s.game === 'copy' ? copyist : make(s.game), { every: s.game === 'copy' ? 0.05 : 0.25, step: R })
    results.push(R.result(st))
    if (st.status !== 'won') break
  }
  return results
}

test('every job is fresh each time, wins for a careful player, and takes about as long as the model says', () => {
  for (const kind of Object.keys(jobs))
    for (const level of [jobs[kind].min, jobs[kind].min + 10]) {
      const plans = new Set()
      for (let seed = 1; seed <= 5; seed++) {
        plans.add(JSON.stringify(jobPlan(kind, { level, random: seeded(seed) })))
        const results = runJob(kind, level, seed)
        assert.deepEqual(jobDone(kind, level, results), jobReward(kind, level), kind + ' ' + level + ' ' + seed + ' ' + JSON.stringify(results.map((r) => [r.id, r.reason])))
        const secs = results.reduce((a, r) => a + r.seconds, 0)
        assert.ok(secs <= jobs[kind].seconds * 1.6, kind + ' took ' + secs + ' s')
      }
      assert.ok(plans.size >= 4, kind + ' repeats itself')
    }
  assert.equal(jobDone('clerks', 10, [{ won: true }]), null)
  assert.equal(jobDone('clerks', 10, [{ won: true }, { won: false }]), null)
})

test('job content: the clerks never see the dead clerk’s plea; the auction’s shills change', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const [, pet] = jobPlan('clerks', { level: 10, random: seeded(seed) })
    assert.ok(pet.data.items.every((p) => !p.clerk))
  }
  const sets = new Set()
  for (let seed = 1; seed <= 10; seed++) sets.add(jobPlan('auctions', { level: 15, random: seeded(seed) })[0].data.bidders.filter((b) => b.shill).map((b) => b.id).join())
  assert.ok(sets.size >= 4)
  assert.ok(copyPool.length >= 8)
})

// ---------------------------------------------------------------- guidance
// What a tap on a hit region does (the same as ink2-games-ui.js down()), for following hints.
function tapRegion(st, id) {
  const [kind, a, b] = id.split(' ')
  const cmd = {
    road: () => [kind],
    greek: () => ({ word: ['word', +a], crib: ['crib', +a], sym: ['symbol', a], let: ['letter', a], slide: ['slide', +a], key: ['view'], cancel: ['symbol', st.sel] })[kind] || [kind],
    bearers: () => ({ opt: ['set', a, +b], term: ['cycle', a], party: ['hear', st.heard === +a ? -1 : +a], close: ['hear', -1] })[kind] || [kind],
    auction: () => ({ bidder: ['note', +a] })[kind] || [kind],
    hide: () => (kind === 'place' ? ['pick', +a] : [kind]),
    inventory: () => (kind === 'call' ? ['call', +a] : [kind]),
    petitions: () => (kind === 'pile' ? ['file', a] : [kind]),
  }[st.id]()
  input(st, ...cmd)
}

test('guidance: every game has help and a nextHint; following only the hints wins every game', () => {
  for (const id of ids) {
    assert.deepEqual(Object.keys(help[id]), ['goal', 'touch', 'keys'])
    assert.equal(ink2Games[id].help, help[id])
    assert.equal(typeof ink2Games[id].nextHint, 'function')
    for (const level of [1, 10, 20]) {
      const st = create(id, { level, random: seeded(3) })
      const first = nextHint(st)
      assert.ok(first && first.kind === 'tap' && typeof first.id === 'string', id + ' has a first move')
      play(st, (s) => {
        const h = nextHint(s)
        return h ? ['__tap', h.id] : null
      }, { step: { tick, input: (s, cmd, rid) => tapRegion(s, rid) } })
      assert.equal(st.status, 'won', id + ' level ' + level + ' ' + st.reason)
      assert.equal(nextHint(st), null)
    }
  }
})

test('guidance: hint ids name regions the UI lays out', async () => {
  // The layout needs a canvas only for text measuring; stub the little it uses.
  globalThis.document ??= { createElement: () => ({ getContext: () => ({ measureText: (s) => ({ width: String(s).length * 7 }), set font(v) {} }) }), body: { dataset: {} } }
  const { regions } = await import('../src/minigames/ink2-games-ui.js')
  for (const id of ids) {
    const st = create(id, { level: 1, random: seeded(2) })
    for (let k = 0; k < 400 && st.status === 'play'; k++) {
      const h = nextHint(st)
      if (h) {
        const ids2 = regions(st, 377, 430).map((r) => r.id)
        assert.ok(ids2.includes(h.id), id + ': ' + h.id + ' not in ' + ids2.join(','))
        tapRegion(st, h.id)
      }
      tick(st, 0.25)
    }
    assert.equal(st.status, 'won', id)
  }
})

test('no timing: the road and the auction never need a quick tap', () => {
  // A player who takes 4 s over every move still wins both.
  for (const id of ['road', 'auction']) {
    const st = play(create(id, { level: 1, random: seeded(4) }), make(id), { every: 4, max: 900 })
    assert.equal(st.status, 'won', id + ' ' + st.reason)
  }
})
