// Looking up out of doors (boom.js lookUp, lowBoom): dragged past level the lens comes in low behind him and looks at the hill.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
process.env.ROME_MAP = '2'
const { LOOK, lookUp, lowBoom } = await import('../src/graphics/boom.js')
const { elevation } = await import('../src/map/geography.js')
const deg = (a) => (a * 180) / Math.PI
const all = LOOK.level - LOOK.top
test('at level nothing changes, and from there it goes on without a step', () => {
  assert.deepEqual([lookUp(0).share, lookUp(0).view, lookUp(0).boom], [0, -LOOK.level, LOOK.level])
  let last = lookUp(0)
  for (let up = 0.005; up <= all; up += 0.005) {
    const q = lookUp(up)
    assert.ok(q.view > last.view, 'the picture always goes up with his finger')
    assert.ok(q.boom <= last.boom + 0.004 && q.share >= last.share, 'at ' + up)
    for (const k of ['share', 'view', 'boom']) assert.ok(Math.abs(q[k] - last[k]) < 0.03, k + ' jumps at ' + up)
    last = q
  }
})
test('it looks 50 to 60 degrees up, and he stays at the foot of the picture', () => {
  const q = lookUp(all)
  assert.ok(deg(q.view) > 50 && deg(q.view) < 60, deg(q.view) + '')
  for (let up = 0.3; up <= all; up += 0.02) {
    const { view, boom } = lookUp(up) // his eyes are seen `boom` below level the other way: so far under the middle
    assert.ok(deg(view + boom) < LOOK.fov / 2 + 1, 'his head has left the picture at ' + up)
    assert.ok(deg(view + boom) > 0, 'he is above the middle at ' + up)
  }
})
test('the lens is never under the ground, on the steepest hills too, and has no jump as he turns', () => {
  let seen = 0
  for (const [X, Z] of [[-20, -10], [-60, 90], [-150, 40], [-137, -78], [35, 195], [100, 180], [60, 430], [-114, 573], [-277, 538]]) for (const up of [0.3, 0.6, 0.9, all]) {
    const { boom } = lookUp(up), origin = { x: X, y: elevation(X, Z) + 1.55, z: Z }
    for (let a = 0; a < 6.28; a += 0.1) {
      const [sx, sz] = [Math.sin(a), Math.cos(a)], d = lowBoom(elevation, origin, sx, sz, boom, 25)
      assert.ok(d >= 0 && d <= 25)
      for (let k = 0.05; k <= 1; k += 0.05) { const e = d * k; assert.ok(origin.y + Math.sin(boom) * e > elevation(origin.x + sx * Math.cos(boom) * e, origin.z + sz * Math.cos(boom) * e) + 0.2, `${X},${Z} up ${up} way ${a} at ${e}`) }
      seen++
    }
  }
  assert.ok(seen > 2000)
})
test('on level ground it stands as far off as the ground allows', () => {
  const d = lowBoom(() => 0, { x: 0, y: 1.55, z: 0 }, 0, 1, lookUp(all).boom, 25)
  assert.ok(Math.abs(1.55 + Math.sin(lookUp(all).boom) * d - LOOK.clear) < 0.05 && d > 1.6 && d < 3.5, d + '')
  assert.equal(lowBoom(() => 0, { x: 0, y: 1.55, z: 0 }, 0, 1, 0.17, 25), 25)
})
test('it stays up while he stands, comes down as he walks on, and never in a fight, a talk or a room', () => {
  const src = readFileSync(new URL('../view.js', import.meta.url), 'utf8')
  assert.match(src, /const steady = seeing \|\| inside \|\| fight \|\| opponent \|\| vista \|\| duo \|\| talkShot \|\| fightLens/)
  assert.match(src, /strode && handled > 0\.35/)
})
