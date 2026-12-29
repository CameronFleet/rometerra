// Round 13: diagonal walking, any-angle routes, the touch stick and the
// street camera kept out of walls.
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { heading, step } from '../src/ui/desktop.js'
import { lineClear, smooth, turns, lookAhead, stick, stickHeading } from '../src/player/movement.js'
import { solids, solidAt, reach, settle, occluders, ease } from '../src/graphics/boom.js'
import { route, walkable, sites, objects, distance, reach as siteReach } from '../src/city/world.js'
import { journey } from '../src/map/roads.js'
import { restore, fresh } from '../src/game/game.js'

const open = () => true
const walled = (x, z) => z > -1 // row z = -1 and beyond is wall

test('Diagonal keys walk at the same speed as straight ones', () => {
  for (const yaw of [0, 0.14, 0.9, -2.3]) {
    const straight = heading(new Set(['w']), yaw),
      diagonal = heading(new Set(['w', 'd']), yaw)
    assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.z) - 1) < 1e-9)
    const a = step({ x: 0.2, z: 0.3 }, straight, 3, open),
      b = step({ x: 0.2, z: 0.3 }, diagonal, 3, open)
    assert.ok(Math.abs(Math.hypot(a.x - 0.2, a.z - 0.3) - 3) < 1e-9)
    assert.ok(Math.abs(Math.hypot(b.x - 0.2, b.z - 0.3) - 3) < 1e-9, 'diagonal covers the same ground')
  }
  // Stick headings match the keys: up is W, up-right is W+D.
  assert.deepEqual(stickHeading(stick(0, -60, 44), 0.4), heading(new Set(['w']), 0.4))
  const ur = stickHeading(stick(30, -30, 44), 0.4),
    wd = heading(new Set(['w', 'd']), 0.4)
  assert.ok(Math.abs(ur.x - wd.x) < 1e-9 && Math.abs(ur.z - wd.z) < 1e-9)
})

test('Walking diagonally into a wall glides along it instead of sticking', () => {
  const dir = { x: Math.SQRT1_2, z: -Math.SQRT1_2 }
  const q = step({ x: 0, z: 0 }, dir, 2, walled)
  assert.ok(q, 'not stuck')
  assert.ok(q.x > 2 * 0.6 - 1e-9, 'glides along the wall at a fair pace: ' + q.x)
  assert.ok(Math.round(q.z) > -1, 'never enters the wall')
  // A shallow angle glides at nearly full speed; a head-on push stops.
  const shallow = step({ x: 0, z: 0 }, { x: Math.cos(0.2), z: -Math.sin(0.2) }, 2, walled)
  assert.ok(shallow.x > 1.9)
  assert.equal(step({ x: 0, z: -0.4 }, { x: 0, z: -1 }, 1, walled), null)
  // Corner rule: a diagonal through a blocked corner slides instead of cutting it.
  const pillar = (x, z) => !(x === 1 && z === 1)
  const c = step({ x: 0, z: 0 }, { x: Math.SQRT1_2, z: Math.SQRT1_2 }, 1.2, pillar)
  assert.ok(c && !(Math.round(c.x) === 1 && Math.round(c.z) === 1))
})

test('The touch stick has a dead zone, an analog range and runs at the rim', () => {
  assert.equal(stick(3, 2, 44), null)
  const half = stick(0, -22, 44)
  assert.ok(Math.abs(half.magnitude - 0.5) < 1e-9 && !half.running)
  const rim = stick(80, 0, 44)
  assert.equal(rim.magnitude, 1)
  assert.ok(rim.running)
  assert.ok(Math.abs(Math.hypot(rim.x, rim.y) - 1) < 1e-9)
})

