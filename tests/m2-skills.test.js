// M2 (W3): Athletics (stamina, courses, shortcuts) and Pietas (crossroads offerings, rites,
// vows complete: arena shrines, obligations, lapse, amends, Favour, protection in each fight).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fresh, restore, replaceSave } from '../game.js'
import { xpFor } from '../xp.js'
import { unlock } from '../gates.js'
import { cleanV3, v3Keys } from '../save-v3.js'
import { walkable, route } from '../world.js'
import { journey } from '../roads.js'
import { TUNE } from '../tuning.js'
import * as ST from '../stamina.js'
import * as SC from '../shortcuts.js'
import * as C from '../courses.js'
import * as P from '../pietas.js'
import * as V from '../vows.js'
import { tick as brawlTick } from '../brawl.js'
import { localCacus, moveKinds, arena as cacusArena, cacus } from '../boss-data.js'
import { localLemures } from '../lemures-data.js'

const load = (s) => restore(JSON.stringify(s), null)
const len = (a, pts) => pts.reduce((d, q, i) => d + Math.hypot(q.x - (i ? pts[i - 1] : a).x, q.z - (i ? pts[i - 1] : a).z), 0)
const at = (lv) => xpFor(lv)
function player({ athletics = 1, pietas = 1, quests = {} } = {}) {
  const s = fresh()
  s.xp.Athletics = at(athletics)
  s.xp.Pietas = at(pietas)
  s.quests = quests
  return s
}

test('stamina: running drains, walking and standing regenerate, level raises max and regen', () => {
  const st = ST.createStamina(1)
  assert.equal(st.max, TUNE.stamina.base)
  ST.stepStamina(st, { dt: 10, lv: 1, running: true, moving: true })
  assert.equal(st.value, TUNE.stamina.base - 10 * TUNE.stamina.drain)
  assert.equal(ST.pace(st), 1)
  // Run dry: tired, a jog, never stopped.
  for (let i = 0; i < 100; i++) ST.stepStamina(st, { dt: 1, lv: 1, running: true, moving: true })
  assert.equal(st.value, 0)
  assert.equal(st.tired, true)
  assert.equal(ST.pace(st), TUNE.stamina.tiredPace)
  assert.ok(ST.pace(st) > 0.48, 'a tired jog is still faster than walking')
  assert.equal(ST.runningNow(st, true), false, 'a tired jog earns no Athletics XP')
  // Tired: wanting to run regenerates at the walking rate until past tiredBelow.
  ST.stepStamina(st, { dt: 1, lv: 1, running: true, moving: true })
  assert.equal(st.value, TUNE.stamina.regenWalk)
  while (st.tired) ST.stepStamina(st, { dt: 0.5, lv: 1, running: false, moving: false })
  assert.ok(st.value >= TUNE.stamina.tiredBelow * st.max)
  // Level: higher max and faster regeneration.
  assert.ok(ST.maxStamina(30) > ST.maxStamina(1))
  assert.ok(ST.regen(30, true) > ST.regen(1, true))
  assert.ok(ST.regen(1, false) > ST.regen(1, true), 'standing regenerates faster than walking')
  // Dodges cost a fixed amount; with too little left he still dodges, and is tired.
  const d = ST.createStamina(1)
  assert.equal(ST.dodge(d), true)
  assert.equal(d.value, d.max - TUNE.stamina.dodge)
  d.value = 3
  assert.equal(ST.dodge(d), false)
  assert.equal(d.tired, true)
})

test('shortcuts: the seven in-city shortcuts of spec §11.5 with their requirements', () => {
  const want = { 'velabrum-gap': 10, 'subura-roofs-west': 15, 'julia-scaffold': 18, 'tiber-swim': 20, 'aventine-stair': 22, 'tarpeian-descent': 25, 'subura-roofs-east': 30 }
  assert.deepEqual(Object.fromEntries(SC.shortcuts.map((c) => [c.id, c.athletics])), want)
  assert.deepEqual(SC.byId('tarpeian-descent').quests, ['open-door'])
  for (const c of SC.shortcuts) {
    assert.ok(c.text && c.name && c.saves && SC.lift(c.kind, 0.5) !== undefined, c.id)
    const [a, b] = SC.ends(c)
    assert.ok(walkable(a.x, a.z) && walkable(b.x, b.z), c.id + ' ends are walkable')
    // Each saves a real detour: the walk is clearly longer than the line.
    const walk = route(a, b)
    assert.ok(walk, c.id + ' ends are joined by a walk')
    const saved = len(a, walk) - SC.length(c.line)
    assert.ok(saved > 20, c.id + ' saves ' + Math.round(saved) + ' m')
    assert.ok(SC.seconds(c) > 0.5 && SC.seconds(c) < 40, c.id + ' takes ' + SC.seconds(c).toFixed(1) + ' s')
  }
})

