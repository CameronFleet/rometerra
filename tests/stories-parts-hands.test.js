import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { close } from '../stories/parts/close.js'
import { touch } from '../stories/parts/touch.js'
import { box, V, free } from '../stories/parts/props.js'

const rows = [
  { name:'ring', at:[0,0], line:'Lift it.', next:'pin', move:m => m.rotation.z = 1 },
  { name:'pin', at:[.05,0], line:'Push it.', wrong:'Loose.', make:p => box(p,0x777777,0,0,0,.01,.13,.01) }
]
test('free line, picture and thumb discs survive changes of lens, wrong taps and a drag', () => {
  for (const kind of ['hands','peg','table','wall']) {
    const city = new T.Scene(), scene = new T.Group()
    city.add(scene)
    box(city,0xaa2211,0,1.6,1.6,3,3,.2).name = 'shop sign'
    city.updateMatrixWorld()
    let saved, result, wrong
    const ctx = { scene, hero:{x:0,z:0}, floor:()=>0, data:{}, clearing:()=>()=>{},
      camera:{hold(){},release(){}}, sound(){}, prompt(){}, say:(_,v)=>wrong=v,
      checkpoint:d=>{saved=d;return true}, commit:(_,d)=>{result=d;return {ok:true}} }
    const view = close(ctx,kind), step = touch(ctx,view,'lift',rows)
    const ray = new T.Raycaster()
    function hit({x,y}) {
      scene.updateMatrixWorld()
      ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),view.lens)
      return ray.intersectObject(scene)[0]
    }
    for (const [w,h] of [[390,844],[844,390],[1280,800]]) {
      globalThis.innerWidth = w
      globalThis.innerHeight = h
      step.tick(.5)
      for (const o of [view.hero.head,view.paper,...view.hero.joints.filter((_,i)=>i%2===0)]) {
        const p = o.getWorldPosition(V()).project(view.lens)
        assert.ok(Math.abs(p.x)<1 && Math.abs(p.y)<1 && Math.abs(p.z)<1,kind)
      }
      for (const [key,p] of Object.entries(step.targets)) {
        for (let i=0; i<32; i++) {
          const a = i*Math.PI/16
          const target = { x:p.x+22*Math.cos(a), y:p.y+22*Math.sin(a) }
          const cast = hit(target)
          assert.ok(cast && step.hitTest(key,view.project(cast.point)),kind+' '+key)
          assert.equal(Object.keys(step.targets).filter(k=>step.hitTest(k,target)).length,1)
        }
        hit(p)
        assert.ok(ray.intersectObject(city.children[1]).every(hit => hit.distance > p.depth),kind)
      }
    }
    const { ring,pin } = step.targets
    step.tap(hit(pin))
    assert.equal(wrong,'Loose.')
    const from = hit(ring)
    step.tap({...hit(pin),dragObject:from.object,dragFrom:from.point})
    assert.deepEqual(saved.path,['ring'])
    assert.deepEqual(result.path,['ring','pin'])
    step.dispose()
    assert.equal(scene.children.length,0)
    free(city)
  }
})