test('Routes across open ground have no stair-steps and never cut a blocked corner', smaller, () => {
  // [from, to, most turns allowed]: open plaza walks bend at most once;
  // longer ones round buildings keep a handful of real corners.
  const pairs = [
    [{ x: 5, z: 30 }, { x: -12, z: 45 }, 0],
    [{ x: -8, z: 0 }, { x: 9, z: 14 }, 1],
    [{ x: -3, z: 20 }, { x: 12, z: -6 }, 1],
    [{ x: -20, z: 22 }, { x: 22, z: -9 }, 5],
    [{ x: 0, z: 3 }, { x: -30, z: 40 }, 3],
    [{ x: 6, z: 9 }, { x: 40, z: 30 }, 6],
    [{ x: -6, z: 8 }, { x: 60, z: -40 }, 5],
  ]
  for (const [a, b, most] of pairs) {
    const grid = route(a, b)
    assert.ok(grid?.length > 5, 'grid route exists')
    const legs = journey(a, b)
    assert.deepEqual(legs.at(-1), grid.at(-1), 'same arrival cell')
    const bends = turns([a, ...legs])
    assert.ok(bends <= most && bends < turns([a, ...grid]) / 2, 'few turns: ' + bends + ' vs grid ' + turns([a, ...grid]))
    // Every leg is walkable cell by cell, with the step() corner rule.
    let from = a
    for (const q of legs) {
      assert.ok(lineClear(from, q, walkable, 0), 'leg clear ' + JSON.stringify([from, q]))
      from = q
    }
    const length = (pts) => pts.reduce((s, q, i) => s + (i ? distance(pts[i - 1], q) : 0), 0)
    assert.ok(length([a, ...legs]) <= length([a, ...grid]) + 1e-6, 'never longer than the grid route')
  }
})

test('Smoothing keeps talk and trade reach intact', () => {
  for (const id of ['flavia', 'titus', 'nia', 'rufus']) {
    const n = sites[id]
    const legs = journey({ x: 0, z: 3 }, n, 0.14)
    const end = legs.at(-1)
    assert.ok(distance(end, n) <= siteReach(n) + 1e-9, id + ' still within reach')
    assert.ok(walkable(end.x, end.z))
  }
})

test('Smoothing goes round a pillar, not through it', () => {
  const blocked = new Set(['3,0', '3,1', '3,-1', '4,0', '4,1', '4,-1'])
  const openGrid = (x, z) => Math.abs(x) < 20 && Math.abs(z) < 20 && !blocked.has(x + ',' + z)
  // A hand-made stair-step route past the pillar.
  const grid = []
  for (let x = 1; x <= 2; x++) grid.push({ x, z: 0 })
  grid.push({ x: 2, z: 1 }, { x: 2, z: 2 }, { x: 3, z: 2 }, { x: 4, z: 2 }, { x: 5, z: 2 }, { x: 5, z: 1 }, { x: 6, z: 0 }, { x: 8, z: 0 })
  const legs = smooth({ x: 0, z: 0 }, grid, openGrid)
  let from = { x: 0, z: 0 }
  for (const q of legs) {
    assert.ok(lineClear(from, q, openGrid, 0))
    from = q
  }
  assert.ok(legs.length < grid.length)
  assert.deepEqual(legs.at(-1), { x: 8, z: 0 })
})

test('Lucius looks a stride ahead along the route', () => {
  const p = { x: 0, z: 0 }
  const a = lookAhead(p, [{ x: 1, z: 0 }, { x: 1, z: 5 }], 1.6)
  assert.ok(Math.abs(a.x - 1) < 1e-9 && Math.abs(a.z - 0.6) < 1e-9)
  assert.deepEqual(lookAhead(p, [{ x: 0.5, z: 0 }], 2), { x: 0.5, z: 0 })
})