test('shortcuts: gating by Athletics level and quests', () => {
  const gap = SC.byId('velabrum-gap'),
    rope = SC.byId('tarpeian-descent')
  let s = player({ athletics: 9 })
  assert.equal(SC.open(s, gap), false)
  assert.deepEqual(SC.missing(s, gap).map((m) => m.text), ['Athletics 10'])
  s = player({ athletics: 10 })
  assert.equal(SC.open(s, gap), true)
  s = player({ athletics: 30 })
  assert.equal(SC.open(s, rope), false, 'the Tarpeian descent also needs The Open Door')
  assert.deepEqual(SC.missing(s, rope).map((m) => m.kind), ['quest'])
  s = player({ athletics: 25, quests: { 'open-door': { at: 4, done: true } } })
  assert.equal(SC.open(s, rope), true)
  assert.equal(SC.requirement(rope), 'Athletics 25 + Ink and Wax 3: The Open Door')
  // At either end.
  const [a, b] = SC.ends(gap)
  assert.deepEqual(SC.at({ x: a.x + 1, z: a.z }), { c: gap, from: 0 })
  assert.deepEqual(SC.at({ x: b.x, z: b.z - 2 }), { c: gap, from: 1 })
  assert.equal(SC.at({ x: 0, z: 0 }), null)
})

test('shortcuts: the walk planner takes an open shortcut when it saves the walk, never a locked one', () => {
  const walk = (a, d) => journey(a, d, 0.39)
  // Circus to the Aventine fire pit: a long way round the cliff, or 86 m up the stair.
  const from = { x: -98, z: 274 },
    to = { x: -185, z: 300 }
  assert.equal(SC.plan(player({ athletics: 21 }), from, to, walk), null, 'locked: walk')
  const r = SC.plan(player({ athletics: 22 }), from, to, walk)
  assert.ok(r, 'open: the stair')
  assert.equal(r.id, 'aventine-stair')
  assert.ok(r.saved > 150, 'saves ' + r.saved + ' m')
  const v = r.path.find((q) => q.via)
  assert.equal(v.via, 'aventine-stair')
  assert.equal(r.path.filter((q) => q.via).length, 1)
  // Everything before the via point is walkable ground; the via point is the far end.
  for (const q of r.path.slice(0, r.path.indexOf(v))) assert.ok(walkable(Math.round(q.x), Math.round(q.z)))
  assert.deepEqual({ x: v.x, z: v.z }, SC.ends(SC.byId('aventine-stair'))[1])
  // The other way round uses it from the far end.
  const back = SC.plan(player({ athletics: 22 }), to, from, walk)
  assert.equal(back.path.find((q) => q.via).from, 1)
  // Short walks never bother.
  assert.equal(SC.plan(player({ athletics: 60, quests: { 'open-door': { at: 1, done: true } } }), { x: 0, z: 3 }, { x: 10, z: 8 }, walk), null)
  // `only` forces one (the map pin): the swim, both ways.
  const swim = SC.plan(player({ athletics: 20 }), { x: -455, z: 20 }, { x: -460, z: 94 }, walk, { only: 'tiber-swim' })
  assert.equal(swim.path.at(-1).via ?? swim.path.find((q) => q.via).via, 'tiber-swim')
  // Animation helpers.
  assert.equal(SC.lift('swim', 0.5) < 0, true)
  assert.equal(SC.lift('roofs', 0.5) > 5, true)
  assert.equal(SC.lift('stair', 0.5), 0)
  const line = [{ x: 0, z: 0 }, { x: 10, z: 0 }, { x: 10, z: 10 }]
  assert.deepEqual(SC.along(line, 0.5), { x: 10, z: 0 })
  assert.deepEqual(SC.along(line, 1), { x: 10, z: 10 })
})

