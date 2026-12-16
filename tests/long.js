import assert from 'node:assert/strict'
import { fresh, gather, craft, trade, nextSupply, restore, level, finish } from '../game.js'
import { mission, count } from '../chronicle.js'
import { won, turn, start, settle } from '../streets.js'
import { route, sites, distance } from '../world.js'
import { move } from './pilot.js'
export function run(choice = 0) {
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
      stats.travel += d / (s.gear.includes('sandals') ? 7.7 : 5.7)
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
    assert.ok(start(s))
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
    ...stats,
    turns: s.watch.turns,
    levels: Object.fromEntries(Object.entries(s.xp).map(([k, v]) => [k, level(v)])),
  })
}
run(0)
run(1)