test('The camera eye never sits inside a building and pulls in for a wall behind Lucius', () => {
  // A house 10 x 8 m, 7 m tall, its south wall 0.6 m north of Lucius.
  const index = solids([{ x: 0, z: -4.6, w: 10, d: 8, h: 7 }])
  const origin = { x: 0, y: 1.55, z: 0 }
  // Low camera straight behind him (north), inside the house.
  const eye = { x: 0, y: 4, z: -8 }
  assert.ok(solidAt(index, eye.x, eye.y, eye.z))
  const t = reach(index, origin, eye)
  assert.ok(t < 0.2, 'pulled in: ' + t)
  const at = (t) => ({
    x: origin.x + (eye.x - origin.x) * t,
    y: origin.y + (eye.y - origin.y) * t,
    z: origin.z + (eye.z - origin.z) * t,
  })
  const q = at(t)
  assert.equal(solidAt(index, q.x, q.y, q.z, 0), null)
  // Turn him round: the same boom to the south is free.
  assert.equal(reach(index, origin, { x: 0, y: 4, z: 8 }), 1)
  // High over the roof is free too; the wall between is faded, not sliced.
  const high = { x: 0, y: 14, z: -30 }
  assert.equal(reach(index, origin, high), 1)
  const ghosts = occluders(index, high, [{ x: 0, y: 1.2, z: 0 }])
  assert.equal(ghosts.size, 1)
  // Orbit all round at several zooms: the settled eye is never inside.
  for (let a = 0; a < Math.PI * 2; a += 0.1)
    for (const d of [3, 8, 25])
      for (const pitch of [0.17, 0.3, 0.6]) {
        const e = {
          x: Math.sin(a) * Math.cos(pitch) * d,
          y: 1.55 + Math.sin(pitch) * d,
          z: Math.cos(a) * Math.cos(pitch) * d,
        }
        const r = reach(index, origin, e)
        const p = {
          x: origin.x + (e.x - origin.x) * r,
          y: origin.y + (e.y - origin.y) * r,
          z: origin.z + (e.z - origin.z) * r,
        }
        assert.equal(solidAt(index, p.x, p.y, p.z, 0), null, 'eye inside at ' + [a, d, pitch])
      }
  // The pull-in is quick and the spring back out gentle.
  assert.ok(ease(1, 0.2, 0.1, 20, 3.2) < 0.4)
  assert.ok(ease(0.2, 1, 0.1, 20, 3.2) < 0.5)
  // Springing back out across a building hops past it instead of parking inside.
  const across = solids([{ x: 0, z: -10, w: 6, d: 4, h: 5 }])
  const far = { x: 0, y: 3, z: -24 }
  assert.equal(reach(across, origin, far), 1)
  for (let t = 0.3; t < 1; t += 0.05) {
    const u = settle(across, origin, far, t, 1)
    const q = { x: 0, y: 1.55 + (3 - 1.55) * u, z: -24 * u }
    assert.equal(solidAt(across, q.x, q.y, q.z, 0), null, 'spring-out parks inside at ' + t)
    assert.ok(u >= t - 1e-9)
  }
  // A building that holds Lucius (an open precinct) never pushes the camera.
  const precinct = solids([{ x: 0, z: 0, w: 40, d: 40, h: 9 }])
  assert.equal(reach(precinct, origin, eye), 1)
})

test('Beside real city walls the default camera eye stays out of every house', smaller, () => {
  const houses = objects.filter((o) => o.kind === 'house' && Math.hypot(o.x, o.z) < 140)
  // M2-W11: houses are turned to their streets; the boxes and the spots beside each wall follow the turn.
  const index = solids(houses.map((o) => ({ x: o.x, z: o.z, w: o.w, d: o.d, h: 7, yaw: o.yaw || 0 })))
  let checked = 0,
    pulled = 0
  for (const o of houses)
    for (const [u, v] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      const c = Math.cos(o.yaw || 0),
        s = Math.sin(o.yaw || 0)
      const dx = u * c + v * s,
        dz = -u * s + v * c
      const out = u ? o.w / 2 + 1 : o.d / 2 + 1
      const x = Math.round(o.x + dx * out),
        z = Math.round(o.z + dz * out)
      if (!walkable(x, z)) continue
      const origin = { x, y: 1.55, z }
      // Camera at a close zoom, looking at Lucius with the wall behind him.
      const eye = { x: x - dx * 6, y: 1.55 + 2.2, z: z - dz * 6 }
      const t = reach(index, origin, eye)
      const q = { x: x - dx * 6 * t, y: 1.55 + 2.2 * t, z: z - dz * 6 * t }
      assert.equal(solidAt(index, q.x, q.y, q.z, 0), null)
      if (t < 1) pulled++
      checked++
    }
  assert.ok(checked > 40 && pulled > checked / 2, checked + ' spots, ' + pulled + ' pulled in')
})

test('Joystick setting saves, and old saves without it still load', () => {
  const s = restore(JSON.stringify({ ...fresh(), stick: false }))
  assert.equal(s.stick, false)
  assert.equal(restore(JSON.stringify({ ...fresh(), stick: 'yes' })).stick, undefined)
  assert.equal(restore(JSON.stringify(fresh())).stick, undefined)
})
