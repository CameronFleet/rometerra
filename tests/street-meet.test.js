// A talk that waits (meet): after the fight at the tombs the groom, Rufus and the bay come out of Lucius's footsteps first, and nobody
// speaks before they stand apart.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
process.env.ROME_MAP = '2'
await import('../stories/runtime.js')
const { street } = await import('../stories/street.js'), { elevation } = await import('../src/map/geography.js')
const { script } = await import('../stories/horse/street.js'), { story } = await import('../stories/horse/story.js')
const rider = story.actions.find((a) => a.id === 'rider'), gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

function after(fight) {
  const p = { x: fight.x - 9, z: fight.z - 6 }, said = [], notes = []
  const host = { notify: (t) => notes.push(t), speech: (rows) => said.push(rows), travel: ({ x, z, arrival }) => { p.x = x; p.z = z; arrival?.() } }
  const st = street(script, { p, view: { faces: 0, screen: () => [0, 0, 2] }, root: new Group(), ground: (x, z) => elevation(x, z), host })
  st.know({ at: 160, flags: {} })
  for (let i = 0; i < 40; i++) st.tick(0.05)
  for (let i = 0; i < 40; i++) { p.x += 9 / 40; p.z += 6 / 40; st.tick(0.05) }
  for (let i = 0; i < 20; i++) st.tick(0.05)
  st.know({ at: 170, flags: {} })
  st.enter(rider, { id: 'rider', data: {}, commit: () => ({ ok: true }) }, { at: 170, flags: {} })
  const places = ['groom', 'rufus', 'bay'].map((k) => [k, script.people[k].stays(170, {})])
  const off = () => Math.max(...places.map(([k, q]) => { const a = st.cast.find((c) => c.key === k); return a ? gap(a, q) : 99 }))
  const first = off()
  const goal = st.goal()
  p.x = goal.x + 2; p.z = goal.z - 1
  st.go()
  const atOnce = said.length
  let t = 0
  while (!said.length && t < 12) { st.tick(0.05); t += 0.05 }
  return { first, atOnce, t, off: off(), said, notes }
}
test('a tap straight after the fight: they walk to their places first, and then the talk begins', () => {
  for (const fight of [{ x: 294, z: 621 }, { x: 296, z: 623 }]) {
    const r = after(fight)
    assert.ok(r.first > 1, 'they start out of place: ' + r.first.toFixed(1))
    assert.equal(r.atOnce, 0, 'nobody speaks yet')
    assert.equal(r.said.length, 1, 'then once')
    assert.ok(r.off <= 1.05, 'everybody within a metre of his place: ' + r.off.toFixed(2))
    assert.ok(r.t > 0.2 && r.t < 6, r.t.toFixed(1) + ' s')
    assert.equal(r.notes.filter((n) => /on his way/.test(n)).length, 1)
    console.log('waited', r.t.toFixed(1), 's')
  }
})
