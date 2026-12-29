import test from 'node:test'
import assert from 'node:assert/strict'
import { createQuestFight, questTick, questSend, stepOut, streetFight, safeBack, isOpen, msOf, biteOf, FIGHTS, WAVES, FOES, MOVES, FOE_ID, OPEN, STREET_LEASH } from '../src/arena/arena.js'
import { cases, lean, cheap, table, hero } from './combat-sim.js'
import { dice } from './arena-sim.js'
import { turf } from '../src/city/world.js'
import * as Q from '../src/quests/quests.js'
import { quests as registry } from '../quests/index.js'
import { cleanV3 } from '../src/player/save-v3.js'
import { fresh } from '../src/game/game.js'

const S = [26, 22, 7, 3, 1.6, 0, 40]
const you = { accuracy: 26, defence: 22, hit: 7, speed: 3, reach: 1.6, block: 0, max: 40 }
const miss = () => ({ dmg: 0, kind: 'miss' })
// One street rival winding up his swing at Lucius, standing in front of him.
function windup({ level = 4, strike = miss } = {}) {
  const me = { x: 0, z: 1.4 }
  const q = createQuestFight(streetFight({ level, role: 'Thug' }, level), { hero: you, centre: { x: 0, z: 0 }, spots: [{ x: 0, z: 0 }], strike, random: () => 0.5 })
  const f = q.foes[0]
  questSend(q, { t: 'fight', k: FOE_ID, s: S })
  f.next = 0
  questTick(q, 10, me)
  assert.ok(f.tele)
  return { q, f, me }
}
const until = (q, me, done, ms = 20000) => {
  const ev = []
  for (let t = 0; t < ms && !done(ev); t += 50) ev.push(...questTick(q, 50, me))
  return ev
}

