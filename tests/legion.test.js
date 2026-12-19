// The Muster Line (legion drill) rules - formations, the M2-W12 orders, scoring, guidance, save.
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
  help,
  nextHint,
  DRILL,
  cleanLegion,
  migrateAt,
  reward,
  park,
  firstTime,
  nextStep,
  legionFacts,
  award,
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
import { teachers, teach } from '../vows.js'
import { xpFor } from '../xp.js'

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

// A seeded random, so the fights are repeatable.
const seeded = (n = 7) => () => (n = (n * 16807) % 2147483647) / 2147483647
const vet = { accuracy: 24, defence: 20, hit: 7, max: 30 }
const novice = { accuracy: 16, defence: 12, hit: 4, max: 19 }
// A scripted player: plays every order the way the hints say (or not at all).
function play(d, policy, dt = 0.05) {
  const orders = []
  for (let i = 0; i < 40000 && d.state.phase !== 'end'; i++) {
    const st = d.state
    if (st.phase === 'brief') {
      for (const e of d.begin()) if (e.type === 'order') orders.push(e.la)
      continue
    }
    for (const e of d.update(dt)) if (e.type === 'order') orders.push(e.la)
    if (st.phase === 'live') policy(d, st)
  }
  return orders
}
// Follows nextHint(): the guidance layer must be enough to finish every order.
const byHint = (d, st) => {
  const h = nextHint(st)
  if (h.target === 'go') d.input('go')
  if (h.target === 'hold') d.input('hold', !st.stamina.tired && st.stamina.value > 6)
  if (h.target.startsWith('post:')) d.input('throw', { post: +h.target.slice(5), dx: 0.05, dy: -0.05 })
  if (h.target === 'shield' && st.bout.guard < st.t) d.input('shield')
  if (h.target === 'bash' || h.target === 'stab' || h.target === 'skip') d.input(h.target)
}

test('Five orders, each a skill: fall in, the run, pila, tortoise and push, the bout', () => {
  assert.deepEqual(
    beats.map((b) => b.id),
    ['form', 'march', 'pila', 'push', 'bout'],
  )
  assert.deepEqual(
    beats.map((b) => b.skill),
    ['', 'Athletics', 'Missile', 'Athletics', 'Brawling'],
  )
  assert.equal(maxMarks, 15)
  // Every order has a first-time card that says what to press.
  for (const b of beats) {
    assert.ok(help[b.id]?.lines.length >= 2, b.id)
    assert.ok(help[b.id].lines.every((l) => l.length <= 90), b.id)
    assert.ok(['go', 'hold', 'post:0', 'stab'].includes(help[b.id].first), b.id)
  }
})

test('Following the hints wins with high marks; the orders come in sequence', () => {
  const d = createDrill({ random: seeded(), strike, hero: vet, levels: { Athletics: 10, Missile: 5, Brawling: 20 } })
  const orders = play(d, byHint)
  assert.deepEqual(orders, [
    'Ad signa!',
    'Dirigite aciem!',
    'Pleno gradu!',
    'Consistite!',
    'Ad palum! Pila mittite!',
    'Testudinem facite!',
    'Testudinem solvite! Urgete!',
    'Satis! Consistite!',
    'Rudes capite! Ferite!',
    'Satis! Vicisti.',
  ])
  assert.equal(d.state.phase, 'end')
  assert.deepEqual(d.state.marks.slice(0, 4), [3, 3, 3, 3])
  assert.ok(d.state.marks[4] >= 2)
  assert.ok(d.state.result.win && d.state.result.total >= 14)
})

test('A novice following the hints wins too; nothing is timed to the beat', () => {
  for (let k = 1; k <= 5; k++) {
    const d = createDrill({ random: seeded(k), strike, hero: novice, levels: {} })
    play(d, byHint)
    assert.ok(d.state.result.win, 'seed ' + k)
    assert.ok(d.state.result.total >= 11, 'seed ' + k + ' ' + d.state.marks)
  }
  // Pressing late never costs anything in fall in; doing nothing at all still ends the order.
  const f = createDrill({ random: seeded() })
  f.begin()
  for (let t = 0; t < 8; t += 0.05) f.update(0.05)
  f.input('go')
  for (let t = 0; t < 5; t += 0.05) f.update(0.05)
  assert.deepEqual(f.state.marks, [3])
  const idle = createDrill({ random: seeded() })
  idle.begin()
  for (let t = 0; t < 20; t += 0.05) idle.update(0.05)
  assert.deepEqual(idle.state.marks, [2])
})

