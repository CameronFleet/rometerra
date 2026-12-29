// The balance table for every local fight on arena.js's rules (F3, docs/BUILD-PLAN-M3.md): two scripted players at
// the level and kit a normal save has at that point (docs/PROGRESSION.md, "Expected levels" and "Kit"):
//   poor: taps the man and never moves; eats only when nearly dead (a fifth of his health);
//   good: sees nine shapes in ten, 0.6 s after each is painted. When one he has seen covers him (or the stone he is
//         walking to), he goes to the nearest paving stone clear of all he has seen, at a walk, and stands there until
//         they land; goes back after 0.35 s as the game sends him; eats at half health. The shape he never sees can
//         catch him where he stands or where he steps. He taps the stone he means, and never wanders off for luck.
// npm run combat-sim (N=2000 fights each, seeded). tests/combat.test.js holds looser bounds on fewer fights.
import { createQuestFight, questTick, questSend, standing, shapesOf, safeSpot, stroll, stepOut, safeBack, streetFight } from '../src/arena/arena.js'
import { fighter } from '../src/arena/brawl.js'
import { inShape } from '../src/arena/foes.js'
import { fresh } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { dice } from './arena-sim.js'

const tier1 = { weapon: 'indigo', armour: 'hide', shield: 'parma', head: 'cap' }
const tier1b = { ...tier1, feet: 'boots', hands: 'guards' }
const tier2 = { weapon: 'hasta', armour: 'bronze', shield: 'parma', head: 'galea', legs: 'greaves', feet: 'boots', hands: 'guards' }
const tier3 = { ...tier2, weapon: 'gladius', armour: 'mail', cape: 'sagum' }
const bare = { shield: 'parma' } // no side play at all: the tutorial's parma and nothing else
const bread = [3, 4], // [how many, health each]
  stew = [3, 7]
