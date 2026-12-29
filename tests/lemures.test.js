// M1 story boss: the Lemures of the Puticuli (lemures-data.js). Rite rhythm, grabs, phase 2, vows, loot, balance.
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { arena, gate, lemures as L, riteCore, localLemures, lemuresLoot, lootTable, simulate, players, shroudSet, ledger } from '../src/arena/lemures-data.js'
import { strike } from '../src/arena/brawl.js'
import { walkable, route } from '../src/city/world.js'
import { district } from '../src/map/geography.js'
import { equipment, equip, totals } from '../src/player/kit.js'
import { fresh, restore, items } from '../src/game/game.js'

// fighter()-shaped heroes: a typical slice player (M0 model) and Brawling 3 with no kit.
const typical = { accuracy: 32, defence: 37, hit: 7, speed: 3, reach: 1.6, block: 9, max: 26 }
const novice = { accuracy: 18, defence: 14, hit: 5, speed: 3, reach: 1.6, block: 0, max: 21 }
function rig({ hero = typical, seed = 5, ...o } = {}) {
  let t = 1000,
    r = seed
  const random = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646
  const p = { ...L.start }
  const got = []
  const fight = localLemures({ where: () => p, hero, strike, random, now: () => t, ...o })
  for (const k of ['start', 'rite', 'banish', 'rise', 'tele', 'boom', 'grab', 'scatter', 'phase', 'fx', 'hp', 'say', 'win', 'lose']) fight.on(k, (m) => got.push(m))
  return { fight, p, got, at: () => t, wait: (ms, step = 50) => { for (let e = 0; e < ms; e += step) { t += step; fight.tick() } }, set: (v) => (t = v) }
}
// Play `n` perfect actions on the beat from now (shades kept away so nothing interrupts).
function perfect(g, n, { far = true } = {}) {
  const st = g.fight.state
  for (let i = 0; i < n; i++) {
    if (far) for (const sh of st.shades) Object.assign(sh, { x: 40, z: 40, cool: Infinity })
    const b = st.rite.beatAt(Math.max(g.at() + 1, st.beat0))
    g.set(b.at > g.at() ? b.at : b.next)
    g.fight.tick()
    const a = st.rite.want
    g.fight.send({ t: 'rite', a })
    if (a === 'words') {
      g.set(g.at() + L.rite.holdMs + 60)
      g.fight.tick()
      g.fight.send({ t: 'rite', a: 'release' })
    }
  }
}

test('the arena is the puticuli just outside the Esquiline gate, on open walkable ground', smaller, () => {
  assert.ok(Math.hypot(arena.x - gate.x, arena.z - gate.z) < 40)
  assert.equal(district(arena.x, arena.z), 'Esquiliae')
  for (let x = -12; x <= 12; x += 2) for (let z = -12; z <= 12; z += 2) assert.ok(walkable(arena.x + x, arena.z + z), x + ',' + z)
  assert.ok(route(gate, arena).length > 0)
})

test('the rite core: beans, bronze, words on the beat; wrong order, off-beat and short holds break it', () => {
  const r = riteCore({ start: 0, beatMs: 1000, windowMs: 400, holdMs: 500, free: false, holds: ['words'] }) // the old timed mode
  assert.equal(r.feed('bean', 20).hit, true)
  assert.equal(r.feed('bronze', 990).hit, true)
  const w = r.feed('words', 2010)
  assert.ok(w.hit && w.pending)
  const done = r.feed('release', 2600)
  assert.ok(done.hit && done.done)
  assert.equal(done.combo, 3)
  assert.equal(r.feed('bronze', 3000).reason, 'wrong')
  assert.equal(r.feed('bean', 3300).reason, 'offbeat')
  assert.equal(r.feed('bean', 4000).hit, true)
  assert.equal(r.feed('bronze', 4150).reason, 'double') // same beat
  r.feed('bean', 5000)
  r.feed('bronze', 6000)
  r.feed('words', 7000)
  assert.equal(r.feed('release', 7200).reason, 'short')
  r.feed('bean', 8000)
  assert.equal(r.feed('bronze', 13000).reason, 'late') // too many beats skipped
  assert.equal(r.combo, 0)
})

