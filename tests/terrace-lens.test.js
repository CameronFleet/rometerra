import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { solids, sightBlockers, bringNear, soften, overOrUnder, leading, catchUp, LAG, screens, ghostStep, LEFT, STEEP, UNDER, RISE, FLOOR } = await import('../src/graphics/boom.js')
const { great, greats, within, without } = await import('../src/landmarks/great.js'), { cameraBoxes } = await import('../src/landmarks/landmark-view.js')
const { elevation } = await import('../src/map/geography.js'), { deck } = await import('../src/landmarks/landmarks.js'), { groundTop, railing } = await import('../src/buildings/hill-view.js'), { plan } = await import('../models/gardens-far.js')

// Lucius disappeared at the foot of the Temple of Claudius (26 Dec): its garden lies 13 m over the street and covered him, and as boom.js takes
// no box that ends below its building's floor, nothing knew that its walls stood in the way.
test('no long wall of a great building is lost on the way to the lens', () => {
  const lost = greats.filter((o) => !o.kit).flatMap((o) => cameraBoxes(o, o).filter((b) => !(b.h > 0) && Math.max(b.w, b.d) > 5).map((b) => o.id + ' ' + b.w.toFixed(0) + ' x ' + b.d.toFixed(0)))
  assert.deepEqual(lost, [])
})
test('at the foot of the Temple of Claudius its terrace fades, in the garden it does not', () => {
  const o = great.divusclaudius, index = solids(cameraBoxes(o, o), elevation), yaw = 0.42
  const sees = (x, z, y, off, up) => sightBlockers(index, { x: x + Math.sin(yaw) * off, y: y + up, z: z + Math.cos(yaw) * off }, [0.95, 1.4, 1.85].map((h) => ({ x, y: y + h, z }))).size
  for (const [x, z] of [[341, 236], [344, 238], [349, 240]]) for (const [off, up] of [[30, 10], [35, 9]]) assert.equal(sees(x, z, elevation(x, z), off, up), 1, x + ',' + z)
  const { x, z } = without(o, 20, 50) // (the south walk: nothing but the low hedge behind him)
  assert.equal(sees(x, z, o.base, 35, 9), 0)
})
test('the raised floor of a garden is ground to the lens', () => {
  for (const o of greats.filter((o) => o.kit)) for (let u = -o.w / 2; u < o.w / 2; u += 7) for (let v = -o.d / 2; v < o.d / 2; v += 7) {
    const { x, z } = without(o, u, v)
    assert.ok(groundTop(x, z) >= elevation(x, z) + deck(x, z) - 0.01, o.id + ' ' + within(o, x, z).map((n) => n.toFixed(0)))
  }
})
test('and so is the railing on its edge, all along and nowhere else', () => {
  const [x0, , , x1, top] = plan.rail.box
  let far = 0
  for (const o of greats.filter((o) => o.kit)) {
    for (const q of o.laid.pieces.filter((q) => q.k === 'rail')) for (let u = x0 * q.sx; u <= x1 * q.sx; u += 0.25) {
      const p = without(o, q.x + u * Math.cos(q.yaw), q.z - u * Math.sin(q.yaw))
      assert.ok(Math.abs(railing(p.x, p.z) - top * q.sy) < 0.06, o.id + ' ' + railing(p.x, p.z))
    }
    for (let i = 0; i < 40; i++) far += railing(o.x + 400 + i * 3, o.z)
  }
  assert.equal(far, 0)
})
test('it looks over a garden from afar and under its floor close to the wall, and does not dither', () => {
  const wall = (at, high = 8) => (x, z) => (z > at ? high : -Infinity), rail = () => 0.95, look = (s, at, high) => overOrUnder(s, 0, 0, 0, 0, 1, 35, wall(at, high), rail)
  assert.equal(overOrUnder({}, 0, 0, 0, 0, 1, 35, () => -Infinity, rail), null)
  assert.equal(overOrUnder({}, 0, 0, 7.5, 0, 1, 35, wall(1), rail), null, 'up there, or on its last steps, nothing is in the way')
  const far = look({}, 18)
  assert.ok(!far.low && far.whole * 18.6 >= 9 && far.whole < 0.6)
  for (const at of [0.5, 1, 2, 4]) {
    const q = look({}, at)
    assert.ok(q.low, at + ' m')
    for (let d = 0.6; d <= UNDER; d += 0.6) assert.ok(d <= at || 1.55 + q.slope * d <= 7.51, 'under the floor all the way')
  }
  assert.ok(!look({}, 1, 1.3).low, 'a low terrace has no room under it')
  // He walks to the wall and away again: one change each way, the second farther out than the first.
  const s = {}, there = []
  for (let at = 18, was = false; at > 0.5; at -= 0.1) { const { low } = look(s, at); if (low !== was) there.push(at), (was = low) }
  for (let at = 0.5, was = true; at < 18; at += 0.1) { const { low } = look(s, at); if (low !== was) there.push(at), (was = low) }
  assert.equal(there.length, 2, there.join())
  assert.ok(there[1] > there[0] + 0.8, there.join())
  for (let at = there[0] + 0.2; at < 18; at += 0.1) {
    const q = look({}, at)
    assert.ok(q.whole <= Math.tan(1) && q.head <= STEEP + 1e-9, 'never steeper than that')
    // 48,-976 at Lucullus' garden: 6 to 7.5 m from the wall the railing cut him off below the hair.
    // (It looks every 0.6 m along its line, so the railing may still come up to his belt, no higher.)
    assert.ok(8.95 - q.whole * at < 0.95, at.toFixed(1) + ' m from the wall the railing hides his body')
  }
})
test('over steep ground the lens comes nearer along its own line and no higher than a third over its usual height', () => {
  const o = { x: 3, y: 5, z: -2 }, eye = { x: 12, y: 47, z: 8 }, was = { ...eye }
  bringNear(o, eye, RISE * FLOOR)
  assert.ok(Math.abs(eye.y - o.y - RISE * FLOOR) < 1e-9)
  for (const a of ['x', 'z']) assert.ok(Math.abs((eye[a] - o[a]) / (was[a] - o[a]) - (eye.y - o.y) / (was.y - o.y)) < 1e-9)
  const low = { x: 20, y: 12, z: 20 }
  assert.deepEqual(bringNear(o, { ...low }, RISE * FLOOR), low)
})
test('and softly: no dart, no swinging past, never under the ground, and on level ground nothing is touched', () => {
  const o = { x: 0, y: 1.55, z: 0 }, far = { x: 0, y: 9, z: 35 }, near = { x: 0, y: 11.3, z: 10 }, s = {}, level = () => 0
  assert.deepEqual(soften(s, o, { ...far }, false, 1 / 60, level), far)
  let was = { ...far }, speed = 0, frames = 0
  for (; frames < 120; frames++) {
    const e = soften(s, o, { ...near }, true, 1 / 60, level), now = Math.hypot(e.y - was.y, e.z - was.z) * 60
    assert.ok(Math.abs(now - speed) < 45, 'frame ' + frames + ': from ' + speed.toFixed(0) + ' to ' + now.toFixed(0) + ' m/s')
    assert.ok(e.z <= was.z + 1e-6 && e.z > near.z - 0.3, 'past the place')
    ;[was, speed] = [e, now]
  }
  assert.ok(Math.hypot(was.y - near.y, was.z - near.z) < 0.05, 'and it gets there')
  for (let i = 0; i < 120; i++) was = soften(s, o, { ...far }, false, 1 / 60, level)
  assert.deepEqual(was, far)
  assert.equal(s.on, false)
  const hill = (x, z) => (z > 12 ? 14 : 0), t = {}
  soften(t, o, { ...far }, false, 1 / 60, hill)
  for (let i = 0; i < 60; i++) { const e = soften(t, o, { ...near }, true, 1 / 60, hill); assert.ok(e.y >= hill(e.x, e.z) + 0.55, 'under the ground') }
})
// He ran up to the wall at Lucullus' garden and the railing hid him all the way: the lens was where it should have been a fifth of a second before.
test('running up to the wall he is not hidden by its railing, but for the moment when the lens goes under the floor', () => {
  const H = 7.8, R = 0.95, L = 33, dt = 1 / 30, floor = (x, z) => (z > 0 ? H : -Infinity), rail = (x, z) => (z > 0 && z < 0.6 ? R : 0)
  const run = (pace, lead) => {
    const s = {}, hid = []
    let climb = 0
    for (let z = -26, i = 0; z < -0.8; z += pace * dt, i++) {
      const o = { x: 0, y: 1.55, z }, q = lead ? leading(s, 0, z, dt) : { x: 0, z }, g = overOrUnder(s, q.x, q.z, 0, 0, 1, L, floor, rail), eye = { x: 0, y: 1.55 + 0.27 * L, z: z + L }
      const lift = g && !g.low ? Math.max(0, g.whole * L - eye.y, 1.55 + g.head * L - eye.y) : 0
      climb = i ? climb + (lift - climb) * (1 - Math.exp(-dt * (lift > climb ? 16 : 2.2))) : lift // (as view.js does)
      eye.y += climb
      bringNear(o, eye, RISE * FLOOR)
      if (g?.low) (eye.y = 1.55 + g.slope * UNDER), (eye.z = z + UNDER)
      soften(s, o, eye, !!g, i ? dt : 0, g?.low ? () => 0 : (x, z) => Math.max(0, floor(x, z)))
      const at = 1.7 + ((eye.y - 1.7) * -z) / (eye.z - z) // (how high his face's line to the lens is at the edge)
      if (eye.z > 0 && at > H - 0.6 && at < H + R) hid.push(z)
    }
    return hid.length * dt
  }
  for (const pace of [4.75, 9.5, 11.5]) assert.ok(run(pace, true) <= 0.2, pace + ' m/s: hidden for ' + run(pace, true).toFixed(2) + ' s')
  assert.ok(run(9.5, false) > 0.4, 'without the lead he was')
})
test('the lead is none for a man who stands or is set down elsewhere, and never long', () => {
  const s = {}
  assert.deepEqual(leading(s, 5, 5, 0), { x: 5, z: 5 })
  assert.deepEqual(leading(s, 5, 5, 1 / 60), { x: 5, z: 5 })
  assert.deepEqual(leading(s, 80, -40, 1 / 60), { x: 80, z: -40 })
  let q
  for (let i = 1, x = 80; i < 200; i++) q = [leading(s, (x += 0.4), -40, 1 / 60).x - x, x]
  assert.ok(q[0] > 2 && q[0] <= 2.6 + 1e-9, q[0])
  for (let i = 0; i < 60; i++) q = leading(s, 159.6, -40, 1 / 60)
  assert.ok(Math.abs(q.x - 159.6) < 0.01)
})
test('under the floor the wall before him goes almost altogether, upper stones and all; what lies aside or behind him stays', () => {
  const o = great.lucullus, him = { x: -30, z: -972 }, eye = { x: him.x + Math.sin(0.42) * UNDER, z: him.z + Math.cos(0.42) * UNDER }
  const walls = o.laid.pieces.filter((q) => /^retain/.test(q.k)).map((q) => ({ ...without(o, q.x, q.z), y: q.y }))
  const gone = walls.filter((q) => screens(q, him, eye))
  for (const y of [0, 3.9]) assert.ok(gone.some((q) => Math.abs(q.y - y) < 0.2 && Math.abs(q.z + 970.3) < 0.2 && Math.abs(q.x + 27.5) < 0.2), 'height ' + y)
  assert.ok(gone.length < 12 && walls.length > 60, gone.length + ' of ' + walls.length)
  assert.ok(!screens({ x: him.x - 6, z: him.z - 6 }, him, eye) && !screens({ x: him.x + 9, z: him.z + 1 }, him, eye))
  assert.equal(ghostStep(0.3, LEFT, 10, undefined, LEFT), LEFT)
  assert.equal(ghostStep(0.3, LEFT, 10), 0.3)
})
test('from under the floor it looks at him and not where he was; elsewhere at the same point as ever', () => {
  const s = { low: false }, dt = 1 / 30
  let x = 0, focus = 0, aim = 0
  const steps = (n) => { for (let i = 0; i < n; i++) (x += 9.5 * dt), leading(s, x, 0, dt), (focus += (x - focus) * (1 - Math.exp(-dt * LAG))), (aim = focus + s.vx * catchUp(s, dt)) }
  leading(s, 0, 0, 0), steps(40)
  assert.equal(aim, focus)
  s.low = true
  steps(20)
  assert.ok(x - focus > 0.8 && Math.abs(x - aim) < 0.25, (x - aim).toFixed(2))
  s.low = false
  steps(40)
  assert.equal(aim, focus)
})
