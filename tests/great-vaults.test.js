import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, ceilings } = await import('../src/landmarks/great.js')
const { cameraBoxes } = await import('../src/landmarks/landmark-view.js')
const { solids, reach, underVaults } = await import('../src/graphics/boom.js')
const { elevation } = await import('../src/map/geography.js')

const all = Object.values(great).filter((o) => !o.bowl && o.w * o.d < 20000)
const walls = solids(all.flatMap((o) => cameraBoxes(o, o)), elevation)
const vaults = solids(all.filter((o) => o.ceiling).flatMap((o) => cameraBoxes({ ...o, boxes: ceilings(o) }, o)), elevation)
const near = (o, t, e) => ({ x: o.x + (e.x - o.x) * t, y: o.y + (e.y - o.y) * t, z: o.z + (e.z - o.z) * t })
const clear = (index, q) => { // is this point outside every box? (a look from high above it that ends there)
  const high = { x: q.x, y: q.y + 200, z: q.z }
  return reach(index, high, q, { pad: 0, margin: 0 }) === 1
}
// Where the lens would stand, and where it does, `long` metres from his head.
function look(x, z, yaw, long, up = 0.29) {
  const him = { x, y: elevation(x, z) + 1.6, z }, flat = Math.cos(up) * long
  const eye = { x: x + Math.sin(yaw) * flat, y: him.y + Math.sin(up) * long, z: z + Math.cos(yaw) * flat }
  const short = reach(walls, him, eye)
  return { him, before: near(him, short, eye), after: near(him, underVaults(walls, vaults, him, eye, short), eye) }
}
test('at the steps of Castor the lens stays out of the vaults of the Basilica Julia', () => {
  const { before, after } = look(6, 24, 4.35, 22)
  assert.ok(!clear(vaults, before), 'without the rule it stands in one')
  assert.ok(clear(vaults, after) && clear(walls, after))
  assert.ok(Math.hypot(after.x - 6, after.z - 24) > 12, 'and still well back from him')
})
test('beside the podium of every temple the lens is never inside stone', () => {
  let looks = 0
  const bad = []
  for (const id of ['castor', 'saturn', 'concord', 'vespasian', 'mark1', 'moneta', 'capitol', 'vesta']) {
    const o = great[id]
    if (!o) continue
    for (let u = -o.w / 2 - 14; u <= o.w / 2 + 14; u += 3.5) for (let v = -o.d / 2 - 14; v <= o.d / 2 + 14; v += 3.5) {
      if (Math.abs(u) < o.w / 2 && Math.abs(v) < o.d / 2) continue
      const x = o.x + u * o.c + v * o.s, z = o.z + v * o.c - u * o.s, him = { x, y: elevation(x, z) + 1.6, z }
      if (!clear(walls, him) || !clear(vaults, him)) continue
      for (let k = 0; k < 8; k++) for (const long of [18, 22, 34]) {
        const { after } = look(x, z, (k * Math.PI) / 4 + 0.2, long)
        looks++
        if (!clear(walls, after) || !clear(vaults, after)) bad.push([id, u.toFixed(1), v.toFixed(1), k, long].join(' '))
      }
    }
  }
  assert.ok(looks > 3000, looks + ' looks')
  assert.deepEqual(bad.slice(0, 8), [], bad.length + ' of ' + looks)
})