test('The run: holding Run spends stamina, walking gets it back, Athletics gives more of it', () => {
  const run = (A, policy) => {
    const d = createDrill({ beat: 1, levels: { Athletics: A } })
    d.begin()
    let low = Infinity,
      lag = 0
    for (let i = 0; i < 2000 && !d.state.marks.length; i++) {
      d.update(0.05)
      policy(d, d.state)
      low = Math.min(low, d.state.stamina.value)
      lag = Math.max(lag, d.state.lag)
    }
    return { mark: d.state.marks[0], low, lag, max: d.state.stamina.max }
  }
  const hold = run(1, (d) => d.input('hold', true))
  assert.equal(hold.low, 0, 'a flat-out sprint runs dry')
  assert.equal(hold.mark, 3)
  const walk = run(1, () => {})
  assert.equal(walk.mark, 1, 'walking the whole way is late')
  assert.ok(walk.lag > 15)
  assert.equal(run(30, () => {}).max, 100 + 3 * 29)
  // Stamina comes back when he lets go.
  const d = createDrill({ beat: 1 })
  d.begin()
  d.input('hold', true)
  for (let t = 0; t < 3; t += 0.05) d.update(0.05)
  const spent = d.state.stamina.value
  assert.ok(spent < 100)
  d.input('hold', false)
  for (let t = 0; t < 1; t += 0.05) d.update(0.05)
  assert.ok(d.state.stamina.value > spent)
  assert.match(nextHint(d.state).text, /Hold Run/)
})

test('Pila: aimed by tapping a post, scored by distance from its middle, Missile steadies the aim', () => {
  const throwAll = (M, dx) => {
    const d = createDrill({ beat: 2, random: seeded(3), levels: { Missile: M } })
    d.begin()
    const events = []
    for (let i = 0; i < DRILL.pila.count; i++) events.push(...d.input('throw', { post: i % 3, dx, dy: 0 }))
    for (let t = 0; t < 3 && !d.state.marks.length; t += 0.05) d.update(0.05)
    return { d, events }
  }
  const good = throwAll(20, 0)
  assert.equal(good.d.state.thrown, 4)
  assert.equal(good.d.state.marks[0], 3)
  assert.ok(good.events.every((e) => e.type !== 'throw' || e.q > 0))
  const wide = throwAll(1, 2)
  assert.ok(wide.events.some((e) => e.type === 'throw' && e.q === 0))
  assert.equal(wide.d.state.marks[0], 1, 'even a bad thrower finishes the order')
  assert.ok(wide.d.state.wrong >= 2)
  // Missile narrows the wobble: over many throws at the middle, Missile 30 scores better.
  const avg = (M) => {
    let sum = 0
    for (let k = 1; k < 40; k++) {
      const d = createDrill({ beat: 2, random: seeded(k), levels: { Missile: M } })
      d.begin()
      d.input('throw', { post: 2, dx: 0, dy: 0 })
      sum += Math.hypot(d.state.throws[0].dx, d.state.throws[0].dy)
    }
    return sum / 39
  }
  assert.ok(avg(30) < avg(1) * 0.5)
  // The hint points at the post with the fewest hits; Space/go throws at it.
  const d = createDrill({ beat: 2, random: () => 0.5 })
  d.begin()
  assert.equal(nextHint(d.state).target, 'post:0')
  d.input('go')
  assert.equal(nextHint(d.state).target, 'post:1')
})

test('Tortoise and push: hold the scutum through the arrows, then hold Push; letting go rests', () => {
  const d = createDrill({ beat: 3 })
  d.begin()
  d.input('hold', true)
  const events = []
  for (let t = 0; t < 5.5; t += 0.05) events.push(...d.update(0.05))
  assert.equal(events.filter((e) => e.type === 'impact' && e.blocked).length, 2)
  assert.ok(d.state.testudo > 0.9)
  for (let t = 0; t < 1; t += 0.05) d.update(0.05)
  assert.ok(d.state.push > 0, 'pushing')
  assert.match(nextHint(d.state).text, /Push|breath/)
  d.input('hold', false)
  const p = d.state.push
  for (let t = 0; t < 1; t += 0.05) d.update(0.05)
  assert.ok(d.state.push < p, 'they push back while he rests')
  d.input('hold', true)
  for (let t = 0; t < 30 && !d.state.marks.length; t += 0.05) d.update(0.05)
  assert.equal(d.state.marks[0], 3)
  // Dropping the shield under the arrows costs a mark, never the order.
  const open = createDrill({ beat: 3 })
  open.begin()
  for (let t = 0; t < 6; t += 0.05) open.update(0.05)
  open.input('hold', true)
  for (let t = 0; t < 40 && !open.state.marks.length; t += 0.05) open.update(0.05)
  assert.equal(open.state.marks[0], 2)
})

