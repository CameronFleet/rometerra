// Round 14: buildings fade only when they're in the way of the camera and Lucius, never fully vanish, and don't
// flicker at the edge (Cameron, 19 Dec: "buildings should never disappear, just fade").
import test from 'node:test'
import assert from 'node:assert/strict'
import { solids, sightBlockers, ghostTarget, ghostStep, lensInside, GHOST_MIN, SIGHT } from '../src/graphics/boom.js'
const torso = (x, z) => [0.95, 1.4, 1.85].map((y) => ({ x, y, z }))

test('a building beside Lucius with a clear line of sight does not fade', () => {
  // A long wall running north-south, its east face 0.3 m west of Lucius. The camera is behind him (south) and
  // up, on the open side: the eye→Lucius line runs alongside the wall, never through it.
  const wall = { x: -3.3, z: 0, w: 6, d: 30, h: 8 }
  const index = solids([wall])
  for (const eye of [
    { x: 0, y: 6, z: 12 },
    { x: 2, y: 4, z: 10 },
    { x: 6, y: 8, z: 3 },
    { x: 8, y: 5, z: -2 },
  ])
    assert.equal(sightBlockers(index, eye, torso(0, 0)).size, 0, 'faded with a clear view from ' + JSON.stringify(eye))
  // Even with the wider (hysteresis) capsule the wall he's leaning on is not "in front" of him.
  assert.equal(sightBlockers(index, { x: 0, y: 6, z: 12 }, torso(0, 0), SIGHT.soft).size, 0)
  // Nor a house round the corner in front of him, nor one just behind him off to the side.
  const more = solids([wall, { x: 0, z: -8, w: 8, d: 6, h: 7 }, { x: 6, z: 3, w: 3, d: 3, h: 6 }])
  assert.equal(sightBlockers(more, { x: 0, y: 6, z: 12 }, torso(0, 0)).size, 0)
})

test('a building between the camera and Lucius fades, but never below the minimum', () => {
  const house = { x: 0, z: 6, w: 8, d: 4, h: 7 }
  const index = solids([house])
  const eye = { x: 0, y: 5, z: 14 } // behind the house, looking at Lucius over/through it
  const hit = sightBlockers(index, eye, torso(0, 0))
  assert.ok(hit.has(house))
  const state = {}
  let a = 1
  for (let i = 0; i < 60; i++) a = ghostStep(a, ghostTarget(state, hit.has(house), true, 1 / 60), 1 / 60)
  assert.equal(a, GHOST_MIN)
  assert.ok(GHOST_MIN >= 0.25 && GHOST_MIN <= 0.35)
  // A step can never take it lower, however long the frame.
  assert.equal(ghostStep(GHOST_MIN, 0, 10), GHOST_MIN)
  assert.equal(ghostStep(0.5, 0, 10), GHOST_MIN)
  // Clear again: it comes back to solid.
  for (let i = 0; i < 90; i++) a = ghostStep(a, ghostTarget(state, false, false, 1 / 60), 1 / 60)
  assert.equal(a, 1)
})

test('no on-off flicker at the edge of the line of sight', () => {
  const house = { x: 0, z: 6, w: 8, d: 4, h: 7 }
  const index = solids([house])
  // Lucius jitters across the house's edge line (x = 4): the thin capsule toggles, the fade must not.
  const state = {}
  let a = 1,
    flips = 0,
    was = null
  for (let i = 0; i < 240; i++) {
    const x = 4.05 + 0.25 * Math.sin(i / 3) // within a quarter metre of the edge
    const eye = { x, y: 5, z: 14 }
    const hard = sightBlockers(index, eye, torso(x, 0)).has(house)
    const soft = sightBlockers(index, eye, torso(x, 0), SIGHT.soft).has(house)
    const target = ghostTarget(state, hard, soft, 1 / 60)
    if (was !== null && target !== was) flips++
    was = target
    a = ghostStep(a, target, 1 / 60)
  }
  assert.ok(flips <= 1, 'flickered ' + flips + ' times')
  // And a brief clear frame doesn't pop it back: the hold covers it.
  const s2 = {}
  ghostTarget(s2, true, true, 0.016)
  assert.equal(ghostTarget(s2, false, false, 0.1), GHOST_MIN)
  assert.equal(ghostTarget(s2, false, false, 0.1), GHOST_MIN)
  assert.equal(ghostTarget(s2, false, false, 0.2), 1)
})

test('a lens inside a building’s drawn bounds (its portico or eaves) fades it; one beside the wall does not', () => {
  // The Curia's portico reaches past its footprint: a camera there sees nothing but wall.
  const bounds = { min: { x: -14, y: -1, z: -69 }, max: { x: 14, y: 22, z: -39.5 } }
  assert.ok(lensInside(bounds, { x: 9.7, y: 11.4, z: -40.6 }))
  // A camera on the open side of a plain wall, a metre off it, is not inside.
  assert.ok(!lensInside(bounds, { x: 9.7, y: 11.4, z: -38.4 }))
  assert.ok(!lensInside(bounds, { x: 15.2, y: 3, z: -50 }))
  assert.ok(!lensInside(null, { x: 0, y: 0, z: 0 }))
})
