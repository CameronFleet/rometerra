// Whoever speaks in a story's street talk stays in the picture: the closing words, the work between two halves of a talk, and what
// the story has set down there. Real frames without a browser (fake-page.js).
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { page } = await import('./fake-page.js')
const T = await import('../src/streaming/three-core.js')
const { crosses, solids } = await import('../src/graphics/boom.js'), { createView } = await import('../view.js'), { fresh } = await import('../src/game/game.js'), { great } = await import('../src/landmarks/great.js')
const steps = createView(page.canvas, fresh())
let step
do step = steps.next()
while (!step.done)
const view = step.value, { camera } = view, PLAN = !!great['house-clodia']
let clock = 0
const frames = (p, n) => { for (let i = 0; i < n; i++) view.render(p, [], null, null, (clock += 0.016), 0.016, null, null) }
const face = (q) => new T.Vector3(q.x, view.floor(q.x, q.z) + 1.68, q.z)
const shown = (q) => { const v = face(q).project(camera); return v.z < 1 && Math.abs(v.x) < 0.94 && Math.abs(v.y) < 0.94 }
const speak = (who) => page.panel.dispatchEvent(new CustomEvent('speaker', { detail: who }))
const cast = (folk, props = []) => view.storyCast(Object.defineProperties((name) => folk[name], { here: { value: true }, all: { value: Object.entries(folk).map(([key, q]) => ({ key, ...q, shown: true })) }, props: { value: props } }))

test('the last cart: the laundress speaks first of the closing words, and the lens does not leave for the clerk', { skip: !PLAN }, () => {
  const p = { x: -304, z: 115 }, folk = { Clerk: { x: -302.4, z: 116 }, Laundress: { x: -308.4, z: 114.6 } }
  cast(folk)
  page.veil.hidden = true
  frames(p, 60)
  page.veil.hidden = false
  view.frameTalk('story', p, 'Clerk', ['Clerk', 'Laundress'])
  speak('Clerk')
  frames(p, 130)
  assert.ok(shown(folk.Clerk))
  speak('Laundress')
  frames(p, 130)
  assert.ok(shown(folk.Laundress))
  // The closing words: the panel opens under the clerk's name, then the first line is hers.
  view.frameTalk('story', p, 'Clerk', ['Clerk', 'Laundress'])
  speak('Laundress')
  frames(p, 130)
  assert.ok(shown(folk.Laundress), 'she is in the picture while she speaks')
  speak('Clerk')
  frames(p, 130)
  assert.ok(shown(folk.Clerk), 'and he when it is his turn')
  page.veil.hidden = true
  frames(p, 90)
})

test('a short piece of work between two halves of a talk: the lens stays; when he walks off it goes', { skip: !PLAN }, () => {
  const p = { x: -77, z: -175 }
  cast({ Eros: { x: -76, z: -176 } })
  page.veil.hidden = true
  frames(p, 60)
  page.veil.hidden = false
  view.frameTalk('story', p, 'Eros', ['Eros'])
  frames(p, 130)
  const there = camera.position.clone()
  page.veil.hidden = true
  view.holdTalk(2.9)
  frames(p, 150)
  assert.ok(camera.position.distanceTo(there) < 0.05, 'it stays where it was')
  page.veil.hidden = false
  frames(p, 5)
  page.veil.hidden = true
  frames(p, 90)
  assert.ok(camera.position.distanceTo(there) > 8, 'and without work it goes back to his own view')
  page.veil.hidden = false
  view.frameTalk('story', p, 'Eros', ['Eros'])
  frames(p, 130)
  page.veil.hidden = true
  view.holdTalk(2.9)
  frames({ x: -78, z: -174.4 }, 90)
  assert.ok(camera.position.distanceTo(there) > 8, 'nor does it wait for somebody who has walked away')
})

test('the spear of the sale does not stand before the auctioneer’s face', { skip: !PLAN }, () => {
  const p = { x: -12, z: -15 }, q = { x: -15.2, z: -15.6 }
  cast({ Calca: q })
  const look = (props) => {
    cast({ Calca: q }, props)
    page.veil.hidden = true
    frames(p, 90)
    page.veil.hidden = false
    view.frameTalk('story', p, 'Calca', ['Calca'])
    frames(p, 130)
    return camera.position.clone()
  }
  const free = look([]), g = view.floor(q.x, q.z), k = 0.35
  // (A spear right on the line the lens would choose without it.)
  const spear = [{ x: q.x + (free.x - q.x) * k, z: q.z + (free.z - q.z) * k, w: 0.12, d: 0.12, yaw: 0, base: g, up: 0, h: 3.4 }]
  assert.ok(crosses(solids(spear), free, face(q), 0.05))
  assert.ok(!crosses(solids(spear), look(spear), face(q), 0.05))
  page.veil.hidden = true
  frames(p, 60)
})