test('courses: the Circus lap and the Campus course, timed, XP by time, best kept', () => {
  for (const c of Object.values(C.courses)) {
    assert.ok(walkable(c.start.x, c.start.z), c.id + ' start')
    let prev = c.start
    for (const g of c.gates) {
      assert.ok(walkable(g.x, g.z), c.id + ' gate ' + g.x + ',' + g.z)
      if (!prev.swim) assert.ok(route(prev, g), c.id + ' gates are joined by a walk')
      prev = g.swim ? { x: g.swim.at(-1)[0], z: g.swim.at(-1)[1] } : g
    }
  }
  assert.equal(C.blocked(player({ athletics: 9 }), 'campus'), 'Athletics 10')
  assert.equal(C.start(player({ athletics: 9 }), 'campus', 0), 'Athletics 10')
  const s = player()
  const run = C.start(s, 'circus', 100)
  assert.equal(C.step(run, { x: 0, z: 0 }, 101), null)
  let r
  for (const g of C.courses.circus.gates) r = C.step(run, g, 150)
  assert.equal(r.done, true)
  const before = s.xp.Athletics
  const f = C.finish(s, run, 150)
  assert.equal(f.secs, 50)
  assert.equal(f.first, true)
  assert.equal(f.xp, C.courseXp('circus', 50, true))
  assert.equal(s.xp.Athletics - before, f.xp)
  assert.equal(C.best(s, 'circus'), 50)
  // Slower: no new best, less XP; faster: a new best, capped bonus.
  const slow = C.finish(s, C.start(s, 'circus', 0), 90)
  assert.equal(slow.record, false)
  assert.equal(C.best(s, 'circus'), 50)
  assert.ok(C.courseXp('circus', 90) < C.courseXp('circus', 55))
  assert.equal(C.courseXp('circus', 55), TUNE.courses.circus.xp)
  assert.equal(C.courseXp('circus', 1), Math.round(TUNE.courses.circus.xp * TUNE.courses.fast))
  const fast = C.finish(s, C.start(s, 'circus', 0), 40.04)
  assert.equal(fast.record, true)
  assert.equal(C.best(s, 'circus'), 40)
  // The Campus course has a hurdle and a swim.
  assert.ok(C.courses.campus.gates.some((g) => g.jump))
  assert.ok(C.courses.campus.gates.some((g) => g.swim))
  // Saved and restored.
  assert.deepEqual(load(s).athletics.best, { circus: 40 })
})

test('Pietas: crossroads offerings, the daily first offering, festival rites', () => {
  assert.ok(P.crossroads.length >= 6 && P.crossroads.length <= 8)
  for (const q of P.crossroads) assert.ok(walkable(q.x, q.z), q.id)
  assert.ok(P.crossroads.filter((q) => q.id.includes('subura') || q.id.includes('clivus')).length >= 2, 'the Subura has its shrines')
  const s = player({ pietas: 9 })
  s.bag = { lamp: 2, libum: 1 }
  assert.equal(P.offer(s, 'lamp', 0), false, 'Pietas is learned in a quest first')
  unlock(s, 'pietas')
  const day1 = Date.UTC(2026, 11, 19, 12)
  const x0 = s.xp.Pietas
  assert.match(P.offer(s, 'lamp', day1), /\+60 Pietas XP · the day’s first · Favour with Jupiter \+2/)
  assert.equal(s.xp.Pietas - x0, TUNE.pietas.offerings.lamp * TUNE.pietas.daily)
  assert.equal(V.favour(s, 'jupiter'), TUNE.pietas.dailyFavour)
  assert.match(P.offer(s, 'libum', day1 + 60000), /\+15 Pietas XP$/)
  assert.equal(V.favour(s, 'jupiter'), TUNE.pietas.dailyFavour, 'once a day')
  assert.equal(P.offer(s, 'libum', day1), false, 'none left')
  // The next day, the Favour goes to the god of the last vow.
  s.pietas.god = 'mars'
  assert.match(P.offer(s, 'lamp', day1 + 86400000), /Favour with Mars/)
  assert.deepEqual(s.bag, {})
  // Rites: Compitalia at Pietas 10, a cooldown, XP from the game's result.
  const q = P.crossroads.find((c) => c.rite === 'compitalia')
  assert.equal(P.riteBlocked(s, q), 'Pietas 10')
  s.xp.Pietas = at(10)
  assert.equal(P.riteBlocked(s, q, day1), '')
  assert.deepEqual(P.riteData(q), { rounds: 5, bpm: 72, xp: 70 })
  const y0 = s.xp.Pietas
  assert.equal(P.riteDone(s, q, { won: true, xp: 64 }, day1), 64)
  assert.equal(s.xp.Pietas - y0, 64)
  assert.match(P.riteBlocked(s, q, day1 + 10000), /clearing up/)
  assert.equal(P.riteBlocked(s, q, day1 + (TUNE.pietas.riteCooldown + 1) * 1000), '')
  assert.equal(P.riteBlocked(s, P.crossroads.find((c) => !c.rite)), 'No festival here')
  const back = load(s)
  assert.equal(back.pietas.god, 'mars')
  assert.ok(back.pietas.rites[q.id] > 0)
})

