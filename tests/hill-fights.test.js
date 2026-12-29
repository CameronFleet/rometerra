import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { Group } from 'three'
import { turf } from '../src/city/world.js'
import { elevation } from '../src/map/geography.js'
import { deck } from '../src/landmarks/landmarks.js'
import { slopeAt } from '../src/terrain/stairs.js'
import { lift } from '../src/map/viae.js'
import { fightMarks } from '../src/arena/fight-marks.js'
import { person } from '../art.js'
import { street } from '../stories/switch.js'

// The city adds the hill when things are drawn (art.js stand, landscape.js relief). Whoever adds it as well has them float out of the
// picture: on 26 Dec nobody saw the Ninth Guest, 16 m up on the Esquiline. Here: every place anybody fights at, in the street stories and outside.
const places = turf.map((e) => ({ name: e.name, x: e.x, z: e.z }))
for (const id of Object.keys(street)) {
  if (!existsSync(new URL('../stories/' + id + '/street.js', import.meta.url))) continue
  const files = [await import('../stories/' + id + '/street.js'), ...(id === 'feud' ? [await import('../stories/feud/onstreet.js')] : [])]
  const script = files.flatMap((m) => Object.values(m)).find((v) => v?.beats && v.people)
  assert.ok(script, id + ' has its script')
  for (const b of script.beats.filter((b) => b.fight)) {
    const found = new Map(), put = (q) => q?.x != null && found.set(q.x + ',' + q.z, q)
    put(b.room)
    for (const k of b.foes || [b.who]) for (let at = 0; at <= 400; at++) try { put(script.people[k].stays(at, {})) } catch {}
    assert.ok(found.size, id + ' ' + b.steps[0] + ' has a place')
    for (const q of found.values()) places.push({ name: id + ' ' + b.steps[0], x: q.x, z: q.z })
  }
}
const floor = (x, z) => { const up = deck(x, z), stair = !up && slopeAt(x, z); return stair ? Math.max(elevation(x, z), stair.y) : elevation(x, z) + up }
const node = () => ({ append() {}, classList: { add() {}, remove() {}, toggle() {} }, style: {}, dataset: {}, setAttribute() {}, querySelector: () => null })
globalThis.document ??= { createElement: node, head: node(), body: node(), querySelector: () => null, querySelectorAll: () => [] }

test('fights: whoever is fought, the red and the gold ring are drawn on the ground, on every hill and on the level', () => {
  const y = +/r\.g\.position\.set\(f\.x, ([\d.]+), f\.z\)/.exec(readFileSync(new URL('../src/arena/arena-view.js', import.meta.url), 'utf8'))?.[1]
  assert.ok(y >= 0 && y < 0.2, 'arena-view.js stands him on the ground and leaves the hill to art.js')
  const { g } = person('porter'), scene = new Group(), marks = fightMarks(scene), wrong = []
  let high = 0, level = 0
  for (const { name, x, z } of places) {
    elevation(x, z) > 1 ? high++ : level++
    const near = (what, drawn) => Math.abs(drawn - floor(x, z)) < 0.35 || wrong.push(name + ' ' + what + ' ' + (drawn - floor(x, z)).toFixed(1) + ' m off at ' + x + ',' + z)
    g.position.set(x, y, z)
    g.updateMatrixWorld(true)
    near('the man', g.matrixWorld.elements[13])
    marks.cast(0, { x, z, sh: 'circle', r: 2, a: 0, start: 0, ms: 1000 })
for (const [u, w] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const h = lift(x + u, z + w); if (h < 0.2 && scene.children[0].position.y < h + 0.05) wrong.push(name + ': the red lies under the footway') }
    near('the red', scene.children[0].position.y + elevation(x, z))
    scene.traverse((m) => m.isMesh && m.frustumCulled && wrong.push(name + ': three may leave the red out'))
    scene.traverse((m) => m.isMesh && m.renderOrder >= 0 && wrong.push(name + ': a faded house in front hides the red'))
    marks.boom(0)
    marks.open(0)
    marks.frame({ t: 0, foes: [{ i: 0, x, z, hp: 5, open: 900, moves: [] }] })
    if (scene.children[0]) near('the ring', scene.children[0].position.y + elevation(x, z))
    scene.traverse((m) => m.isMesh && m.frustumCulled && wrong.push(name + ': three may leave the ring out'))
    marks.drop(0)
    scene.clear()
  }
  assert.deepEqual(wrong, [])
  assert.ok(high >= 15 && level >= 15, high + ' high, ' + level + ' level')
  console.log(places.length, 'places,', high, 'on a hill')
})