test('The bout: brawl rules on the fight tick, a telegraphed swing to shield, a bash when he is open', () => {
  const d = createDrill({ beat: 4, random: seeded(5), strike, hero: novice })
  d.begin()
  let cue = null
  const events = []
  for (let i = 0; i < 4000 && !d.state.marks.length; i++) {
    const ev = d.update(0.05)
    events.push(...ev)
    const st = d.state
    if (st.bout?.heavy && !cue) {
      cue = st.t
      assert.equal(nextHint(st).target, 'shield')
      // A slow reaction is fine: anywhere inside the wind-up.
      for (let t = 0; t < DRILL.bout.wind * 0.8; t += 0.05) events.push(...d.update(0.05))
      d.input('shield')
    }
    if (st.bout?.open) {
      assert.equal(nextHint(st).target, 'bash')
      events.push(...d.input('bash'))
    } else if (st.bout && !st.bout.heavy) d.input('stab')
  }
  assert.ok(events.some((e) => e.type === 'block'), 'the big swing was blocked')
  assert.ok(events.some((e) => e.type === 'bash'))
  assert.ok(events.some((e) => e.type === 'yield'))
  assert.ok(d.state.marks[0] >= 2)
  // Standing still loses; after two falls the bout can be skipped (one mark).
  const lazy = createDrill({ beat: 4, random: seeded(2), strike, hero: { accuracy: 8, defence: 6, hit: 2, max: 12 } })
  lazy.begin()
  for (let i = 0; i < 6000 && !lazy.state.canSkip; i++) lazy.update(0.05)
  assert.ok(lazy.state.canSkip && lazy.state.tries >= 2)
  assert.equal(nextHint(lazy.state).target === 'skip' || !lazy.state.bout.over, true)
  for (let i = 0; i < 200 && !lazy.state.bout.over; i++) lazy.update(0.05)
  lazy.input('skip')
  assert.deepEqual(lazy.state.marks, [1])
})

test('Checkpoints resume at the start of the current order', () => {
  const mid = createDrill({ beat: 3, marks: [3, 2, 1], random: () => 0.5 })
  mid.begin()
  mid.update(0.5)
  assert.deepEqual(mid.checkpoint(), { beat: 3, marks: [3, 2, 1] })
  const s = fresh()
  park(s, mid.checkpoint())
  assert.deepEqual(s.legion.at, { v: 2, beat: 3, marks: [3, 2, 1] })
  assert.match(nextStep(s), /order 4 of 5, Tortoise and push/)
  park(s, null)
  assert.equal(s.legion.at, undefined)
})

test('Round 13 saves: a run in progress maps onto the new orders; a past win keeps the Vow to Mars open', () => {
  // Old order ids: form, advance, testudo, pila, gladius, relief.
  assert.deepEqual(migrateAt({ beat: 1, ordo: 90, marks: [3] }), { v: 2, beat: 1, marks: [3] })
  assert.deepEqual(migrateAt({ beat: 2, ordo: 64, marks: [3, 2] }), { v: 2, beat: 2, marks: [3, 2] })
  assert.deepEqual(migrateAt({ beat: 3, ordo: 64, marks: [3, 2, 1] }), { v: 2, beat: 2, marks: [3, 2] })
  assert.deepEqual(migrateAt({ beat: 5, ordo: 50, marks: [3, 2, 1, 0, 3] }), { v: 2, beat: 4, marks: [3, 2, 0, 1] })
  assert.equal(migrateAt({ beat: 2, ordo: 0, marks: [3, 2] }), undefined)
  // The M1 veteran fixture: won once before M2, mid-drill again at the old testudo.
  const vetSave = JSON.parse(readFileSync(new URL('./fixtures/v3-m1-veteran.json', import.meta.url), 'utf8'))
  const r = restore(JSON.stringify(vetSave))
  assert.deepEqual(r.legion, { runs: 1, wins: 1, best: 0, at: { v: 2, beat: 2, marks: [3, 2] } })
  assert.ok(r.unlocks.includes('vow-mars'))
  assert.match(nextStep(r), /order 3 of 5, Pila at the posts/)
  // Best marks from the old 18-mark drill are capped to the new 15.
  assert.equal(cleanLegion({ runs: 3, wins: 2, best: 18 }).best, 15)
})

