// Shared by tests/arena.test.js and `npm run arena-sim` (a balance table): a bot plays a quest fight on the
// street's combat (arena.js): it walks into reach of its man, and, if careful, walks out of each telegraph.
import { createQuestFight, questTick, questSend, standing, stepOut, shapesOf, safeSpot, safeBack, stroll, FOE_ID } from '../src/arena/arena.js'
import { inShape } from '../src/arena/foes.js'
import { fighter, strike } from '../src/arena/brawl.js'
import { KINDS } from '../src/arena/foes.js'
import { fresh } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'

export function heroAt(brawling, kit = {}) {
  const s = fresh()
  s.xp.Brawling = xpFor(brawling)
  Object.assign(s.kit, kit)
  return fighter(s)
}
export const dice = (a, d, random) => {
  const r = {}
  const dmg = strike({ accuracy: a.acc, hit: a.hit }, { defence: d.def, block: d.block }, random, r)
  return { dmg, kind: r.kind || 'miss' }
}
// skill: 'careful' leaves every telegraph, 'late' misses one in three, 'none' stands in them.
export function play(id, hero, { skill = 'careful', seed = 7, food = 3, heal = 8, steady = false, speed = 4.5 } = {}) {
  let sd = seed
  const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647
  const me = { x: 0, z: 0 }
  const q = createQuestFight(id, { hero, centre: me, random, strike: dice, steady, spots: [{ x: 5, z: 3 }, { x: -5, z: 4 }, { x: 0, z: -6 }] })
  const skip = new WeakMap()
  let spot = null
  let n = 0,
    left = food,
    eatAt = -1e9
  const dt = 50
  const sid = [hero.accuracy, hero.defence, hero.hit, hero.speed, hero.reach, hero.block || 0, hero.max]
  for (let i = 0; i < (300000 / dt) && q.status === 'play'; i++) {
    let goal = null
    if (skill !== 'none') {
      // The shapes he has noticed, a wave's later ones too: from inside one, to the nearest stone clear of them all.
      const red = shapesOf(q)
      for (const s of red) if (!skip.has(s) && inShape(s, me.x, me.z)) skip.set(s, skill === 'late' && n++ % 3 === 0)
      const seen = red.filter((s) => !skip.get(s))
      if (spot && seen.some((s) => inShape(s, spot.x, spot.z))) spot = null
      const s = seen.find((s) => inShape(s, me.x, me.z))
      if (s && !spot) spot = safeSpot(q, me, { shapes: seen, react: 0 }) || stepOut(s, me, q.foes[0])
      if (!s) spot = null
      goal = spot
    }
    const tg = standing(q).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]
    if (tg && q.you.fight !== tg.i) questSend(q, { t: 'fight', k: tg.id, s: sid })
    const busy = skill !== 'none' && shapesOf(q).some((s) => inShape(s, me.x, me.z))
    if (!goal && tg && !busy && Math.hypot(tg.x - me.x, tg.z - me.z) > hero.reach && (skill === 'none' || safeBack(q, me, tg, hero.reach))) goal = { x: tg.x, z: tg.z }
    if (goal?.path) stroll(me, goal.path, (speed * dt) / 1000)
    else if (goal) {
      const d = Math.hypot(goal.x - me.x, goal.z - me.z)
      const sp = Math.min(d, (speed * dt) / 1000)
      if (d > 0.01) {
        me.x += ((goal.x - me.x) / d) * sp
        me.z += ((goal.z - me.z) / d) * sp
      }
    }
    if (left && q.you.hp < q.you.max * 0.35 && q.t - eatAt > 1800) {
      questSend(q, { t: 'eat', h: heal })
      eatAt = q.t
      left--
    }
    questTick(q, dt, me)
  }
  return q
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const cases = { 'red-crew': 6, ambush: 11, crew: 13, 'vault-thief': 20, optio: 9 }
  for (const [id, lv] of Object.entries(cases))
    for (const skill of ['careful', 'late', 'none']) {
      let won = 0,
        hp = 0,
        secs = 0
      for (let seed = 1; seed <= 40; seed++) {
        const q = play(id, heroAt(lv), { skill, seed })
        won += q.status === 'won'
        hp += q.you.hp
        secs += q.t / 1000
      }
      console.log(id.padEnd(12), skill.padEnd(8), 'won', won + '/40', 'hp', (hp / 40).toFixed(1), 's', (secs / 40).toFixed(0))
    }
}
