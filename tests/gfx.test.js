// Graphics round, 21 Dec 2026: shrines off the road and reachable, floors that follow the hills, ground colours.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { drape, strays } from '../src/terrain/drape.js'
import { shrines } from '../src/city/compita.js'
import { walkable, route, sites } from '../src/city/world.js'
import { roadwayAt } from '../src/map/viae.js'
import { near, water, elevation } from '../src/map/geography.js'
import { within, groundColour, GRASS } from '../src/terrain/ground.js'

test('every shrine stands off the roadway, near its rite, and leaves the rite reachable', () => {
  assert.equal(shrines.length, 16)
  for (const s of shrines) {
    assert.ok(!roadwayAt(s.x, s.z), s.id + ' stands in the road')
    assert.ok(Math.hypot(s.x - s.at.x, s.z - s.at.z) < 6, s.id + ' is far from its rite')
    assert.ok(s.cells.length || s.id === 'cacus', s.id + ' is not solid') // his arena keeps its whole floor
    assert.ok(walkable(s.at.x, s.at.z), s.id + ' covers its rite')
    assert.ok(route({ x: 0, z: 12 }, s.at)?.length, s.id + ' cannot be reached')
  }
})
test('a slab over a dip is split until it lies on the ground, with no hole and no needless triangles', () => {
  const ground = (x, z) => 2 * Math.exp(-(x * x + z * z) / 60)
  const area = (g) => {
    const p = g.attributes.position
    let a = 0
    for (let i = 0; i < p.count; i += 3) a += Math.abs((p.getX(i + 1) - p.getX(i)) * (p.getZ(i + 2) - p.getZ(i)) - (p.getX(i + 2) - p.getX(i)) * (p.getZ(i + 1) - p.getZ(i))) / 2
    return a
  }
  const make = () => new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2).toNonIndexed())
  const m = make()
  assert.ok(drape(m, ground) > 10)
  assert.ok(Math.abs(area(m.geometry) - 1600) < 0.5)
  const p = m.geometry.attributes.position
  for (let i = 0; i < p.count; i += 3)
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) assert.ok(!strays(p.getX(i + a), p.getZ(i + a), p.getX(i + b), p.getZ(i + b), ground))
  assert.equal(drape(make(), () => 3), 0)
})
test('the fishing jetty is on the river and can be walked to', () => {
  const { x, z } = sites.fish
  assert.ok(near(water, x, z, 20))
  assert.ok(near(water, x - 6 * Math.SQRT1_2, z + 6 * Math.SQRT1_2, 15), 'its end is over the water')
  assert.ok([[0, 2], [2, 0], [2, -2], [-2, -2], [2, 2]].some(([a, b]) => route({ x: 0, z: 12 }, { x: x + a, z: z + b })?.length))
})
test('the ground is earth inside the walls and grass outside', () => {
  assert.ok(within(0, 0) && !within(-1200, 900))
  const grass = new T.Color(GRASS)
  const green = (x, z) => { const c = groundColour(x, z); return c.g > c.r }
  assert.ok(green(-1200, 900) && !green(150, -60) && !green(-90, -430))
  assert.ok(grass.g > grass.r && elevation(0, 0) >= 0)
})
