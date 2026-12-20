import test from 'node:test'
import assert from 'node:assert/strict'
import { createArena, arenaTick, arenaDodge, arenaGuard, arenaEat, arenaSettle, FIGHTS, RULES, MOVES, windOf } from '../arena.js'
import { play, heroAt } from './arena-sim.js'

const gate = { 'red-crew': 6, ambush: 11, crew: 13, 'vault-thief': 20, optio: 9 }
const hero = { accuracy: 26, defence: 22, hit: 7, speed: 3, reach: 1.6, block: 0, max: 29 }
const still = () => 0.5

test('arena: every quest fight is won by a player at its gate who dodges and guards', () => {
  for (const [id, lv] of Object.entries(gate)) {
    let won = 0
    for (let seed = 1; seed <= 20; seed++) won += play(id, heroAt(lv), { skill: 'perfect', seed }).status === 'won'
    assert.equal(won, 20, id)
  }
})
test('arena: the later fights punish standing in the red; the first is generous', () => {
  const rate = (id, skill) => {
    let won = 0
    for (let seed = 1; seed <= 20; seed++) won += play(id, heroAt(gate[id]), { skill, seed }).status === 'won'
    return won
  }
  assert.equal(rate('red-crew', 'none'), 20, 'the first fight forgives a player who never dodges')
  for (const id of ['ambush', 'vault-thief']) assert.ok(rate(id, 'none') <= 6, id + ' needs dodging')
  for (const id of ['ambush', 'crew', 'vault-thief']) assert.ok(rate(id, 'late') >= 18, id + ' forgives a missed dodge or two')
})
test('arena: a telegraph is at least 0.9 s, and slower in the first fight', () => {
  for (const id of Object.keys(FIGHTS)) {
    const a = createArena(id, { hero, centre: { x: 0, z: 0 } })
    for (const m of Object.values(MOVES)) assert.ok(windOf(a, m) >= RULES.minWind)
  }
  const first = createArena('red-crew', { hero, centre: { x: 0, z: 0 } })
  const late = createArena('vault-thief', { hero, centre: { x: 0, z: 0 } })
  assert.ok(windOf(first, MOVES.haymaker) > windOf(late, MOVES.haymaker))
})
function tele(id, move, me = { x: 0, z: 0 }) {
  const a = createArena(id, { hero, centre: { x: 0, z: 0 }, rand: still, spots: [{ x: 0, z: 1.5 }] })
  const f = a.foes[0]
  f.moves = [move]
  f.next = 0
  arenaTick(a, 0.01, me)
  assert.ok(f.tele, 'he begins ' + move)
  return a
}
test('arena: a dodge inside the wind-up avoids the hit (i-frames), costs a cooldown, and a tired dodge is short', () => {
  const me = { x: 0, z: 0 }
  const a = tele('red-crew', 'haymaker', me)
  const t = a.foes[0].tele
  a.t = t.end - 0.1
  const d = arenaDodge(a, me, null, true)
  assert.ok(d && Math.hypot(d.dx, d.dz) > 2.5, 'a full step')
  assert.equal(arenaDodge(a, me, null, true), null, 'cooldown')
  const ev = arenaTick(a, 0.2, me) // still standing in it: the i-frames carry him
  const land = ev.find((e) => e.type === 'land')
  assert.ok(land && !land.hit && a.hero.hp === a.hero.max)
  const b = tele('red-crew', 'haymaker', me)
  const tired = arenaDodge(b, me, null, false)
  assert.ok(Math.hypot(tired.dx, tired.dz) < 2)
  b.t = b.foes[0].tele.end - 0.01
  const hit = arenaTick(b, 0.2, me).find((e) => e.type === 'land')
  assert.ok(hit.hit, 'a tired stumble barely protects')
})
test('arena: Guard turns a gold move aside and leaves him open (+50%)', () => {
  const me = { x: 0, z: 0 }
  const a = tele('optio', 'heavy', me)
  a.t = a.foes[0].tele.end - 0.2
  assert.ok(arenaGuard(a))
  assert.equal(arenaGuard(a), false, 'guard cooldown')
  const land = arenaTick(a, 0.3, me).find((e) => e.type === 'land')
  assert.ok(land.parried && !land.hit)
  assert.ok(a.foes[0].open > a.t)
  a.hero.cd = 0
  a.rand = () => 0.99
  const blow = arenaTick(a, 0.05, me).find((e) => e.type === 'blow' && e.from === -1)
  assert.ok(blow.open && blow.dmg > hero.hit, 'an open foe takes more')
})
test('arena: phases bring adds and new moves', () => {
  const a = createArena('ambush', { hero, centre: { x: 0, z: 0 }, rand: () => 0.99, spots: [{ x: 0, z: 1.4 }] })
  a.foes[0].hp = Math.floor(a.foes[0].max * 0.55) + 1
  for (let i = 0; i < 400 && a.foes.length < 3; i++) arenaTick(a, 0.05, { x: 0, z: 0 })
  assert.equal(a.foes.length, 3)
  assert.equal(a.foes[2].kind, 'big')
  const v = createArena('vault-thief', { hero, centre: { x: 0, z: 0 }, rand: () => 0.99, spots: [{ x: 0, z: 1.4 }] })
  v.foes[0].hp = 20
  v.hero.cd = 0
  v.foes[0].next = 99
  arenaTick(v, 0.05, { x: 0, z: 0 })
  assert.equal(v.phase, 2)
  assert.ok(v.foes[0].moves.includes('dart'))
})
test('arena: losing ends the fight (retry is a fresh fight at full health); running off is a loss; steady hurts less', () => {
  const a = createArena('crew', { hero, centre: { x: 0, z: 0 } })
  a.hero.hp = 1
  a.foes[0].tele = { move: 'sweep', sh: 'circle', x: 0, z: 0, r: 3, end: 0 }
  arenaTick(a, 0.05, { x: 0, z: 0 })
  assert.equal(a.status, 'lost')
  const again = createArena('crew', { hero, centre: { x: 0, z: 0 } })
  assert.equal(again.hero.hp, hero.max)
  const run = createArena('crew', { hero, centre: { x: 0, z: 0 } })
  arenaTick(run, 0.05, { x: 30, z: 0 })
  assert.ok(run.status === 'lost' && run.fled)
  let hard = 0,
    soft = 0
  for (let seed = 1; seed <= 10; seed++) {
    hard += play('ambush', heroAt(11), { skill: 'none', seed, food: 0 }).stats.taken
    soft += play('ambush', heroAt(11), { skill: 'none', seed, food: 0, steady: true }).stats.taken
  }
  assert.ok(play('ambush', heroAt(11), { skill: 'none', seed: 3, steady: true }).status === 'won' || soft < hard)
})
test('arena: eating heals but costs a blow; the dev settle wins', () => {
  const a = createArena('crew', { hero, centre: { x: 0, z: 0 } })
  a.hero.hp = 10
  assert.equal(arenaEat(a, 8), 8)
  assert.equal(arenaEat(a, 8), 0, 'one bite at a time')
  assert.ok(a.hero.cd >= RULES.eat.delay)
  const ev = arenaSettle(a, 'won')
  assert.equal(a.status, 'won')
  assert.ok(ev.some((e) => e.type === 'won'))
})
