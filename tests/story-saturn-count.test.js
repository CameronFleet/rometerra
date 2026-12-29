import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { mount } from '../stories/saturn/count.js'
import { buildVaults } from '../src/landmarks/aerarium-view.js'
import { fresh } from '../src/game/game.js'
import { advance, current } from '../src/quests/quests.js'
import { count, stock } from '../stories/saturn/rules.js'

function makeVault(s) {
  // buildVaults paints only ashlar and lamp textures on the CPU. The real
  // geometry, quest indices, matrices and picking all run unchanged here.
  const previous = globalThis.document
  const brush = { fillRect() {}, createRadialGradient: () => ({ addColorStop() {} }) }
  globalThis.document = { createElement: () => ({ getContext: () => brush }) }
  try {
    return buildVaults(s)
  } finally {
    if (previous) globalThis.document = previous
    else delete globalThis.document
  }
}

test('the existing vault and quest still own every buffer, branch, XP grant and save', () => {
  const s = fresh()
  const vault = makeVault(s)
  const original = vault.scene.children.slice()
  const ends = []
  let freed = false
  vault.stone.geometry.addEventListener('dispose', () => { freed = true })
  for (const [width,height] of [[390,844],[1280,800]]) {
    const hide = width === 390 ? 'oil' : 'plate'
    s.quests.doors = { at:10, flags:{ hide } }
    const before = s.xp.Scribing
    const stage = mount({
      vault, s, width, height, onEnd(status) {
        ends.push(status)
        stage.dispose()
        if (status === 'won') assert.ok(advance(s,'doors',{status}).ok)
      }
    })
    const room = vault.scene.children.find(m => m.name === 'Third bay')
    const css = (x,y) => {
      const pt = room.localToWorld(new T.Vector3(x,y,0.42)).project(stage.camera)
      return { x:(pt.x+1)*width/2, y:(1-pt.y)*height/2 }
    }
    assert.equal(stage.scene, vault.scene)
    assert.equal(current(s,'doors').id,'count')
    assert.equal(current(s,'doors').xp.Scribing,1000)
    assert.equal(stage.tap(css(0.56,0)).book,'Stamped bars 48 · Plain bars 12 · Sealed sacks 25')
    // The mixed bay is low. Check the wall and jamb can't cover any row.
    const probe = new T.Raycaster()
    vault.scene.updateMatrixWorld()
    for (const kind of ['bars','sacks']) {
      assert.equal(stage.kind,kind)
      for (let i=0; i<5; i++) {
        const y = 6.35-i
        const xy = css(-2.68,y)
        probe.setFromCamera({ x:2*xy.x/width-1, y:1-2*xy.y/height }, stage.camera)
        probe.layers.mask = stage.camera.layers.mask
        probe.near = stage.camera.near
        const first = probe.intersectObjects(vault.scene.children,true)[0]
        assert.ok(first && first.object.geometry !== vault.stone.geometry)
        assert.ok(stage.tap(xy).ok)
        assert.ok(stage.tap(css(2.68,y)).repeat)
      }
      assert.ok(stage.tap(css(-1.8,2.35)).wrong)
      assert.equal(s.xp.Scribing,before)
      assert.ok(stage.tap(css(1.8,2.35)).write)
      stage.tap({ type:'turn' })
    }
    assert.equal(current(s,'doors').id, hide === 'oil' ? 'search' : 'found')
    assert.equal(s.xp.Scribing,before+1000)
    assert.deepEqual(s.quests.doors.flags,{ hide })
    assert.equal(s.quests['st-saturn'],undefined)
    stage.leave()
    stage.dispose()
    assert.deepEqual(vault.scene.children,original)
    assert.equal(freed,false)
  }
  assert.deepEqual(ends,['won','won'])
})

test('no save needed, and abandoning half a count cannot affect a retry', () => {
  const scene = new T.Scene(), ends = []
  const ctx = { scene, s:Object.freeze({}), onEnd: result => ends.push(result) }
  for (let i=0; i<20; i++) {
    const c = mount(ctx)
    assert.equal(c.data.bars,0)
    c.tap({type:'mark',row:2})
    assert.equal(c.data.bars,4)
    if (i%2) c.leave()
    c.dispose()
    c.tap({type:'mark',row:3})
    c.leave()
    assert.equal(c.data.bars,4)
    assert.equal(scene.children.length,0)
  }
  assert.deepEqual(ends,Array(20).fill('left'))
})

test('April takes both reports in either order, even when old prompts fire again', () => {
  const saved = count({}, { type:'mark',kind:'bars',row:0 }).data
  const scene = new T.Group(), ends = [], prompts = []
  const c = mount({ scene, data:saved, onEnd:r => ends.push(r),
    prompt(label,fn) { prompts.push({label,fn}) },
    checkpoint() { assert.fail('April cannot write a checkpoint') },
    act() { assert.fail('April cannot trigger the January film') } })
  assert.equal(c.data.bars,0)
  for (const kind of ['sacks','bars']) {
    prompts.at(-1).fn()
    assert.equal(c.kind,kind)
    for (const row of [4,0,1,3,2]) c.tap({type:'mark',row})
    c.tap({type:'point',row:4,slot:stock[kind][4]})
  }
  assert.equal(c.outcome,'won')
  c.tap({type:'rub'})
  prompts[0].fn()
  c.leave()
  c.dispose()
  assert.deepEqual(ends,['won'])
})
