// Round 13: The Muster Line (legion drill) rules - formations, orders, scoring, save.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  centurySlots,
  cohortLayout,
  triplexAcies,
  testudoSlots,
  relieve,
  rotation,
  createDrill,
  beats,
  quick,
  throwMarks,
  meleeMarks,
  melee,
  cleanLegion,
  reward,
  park,
  nextStep,
  legionFacts,
  FILE,
  RANK,
  TIGHT,
  century,
  cohortWidth,
  maxMarks,
} from '../legion.js'
import { fresh, restore, replaceSave } from '../game.js'
import { journal, listQuests, trackedExtra } from '../stories.js'
import { equipment, validKit } from '../kit.js'
import { strike } from '../brawl.js'

const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps

test('A century stands in ten files of eight, six feet apart, centred on its front', () => {
  const q = centurySlots()
  assert.equal(q.length, 80)
  assert.equal(new Set(q.map((s) => s.x + ',' + s.z)).size, 80)
  assert.ok(near(q.reduce((a, s) => a + s.x, 0), 0))
  assert.ok(q.every((s) => s.z >= 0 && s.z <= 7 * RANK))
  const row = q.filter((s) => s.rank === 0).sort((a, b) => a.x - b.x)
  for (let i = 1; i < row.length; i++) assert.ok(near(row[i].x - row[i - 1].x, FILE))
  assert.ok(near(FILE, 1.8) && near(RANK, 1.8))
})

test('A cohort is three maniples abreast, prior centuries in front; triplex acies is 4-3-3', () => {
  const c = cohortLayout()
  assert.equal(c.length, 6)
  assert.equal(c.filter((x) => x.prior).length, 3)
  for (const m of [0, 1, 2]) {
    const [a, b] = c.filter((x) => x.maniple === m)
    assert.equal(a.x, b.x)
    assert.ok(b.z > a.z)
  }
  const acies = triplexAcies()
  assert.deepEqual(
    [0, 1, 2].map((l) => acies.filter((x) => x.line === l).length),
    [4, 3, 3],
  )
  // The second line covers the intervals of the first.
  const first = acies.filter((x) => x.line === 0).map((x) => x.x)
  const second = acies.filter((x) => x.line === 1).map((x) => x.x)
  for (let i = 0; i < 3; i++) assert.ok(near(second[i], (first[i] + first[i + 1]) / 2))
  // Cohorts in a line never overlap.
  for (let i = 1; i < 4; i++) assert.ok(first[i] - first[i - 1] > cohortWidth)
})

test('Testudo closes the century up and gives every shield a place', () => {
  const q = testudoSlots()
  assert.equal(q.length, 80)
  const row = q.filter((s) => s.rank === 0).sort((a, b) => a.x - b.x)
  assert.ok(near(row[1].x - row[0].x, TIGHT))
  assert.ok(row.every((s) => s.shield === 'front' && s.kneel))
  const inner = q.filter((s) => s.rank > 0)
  assert.ok(inner.filter((s) => s.file === 0).every((s) => s.shield === 'left'))
  assert.ok(inner.filter((s) => s.file === 9).every((s) => s.shield === 'right'))
  assert.equal(inner.filter((s) => s.shield === 'up').length, 7 * 8)
  // The closed century is narrower than the open one.
  const width = (list) => Math.max(...list.map((s) => s.x)) - Math.min(...list.map((s) => s.x))
  assert.ok(width(q) < width(centurySlots()) / 1.8)
})

test('Line relief sends the front rank to the rear and moves everyone else up one', () => {
  assert.equal(relieve(0), 7)
  for (let r = 1; r < 8; r++) assert.equal(relieve(r), r - 1)
  // A permutation: no two men end in the same rank.
  assert.equal(new Set([0, 1, 2, 3, 4, 5, 6, 7].map((r) => relieve(r))).size, 8)
  assert.deepEqual(rotation(1), [1, 2, 3, 4, 5, 6, 7, 0])
  assert.deepEqual(rotation(8), [0, 1, 2, 3, 4, 5, 6, 7])
  assert.deepEqual(rotation(1, 3), [1, 2, 0])
})

