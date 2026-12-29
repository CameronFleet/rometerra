// Real frames of a talk under a great roof, without a browser (fake-page.js): the city is built once, and the lens goes where it should.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { page } = await import('./fake-page.js')
const { hides } = await import('../src/graphics/boom.js'), { createView } = await import('../view.js'), { fresh } = await import('../src/game/game.js'), { great } = await import('../src/landmarks/great.js')
const steps = createView(page.canvas, fresh())
let step
do step = steps.next()
while (!step.done)
const view = step.value, { camera } = view, PLAN = !!great['house-clodia']
let clock = 0
const frames = (p, n) => { for (let i = 0; i < n; i++) view.render(p, [], null, null, (clock += 0.016), 0.016, null, null) }
const off = (p, q) => Math.abs(Math.atan2(Math.sin(Math.atan2(camera.position.x - q.x, camera.position.z - q.z) - Math.atan2(p.x - q.x, p.z - q.z)), Math.cos(Math.atan2(camera.position.x - q.x, camera.position.z - q.z) - Math.atan2(p.x - q.x, p.z - q.z))))
const face = (q) => ({ x: q.x, y: view.floor(q.x, q.z) + 1.68, z: q.z })
const speak = (who) => page.panel.dispatchEvent(new CustomEvent('speaker', { detail: who }))

test('in Clodia\u2019s garden: every frame of a talk runs, and the lens turns to a second speaker whom the first one hides', { skip: !PLAN }, () => {
  const p = { x: 171, z: 160 }, folk = { Vettia: { x: 170, z: 158.2 }, Sextus: { x: 168.6, z: 157.5 } }
  view.storyCast(Object.defineProperties((name) => folk[name], { here: { value: false }, all: { value: Object.entries(folk).map(([key, q]) => ({ key, ...q, shown: true })) }, props: { value: [] } }))
  page.veil.hidden = true
  frames(p, 3)
  const before = camera.position.clone()
  assert.ok(view.frameTalk('story', p, 'Vettia', ['Vettia', 'Sextus']))
  page.veil.hidden = false
  frames(p, 90)
  assert.ok(camera.position.distanceTo(before) > 0.5, 'it goes to the talk')
  assert.ok(off(p, folk.Vettia) < 1.45)
  speak('Sextus')
  frames(p, 90)
  assert.ok(off(p, folk.Sextus) < 1.45, 'he is not seen from behind')
  assert.ok(!hides(camera.position, face(folk.Sextus), { ...folk.Vettia, y: view.floor(170, 158.2) }), 'nor behind her')
  const there = camera.position.clone()
  frames(p, 30)
  assert.ok(camera.position.distanceTo(there) < 0.01, 'and then it holds')
  page.veil.hidden = true
  frames(p, 60)
})