test('street rivals: every one winds up, at least 1.8 s, one shape at level 1-5 and more from 6', () => {
  for (const e of turf) {
    const def = streetFight(e, e.level)
    const q = createQuestFight(def, { hero: you, centre: e, spots: [e], strike: dice })
    const f = q.foes[0]
    for (const m of f.moves) assert.ok(msOf(q, MOVES[m]) >= 1800, e.name)
    const close = f.moves.filter((m) => !MOVES[m].min)
    assert.equal(close.length > 1, e.level >= 6, e.name + ' ' + e.level)
    assert.equal(f.max, 4 + 2 * e.level, 'health, so XP, as before')
    assert.ok(f.x === e.x && f.z === e.z)
  }
  const lesson = createQuestFight(streetFight({ level: 2, role: 'Cutpurse' }, 1, true), { hero: you, centre: { x: 0, z: 0 }, strike: dice })
  assert.ok(msOf(lesson, MOVES.swing) >= 2400, 'the First Day gives at least 2.4 s')
})
test('a street rival answers a slinger from his post with stones', () => {
  const me = { x: 0, z: 6 }
  const q = createQuestFight(streetFight({ level: 4, role: 'Thug' }, 4), { hero: { ...you, reach: 7 }, centre: { x: 0, z: 0 }, spots: [{ x: 0, z: 0 }], strike: miss })
  questSend(q, { t: 'fight', k: FOE_ID, s: [26, 22, 7, 3, 7, 0, 40] })
  const ev = until(q, me, () => false, 9000)
  assert.ok(ev.some((e) => e.type === 'tele' && e.tele.key === 'pelt'))
  assert.ok(ev.some((e) => e.type === 'fx' && e.from === 0))
  assert.deepEqual([q.foes[0].x, q.foes[0].z], [0, 0], 'he keeps his post')
})
test('opening: walking out of a wind-up leaves him off balance; sure blows, half as hard again; then it closes', () => {
  const { q, f, me } = windup({ strike: (a, d) => (d.def ? miss() : { dmg: 4, kind: 'hit' }) })
  f.hp = f.max = 500
  Object.assign(me, stepOut(f.tele, me, f))
  const ev = until(q, me, (l) => l.some((e) => e.type === 'boom'))
  assert.ok(!ev.find((e) => e.type === 'boom').hit && ev.some((e) => e.type === 'open' && e.ms === OPEN) && isOpen(q, f))
  Object.assign(me, { x: 0, z: 1.4 })
  const t0 = q.t
  const blows = until(q, me, () => !isOpen(q, f))
  assert.ok(q.t - t0 >= OPEN - 100 && q.t - t0 <= OPEN + 100)
  const mine = blows.filter((e) => e.type === 'fx' && e.from === -1)
  assert.ok(mine.length && mine.every((e) => e.dmg === 6 && e.open), JSON.stringify(mine))
  assert.ok(!blows.some((e) => e.type === 'tele' || (e.type === 'fx' && e.from >= 0)), 'he does nothing while off balance')
})
test('no opening for standing in it, or for a wind-up Lucius was never in', () => {
  const a = windup()
  const hit = until(a.q, a.me, (l) => l.some((e) => e.type === 'boom'))
  assert.ok(hit.find((e) => e.type === 'boom').hit && !isOpen(a.q, a.f))
  const b = windup()
  b.f.tele.warned = false
  until(b.q, { x: 0, z: 8 }, (l) => l.some((e) => e.type === 'boom'))
  assert.equal(b.q.stats.opens, 0)
})
test('standing in one costs a share of his health that grows with the story', () => {
  const share = (def) => {
    const q = createQuestFight(def, { hero: { ...you, max: 100 }, centre: { x: 0, z: 0 }, spots: [{ x: 0, z: 0 }], strike: miss, random: () => 0.5 })
    const f = q.foes[0]
    f.moves = ['swing']
    f.next = 0
    return until(q, { x: 0, z: 1.4 }, (l) => l.some((e) => e.type === 'boom')).find((e) => e.type === 'boom').dmg
  }
  const [lesson, copies, door] = [streetFight({ level: 2, role: 'x' }, 1, true), 'copies', 'red-crew'].map(share)
  assert.ok(lesson >= 8 && lesson <= 15, 'First Day ' + lesson)
  assert.ok(copies >= 18 && copies <= 24, 'Seven Copies ' + copies)
  assert.ok(door >= 30 && door <= 35, 'The Open Door ' + door)
})
test('Lucius never misses three times running', () => {
  const q = createQuestFight(streetFight({ level: 4, role: 'Thug' }, 4), { hero: you, centre: { x: 0, z: 0 }, spots: [{ x: 0, z: 0 }], strike: (a, d) => (d.def ? miss() : { dmg: 2, kind: 'hit' }) })
  const f = q.foes[0]
  Object.assign(f, { hp: 500, max: 500, next: 1e9 })
  questSend(q, { t: 'fight', k: FOE_ID, s: S })
  const mine = until(q, { x: 0, z: 1.4 }, () => false).filter((e) => e.type === 'fx' && e.from === -1)
  assert.deepEqual(mine.slice(0, 6).map((e) => e.dmg), [0, 0, 2, 0, 0, 2])
})
test('he goes back by himself only when his way is clear', () => {
  const { q, f, me } = windup()
  assert.equal(safeBack(q, me, f), false)
  f.tele = null
  assert.equal(safeBack(q, { x: 4, z: 0 }, f), true)
})
test('walking well away from a street rival breaks it off', () => {
  const { q } = windup()
  questTick(q, 50, { x: 0, z: STREET_LEASH + 1 })
  assert.ok(q.status === 'lost' && q.fled)
})
test('balance (300 fights each, loose): the poor player is in danger, the good one is not', () => {
  const N = 300
  for (const [name, row] of Object.entries(cases)) {
    const t = row[4],
      p = table(row, N),
      g = table(row, N, { good: true })
    // Short fights at levels 1-5 stay winnable standing still (docs/QUESTS.md): their upper bound is open.
    if (row[1] > 5) assert.ok(p.wins <= t[1] + 8, name + ' poor wins ' + p.wins)
    assert.ok(p.wins >= t[0] - 8, name + ' poor wins ' + p.wins)
    if (row[1] > 5) assert.ok(p.health <= 55, name + ' poor health ' + p.health)
    // The later quest fights are meant to be lost now and then (22 Dec): their target is a band.
    assert.ok(FIGHTS[row[0]]?.fair ? g.wins >= 88 && g.wins <= 98 : g.wins >= 95 && g.health >= 60, name + ' good ' + g.wins + ' ' + g.health)
    assert.ok(g.health > p.health + 15, name + ': stepping out is worth it')
  }
  // No wall: with no side play at all, stepping out wins, and the steadier try gives a still player a chance.
  for (const [name, row] of Object.entries(lean)) {
    assert.ok(table(row, N, { good: true, steady: FIGHTS[row[0]]?.fair }).wins >= 95, name)
    assert.ok(table(row, N, { steady: true }).wins >= 40, name + ' steadier')
  }
})
test('balance: the later fights stay fair: to one who misses three shapes in ten, a slow player on the steadier try, and cheap kit', () => {
  const N = 300
  for (const [name, row] of Object.entries(cases)) {
    if (!FIGHTS[row[0]]?.fair) continue
    assert.ok(table(row, N, { good: true, sees: 0.7 }).wins >= 62, name + ' sees seven in ten')
    assert.ok(table(row, N, { steady: true }).wins >= 60, name + ' poor, steadier')
  }
  for (const [name, row] of Object.entries(cheap)) {
    assert.ok(table(row, N, { good: true }).wins >= 85, name + ' good')
    assert.ok(table(row, N, { steady: true }).wins >= 45, name + ' poor, steadier')
  }
})
test('no single shape can fell him from full health, at any phase', () => {
  for (const [id, def] of Object.entries(FIGHTS)) {
    const q = createQuestFight(id, { hero: { ...you, max: 1000 }, centre: { x: 0, z: 0 }, strike: miss, random: () => 1 })
    q.heat = Math.max(1, ...(def.phases || []).map((p) => p.heat || 1))
    for (const m of [...Object.values(MOVES), ...Object.values(WAVES).flatMap((w) => w.then)]) assert.ok(biteOf(q, m) < 1000, id + ' ' + (m.n || '') + ' ' + biteOf(q, m))
    q.steady = true
    assert.equal(biteOf(q, { k: 1 }), Math.round(1000 * def.bite * 1.1), id + ': the steadier try takes the heat off')
  }
})
test('Seven Copies: the fight is the second half of the posting step, so saves keep their place', () => {
  const q = registry['seven-copies']
  assert.deepEqual(q.steps.map((x) => x.id), ['card', 'brief', 'copy', 'post', 'gate', 'tribunes'], 'the step indexes older saves hold')
  assert.ok(FIGHTS[q.steps[3].then.data.fight].foes.every((k) => FOES[k]))
  const at = (n, flags) => {
    const s = fresh()
    s.quests = { 'seven-copies': { at: n, ...(flags ? { flags } : {}) } }
    assert.deepEqual(cleanV3(s), [], 'the save is valid')
    return s
  }
  // Saves from before the fight: each later step is still itself.
  for (const [n, id] of [[0, 'card'], [3, 'post'], [4, 'gate'], [5, 'tribunes']]) assert.equal(Q.current(at(n), q.id).id, id)
  const s = at(3)
  const xp = s.xp.Streetwise
  assert.equal(Q.advance(s, q.id, { status: 'won' }).next.id, 'tearer')
  assert.equal(s.quests[q.id].at, 3)
  assert.equal(s.xp.Streetwise, xp + 150, 'the posting pays once')
  // Put down between the two halves and loaded again: the fight, not the posting.
  const r = at(3, structuredClone(s.quests[q.id].flags))
  assert.equal(Q.current(r, q.id).id, 'tearer')
  assert.equal(Q.advance(r, q.id, { status: 'lost' }).ok, false)
  assert.equal(Q.advance(r, q.id, { status: 'won' }).next.id, 'gate')
  assert.equal(r.xp.Streetwise, xp, 'and nothing twice')
  assert.deepEqual(r.quests[q.id], { at: 4, flags: {} })
  assert.deepEqual(cleanV3(r), [])
})