// A scripted player: presses at the right moments (or the wrong ones).
function play(d, policy) {
  const orders = []
  for (let i = 0; i < 20000 && d.state.phase !== 'end'; i++) {
    const st = d.state
    if (st.phase === 'brief') {
      for (const e of d.begin()) if (e.type === 'order') orders.push(e.la)
      continue
    }
    for (const e of d.update(0.05)) if (e.type === 'order') orders.push(e.la)
    if (st.phase === 'live') policy(d, st)
  }
  return orders
}
const perfect = (d, st) => {
  const b = beats[st.beat].id
  if (b === 'form' && st.t > 0.5) d.input('go')
  if ((b === 'advance' || b === 'relief') && st.order && /inferte|recedite/.test(st.order.la)) d.input('go')
  if (b === 'testudo') d.input('hold', st.t < 6.8)
  if (b === 'pila' && st.window && st.gap <= st.window[1] - 1.5) d.input('go')
  if (b === 'gladius') {
    if (st.want === 'draw') d.input('go')
    const c = st.cue
    if (c && st.t > c.at + 0.2) {
      if (c.kind === 'shield' || c.kind === 'cover') d.input('shield')
      if (c.kind === 'stab') d.input('stab')
    }
  }
}

test('The centurion gives the orders in sequence and a disciplined player wins full marks', () => {
  const d = createDrill({ random: () => 0.5, strike })
  const orders = play(d, perfect)
  assert.deepEqual(orders, [
    'Ad signa!',
    'Dirigite aciem!',
    'Silete! Signum exspectate!',
    'Signa inferte!',
    'Testudinem facite!',
    'Testudinem solvite!',
    'Pila parate!',
    'Pila mittite!',
    'Iterum! Mittite!',
    'Gladios stringite!',
    'Ferite!',
    'Tege sinistram!',
    'Tege sinistram!',
    'Tenete! Cornu exspectate!',
    'Primi, recedite!',
    'Urgete!',
  ])
  assert.equal(d.state.phase, 'end')
  assert.deepEqual(d.state.marks, [3, 3, 3, 3, 3, 3])
  assert.equal(d.state.result.total, maxMarks)
  assert.ok(d.state.result.win)
  assert.equal(d.state.stats.breaks, 0)
  assert.equal(d.state.stats.total, melee.length)
})

test('Breaking ranks gets you shouted at and hurts the line; idle players lose', () => {
  // Stepping off before the cornu.
  const d = createDrill({ beat: 1, random: () => 0.5 })
  d.begin()
  d.update(0.5)
  const before = d.state.ordo
  d.input('go')
  assert.ok(d.state.ordo < before)
  assert.match(d.state.shout, /cornu/)
  assert.equal(d.state.stats.breaks, 1)
  // Chasing the feigned flight in the melee costs the most.
  const m = createDrill({ beat: 4, random: () => 0.5 })
  let chased = 0
  play(m, (d, st) => {
    perfect(d, st)
    if (st.cue?.kind === 'bait' && !chased++) d.input('chase')
  })
  assert.equal(m.state.stats.breaks, 1)
  assert.ok(m.state.marks[0] < 3)
  // Doing nothing at all: the line breaks before the end or fails the Ordo test.
  const idle = createDrill({ random: () => 0.5 })
  play(idle, () => {})
  assert.equal(idle.state.result.win, false)
  assert.ok(idle.state.result.total <= 3)
})

test('Scoring: reaction windows, pilum range bands and melee ratios', () => {
  assert.equal(quick(0.5), 3)
  assert.equal(quick(1.2), 2)
  assert.equal(quick(2.5), 1)
  assert.equal(quick(4), 0)
  assert.equal(quick(-1), 0)
  assert.equal(throwMarks(16, 0), 3)
  assert.equal(throwMarks(23, 0), 2)
  assert.equal(throwMarks(28, 0), 1)
  assert.equal(throwMarks(35, 0), 0)
  assert.equal(throwMarks(10, 1), 3)
  assert.equal(throwMarks(2, 1), 0)
  assert.equal(meleeMarks(12, 12), 3)
  assert.equal(meleeMarks(8, 12), 2)
  assert.equal(meleeMarks(5, 12), 1)
  assert.equal(meleeMarks(0, 12), 0)
  // Testudo: dropping the shield before the second volley costs a mark and Ordo.
  const d = createDrill({ beat: 2, random: () => 0.5 })
  d.begin()
  d.input('hold', true)
  for (let t = 0; t < 3; t += 0.05) d.update(0.05)
  d.input('hold', false)
  const events = []
  for (let t = 0; t < 6; t += 0.05) events.push(...d.update(0.05))
  assert.equal(d.state.marks[0], 2)
  assert.ok(events.some((e) => e.type === 'impact' && !e.blocked))
  assert.ok(d.state.ordo < 100)
})

