import test from 'node:test'
import assert from 'node:assert/strict'
import { crowdGround } from '../art.js'
import { roomAt } from '../src/graphics/camera.js'
import { walkable, solids, districts } from '../src/city/world.js'
import { elevation } from '../src/map/geography.js'

// 20 Dec (Cameron: "in some buildings people float"): the street crowd walked through the footprints of halls and
// temples you can enter (the Palatium), where floors and roofs are not the street's ground.
test('the street crowd only walks open street ground: never inside a hall, temple, shop or building footprint', () => {
  let cells = 0
  const inSolid = (x, z) => solids.some(([sx, sz, w, d]) => Math.abs(x - sx) < w / 2 - 0.5 && Math.abs(z - sz) < d / 2 - 0.5)
  for (let x = -1380; x < 1370; x += 7)
    for (let z = -1130; z < 1050; z += 7) {
      if (!crowdGround(x, z)) continue
      cells++
      assert.ok(walkable(x, z), x + ',' + z + ' walkable')
      assert.ok(!roomAt({ x, z }), x + ',' + z + ' is inside ' + roomAt({ x, z })?.kind)
      assert.ok(!inSolid(x, z), x + ',' + z + ' inside a building footprint')
      // Standing height is the ground's own (the crowd is drawn at 0.067 m over the terrain).
      assert.ok(Number.isFinite(elevation(x, z)))
    }
  assert.ok(cells > 10000, 'the crowd still has the streets (' + cells + ' cells)')
})