test('vows: arena shrines, teachers, Favour discount, a change of vow at the shrine', () => {
  for (const q of [...V.arenaShrines, ...V.teachers]) assert.ok(walkable(q.x, q.z), q.id)
  assert.ok(Math.hypot(V.arenaShrines[0].x - cacusArena.x, V.arenaShrines[0].z - cacusArena.z) < TUNE.vows.ring.cacus, 'the Cacus altar is inside the ring')
  const s = player({ pietas: 9 })
  s.gold = 40
  const mars = V.teachers.find((t) => t.vow === 'mars'),
    apollo = V.teachers.find((t) => t.vow === 'apollo'),
    vesta = V.teachers.find((t) => t.vow === 'vesta')
  assert.equal(V.teachBlocked(s, mars), 'Learn Pietas first')
  unlock(s, 'pietas')
  assert.equal(V.teachBlocked(s, mars), 'Pietas 10')
  s.xp.Pietas = at(15)
  assert.match(V.teach(s, mars), /Vow to Mars learned/)
  assert.match(V.teach(s, mars), /already learned/)
  assert.match(V.teach(s, apollo), /Vow to Apollo learned/)
  s.xp.Pietas = at(30)
  assert.match(V.teachBlocked(s, vesta), /Hearth/)
  unlock(s, 'vow-vesta')
  assert.match(V.teach(s, vesta), /Vesta learned/)
  // Favour 25 takes a denarius off.
  assert.equal(V.cost(s, 'mars'), 2)
  s.vows.favour = { mars: 25 }
  assert.equal(V.cost(s, 'mars'), 1)
  const g = s.gold
  assert.match(V.make(s, 'mars'), /1 d/)
  assert.equal(s.gold, g - 1)
  assert.equal(s.pietas.god, 'mars')
  // Mid-fight change: Apollo replaces Mars, the fight now watches Apollo.
  const w = V.watch(s, { now: 0 })
  assert.equal(w.id, 'mars')
  assert.match(w.change('apollo', 5), /Apollo made/)
  assert.equal(w.id, 'apollo')
  assert.equal(w.tick(20), 'kept')
  assert.equal(w.tick(26), 'broken', 'Apollo counts from the change')
  assert.deepEqual(V.gods(s).sort(), ['apollo', 'mars', 'vesta'])
})