test('Checkpoints resume at the start of the current order with that order’s Ordo', () => {
  const d = createDrill({ random: () => 0.5 })
  play(d, (d, st) => {
    perfect(d, st)
  })
  const mid = createDrill({ beat: 3, ordo: 80, marks: [3, 2, 1], random: () => 0.5 })
  mid.begin()
  mid.update(0.5)
  assert.deepEqual(mid.checkpoint(), { beat: 3, ordo: 80, marks: [3, 2, 1] })
  const s = fresh()
  park(s, mid.checkpoint())
  assert.deepEqual(s.legion.at, { beat: 3, ordo: 80, marks: [3, 2, 1] })
  assert.match(nextStep(s), /order 4 of 6, Pilum volley/)
  park(s, null)
  assert.equal(s.legion.at, undefined)
})

test('Save compatibility: old saves load untouched, the legion key round-trips and bad data is dropped', () => {
  const old = fresh()
  const loaded = restore(JSON.stringify(old))
  assert.deepEqual(loaded, old)
  assert.equal('legion' in loaded, false)
  const s = fresh()
  s.legion = { runs: 2, wins: 1, best: 14, at: { beat: 2, ordo: 77, marks: [3, 2] } }
  s.focus = 'legion'
  const back = restore(JSON.stringify(s))
  assert.deepEqual(back.legion, s.legion)
  assert.equal(back.focus, 'legion')
  // replaceSave keeps the key on the live object.
  const live = fresh()
  replaceSave(live, back)
  assert.deepEqual(live.legion, s.legion)
  // Malformed progress is cleaned or dropped without losing the save.
  for (const bad of [
    { runs: -1, wins: 'x', best: 99, at: { beat: 9, ordo: 0, marks: [] } },
    { at: { beat: 2, ordo: 50, marks: [3] } },
  ]) {
    const r = restore(JSON.stringify({ ...fresh(), legion: bad }))
    assert.notEqual(r.gold, undefined)
    assert.deepEqual(r.legion, { runs: 0, wins: 0, best: 0 })
  }
  const r = restore(JSON.stringify({ ...fresh(), legion: [1, 2] }))
  assert.equal('legion' in r, false)
  assert.equal(cleanLegion(null), undefined)
})

test('Rewards: XP, denarii and the phalerae once; the quest moves to Completed', () => {
  const s = fresh()
  s.focus = 'legion'
  assert.equal(trackedExtra(s)[0], 'The Muster Line')
  assert.ok(journal(s).active.some((q) => q.key === 'legion'))
  assert.match(listQuests(s, (t, a) => '<b data-act="' + a + '">' + t + '</b>').stories, /walk legion/)
  const loss = reward(s, { win: false, total: 6 })
  assert.deepEqual([loss.xp, loss.gold, loss.item], [12, 0, ''])
  const win = reward(s, { win: true, total: 15 })
  assert.deepEqual([win.xp, win.gold, win.item], [105, 25, 'phalerae'])
  assert.ok(s.kit.owned.includes('phalerae'))
  assert.equal(equipment.phalerae.slot, 'cape')
  assert.ok(validKit(s.kit))
  assert.equal(s.focus, undefined)
  assert.ok(journal(s).done.includes('The Muster Line'))
  const again = reward(s, { win: true, total: 18 })
  assert.deepEqual([again.gold, again.item], [4, ''])
  assert.equal(s.kit.owned.filter((k) => k === 'phalerae').length, 1)
  assert.deepEqual([s.legion.runs, s.legion.wins, s.legion.best], [3, 2, 18])
  assert.equal(s.xp.Brawling, 12 + 105 + 46)
  // The rewarded save still restores.
  assert.deepEqual(restore(JSON.stringify(s)).legion, s.legion)
})

test('Every legion fact is sourced in FACTS.md and every order has one', () => {
  const doc = readFileSync(new URL('../FACTS.md', import.meta.url), 'utf8')
  for (const [id, [line, source]] of Object.entries(legionFacts)) {
    assert.ok(doc.includes('| ' + id + ' | ' + line + ' | ' + source + ' |'), id)
    assert.ok(line.length <= 140, id)
  }
  for (const b of beats) assert.ok(b.facts.length && b.facts.every((f) => legionFacts[f]), b.id)
  assert.equal(century.files * century.ranks, 80)
})
