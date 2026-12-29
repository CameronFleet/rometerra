import test from 'node:test'
import assert from 'node:assert/strict'
import { aim } from './fixtures/stories/aim.js'
import { doorsSave } from './m2-doors-fixture.js'
import { mount as mountFight } from '../stories/saturn/fights/sparrow.js'
import { fighter } from '../src/arena/brawl.js'
import { Group } from 'three'

for (const [w, h] of [[390, 844], [1280, 800]]) test('check route at ' + w, t => {
  const s = doorsSave()
  let seed = 32, meals = 3
  const world = mountFight({ scene: new Group(), still: w < h, takeFood: () => meals-- > 0 ? 8 : 0, stats: fighter(s), kit: s.kit, random: () => (seed = seed*16807%2147483647)/2147483647 })
  world.resize(w, h)
  const phases = new Set()
  for (let n = 0; n < 240; n++) {
    const target = aim(world, w, h)
    if (!target) continue
    if (target.kind === 'won' || target.kind === 'lost') {
      t.diagnostic(n + ' taps')
      break
    }
    world.tick(0)
    if (target.kind === 'eat') world.fight.eat()
    else {
      if (target.kind === 'walk') phases.add(target.phase)
      assert.ok(target.x > 0 && target.x < w && target.y > 0 && target.y < h, JSON.stringify(target))
      assert.ok(Math.abs(target.x - w/2) > 215 || target.y < h - 120, JSON.stringify(target))
      world.tap(target)
    }
  }
  assert.equal(world.fight.q.status, 'won')
  assert.equal(phases.size, 3)
  world.dispose()
})
