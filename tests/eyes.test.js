// First person: zooming in past the closest view goes into Lucius's eyes, zooming out comes back.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LOOK } from '../src/graphics/boom.js'
const view = readFileSync(new URL('../view.js', import.meta.url), 'utf8')
const EYES = new Function('return ' + view.match(/const EYES = (\{.*?\})/)[1])()
// The two controls as they are written, with a small world round them.
const T = { MathUtils: { clamp: (v, a, b) => Math.min(b, Math.max(a, v)) } }
const part = view.match(/\n    orbit\(dx, dy = 0\) \{[\s\S]*?\n    reset\(\) \{/)[0].replace(/\n    reset\(\) \{$/, '')
let clock = 0
const make = (at = 25) => new Function('T', 'EYES', 'NEAREST', 'LOOK', 'performance', `let pushed = -1e4, reached = -1e4, zoom = ${at}, eyes = false, pressed = 0, pitch = 0.2, yaw = 0, handled = 0, vista = null, room = null
  const state = { bath: {} }, byHand = () => {}, endTalk = () => {}
  return { ${part} get now() { return { zoom, eyes, pitch } } }`)(T, EYES, 3, LOOK, { now: () => clock })

test('Zooming in with the button, the wheel and two fingers ends in his eyes, and out comes back to the closest view', () => {
  for (const [how, inward, outward] of [['button', (v) => v.zoom(-2.5), (v) => v.zoom(2.5)], ['wheel', (v) => v.zoom(-0.4), (v) => v.zoom(0.4)], ['fingers', (v) => v.pinch(0.95), (v) => v.pinch(1.05)]]) {
    const v = make()
    let n = 0
    while (!v.now.eyes && n++ < 200) (clock += 300), inward(v)
    assert.ok(v.now.eyes, how)
    assert.equal(v.now.zoom < 3.3, true, how)
    for (n = 0; v.now.eyes && n < 20; n++) outward(v)
    assert.ok(!v.now.eyes && v.now.zoom < 4, how)
    assert.ok(v.now.pitch >= LOOK.level, 'and it looks level again')
  }
})
test('A little more at the closest view does not throw him into it', () => {
  const v = make(3)
  v.zoom(-0.3)
  assert.equal(v.now.eyes, false)
  v.zoom(0.1)
  v.zoom(-0.4)
  assert.equal(v.now.eyes, false, 'and it is forgotten when he zooms out')
})
test('One sweep from far off stops at the closest view', () => {
  const v = make()
  for (let i = 0; i < 40; i++) (clock += 16), v.pinch(0.9)
  assert.equal(v.now.zoom, 3)
  assert.equal(v.now.eyes, false)
  clock += 400
  for (let i = 0; i < 6; i++) (clock += 16), v.pinch(0.9)
  assert.equal(v.now.eyes, true, 'once more, and he is in')
})
test('He looks freely up and down', () => {
  const v = make(3)
  v.eyes(true)
  v.orbit(0, -5000)
  assert.equal(v.now.pitch, -EYES.most)
  v.orbit(0, 9000)
  assert.equal(v.now.pitch, EYES.most)
})
test('The near plane cannot cut a wall open: its corner is nearer than he comes to one', () => {
  for (const [fov, aspect] of [[EYES.tall, 393 / 659], [EYES.tall, 0.99], [EYES.wide, 1440 / 900], [EYES.wide, 852 / 393]]) {
    const h = Math.tan((fov * Math.PI) / 360)
    assert.ok(EYES.near * Math.hypot(1, h, h * aspect) < 0.25, `${fov} ${aspect}`)
  }
})
test('Fights, conversations and views from elsewhere have the usual lens; nothing fades and nobody is left out in his eyes; it is not saved', () => {
  assert.match(view, /const seeing = eyes && !\(fight \|\| opponent \|\| vista \|\| duo \|\| talkShot \|\| fightLens \|\| absent\)/)
  assert.match(view, /const want = veil \? LEFT : seeing \|\| /)
  assert.match(view, /const veil = o\.holds && [^\n]*!inside && !seeing/) // (the veil at a garden's wall: never in his eyes, never indoors)
  assert.match(view, /if \(seeing \|\| \(inside && !hallOver\)\) ghosts\.clear\(\)/)
  assert.doesNotMatch(view, /state\.eyes/)
})