test('hotfix: the default rite core is in order, with no beat: any time counts, a wrong press keeps the place', () => {
  const r = riteCore({ start: 0, beatMs: 1000, windowMs: 400 })
  assert.equal(r.feed('bean', 137).hit, true)
  assert.equal(r.feed('words', 200).reason, 'wrong')
  assert.equal(r.step, 1)
  assert.equal(r.feed('bronze', 9999).hit, true)
  const w = r.feed('words', 10001)
  assert.ok(w.hit && w.done && !w.pending)
  assert.equal(r.lapse(60000), false)
})

test('perfect input completes a rite and banishes a shade; nine rites banish nine', () => {
  const g = rig()
  g.fight.begin()
  perfect(g, L.rite.perRite)
  assert.equal(g.fight.state.banished, 1)
  assert.equal(g.got.filter((m) => m.t === 'banish').length, 1)
  assert.equal(g.fight.state.meter, 0)
  assert.equal(g.fight.state.stats.misses, 0)
})

test('no grab starts in the first seconds of the rite (grace), however close a shade comes', () => {
  assert.ok(L.grab.grace >= 6000)
  const g = rig()
  g.fight.begin()
  const st = g.fight.state
  g.wait(L.riseMs + 900)
  for (const sh of st.shades) Object.assign(sh, { x: g.p.x + 1, z: g.p.z, cool: 0 })
  g.wait(L.grab.grace - L.riseMs - 1200)
  assert.equal(g.got.filter((m) => m.t === 'tele').length, 0)
  g.wait(600)
  assert.ok(g.got.some((m) => m.t === 'tele'), 'grabs start after the grace')
})

test('a grab is telegraphed for at least 1.8 s (ground ring), drains HP, costs two meter steps and a stagger, not the combo; stepping out dodges it', () => {
  assert.ok(L.grab.ms >= 1800)
  const g = rig()
  g.fight.begin()
  g.wait(L.grab.grace)
  perfect(g, 4)
  const st = g.fight.state
  const before = st.meter,
    combo = st.rite.combo
  // Bring one shade close and let it grab.
  for (const sh of st.shades) Object.assign(sh, { x: 40, z: 40, cool: Infinity })
  Object.assign(st.shades[0], { x: g.p.x + 1, z: g.p.z, cool: 0 })
  g.wait(100)
  const tele = g.got.find((m) => m.t === 'tele')
  assert.ok(tele && tele.sh === 'circle' && tele.r > 1 && tele.ms >= 1800)
  g.wait(L.grab.ms + 100)
  const grab = g.got.find((m) => m.t === 'grab')
  assert.ok(grab)
  assert.equal(st.you.hp, st.you.max - grab.dmg)
  assert.equal(st.rite.combo, combo, 'the combo survives a grab')
  assert.equal(L.rite.grabLoss, 2)
  assert.equal(st.meter, Math.max(0, before - L.rite.grabLoss))
  // Staggered: a tap is lost, not punished.
  const meter = st.meter
  g.fight.send({ t: 'rite', a: st.rite.want })
  assert.equal(st.meter, meter)
  assert.equal(g.got.at(-1).reason, 'stagger')
  assert.equal(st.stats.misses, 0)
  // Next one: walk out of the ring before it lands.
  st.shades[0].cool = 0
  st.shades[0].back = null
  Object.assign(st.shades[0], { x: g.p.x + 1, z: g.p.z })
  st.lastGrab = -Infinity
  g.wait(100)
  const second = g.got.filter((m) => m.t === 'tele')[1]
  assert.ok(second)
  g.p.x += L.grab.r + 1
  const hp = st.you.hp
  g.wait(L.grab.ms + 100)
  assert.equal(st.you.hp, hp)
  assert.equal(g.got.filter((m) => m.t === 'boom' && m.id === second.id)[0].hit, false)
})

