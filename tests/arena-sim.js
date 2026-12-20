// Shared by tests/arena.test.js and `node tests/arena-sim.js` (a balance table): a bot plays an arena fight.
import { createArena, arenaTick, arenaDodge, arenaGuard, arenaEat, targetOf, FIGHTS } from '../arena.js'
import { inShape } from '../foes.js'
import { fighter } from '../brawl.js'
import { fresh } from '../game.js'
import { xpFor } from '../xp.js'

export function heroAt(brawling, kit = {}) {
  const s = fresh()
  s.xp.Brawling = xpFor(brawling)
  Object.assign(s.kit, kit)
  return fighter(s)
}
// skill: 'perfect' dodges and guards every telegraph late, 'late' misses one in three, 'none' never does.
export function play(id, hero, { skill = 'perfect', seed = 7, food = 3, heal = 8, steady = false } = {}) {
  let sd = seed
  const rand = () => (sd = (sd * 16807) % 2147483647) / 2147483647
  const me = { x: 0, z: 0 }
  const a = createArena(id, { hero, centre: me, rand, steady, spots: [{ x: 5, z: 3 }, { x: -5, z: 4 }, { x: 0, z: -6 }] })
  let left = food,
    n = 0
  const missed = new WeakMap()
  const dt = 0.05
  for (let i = 0; i < 20 * 300 && a.status === 'play'; i++) {
    let moving = false
    const live = a.foes.filter((f) => f.tele).map((f) => f.tele)
    for (const t of live) {
      const due = t.end - a.t
      if (t.parry && due < 0.3 && skill !== 'none' && Math.hypot(me.x - t.x, me.z - t.z) < 4) arenaGuard(a)
      else if (inShape(t, me.x, me.z) && due < 0.3 && skill !== 'none' && !(skill === 'late' && (missed.has(t) ? missed.get(t) : (missed.set(t, n++ % 3 === 0), missed.get(t))))) {
        const d = arenaDodge(a, me, null, true)
        if (d) {
          me.x += d.dx
          me.z += d.dz
        }
      }
    }
    const tg = targetOf(a, me)
    if (tg && !live.length) {
      const d = Math.hypot(tg.x - me.x, tg.z - me.z)
      if (d > hero.reach) {
        const sp = Math.min(d - hero.reach + 0.1, 4 * dt)
        me.x += ((tg.x - me.x) / d) * sp
        me.z += ((tg.z - me.z) / d) * sp
        moving = true
      }
    }
    if (left && a.hero.hp < a.hero.max * 0.35 && arenaEat(a, heal)) left--
    arenaTick(a, dt, me, { moving })
  }
  return a
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const cases = { 'red-crew': 6, ambush: 11, crew: 13, 'vault-thief': 20, optio: 9 }
  for (const [id, lv] of Object.entries(cases))
    for (const skill of ['perfect', 'late', 'none']) {
      let won = 0,
        hp = 0,
        secs = 0
      for (let seed = 1; seed <= 40; seed++) {
        const a = play(id, heroAt(lv), { skill, seed })
        if (a.status === 'won') won++
        hp += a.hero.hp
        secs += a.t
      }
      console.log(id.padEnd(12), skill.padEnd(8), 'won', won + '/40', 'hp', (hp / 40).toFixed(1), 's', (secs / 40).toFixed(0))
    }
}
