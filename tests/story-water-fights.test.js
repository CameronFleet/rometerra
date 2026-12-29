import test from 'node:test'
import assert from 'node:assert/strict'
import { heroAt } from './arena-sim.js'
import { safeSpot, shapesOf } from '../src/arena/arena.js'
import { inShape } from '../src/arena/foes.js'
import { encounter } from '../stories/water/fights/round.js'

function play(id,skill,seed,level=20) {
  const ends=[],seconds=[0,0,0],moves=new Set(),phases=new Set()
  const fight=encounter(id,{ hero:heroAt(level),random:()=>(seed=seed*16807%2147483647)/2147483647,
    open:(x,z)=>Math.hypot(x,z)<=5.35, onEnd:s=>ends.push(s), onPhase:k=>phases.add(k) })
  const { q,f,me }=fight
  fight.tick(10000)
  assert.equal(q.t,0)
  fight.attack()
  let previous,seen,n=0
  while (!fight.ended && q.t<370000) {
    const t=f.tele
    if (t && previous!==t) {
      n++
      previous=t
      moves.add(t.key)
      seen=skill==='idle' || skill==='beginner' && n%6===0
      assert.equal(shapesOf(q).length,1)
      assert.ok(safeSpot(q,me))
      assert.ok(t.ms>=2700)
    }
    if (t) {
      assert.equal(fight.hint==='Clear',!inShape(t,me.x,me.z))
      if (!seen && q.t-t.start>=(skill==='good' ? 600 : 1050)) {
        const dest=t.float || safeSpot(q,me,{react:0})
        if (dest) seen=fight.walk(dest)
      }
    } else if (q.you.fight<0 && !f.dash) fight.attack()
    seconds[q.phase]+=0.04
    fight.tick(40)
  }
  assert.notEqual(q.status,'play',id+' timed out '+skill)
  if (skill==='idle') assert.equal(q.status,'lost')
  fight.leave()
  assert.equal(ends.length,1)
  return { time:q.t/1000, seconds, won:q.status==='won', moves, phases, fight }
}
for (const id of ['minders','gang']) test(id+' three players and a stationary veteran',t=>{
  assert.equal(play(id,'idle',3,99).won,false)
  for (const skill of ['idle','beginner','good']) {
    const wins=Array.from({length:24},(_,i)=>play(id,skill,i+1)).filter(r=>r.won)
    const mean=Math.round(wins.reduce((a,b)=>a+b.time,0)/wins.length)
    t.diagnostic(skill+' '+wins.length+'/24 in '+(mean||0)+'s')
    if (skill==='idle') assert.equal(wins.length,0)
    if (skill==='good') {
      assert.equal(wins.length,24)
      const phases=[0,1,2].map(i=>wins.reduce((a,w)=>a+w.seconds[i],0)/wins.length)
      t.diagnostic('Brawling 20 phase means in seconds '+phases.map(v=>v.toFixed(2)).join(' / '))
      const total=phases.reduce((a,b)=>a+b)
      assert.ok(id==='gang'?total>=60 && total<=75:total>=53 && total<=67)
      for (const w of wins) {
        assert.equal(w.fight.q.stats.boomHits,0)
        assert.ok(w.fight.dodged)
        assert.equal(w.phases.size,2)
        if (id==='gang') {
          assert.ok(w.fight.slack)
          assert.equal(w.moves.size,4)
        }
      }
    }
  }
})
test('loss restores threshold and gentler warnings',()=>{
  const fight=encounter('gang',{hero:heroAt(15),phase:2,losses:2})
  assert.equal(fight.f.hp,Math.floor(fight.f.max*0.33))
  assert.ok(fight.q.steady)
  fight.attack()
  fight.tick(20)
  fight.leave()
  assert.ok(fight.ended)
})

import * as T from 'three'
import { group, lens, free } from '../stories/water/kit.js'
import { bout } from '../stories/water/fights/mount.js'
import { doorsSave } from './m2-doors-fixture.js'

for (const aspect of [390/844,844/390,1280/800]) test('hold, aim through the city lens and leave '+aspect,()=>{
  for (const id of ['gang','minders']) {
    const scene=new T.Group(),root=group(scene,89,12,5)
    const ctx={ scene,aspect,camera:{hold(){},release(){}},s:doorsSave(),data:{},sound(){},prompt(){},say(){},checkpoint(){} }
    const view=lens(ctx,root), world=bout(ctx,root,view,id)
    world.tick(0)
    scene.updateMatrixWorld()
    const target=world.model.men[0].g.localToWorld(new T.Vector3(0,1.1,0)).project(view.camera)
    const ray=new T.Raycaster()
    ray.setFromCamera(target,view.camera)
    assert.ok(Math.abs(target.x)<0.95 && Math.abs(target.y)<0.8)
    world.tap(ray.intersectObject(scene)[0])
    assert.ok(world.fight.started)
    world.tick(2.25)
    assert.ok(world.fight.f.tele)
    world.dispose()
    free(root)
    assert.equal(scene.children.length,0)
  }
})