test('Save compatibility: old saves load untouched, the legion key round-trips and bad data is dropped', () => {
  const old = fresh()
  const loaded = restore(JSON.stringify(old))
  assert.deepEqual(loaded, old)
  assert.equal('legion' in loaded, false)
  const s = fresh()
  s.legion = { runs: 2, wins: 1, best: 14, paid: true, seen: ['form', 'march'], at: { v: 2, beat: 2, marks: [3, 2] } }
  s.focus = 'legion'
  const back = restore(JSON.stringify(s))
  assert.deepEqual(back.legion, s.legion)
  assert.equal(back.focus, 'legion')
  const live = fresh()
  replaceSave(live, back)
  assert.deepEqual(live.legion, s.legion)
  for (const bad of [
    { runs: -1, wins: 'x', best: -2, at: { beat: 9, ordo: 0, marks: [] }, seen: 'all', paid: 1 },
    { at: { beat: 2, ordo: 50, marks: [3] } },
    { at: { v: 2, beat: 7, marks: [3, 3, 3, 3, 3, 3, 3] } },
  ]) {
    const r = restore(JSON.stringify({ ...fresh(), legion: bad }))
    assert.notEqual(r.gold, undefined)
    assert.deepEqual(r.legion, { runs: 0, wins: 0, best: 0 })
  }
  assert.deepEqual(cleanLegion({ seen: ['form', 'nope', 'form'] }).seen, ['form'])
  const r = restore(JSON.stringify({ ...fresh(), legion: [1, 2] }))
  assert.equal('legion' in r, false)
  assert.equal(cleanLegion(null), undefined)
  // The first-time card shows once per order.
  const f = fresh()
  assert.equal(firstTime(f, 'pila'), true)
  assert.equal(firstTime(f, 'pila'), false)
  assert.deepEqual(f.legion.seen, ['pila'])
})

test('Rewards: the M2 quest award once (Brawling 1,500, Missile 500, Athletics 500), the phalerae, then Mars at the Ara Martis', () => {
  const s = fresh()
  s.focus = 'legion'
  assert.equal(trackedExtra(s)[0], 'The Muster Line')
  assert.ok(journal(s).active.some((q) => q.key === 'legion'))
  assert.match(listQuests(s, (t, a) => '<b data-act="' + a + '">' + t + '</b>').stories, /walk legion/)
  const before = { ...s.xp, gold: s.gold, dignitas: s.dignitas || 0 }
  const loss = reward(s, { win: false, total: 6 })
  assert.deepEqual([loss.xp, loss.gold, loss.item, loss.quest], [12, 0, '', false])
  const win = reward(s, { win: true, total: 15 })
  assert.deepEqual([win.xp, win.gold, win.item, win.quest, win.unlocked], [180, 60, 'phalerae', true, true])
  assert.equal(s.xp.Brawling - before.Brawling, 12 + 180 + award.xp.Brawling)
  assert.equal(s.xp.Missile - (before.Missile || 0), 500)
  assert.equal(s.xp.Athletics - (before.Athletics || 0), 500)
  assert.equal(s.gold - before.gold, 60)
  assert.equal((s.dignitas || 0) - before.dignitas, 2)
  assert.ok(s.kit.owned.includes('phalerae'))
  assert.equal(equipment.phalerae.slot, 'cape')
  assert.ok(validKit(s.kit))
  assert.equal(s.focus, undefined)
  assert.ok(journal(s).done.includes('The Muster Line'))
  const again = reward(s, { win: true, total: 12 })
  assert.deepEqual([again.xp, again.gold, again.item, again.quest], [46, 4, '', false])
  assert.equal(s.kit.owned.filter((k) => k === 'phalerae').length, 1)
  assert.deepEqual([s.legion.runs, s.legion.wins, s.legion.best, s.legion.paid], [3, 2, 15, true])
  assert.deepEqual(restore(JSON.stringify(s)).legion, s.legion)
  // The Ara Martis now teaches the Vow to Mars (Pietas 10).
  const ara = teachers.find((t) => t.id === 'ara-martis')
  s.unlocks.push('pietas')
  s.xp.Pietas = xpFor(10)
  assert.match(teach(s, ara), /Vow to Mars learned/)
  // A pre-M2 winner is paid the quest award on his next win.
  const old = restore(JSON.stringify({ ...fresh(), legion: { runs: 1, wins: 1, best: 12 } }))
  const next = reward(old, { win: true, total: 9 })
  assert.equal(next.quest, true)
  assert.equal(next.first, false)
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
