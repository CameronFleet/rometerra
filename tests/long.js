import assert from 'node:assert/strict'
import { fresh, gather, craft, trade, nextSupply, restore, level, finish } from '../src/game/game.js'
import { mission, count } from '../src/game/chronicle.js'
import { challenge, tick, eat, interval } from '../src/arena/brawl.js'
import { won, turn, start, settle, retreat } from '../src/city/streets.js'
import { route, sites, distance } from '../src/city/world.js'
import { move } from './pilot.js'
export function run(choice = 0, live = false) {
  let seed = 52149
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  let s = fresh()
  const stats = {
    missions: 0,
    journeys: 0,
    metres: 0,
    travel: 0,
    work: 0,
    gathers: 0,
    crafts: 0,
    combat: 0,
    puzzle: 0,
    reloads: 0,
  }
  function travel(id) {
    const path = route(s, sites[id])
    assert.ok(path, id)
    stats.journeys++
    for (const pt of path) {
      const d = distance(s, pt)
      stats.metres += d
      stats.travel += d / (s.gear.includes('sandals') ? 12.6 : 9.5)
      Object.assign(s, pt)
    }
  }
  function load() {
    const next = restore(JSON.stringify(s))
    assert.deepEqual(next, s)
    s = next
    stats.reloads++
  }
  while (mission(s)) {
    const m = mission(s)
    for (const k of ['basket', 'sandals', 'wraps', 'pads']) {
      if (trade(s, k)) travel('titus')
    }
    let needed
    while ((needed = nextSupply(s, m.need))) {
      const [id, k] = needed
      travel(id)
      if (sites[id].type === 'craft') {
        assert.ok(craft(s, sites[id].job, k))
        stats.crafts++
        stats.work += 1.15
      } else {
        stats.gathers++
        stats.work += Math.max(0.55, 1.7 - 0.14 * level(s.xp.Harvest))
        gather(s, k)
      }
      assert.ok(stats.crafts + stats.gathers < 2000)
    }
    travel(m.site)
    if (live && !m.puzzle) {
      assert.ok(challenge(s, s, 0.39))
      let b = s.watch.board
      while (!won(b) && b.hp) {
        const i = b.foes.findIndex((e) => e.hp > 0)
        const path = route(s, b.foes[i])
        if (path.length > 1) Object.assign(s, path.at(-2))
        while (b.foes[i].hp && b.hp) {
          if (b.hp < b.max / 2) eat(s)
          tick(s, s, i, random)
          if (b.turn === 4) {
            load()
            b = s.watch.board
          }
          stats.combat++
          assert.ok(b.turn < 500)
        }
      }
      if (!b.hp) {
        retreat(s)
        stats.losses = (stats.losses || 0) + 1
        assert.ok(stats.losses < 100)
        continue
      }
    } else assert.ok(start(s))
    while (!won(s.watch.board)) {
      if (s.watch.board.turn === 4) load()
      const input = move(s)
      assert.ok(turn(s, input), JSON.stringify([m.index, input, s.watch.board]))
      assert.ok(s.watch.board.turn < 300)
      stats[m.puzzle ? 'puzzle' : 'combat']++
    }
    assert.ok(settle(s, choice))
    stats.missions++
    load()
  }
  assert.equal(stats.missions, count)
  assert.equal(s.watch.trust, choice ? 0 : 12)
  console.log({
    choice,
    live,
    fightSeconds: live ? stats.combat * interval : undefined,
    ...stats,
    turns: s.watch.turns,
    levels: Object.fromEntries(Object.entries(s.xp).map(([k, v]) => [k, level(v)])),
  })
}
run(0)
run(1)

run(0, true)
run(1, true)