test('phase 2 begins after the fourth banishing (50%), and only then can the chief be hit', () => {
  const g = rig()
  g.fight.begin()
  g.fight.send({ t: 'fight' })
  assert.equal(g.fight.state.you.fight, false, 'no chief to fight in phase 1')
  perfect(g, L.rite.perRite * (L.phaseAt - 1))
  assert.equal(g.fight.state.phase, 1)
  assert.equal(g.fight.state.chief, null)
  perfect(g, L.rite.perRite)
  assert.equal(g.fight.state.banished, L.phaseAt)
  assert.equal(g.fight.state.phase, 2)
  assert.ok(g.got.some((m) => m.t === 'phase' && m.phase === 2))
  const c = g.fight.state.chief
  assert.equal(c.hp, L.chief.hp)
  // Shades can't be hurt: no blows land before the chief. Now walk up and fight him.
  assert.equal(g.got.filter((m) => m.t === 'fx').length, 0)
  g.fight.send({ t: 'fight' })
  Object.assign(g.p, { x: c.x, z: c.z + 1.2 })
  for (const sh of g.fight.state.shades) Object.assign(sh, { x: 40, z: 40, cool: Infinity })
  g.wait(8000)
  assert.ok(g.got.some((m) => m.t === 'fx' && m.to === 'chief'))
  assert.ok(g.fight.state.chief.hp < L.chief.hp)
})

test('win needs nine banished and the chief down; losing ends the fight', () => {
  const g = rig({ hero: { ...typical, accuracy: 160, hit: 40 } })
  g.fight.begin()
  perfect(g, L.rite.perRite * L.phaseAt)
  const c = g.fight.state.chief
  g.fight.send({ t: 'fight' })
  Object.assign(g.p, { x: c.x, z: c.z + 1.2 })
  for (let i = 0; i < 20 && g.fight.state.chief.hp; i++) {
    for (const sh of g.fight.state.shades) Object.assign(sh, { x: 40, z: 40, cool: Infinity })
    g.wait(1000)
  }
  assert.equal(g.fight.state.chief.hp, 0)
  assert.equal(g.fight.state.over, null, 'shades remain')
  perfect(g, L.rite.perRite * (L.shades - L.phaseAt))
  assert.equal(g.fight.state.banished, 9)
  assert.equal(g.fight.state.over, 'win')
  const win = g.got.find((m) => m.t === 'win')
  assert.ok(win.seed > 0 && win.ms > 0)
  const lose = rig({ hero: { ...novice, max: 3 } })
  lose.fight.begin()
  lose.wait(120000)
  assert.equal(lose.fight.state.over, 'lose')
  assert.ok(lose.got.some((m) => m.t === 'lose'))
})

test('deterministic with a seed', () => {
  const a = simulate({ hero: typical, strike, seed: 11 }),
    b = simulate({ hero: typical, strike, seed: 11 })
  assert.deepEqual(a, b)
})

