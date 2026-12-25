import test from 'node:test'
import assert from 'node:assert/strict'
import { stageFrame } from '../stories/ctx.js'
import { sparrowFight } from '../stories/sparrow.js'
import { rackGame } from '../stories/count.js'
import { doorsSave } from './m2-doors-fixture.js'

for (const fight of [false, true]) test((fight ? 'Sparrow' : 'rack') + ' render fault returns to the city with progress intact', t => {
  const old = globalThis.document
  const children = new Set(), classes = new Set()
  const classList = { contains: k => classes.has(k), toggle() {}, add: k => classes.add(k), remove: k => classes.delete(k) }
  const body = { classList, append: node => children.add(node) }
  globalThis.document = { body, createElement: () => ({
    querySelector: () => ({ classList }), querySelectorAll: () => [{}, {}, {}],
    remove() { children.delete(this) },
  }) }
  t.after(() => { if (old) globalThis.document = old; else delete globalThis.document })
  const warn = t.mock.method(console, 'warn', () => {})
  const fault = Error('renderer failed')
  const s = doorsSave()
  s.quests.doors = fight ? { at: 14, flags: { sparrow: 5 } } : { at: 10, flags: { rails: 3 } }
  const before = structuredClone(s)
  const view = { renderer: {
    domElement: { clientWidth: 390, clientHeight: 844 },
    getContext: () => ({ isContextLost: () => false }),
    render() { throw fault },
  } }
  const exits = []
  const host = { s, view, onEnd: status => exits.push(status), save: () => assert.fail('unexpected save') }
  if (fight) sparrowFight(host)
  const stage = fight ? view.storyStage : rackGame(host, body, () => assert.fail('unexpected grant'))
  assert.equal(children.size, 1)
  stageFrame(() => stage.frame(0.04), fight ? stage.leave : () => { stage.dispose(); exits.push('left') })
  assert.equal(warn.mock.calls.length, 1)
  assert.equal(warn.mock.calls[0].arguments[0], fault)
  assert.deepEqual(exits, ['left'])
  assert.equal(view.storyStage, undefined)
  assert.equal(children.size + classes.size, 0)
  assert.deepEqual(s, before)
  let frames = 0
  stageFrame(() => frames++, () => assert.fail())
  assert.equal(frames, 1)
})
