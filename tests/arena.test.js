import test from 'node:test'
import assert from 'node:assert/strict'
import { createQuestFight, questTick, questSend, stepOut, msOf, FIGHTS, MOVES, FOE_ID } from '../arena.js'
import { inShape } from '../foes.js'
import { play, heroAt, dice } from './arena-sim.js'
import { cases } from './combat-sim.js'

const gate = { 'red-crew': 6, ambush: 11, crew: 13, 'vault-thief': 20, optio: 9 }
const hero = { accuracy: 26, defence: 22, hit: 7, speed: 3, reach: 1.6, block: 0, max: 29 }
// What a normal save wears by then (combat-sim.js).
const kitFor = (id) => Object.values(cases).find((r) => r[0] === id)[2]
const rate = (id, skill, n = 20) => {
  let won = 0
  for (let seed = 1; seed <= n; seed++) won += play(id, heroAt(gate[id], kitFor(id)), { skill, seed }).status === 'won'
  return won
}
test('quest fights: a player at the gate who walks out of the telegraphs wins most, and Ursus always', () => {
  // This bot eats late, at a third of his health; tests/combat.test.js has the balance over more fights.
  assert.equal(rate('red-crew', 'careful'), 20)
  for (const id of Object.keys(gate)) assert.ok(rate(id, 'careful') >= 14, id)
})
test('quest fights: standing in the red loses the later fights; the first is generous', () => {
  assert.ok(rate('red-crew', 'none') >= 10)
  for (const id of ['ambush', 'crew', 'vault-thief', 'optio']) assert.ok(rate(id, 'none') <= 6, id)
  for (const id of ['ambush', 'crew', 'vault-thief']) assert.ok(rate(id, 'late') >= 6, id + ' can still be won missing one step in three')
})
test('quest fights: telegraphs give Cacus-length warning (1.8 s or more), longer in the first fight', () => {
  for (const id of Object.keys(FIGHTS)) {
    const q = createQuestFight(id, { hero, centre: { x: 0, z: 0 }, strike: dice })
    for (const m of Object.values(MOVES)) assert.ok(msOf(q, m) >= 1800)
  }
  const a = createQuestFight('red-crew', { hero, centre: { x: 0, z: 0 }, strike: dice })
  const b = createQuestFight('vault-thief', { hero, centre: { x: 0, z: 0 }, strike: dice })
  assert.ok(msOf(a, MOVES.haymaker) > msOf(b, MOVES.haymaker))
})
function windup(move) {
  const me = { x: 0, z: 0 }
  const q = createQuestFight('red-crew', { hero, centre: me, strike: () => ({ dmg: 0, kind: 'miss' }), random: () => 0.5, spots: [{ x: 0, z: 1.5 }] })
  const f = q.foes[0]
  f.moves = [move]
  f.next = 0
  questTick(q, 10, me)
  assert.ok(f.tele)
  return { q, f, me }
}
test('quest fights: walking out of a telegraph is the dodge; staying in it hurts', () => {
  const a = windup('haymaker')
  const out = stepOut(a.f.tele, a.me, a.f)
  assert.ok(out && !inShape(a.f.tele, out.x, out.z), 'stepOut leaves the shape')
  const boom = questTick(a.q, 3000, out).find((e) => e.type === 'boom')
  assert.ok(boom && !boom.hit && a.q.you.hp === a.q.you.max)
  const b = windup('haymaker')
  const hit = questTick(b.q, 3000, b.me).find((e) => e.type === 'boom')
  assert.ok(hit.hit && b.q.you.hp < b.q.you.max)
})
test('quest fights: ordinary blows both ways are rolled on the 600 ms round and can miss; Lucius strikes his target only in reach', () => {
  let n = 0
  const q = createQuestFight('crew', { hero, centre: { x: 0, z: 0 }, strike: (a, d) => ({ dmg: n++ % 2 ? 2 : 0, kind: n % 2 ? 'miss' : 'hit' }), spots: [{ x: 0, z: 1.2 }, { x: 8, z: 8 }] })
  for (const f of q.foes) f.next = 1e9
  const ev = []
  for (let i = 0; i < 40; i++) ev.push(...questTick(q, 300, { x: 0, z: 0 }))
  const foeBlows = ev.filter((e) => e.type === 'fx' && e.from >= 0)
  assert.ok(foeBlows.length >= 2 && foeBlows.some((e) => !e.dmg), 'his blows land or miss')
  assert.ok(!ev.some((e) => e.type === 'fx' && e.from === -1), 'no blows before Lucius attacks')
  questSend(q, { t: 'fight', k: FOE_ID, s: [26, 22, 7, 3, 1.6, 0, 29] })
  const ev2 = []
  for (let i = 0; i < 20; i++) ev2.push(...questTick(q, 300, { x: 0, z: 0 }))
  assert.ok(ev2.some((e) => e.type === 'fx' && e.from === -1 && e.to === 0))
})
test('quest fights: phases bring adds and new moves; losing and running off end it; steady hurts less', () => {
  const me = { x: 0, z: 0 }
  const q = createQuestFight('ambush', { hero, centre: me, strike: () => ({ dmg: 30, kind: 'hit' }), random: () => 0.99, spots: [{ x: 0, z: 1.3 }] })
  q.foes[0].hp = 16
  questSend(q, { t: 'fight', k: FOE_ID, s: [26, 22, 7, 3, 1.6, 0, 500] })
  q.you.hp = q.you.max = 500
  for (let i = 0; i < 40 && q.foes.length < 3; i++) questTick(q, 300, me)
  assert.equal(q.foes[2]?.kind, 'big')
  const run = createQuestFight('crew', { hero, centre: me, strike: dice })
  questTick(run, 50, { x: 40, z: 0 })
  assert.ok(run.status === 'lost' && run.fled)
  let hard = 0,
    soft = 0
  for (let seed = 1; seed <= 10; seed++) {
    hard += play('ambush', heroAt(11), { skill: 'none', seed, food: 0 }).stats.taken
    soft += play('ambush', heroAt(11), { skill: 'none', seed, food: 0, steady: true }).stats.taken
  }
  assert.ok(soft <= hard)
})
test('quest fights: eating through the link heals and costs a round', () => {
  const q = createQuestFight('crew', { hero, centre: { x: 0, z: 0 }, strike: dice })
  q.you.hp = 10
  questSend(q, { t: 'eat', h: 8 })
  assert.equal(q.you.hp, 18)
  questSend(q, { t: 'eat', h: 8 })
  assert.equal(q.you.hp, 18, 'one bite at a time')
  assert.ok(q.you.cool >= 2)
})
