// Every shape painted in the later quest fights leaves Lucius clear ground he can walk to (arena.js fair, safeSpot).
// Checked at each paint of thousands, for a man who stands still, one who steps out, and one who wanders; in the open
// and among walls; at full pace and on the steadier try. Then played: a man who sees all the red, 0.6 s after each
// shape is painted, and walks to that ground, is never hit by any of it.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createQuestFight, questTick, questSend, standing, shapesOf, safeSpot, stroll, safeBack, FIGHTS, WAVES, MOVES, WARN, REACT, STRIDE } from '../src/arena/arena.js'
import { inShape } from '../src/arena/foes.js'
import { cases, hero } from './combat-sim.js'
import { dice } from './arena-sim.js'

const later = Object.keys(FIGHTS).filter((id) => FIGHTS[id].fair)
const row = (id) => Object.values(cases).find((r) => r[0] === id)
// Two house corners and a post, Lucius's own ground kept open.
const walls = (x, z) => !((x >= 3 && z >= 3) || (x <= -3 && z <= -2) || (x === 2 && z === -2))

// The checks here do not trust safeSpot: its answer is measured against the shapes, the clock and the walls again.
function clearAndInTime(q, me, open, note) {
  const red = shapesOf(q)
  const spot = safeSpot(q, me)
  assert.ok(spot, note + ': nowhere to go')
  for (const t of red)
    for (let a = 0; a < 32; a++) for (const r of [0, 0.1, 0.2, 0.29]) assert.ok(!inShape(t, spot.x + Math.sin((a * Math.PI) / 16) * r, spot.z + Math.cos((a * Math.PI) / 16) * r), note + ': the spot is in the red')
  assert.ok(open(spot.x, spot.z), note + ': the spot is in a wall')
  const walk = Math.hypot(spot.x - me.x, spot.z - me.z) / STRIDE
  for (const t of red) if (inShape(t, me.x, me.z)) assert.ok(REACT < t.at - q.t && spot.ms >= REACT + walk * 999, note + ': too late to leave')
  return red.length
}
function run(id, { style, seed, open = () => true, steady = false }) {
  const r = row(id)
  const h = hero(r[1], r[2])
  let sd = (seed * 7919) % 2147483647
  const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647
  const me = { x: 0, z: 1.4 }
  const q = createQuestFight(id, { hero: { ...h, max: 4000 }, centre: { x: 0, z: 0 }, spots: [{ x: 5, z: 2 }, { x: -5, z: 4 }, { x: 0, z: -6 }], open, random, strike: dice, steady })
  const n = { paints: 0, most: 0, waves: 0, held: 0 }
  let goal = null,
    still = 0
  const s = [h.accuracy, h.defence, h.hit, h.speed, h.reach, h.block || 0, h.max]
  for (let i = 0; i < 4000 && q.status === 'play'; i++) {
    const red = shapesOf(q)
    const seen = red.filter((t) => q.t - t.start >= REACT)
    const covers = (at) => seen.some((t) => inShape(t, at.x, at.z))
    if (style === 'steps') {
      if (goal && (covers(goal) || Math.hypot(goal.x - me.x, goal.z - me.z) < 0.02)) goal = null
      if (!goal && covers(me)) goal = safeSpot(q, me, { shapes: seen, react: 0 })
    } else if (style === 'wanders' && (!goal || random() < 0.03)) goal = { x: Math.round(random() * 8 - 4), z: Math.round(random() * 8 - 4) }
    const tg = standing(q)[0]
    if (q.you.fight !== tg.i) questSend(q, { t: 'fight', k: tg.id, s })
    let to = goal
    if (!to && style !== 'stands' && still > 350 && Math.hypot(tg.x - me.x, tg.z - me.z) > h.reach && safeBack(q, me, tg, h.reach)) to = tg
    still = goal ? 0 : still + 50
    if (to?.path) stroll(me, to.path, STRIDE * 0.05)
    else if (to) {
      const d = Math.hypot(to.x - me.x, to.z - me.z),
        k = d > 0.01 ? Math.min(d, STRIDE * 0.05) / d : 0
      const x = me.x + (to.x - me.x) * k,
        z = me.z + (to.z - me.z) * k
      if (open(Math.round(x), Math.round(z))) Object.assign(me, { x, z })
      else goal = null
    }
    for (const e of questTick(q, 50, me))
      if (e.type === 'tele' && q.status === 'play') {
        n.paints++
        n.waves += e.n
        assert.ok(e.tele.ms >= WARN, 'at least 1.8 s')
        n.most = Math.max(n.most, clearAndInTime(q, me, open, id + ' ' + style + ' seed ' + seed + ' at ' + q.t))
      }
  }
  return { q, ...n }
}
test('every shape painted in the later fights leaves clear ground in reach', () => {
  for (const id of later)
    for (const style of ['stands', 'steps', 'wanders'])
      for (const open of [() => true, walls])
        for (const steady of [false, true]) {
          let paints = 0,
            waves = 0,
            most = 0
          for (let seed = 1; seed <= 12; seed++) {
            const r = run(id, { style, seed, open: (x, z) => open(Math.round(x), Math.round(z)), steady })
            paints += r.paints
            waves += r.waves
            most = Math.max(most, r.most)
          }
          assert.ok(paints >= 30 && waves >= 5 && most >= 2, [id, style, paints, waves, most].join(' '))
        }
})
test('a man who sees all of it and walks to that ground is never hit', () => {
  const bad = []
  let all = 0
  for (const id of later)
    for (const steady of [false, true])
      for (let seed = 1; seed <= 60; seed++) {
        const { q } = run(id, { style: 'steps', seed, steady })
        assert.equal(q.status, 'won', id)
        bad.push(...Array(q.stats.boomHits).fill(id + ':' + seed + (steady ? 's' : ''))), (all += q.stats.booms)
      }
  assert.deepEqual(bad, [], 'hits in ' + all)
})
test('waves are made of the old shapes, only in the later phases of the later fights', () => {
  for (const [k, w] of Object.entries(WAVES)) for (const m of [w.first, ...w.then.map((x) => x.m)]) assert.ok(MOVES[m] && MOVES[m].ms >= WARN, k)
  const used = (ph) => [...(ph.moves || []), ...Object.values(ph.also || {}).flat()].filter((m) => WAVES[m])
  for (const [id, f] of Object.entries(FIGHTS)) assert.equal((f.phases || []).some((p) => used(p).length), !!f.fair, id)
})