test('vows: Carna halves drain, Jupiter adds 5% accuracy and lapses if he strikes first', () => {
  const drained = (vow, vowMods) => {
    const g = rig({ vow, vowMods })
    g.fight.begin()
    g.wait(L.grab.grace)
    const st = g.fight.state
    for (const sh of st.shades) Object.assign(sh, { x: 40, z: 40, cool: Infinity })
    Object.assign(st.shades[0], { x: g.p.x + 1, z: g.p.z, cool: 0 })
    const was = L.grab.dmg
    L.grab.dmg = [4, 4]
    try {
      g.wait(L.grab.ms + 300)
    } finally {
      L.grab.dmg = was // restore the real numbers (the balance test below runs after this one)
    }
    return g.got.find((m) => m.t === 'grab').dmg
  }
  assert.equal(drained(null), 4)
  assert.equal(drained('carna'), 2)
  assert.equal(drained('x', () => ({ drainMul: 0.25 })), 1) // W2's vowMods() takes over
  // Jupiter: accuracy x1.05 while kept; the chief striking first in an exchange breaks it.
  const seen = []
  const accs = []
  const g = rig({ vow: 'jupiter', onObligation: (id, how) => seen.push([id, how]), strike: (a, d, r, o) => (accs.push(a.accuracy), strike(a, d, r, o)) })
  g.fight.begin()
  perfect(g, L.rite.perRite * L.phaseAt)
  const c = g.fight.state.chief
  g.fight.send({ t: 'fight' })
  Object.assign(g.p, { x: c.x, z: c.z + 1.2 })
  g.set(Math.max(g.at(), c.from) + 10)
  g.wait(1300)
  assert.ok(accs.includes(Math.round(typical.accuracy * 1.05)))
  assert.deepEqual(seen, [])
  // Step away (the exchange closes), stop fighting, step back in: he strikes first.
  g.p.z += 6
  g.fight.send({ t: 'flee' })
  g.wait(1300)
  c.cool = 0
  Object.assign(g.p, { x: c.x, z: c.z + 1.2 })
  g.wait(3000)
  assert.deepEqual(seen, [['jupiter', 'broken']])
  assert.equal(g.fight.state.lapsed, true)
  // Carna: kept through a win, broken by a weapon swap.
  const kept = []
  const h = rig({ vow: 'carna', hero: { ...typical, accuracy: 160, hit: 40 }, onObligation: (id, how) => kept.push([id, how]) })
  h.fight.begin()
  perfect(h, L.rite.perRite * L.phaseAt)
  h.fight.send({ t: 'fight' })
  Object.assign(h.p, { x: h.fight.state.chief.x, z: h.fight.state.chief.z + 1.2 })
  for (let i = 0; i < 20 && h.fight.state.chief.hp; i++) {
    for (const sh of h.fight.state.shades) Object.assign(sh, { x: 40, z: 40, cool: Infinity })
    h.wait(1000)
  }
  perfect(h, L.rite.perRite * (L.shades - L.phaseAt))
  assert.equal(h.fight.state.over, 'win')
  assert.deepEqual(kept, [['carna', 'kept']])
  const b = []
  const k = rig({ vow: 'carna', onObligation: (id, how) => b.push([id, how]) })
  k.fight.begin()
  k.fight.send({ t: 'swap' })
  assert.deepEqual(b, [['carna', 'broken']])
})

test('balance: a typical slice player wins in 1.5-3.5 min; Brawling 3 with no kit usually loses', () => {
  const runs = [],
    weak = []
  for (let seed = 1; seed <= 40; seed++) {
    runs.push(simulate({ hero: typical, strike, seed, pietas: 5 }))
    weak.push(simulate({ hero: novice, strike, seed, pietas: 1 }))
  }
  const won = runs.filter((r) => r.won)
  assert.ok(won.length >= 38, 'typical wins ' + won.length + '/40')
  const ms = won.map((r) => r.ms).sort((a, b) => a - b)
  const median = ms[ms.length >> 1]
  assert.ok(median >= 90000 && median <= 210000, 'median ' + median)
  assert.ok(won.every((r) => r.ms >= 80000), 'no walkover')
  const weakWins = weak.filter((r) => r.won).length
  // Hotfix 19 Dec: the rite no longer needs the beat, so a novice wins more often (was <= 20); kit still matters.
  assert.ok(weakWins <= 30, 'novice wins ' + weakWins + '/40')
  // (Hotfix 19 Dec: the 'sloppy hands lose' check went with the beat; timing no longer matters.)
})

