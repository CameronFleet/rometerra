import test from 'node:test'
import assert from 'node:assert/strict'
import { stroll, figures, fill } from '../tools/street/kit/crowd.js'
import { crowdMood } from '../src/people/crowd-mood.js'
import colosseum from '../tools/street/plan/colosseum.js'
import circus from '../tools/street/plan/circus.js'

test('those who walk the steps never jump, float off or stand still for good', () => {
  for (const [name, plan] of Object.entries({ colosseum, circus })) {
    const paths = plan.crowd.paths()
    assert.ok(paths.length >= 8 && paths.length <= 16, name)
    paths.map(stroll).forEach((q, k) => {
      let was = null, there = 0, moved = 0
      for (let t = 0; t < 300; t += 1 / 20) {
        const p = q.at(t)
        assert.ok(p.every(Number.isFinite))
        if (p[5] && was) { const d = Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]); assert.ok(d < 0.2, `${name} ${k}: ${d}`); moved += d }
        if (p[5]) there++
        was = p[5] ? p : null
      }
      assert.ok(there > 2000 && moved > 30, `${name} ${k}`)
    })
  }
})
test('leaping and jeering pass; with less movement nobody stirs; between shows somebody does', () => {
  const now = {}, crowd = { leap: (v) => (now.leap = v), boo: (v) => (now.boo = v), look: (x, z, v) => (now.look = [x, z, v]), stir: (x, z, r, v) => (now.stir = [x, z, r, v]), someone: () => [5, 6] }
  const m = crowdMood(() => 0.5)
  m.jump(1); m.jeer(1)
  for (let i = 0; i < 10; i++) m.frame(0.05, crowd, { at: [1, 2], hot: 0.8 })
  assert.equal(now.leap, 1); assert.equal(now.boo, 1); assert.deepEqual(now.look.slice(0, 2), [1, 2]); assert.equal(now.stir[3], 0.8)
  m.frame(0.05, crowd, { at: [1, 2], hot: 0.8, still: true })
  assert.deepEqual([now.leap, now.boo, now.stir[3]], [0, 0, 0])
  let most = 0
  for (let i = 0; i < 600; i++) { m.frame(0.05, crowd, { quiet: true }); most = Math.max(most, now.stir[3]) }
  assert.equal(now.leap, 0); assert.equal(now.boo, 0); assert.ok(most > 0.5)
})
test('the far seats stay cheap', () => { assert.ok(figures.slight.n <= 6 && figures.cloth.n <= 2); assert.ok(fill) })
test('the nearest are drawn in full, everyone once, and all plainly again when the lens is gone', async () => {
  const T = await import('three'), { crowd } = await import('../tools/street/kit/crowd.js'), { crowd: plan } = colosseum
  const people = fill(plan.rows(), plan.options), c = crowd(T, people, { far: 0, fine: 48 }), get = (n) => c.group.children.find((o) => o.name === 'crowd ' + n)
  c.share(0.88); c.version('near')
  const sizes = (n) => { const o = get(n), a = o.geometry.attributes.mood.array; let k = 0; for (let i = 0; i < o.geometry.instanceCount; i++) if (a[i * 4 + 3]) k++; return k }, all = () => ['seated', 'plain', 'slight', 'fine'].reduce((s, n) => s + sizes(n), 0)
  c.eye(0, 60, 0); const none = all(); assert.equal(sizes('fine'), 0)
  const near = people.find((p) => !p.stand && p.when < 0.5)
  c.eye(near.x, near.y + 1, near.z); assert.equal(sizes('fine'), 48); assert.equal(all(), none)
  for (let i = 0; i < 40; i++) c.eye(near.x * (1 - i / 60), near.y + 1, near.z * (1 - i / 60)), assert.equal(all(), none)
  c.eye(0, 60, 0); assert.equal(sizes('fine'), 0); assert.equal(all(), none)
})