// name: [fight, Brawling, kit, food, [poor wins lo, hi, poor health lo, hi, good wins lo, hi, good health lo]] (the spec's targets)
const street = (lv, kit, food) => [streetFight({ level: lv, role: 'Rival' }, lv), lv, kit, food, [60, 85, 0, 60, 97, 100, 60]]
// The later quest fights (22 Dec): a careful player wins 85-97% first time, whatever a still one does.
const later = [0, 100, 0, 100, 85, 97, 0]
export const cases = {
  'First Day': [streetFight({ level: 2, role: 'Cutpurse' }, 1, true), 1, {}, [0, 0], [98, 100, 40, 75, 100, 100, 80]],
  'Seven Copies': ['copies', 6, tier1, bread, [65, 85, 0, 50, 98, 100, 60]],
  'Ursus (The Open Door)': ['red-crew', 6, tier1b, bread, later],
  'Appian ambush': ['ambush', 11, tier2, stew, later],
  'Red crew': ['crew', 13, tier2, stew, later],
  'Vault thief': ['vault-thief', 20, tier3, stew, later],
  'Optio’s bout': ['optio', 10, tier2, stew, later],
  'Street rival, level 2': street(2, bare, bread),
  'Street rival, level 4': street(4, tier1, bread),
  'Street rival, level 6': street(6, tier1b, bread),
  'Street rival, level 10': street(10, tier2, stew),
  'Street rival, level 16': street(16, tier2, stew),
  'Street rival, level 20': street(20, tier3, stew),
}
// The same fights for a player who did no side play (levels from docs/PROGRESSION.md): no targets, but no wall either.
export const lean = {
  'Seven Copies, no side play': ['copies', 1, bare, bread],
  'Ursus, no side play': ['red-crew', 2, bare, bread],
}
// The later fights in cheap kit (tier 1, as bought for Ursus). Targets: good at least 85% first time, poor at least
// 45% on the steadier try.
export const cheap = {
  'Appian ambush, cheap kit': ['ambush', 11, tier1b, stew],
  'Red crew, cheap kit': ['crew', 13, tier1b, stew],
  'Vault thief, cheap kit': ['vault-thief', 20, tier1b, stew],
  'Optio’s bout, cheap kit': ['optio', 10, tier1b, stew],
}
export function hero(lv, kit) {
  const s = fresh()
  s.xp.Brawling = xpFor(lv)
  Object.assign(s.kit, kit)
  return fighter(s)
}
export function fight(def, h, { good = false, sees = 0.9, seed = 1, food = [0, 0], steady = false } = {}) {
  let sd = (seed * 7919) % 2147483647
  const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647
  const me = { x: 0, z: 1.4 }
  // A street rival stands where Lucius walked up to him; quest foes come at him from a few metres off.
  const street = !!def.street
  const q = createQuestFight(def, {
    hero: h,
    centre: { x: 0, z: 0 },
    random,
    strike: dice,
    steady,
    spots: street ? [{ x: 0, z: 0 }] : [{ x: 5, z: 3 }, { x: -5, z: 4 }, { x: 0, z: -6 }],
  })
  const plan = new WeakMap() // shape -> will he see it?
  let spot = null // the clear stone he is walking to
  let [left, heal] = food
  let still = 0
  const dt = 50
  const s = [h.accuracy, h.defence, h.hit, h.speed, h.reach, h.block || 0, h.max]
  for (let i = 0; i < 300000 / dt && q.status === 'play'; i++) {
    let goal = null
    if (good) {
      const red = shapesOf(q)
      for (const t of red) if (!plan.has(t)) plan.set(t, random() < sees)
      const seen = red.filter((t) => plan.get(t) && q.t - t.start > 600)
      const covers = (at) => seen.find((t) => inShape(t, at.x, at.z))
      if (spot && (!seen.length || covers(spot) || Math.hypot(spot.x - me.x, spot.z - me.z) < 0.05)) spot = null
      const t = !spot && covers(me)
      if (t) spot = safeSpot(q, me, { shapes: seen, react: 0 }) || stepOut(t, me, q.foes[0])
      goal = spot
    }
    const men = standing(q).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))
    const tg = q.foes[q.you.fight]?.hp > 0 ? q.foes[q.you.fight] : men[0]
    if (tg && q.you.fight !== tg.i) questSend(q, { t: 'fight', k: tg.id, s })
    if (!goal && tg && still >= 350 && Math.hypot(tg.x - me.x, tg.z - me.z) > h.reach && (!good || safeBack(q, me, tg, h.reach))) goal = tg
    if (goal?.path) stroll(me, goal.path, (4.5 * dt) / 1000)
    else if (goal) {
      const d = Math.hypot(goal.x - me.x, goal.z - me.z)
      const step = Math.min(d, (4.5 * dt) / 1000)
      if (d > 0.01) (me.x += ((goal.x - me.x) / d) * step), (me.z += ((goal.z - me.z) / d) * step)
    }
    still = goal && goal !== tg ? 0 : still + dt
    if (left && q.you.hp < h.max * (good ? 0.5 : 0.2)) {
      const was = q.you.hp
      questSend(q, { t: 'eat', h: heal })
      if (q.you.hp > was) left--
    }
    questTick(q, dt, me)
  }
  return q
}
export function table(row, n, opts = {}) {
  const [def, lv, kit, food] = row
  const h = hero(lv, kit)
  let won = 0,
    hp = 0,
    secs = 0,
    opens = 0
  for (let seed = 1; seed <= n; seed++) {
    const q = fight(def, h, { ...opts, seed, food })
    if (q.status === 'won') won++, (hp += q.you.hp / h.max)
    secs += q.t / 1000
    opens += q.stats.opens
  }
  return { wins: (100 * won) / n, health: won ? (100 * hp) / won : 0, secs: secs / n, opens: opens / n }
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const N = Number(process.env.N || 2000)
  const f = (v) => v.toFixed(0).padStart(4)
  const show = (r) => r.wins.toFixed(1).padStart(6) + '% wins' + f(r.health) + '% left' + f(r.secs) + ' s'
  console.log(N + ' fights each. w! and h! mark wins or health outside the target.\n' + ' '.repeat(28) + 'poor'.padEnd(34) + 'good'.padEnd(34) + 'openings')
  for (const [name, row] of Object.entries({ ...cases, ...lean, ...cheap })) {
    const p = table(row, N),
      g = table(row, N, { good: true })
    const t = row[4]
    const bad = t && [p.wins < t[0] || p.wins > t[1], p.health < t[2] || p.health > t[3], g.wins < t[4] || g.wins > t[5], g.health < t[6]]
    console.log(name.padEnd(28) + show(p) + ((bad?.[0] ? ' w!' : '') + (bad?.[1] ? ' h!' : '')).padEnd(5) + show(g) + ((bad?.[2] ? ' w!' : '') + (bad?.[3] ? ' h!' : '')).padEnd(5) + g.opens.toFixed(1))
    if (typeof row[0] === 'string') console.log('  sees seven in ten'.padEnd(62) + show(table(row, N, { good: true, sees: 0.7 })))
    if (!t || t[0] < 98) console.log('  steadier'.padEnd(28) + show(table(row, N, { steady: true })))
  }
}