test('a missed roll with a guaranteed point cannot finish a stationary fight',()=>{
  for (const id of ['gang','minders']) {
    const f=encounter(id,{hero:heroAt(99),random:()=>0.99999})
    f.f.hp=1
    f.attack()
    for(let i=0;i<250 && !f.ended;i++) f.tick(40)
    assert.ok(f.f.hp>=1)
    assert.equal(f.dodged,false)
    assert.notEqual(f.q.status,'won')
  }
})

test('each restored phase keeps its two defeats and the float always lands on open sand',()=>{
  for(const phase of [1,2]){
    const phases=[]
    const open=(x,z)=>Math.hypot(x,z)<=5.35
    const e=encounter('gang',{hero:heroAt(20),phase,open,losses:2,onPhase:n=>phases.push(n)})
    e.attack()
    e.tick(40)
    assert.deepEqual(phases,[])
    assert.ok(e.q.steady)
    if(phase===2){
      e.walk({x:0,z:5.2})
      while(!e.f.tele && e.q.t<9000)e.tick(40)
      const t=e.f.tele
      assert.ok(t.float)
      assert.equal(inShape(t,t.float.x,t.float.z),false)
      assert.ok(e.walk(t.float))
    }
  }
})

// Cover the interior of each shape, including both edges and the centre.
// A beginner looks for clear paving after 600 ms then walks at STRIDE.
// Use actual rays and the same floor plane the thumb receives.
for (const aspect of [390/844,844/390,1280/800]) for (const id of ['minders','gang'])
test(id+' dodge from across each warning '+aspect,t=>{
  for(const [phase,move] of (id==='gang'?[[0,'grab'],[0,'sweep'],[1,'stone'],[2,'club']]:
    [[0,'haymaker'],[1,'charge'],[2,'swing']])){
    const scene=new T.Group(),root=group(scene,0,0,0)
    const ctx={scene,aspect,camera:{hold(){},release(){}},s:doorsSave(),data:{job:id,phase},floor:()=>0,sound(){},prompt(){},checkpoint(){}}
    const view=lens(ctx,root), ring=bout(ctx,root,view,id)
    const e=ring.fight,{q,me,f}=e
    e.attack()
    while(f.tele?.key!==move && q.t<25000) e.tick(40)
    const shape=f.tele
    assert.equal(shape?.key,move)
    assert.ok(shape.ms>=2700)
    ring.tick(0)
    const lensAtStart=view.camera.clone()
    const ray=new T.Raycaster()
    const point=(x,z)=>new T.Vector3(x,0,z)
    let n=0,escaped=0
    // Reset just the actor, target clock and wave for independent samples.
    const wave={...f.wave}
    for(let i=-12;i<=12;i+=2) for(let j=-12;j<=12;j+=2){
      const x=shape.x+shape.r*i/12,z=shape.z+shape.r*j/12
      if(!inShape(shape,x,z) || !q.open(x,z)) continue
      n++
      const screen=point(x,z).project(lensAtStart)
      assert.ok(Math.abs(screen.x)<1 && Math.abs(screen.y)<1,move+' cropped '+screen.toArray())
      q.t=shape.start
      f.tele=shape
      f.wave={...wave}
      f.dash=null
      q.you.hp=q.you.max
      Object.assign(me,{x,z})
      e.walk(me)
      for(let ms=0;ms<600;ms+=40)e.tick(40)
      const visible=(x,z)=>{
        const p=point(x,z).project(lensAtStart)
        return Math.abs(p.x)<0.94 && p.y>-.48 && p.y<.78
      }
      const out=safeSpot({...q,open:(x,z)=>q.open(x,z)&&(inShape(shape,x,z)||visible(x,z))},me,{react:0})
      if(!out) continue
      assert.ok(shape.ms-out.ms-600>=900)
      const from=point(out.x,out.z).project(lensAtStart)
      ray.setFromCamera(from,lensAtStart)
      const hit=ray.intersectObject(root).find(h=>h.object.visible)
      if(!hit) continue
      ring.tap(hit)
      while(f.tele && q.t<shape.at+40)e.tick(40)
      if(!inShape(shape,me.x,me.z))escaped++
    }
    t.diagnostic(move+' escaped '+escaped+'/'+n)
    assert.ok(n>=5 && escaped>=0.8*n,move+' '+escaped+'/'+n)
    ring.dispose()
    free(root)
  }
})
