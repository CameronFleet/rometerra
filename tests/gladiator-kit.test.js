import test from 'node:test'
import assert from 'node:assert/strict'
import { person } from '../art.js'
import { animate, strikePose } from '../src/graphics/animation.js'
import { TYPES, baseKit, dressAs, undress, typeOf } from '../src/arena/gladiator-kit.js'

const cost = (a) => { let draws = 0, tris = 0; a.g.traverseVisible((m) => m.isMesh && (draws++, (tris += (m.geometry.index || m.geometry.attributes.position).count / 3))); return [draws, tris] }
const shapes = (a) => { const l = []; a.g.traverse((m) => m.isMesh && l.push(m, m.geometry, m.visible)); return l }
test('every type is light, goes on, moves, and comes off again', () => {
  for (const type of Object.keys(TYPES)) for (const who of ['hero', 'arena']) {
    const a = person(who, false, baseKit(type), true), before = shapes(a), b = person('arena', false, {}, true)
    for (let feathers = 0; feathers < 5; feathers++) dressAs(a, type, { feathers })
    const [draws, tris] = cost(a)
    assert.ok(draws <= 13 && tris < 6000, type + ' ' + draws + ' ' + tris)
    assert.equal(!!a.second, type === 'dimachaerus')
    assert.equal(!!a.buckler, !['dimachaerus', 'retiarius'].includes(type))
    b.g.position.z = 1.8
    for (let k = 0; k < 3; k++) { strikePose(a, b, 3); for (let i = 0; i < 40; i++) animate(a, i / 60, 1 / 60, false, false, true) }
    a.g.traverse((m) => assert.ok(m.quaternion.toArray().every(Number.isFinite), type))
    a.g.traverse((m) => m.isMesh && assert.ok(m.geometry.attributes.position.array.every(Number.isFinite), type))
    dressAs(a, 'samnite', { helmet: false, shield: false })
    assert.equal(a.buckler, undefined)
    undress(a)
    assert.deepEqual(shapes(a).map((x, i) => x === before[i]).filter((x) => !x), [])
  }
})
test('the old names still find their men', () => {
  assert.equal(typeOf('thracian'), 'thraex')
  assert.equal(typeOf('net'), 'retiarius')
})
