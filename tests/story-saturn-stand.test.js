import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { advance, story } from '../stories/saturn/story.js'
const { mount } = await story.world()
const start = () => ({at:100,flags:{dust:true,bars:31,sacks:31,gaps:3},paid:['lamps','door','count']})
test('the stand, both hiding places, genuine transfers and a stale final touch',t=>{
  let peak = 0
  for (const [width,height] of [[390,844],[1280,800],[844,390],[360,780]]) {
    for (const shelf of [true,false]) {
      let saved = start(), stale = false
      const scene = new T.Scene(), ends = [], fees = []
      const ctx = { scene,width,height,still:width>height,
        get s() { return {quests:{'st-saturn':saved}} },
        act(id,evidence) {
          if (stale) return {ok:false,stale:true}
          const next = advance(saved,{...evidence,id})
          assert.notEqual(saved,next)
          fees.push(...next.due)
          saved = JSON.parse(JSON.stringify(next))
          return {ok:true}
        },
        onEnd(status) { ends.push(status) }
      }
      let v = mount(ctx)
      const play = (id,last=false) => {
        const p = v.targets[id]
        assert.ok(p.x>22 && p.x<width-22 && p.y>22 && p.y<height-22,id)
        assert.ok(v.tap({x:width*0.4,y:height*0.1}).miss)
        if (last) {
          stale = true
          assert.ok(v.tap(p).stale)
          assert.ok(!v.outcome)
          stale = false
        }
        const off = shelf ? 22 : -22
        assert.equal(v.tap({x:p.x+off,y:p.y+off})?.hit,id)
        assert.equal(v.tap(p),undefined)
        v.tick(1.15)
        let draws = 0
        scene.traverseVisible(o=>{ if (o.isMesh) draws++ })
        peak = Math.max(peak,draws)
      }
      play('slip')
      play('hand')
      play('wax-left')
      play('wax-right',true)
      assert.equal(saved.at,110)
      assert.ok(saved.flags.junior)
      assert.equal(fees[0].denarii,60)
      v.dispose()
      v = mount(ctx)
      play('book')
      play(shelf ? 'roll' : 'handle')
      play(shelf ? 'shelf' : 'jar',true)
      assert.equal(saved.at,120)
      assert.deepEqual(fees.map(x=>x.key),['junior','hide'])
      assert.equal(saved.flags.lostPage,shelf?'witnesses':'buyer')
      v.dispose()
      assert.deepEqual(ends,['won','won'])
      assert.equal(scene.children.length,0)
    }
  }
  t.diagnostic('Stand visible meshes '+peak)
  assert.ok(peak<60)
})
test('leaving the stand twenty times before placement never hires or pays',()=>{
  const scene = new T.Scene()
  let left=0
  for (let i=0;i<20;i++) {
    const state = start()
    if (i%2) state.at=110
    const v = mount({scene,s:{quests:{'st-saturn':state}},act:()=>assert.fail('early transfer'),
      onEnd(status) {assert.equal(status,'left'); left++}})
    v.tap(Object.values(v.targets)[0])
    v.tick(0.31)
    v.leave()
    v.dispose()
    v.dispose()
    assert.equal(scene.children.length,0)
  }
  assert.equal(left,20)
})