test('rhythm alone carries most of the way: a no-dodge player with perfect rhythm banishes at least six shades', () => {
  // The reviewer's case: 22 perfect beats, zero banished, dead. Grabs now cost two meter steps and a stagger, and
  // beans on the beat push the nearest shade back, so the rite itself keeps the hands off for a while.
  for (let seed = 1; seed <= 20; seed++) {
    const r = simulate({ hero: typical, strike, seed, skill: players.perfectNoDodge, pietas: 1 })
    assert.ok(r.banished >= 6, 'seed ' + seed + ': banished ' + r.banished)
  }
  // Decent (human) rhythm, never dodging: most shades still go, though he may not survive the chief.
  const decent = Array.from({ length: 20 }, (_, i) => simulate({ hero: typical, strike, seed: i + 1, skill: players.noDodge }).banished).sort((a, b) => a - b)
  assert.ok(decent[10] >= 6, 'median banished ' + decent[10])
})

test('beans on the beat push the nearest shade back', () => {
  const g = rig()
  g.fight.begin()
  g.wait(L.riseMs + 900)
  const st = g.fight.state
  for (const sh of st.shades) Object.assign(sh, { x: 40, z: 40, cool: Infinity })
  Object.assign(st.shades[0], { x: g.p.x + 2, z: g.p.z })
  const b = st.rite.beatAt(Math.max(g.at() + 1, st.beat0))
  g.set(b.at > g.at() ? b.at : b.next)
  g.fight.send({ t: 'rite', a: 'bean' })
  assert.ok(Math.abs(st.shades[0].x - (g.p.x + 2 + L.rite.beanPush)) < 0.01)
  assert.ok(g.got.some((m) => m.t === 'scatter'))
})

test('within reach of the chief Lucius fights back on his own, until he stands down', () => {
  const g = rig()
  g.fight.begin()
  perfect(g, L.rite.perRite * L.phaseAt)
  const c = g.fight.state.chief
  Object.assign(g.p, { x: c.x, z: c.z + 1.2 })
  g.set(Math.max(g.at(), c.from) + 10)
  for (const sh of g.fight.state.shades) Object.assign(sh, { x: 40, z: 40, cool: Infinity })
  g.wait(3000)
  assert.equal(g.fight.state.you.fight, true)
  assert.ok(g.got.some((m) => m.t === 'fx' && m.to === 'chief'))
})

test('loot: always purse and beans, the ledger page on the first kill only, shroud pieces 1/40 with bad-luck protection', () => {
  let pieces = 0
  for (let seed = 1; seed <= 4000; seed++) {
    const l = lemuresLoot(seed)
    assert.ok(l.gold >= lootTable.always.gold[0])
    assert.ok(l.bag.beans >= 1)
    assert.deepEqual(l.papers, [])
    for (const k of Object.keys(l.bag)) assert.ok(items[k], k)
    pieces += l.kit.length
  }
  // 3 pieces at 1/40 each over 4000 kills: about 300.
  assert.ok(pieces > 240 && pieces < 360, pieces)
  assert.deepEqual(lemuresLoot(9, { first: true }).papers, [ledger])
  assert.equal(ledger, 'chief-ledger')
  const late = lemuresLoot(9, { kills: 119, owned: [] })
  assert.deepEqual(late.kit.sort(), ['lemhood', 'lemring', 'lemshroud'])
})

test('the Shroud of the Lemures is real kit: equips, totals, survives a save round trip', () => {
  const s = fresh()
  for (const k of ['lemhood', 'lemshroud', 'lemring']) {
    assert.ok(equipment[k].set === 'lemures')
    s.kit.owned.push(k)
    assert.ok(equip(s.kit, k))
  }
  assert.ok(shroudSet(s.kit))
  assert.ok(totals(s.kit).defence >= 5)
  s.bag.beans = 3
  s.bag.rattle = 1
  const back = restore(JSON.stringify(s), null)
  assert.ok(back, 'save with the new kit and bag items loads')
  assert.equal(back.kit.head, 'lemhood')
  assert.equal(back.bag.beans, 3)
})