test('vows: every obligation is watched, lapses lower Favour and owe amends at a temple', () => {
  const s = player({ pietas: 30 })
  unlock(s, 'pietas')
  s.gold = 100
  for (const id of ['mars', 'apollo', 'vesta', 'carna', 'jupiter']) V.learn(s, id)
  const broke = []
  const fight = (id, opts = {}) => {
    assert.ok(V.make(s, id), id)
    return V.watch(s, { now: 0, onBreak: (x) => broke.push(x), ...opts })
  }
  // Mars: never step back out of the ring.
  let w = fight('mars', { ring: 7, centre: { x: 0, z: 0 } })
  w.move(1, { x: 6, z: 0 })
  assert.equal(w.state(), 'kept')
  w.move(2, { x: 7.5, z: 0 })
  assert.equal(w.state(), 'broken')
  assert.equal(V.favour(s, 'mars'), -10)
  assert.deepEqual(s.vows.owed, ['mars'])
  assert.equal(V.make(s, 'mars'), false, 'amends first')
  assert.match(V.amends(s, 'mars'), /Amends/)
  assert.equal(V.favour(s, 'mars'), -5)
  // Apollo: a missile hit at least every 20 s.
  w = fight('apollo')
  w.heroStrike(15, { missile: true, landed: true })
  w.heroStrike(30, { missile: false, landed: true })
  assert.equal(w.tick(34), 'kept')
  assert.equal(w.tick(36), 'broken')
  // Vesta: a fire hit may knock the lamp out; relit at the shrine in time it holds, else it lapses.
  w = fight('vesta', { random: () => 0 })
  assert.equal(w.hurt(10, 'fire'), 5)
  assert.equal(w.fire(1), true)
  assert.equal(w.state(), 'lamp-out')
  assert.equal(w.hurt(10, 'fire'), 10, 'no protection while the lamp is out')
  assert.equal(w.relight(5), true)
  assert.equal(w.state(), 'kept')
  assert.equal(w.fire(6), true)
  assert.equal(w.tick(6 + TUNE.vows.lampGrace - 1), 'kept')
  assert.equal(w.tick(6 + TUNE.vows.lampGrace + 1), 'broken')
  const w2 = fight('jupiter', { random: () => 0.99 })
  assert.equal(w2.fire(1), false, 'only Vesta has a lamp')
  w2.end(true)
  // Carna: no weapon swaps.
  w = fight('carna', { weapon: 'club' })
  w.weapon(1, 'club')
  assert.equal(w.state(), 'kept')
  w.weapon(2, 'gladius')
  assert.equal(w.state(), 'broken')
  // Jupiter: strike first in each exchange.
  w = fight('jupiter')
  w.heroStrike(1)
  assert.equal(w.foeStrike(2), 'kept')
  w.heroStrike(3)
  assert.equal(w.foeStrike(4), 'kept')
  assert.equal(w.foeStrike(5), 'broken', 'struck twice before Lucius answered')
  assert.deepEqual(broke, ['mars', 'apollo', 'vesta', 'carna', 'jupiter'])
  // A kept vow: +2 Favour and used up.
  w = fight('mars', { ring: 7, centre: { x: 0, z: 0 } })
  assert.equal(w.end(true), 'kept')
  assert.equal(V.favour(s, 'mars'), -3)
  assert.equal(s.vows.active, undefined)
  // A lost fight leaves a kept vow made (the retry needs no second offering).
  w = fight('mars')
  assert.equal(w.end(false), 'none')
  assert.equal(s.vows.active, 'mars')
  assert.equal(V.current(), null)
})

test('vows: protection in each fight type (field rivals, street brawls, Cacus, the Lemures)', () => {
  const s = player({ pietas: 30 })
  unlock(s, 'pietas')
  s.gold = 100
  for (const id of ['mars', 'apollo', 'vesta', 'carna', 'jupiter']) V.learn(s, id)
  // Field rivals (close work): Mars takes 40% off, deterministic with random = 0.
  V.make(s, 'mars')
  let w = V.watch(s, { random: () => 0 })
  assert.equal(w.hurt(10, 'close'), 6)
  assert.equal(w.hurt(10, 'missile'), 10)
  assert.equal(w.mods().accuracy, 1)
  w.end(true)
  // Street brawl: brawl.js tick with the watcher. Same seed, with and without the vow.
  const board = () => ({ foes: [{ x: 1, z: 0, side: 0, hp: 50, max: 50, cooldown: 1 }, { x: 40, z: 40, side: 1, hp: 0, max: 9, cooldown: 9 }], max: 200, hp: 200, turn: 0, cooldown: 1 })
  const seeded = (n) => () => ((n = (n * 16807) % 2147483647) / 2147483647)
  const brawl = (vow) => {
    s.watch = { ...s.watch, board: board(), index: 0 }
    s.kit.weapon = 'club'
    if (vow) V.make(s, vow)
    const ww = vow ? V.watch(s, { random: () => 0.5 }) : null
    const r = seeded(7)
    let taken = 0
    for (let i = 0; i < 40; i++) for (const e of brawlTick(s, { x: 0, z: 0 }, 0, r, ww)) if (e.to === -1) taken += e.damage
    ww?.end(true)
    return taken
  }
  const bare = brawl(null),
    vowed = brawl('mars')
  assert.ok(bare > 0)
  assert.ok(vowed < bare * 0.8, 'Mars protects in a brawl: ' + vowed + ' < ' + bare)
  // Cacus offline: the scale hook gets the move; fire moves are Vesta's, hammer and split are Mars's.
  assert.deepEqual(new Set(Object.values(moveKinds)), new Set(['fire', 'close']))
  for (const m of cacus.moves) assert.ok(moveKinds[m.n], m.n)
  V.make(s, 'vesta')
  w = V.watch(s, { random: () => 0 })
  let t = 1000
  const seen = []
  const local = localCacus({
    where: () => ({ x: cacusArena.x, z: cacusArena.z + 3 }),
    strike: () => ({ dmg: 0, kind: 0 }),
    now: () => t,
    random: () => 0,
    scale: (tele, d) => (seen.push([tele.n, d, w.hurt(d, moveKinds[tele.n])]), w.hurt(d, moveKinds[tele.n])),
  })
  local.send({ t: 'act', a: 'altar' })
  for (; t < 1000 + cacus.kindleMs + 200; t += 100) local.tick()
  local.send({ t: 'fight', s: [30, 30, 5, 3, 1.6, 0, 40] })
  for (; t < 90000 && seen.length < 3; t += 100) local.tick()
  assert.ok(seen.length >= 2, 'Cacus landed blows')
  for (const [n, d, after] of seen) assert.equal(after, moveKinds[n] === 'fire' ? Math.floor(d * 0.5) : d, n)
  w.end(true)
  // The Lemures: a new vow from the arena shrine mid-fight (lemures-data vow()).
  const lm = localLemures({ where: () => ({ x: 0, z: 6.5 }), hero: { accuracy: 30, defence: 30, hit: 5, speed: 3, reach: 1.6, block: 0, max: 25 }, strike: () => 0, now: () => 0, vow: 'jupiter' })
  lm.begin()
  lm.send({ t: 'swap' })
  assert.equal(lm.state.lapsed, false, 'a swap breaks only Carna')
  assert.equal(lm.vow('carna'), true)
  assert.equal(lm.state.vow, 'carna')
  lm.send({ t: 'swap' })
  assert.equal(lm.state.lapsed, true)
  assert.equal(lm.vow('jupiter'), true)
  assert.equal(lm.state.lapsed, false)
})

test('save: M2 keys survive a round trip, malformed ones are dropped, M1 v3 saves load unchanged', () => {
  assert.ok(v3Keys.includes('athletics') && v3Keys.includes('pietas'))
  const s = fresh()
  s.athletics = { best: { circus: 48.2 }, runs: 3 }
  s.pietas = { day: 20441, god: 'mars', rites: { 'compitum-subura': 1766000000 } }
  const back = load(s)
  assert.deepEqual(back.athletics, s.athletics)
  assert.deepEqual(back.pietas, s.pietas)
  const live = fresh()
  replaceSave(live, back)
  assert.deepEqual(live.athletics, s.athletics)
  for (const bad of [{ best: { circus: -1 } }, { best: [] }, { runs: 1.5 }, { other: 1 }, 'x']) {
    const t = { ...fresh(), athletics: bad }
    assert.deepEqual(cleanV3(t), ['athletics'])
    assert.equal(t.athletics, undefined)
  }
  for (const bad of [{ day: -2 }, { god: 7 }, { rites: { a: 'b' } }, { other: 1 }]) {
    const t = { ...fresh(), pietas: bad }
    assert.deepEqual(cleanV3(t), ['pietas'])
  }
  // An M1-era v3 save (made from tests/fixtures/v2-veteran.json with M1 quests, vows and papers).
  const m1 = JSON.parse(readFileSync(new URL('./fixtures/v3-m1-veteran.json', import.meta.url), 'utf8'))
  const r = restore(JSON.stringify(m1), null)
  assert.equal(r.version, 3)
  for (const k of ['quests', 'vows', 'papers', 'unlocks', 'xp', 'gold', 'kit', 'calendar']) assert.deepEqual(r[k], m1[k], k)
  assert.equal(r.athletics, undefined)
  assert.equal(r.pietas, undefined)
  // The vow made in M1 still works with the M2 watcher; its shortcut needs are computed, not stored.
  const w = V.watch(r, { now: 0 })
  assert.equal(w.id, 'jupiter')
  w.end(false)
  assert.equal(SC.open(r, SC.byId('velabrum-gap')), false)
})
