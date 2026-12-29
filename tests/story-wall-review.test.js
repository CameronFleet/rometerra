import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { fresh,restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { runtime } from '../stories/runtime.js'
import { registerStories,begin,current,checkpoint,follow,skip } from '../stories/engine.js'
import { story,places,actions } from '../stories/wall/story.js'
import { mount } from '../stories/wall/world.js'
import { bind } from '../stories/old.js'
import { legacy } from '../stories/wall/convert.js'
import { safeSpot } from '../src/arena/arena.js'
import '../src/quests/quests.js'
import { encounter } from '../stories/wall/fights/segomar.js'
const specs=registerStories([story])
bind(specs[0],story.wages,{wall:true})
const reload=s=>restore(JSON.stringify(saveFile(s)),null)
const slot=s=>s.receipts.stories.slots.wall
const wall=s=>s.quests['st-wall']
const place=id=>places[actions.find(a=>a.id===id).goal.place]
function setup(id,flags={}) {
 const s=fresh()
 assert(begin(s,'wall'))
 Object.assign(wall(s),{at:actions.find(a=>a.id===id).at,flags})
 assert(follow(s,'wall'))
 return reload(s)
}
globalThis.innerWidth=390
globalThis.innerHeight=844
async function visit(s) {
 const root=new T.Group(),p={...place(current(s,'wall').id)},lens=new T.PerspectiveCamera(49,390/844,1,470)
 let saved=reload(s),w
 const wrapped={...specs[0],world:async()=>({mount:ctx=>w=mount(ctx)})}
 const r=runtime({s,p,view:{rootAt:()=>root,drawnCamera:lens,renderer:{domElement:{clientWidth:390,clientHeight:844}}},
   save(){saved=reload(s)},hud(){},stop(){},close(){},notify:console.log},[wrapped])
 function tick(n=1,dt=.05){
  for(let i=0;i<n;i++)r.frame(dt)
  if(r.shot){lens.fov=r.shot.fov;lens.updateProjectionMatrix();lens.position.fromArray(r.shot.eye);lens.lookAt(...r.shot.aim);lens.updateMatrixWorld()}
  root.updateMatrixWorld(true)
 }
 function tap(key,n=10){
   const o=typeof key==='string'?root.getObjectByName('light-'+key):key
   assert(o,key+' missing')
   const v=o.getWorldPosition(new T.Vector3()).project(lens)
   assert(Math.abs(v.x)<1&&Math.abs(v.y)<1)
   const x=(v.x+1)*195,y=(1-v.y)*422
   assert(r.press(x,y)?.(x,y,false,.08))
   tick(n)
 }
 function talk(){while(r.line?.[2]==='Continue'){r.advance();tick()}}
 await r.ready
 tick(3)
 return {r,p,root,tick,tap,talk,get w(){return w},get saved(){return saved}}
}
test('the opening shows the working shield and the head beside it',async()=>{
 for(const [id,part] of [['strap','buckle'],['turn','rimLeft'],['paint','brush']]){
   const v=await visit(setup(id))
   v.talk()
   const shield=v.root.getObjectByName('working shield')
   v.w.root.traverse(o=>{ if(o.material) assert.equal(o.material.defines?.RIGID_BODY,1,id+' adds the hill twice') })
   assert.ok(shield,id)
   const bounds=new T.Box3().setFromObject(shield)
   const mid=bounds.getCenter(new T.Vector3())
   const left=mid.clone(), right=mid.clone()
   left.x=bounds.min.x
   right.x=bounds.max.x
   const share=(right.project(v.w.camera).x-left.project(v.w.camera).x)/2
   assert.ok(share>.38 && share<.73,id+' '+share)
   assert.ok(v.root.getObjectByName('Lucius head'))
   assert.ok(v.root.getObjectByName(part))
   v.r.dispose()
 }
})
test('a visible rival mesh always takes priority over the stop radius',async()=>{
  const v=await visit(setup('bout',{kit:'shield'}))
  const m=v.w.match
  const point=m.hero.g.localToWorld(new T.Vector3(0,1.85,0))
  assert.equal(m.isSelf({object:m.rival.weapon,point}),false)
  assert.ok(m.isSelf({object:m.hero.head,point}))
  v.r.dispose()
})
test('a loaf cannot cancel the safety floor on the same tick',()=>{
  const h=encounter({kit:'shield',random:()=>.52})
  h.attack()
  for(let i=0;i<486;i++)h.tick(50)
  h.walk(h.loaf)
  h.tick(150)
  assert.equal(h.result,'lost')
  assert.equal(h.q.you.hp,1)
})
test('a counter chosen inside the opening gets the one guaranteed roll',()=>{
  let seed=2
  const h=encounter({kit:'shield',random:()=>(seed=seed*16807%2147483647)/2147483647})
  const {q,f,me}=h
  h.attack()
  let last,open,reply
  while(q.t<12000 && !h.result){
    if(f.tele && f.tele!==last && q.t-f.tele.start>=500){
      last=f.tele
      h.walk(safeSpot(q,me,{react:0}))
    }
    if(open && !reply && q.t>=open+2100){ h.attack(); reply=true }
    for(const e of h.tick(50)){
      if(e.type==='open' && !open) open=q.t
      if(e.returnMove) return assert.ok(e.dmg>0)
    }
  }
  assert.fail('no return')
})
test('the verdict during the signal outranks a later old bout',()=>{
  const s=setup('bout')
  s.quests[legacy]={at:8,flags:{bout:'stood'}}
  assert.ok(checkpoint(s,'wall',{step:'bout',judged:'lost'}))
  assert.ok(follow(s,'wall'))
  assert.equal(wall(s).flags.bout,'lost')
})
test('a damaged optional record does not block the passage',()=>{
  const s=fresh()
  s.quests[legacy]={at:7}
  s.games={sand:{men:{segomar:{won:1}}}}
  const a=reload(s)
  assert.ok(begin(a,'wall'))
  assert.equal(current(a,'wall').id,'passage')
})
test('an old conversation gave no clay, pay the missing supplies once',()=>{
  const s=fresh()
  s.quests[legacy]={at:1}
  assert.ok(begin(s,'wall'))
  assert.ok(skip(s,'wall',slot(s).token).ok)
  assert.equal(s.bag.clay,1)
  assert.equal(s.bag.scrap,2)
})
test('full standing leaves the wage available for play and Skip',async()=>{
  for(const play of [true,false]){
    const s=setup('fees',{bout:'won'})
    s.dignitas=1000
    const before=s.gold
    if(play){
      const v=await visit(s)
      v.talk()
      for(const key of ['tie','purse','other'])v.tap(key)
      v.r.dispose()
    }else assert.ok(skip(s,'wall',slot(s).token).ok)
    assert.equal(s.gold,before+20)
    assert.equal(s.dignitas,1000)
  }
})
test('touch either piece on the rack, save before the lift, then release both grips',async()=>{
  for (const [key,choice,point] of [['hilt','blade',[0,0,1.27]],['boss','shield',[0.33,0.48,0.2]]]) {
    const leaks=new Set()
    const v=await visit(setup('kit'))
    v.talk()
    assert.deepEqual(v.w.allowed(),['hilt','boss'])
    for(const {glow} of v.w.spots.values()){
      glow.traverse(o=>{
        for(const a of [o.material,o.geometry]){leaks.add(a);a.addEventListener('dispose',()=>leaks.delete(a))}
      })
    }
    // Touch the blade or shield face well away from the illuminated grip.
    const item=v.w.spots.get(key).anchor.parent
    const at=item.position.x
    const face=new T.Group()
    item.add(face)
    face.position.set(...point)
    v.tap(face,0)
    assert.equal(wall(v.saved).flags.kit,choice)
    assert.equal(current(v.saved,'wall').id,'practice')
    assert.equal(v.r.presentation,'scene')
    v.tick(16)
    assert.ok(item.position.x<at-0.45)
    v.r.dispose()
    assert.equal(leaks.size,0)
  }
})
test('the last tack saves, then holds the straight bill for five seconds',async()=>{
  const v=await visit(setup('return',{wall:'both'}))
  v.talk()
  v.tap('cord')
  const poster=v.w.spots.get('tack').anchor.parent
  if (v.w.allowed().includes('bill')) v.tap('bill')
  v.tap('tack',0)
  assert.ok(wall(v.saved).done)
  assert.ok(v.r.shot)
  v.tick(60)
  assert.ok(Math.abs(poster.rotation.z)<.001)
  v.tick(42)
  assert.equal(v.r.shot,null)
  v.r.dispose()
})
test('hints and recaps only mention available actions at this place',async()=>{
  for(const [id,flags,trace,stale] of [
    ['practice',{rusticus:true,bis:true},[],/partner/i],
    ['return',{wall:'both'},['cord'],/another/i],
    ['wall',{wall:'both'},[],/give me|or turn/i]
  ]){
    const s=setup(id,flags)
    assert.ok(checkpoint(s,'wall',{step:id,trace}))
    const v=await visit(s)
    while(v.r.line[2]==='Continue'){
      assert.doesNotMatch(v.r.line[1],stale)
      v.r.advance()
      v.tick()
    }
    assert.doesNotMatch(v.r.line[1],stale)
    v.r.dispose()
  }
  for(const at of [1,7]) {
    const s=fresh()
    s.quests[legacy]={at}
    assert.ok(begin(s,'wall'))
    assert.doesNotMatch(slot(s).data.recap,/to the school|at the south gate/)
  }
})
test('the rematch keeps its guard on Leave and reload',async()=>{
  const v=await visit(setup('return',{kit:'shield',wall:'both'}))
  v.talk()
  v.tap('rematch')
  const {q,f}=v.w.match.fight
  f.hp=Math.floor(f.max*0.58) // (just under the first guard change)
  v.tick(14)
  assert.equal(q.phase,1)
  v.r.advance()
  v.tick()
  v.tap('rematch')
  assert.equal(v.w.match.fight.q.phase,1)
  v.r.dispose()
  const u=await visit(reload(v.saved))
  u.talk()
  u.tap('rematch')
  assert.equal(u.w.match.fight.q.phase,1)
  u.r.dispose()
})
test('the winning blow lands after the verdict is recorded',async()=>{
 const v=await visit(setup('bout',{kit:'blade'}))
 const m=v.w.match,h=m.fight
 let seed=1,warned
 h.q.random=()=>(seed=seed*16807%2147483647)/2147483647
 h.attack()
 while(!h.result){
  const {q,f,me}=h
  if(f.tele && f.tele!==warned && q.t-f.tele.start>500){
    warned=f.tele
    h.walk(safeSpot(q,me,{react:0}))
  }else if(!f.tele&&!f.chain&&q.you.fight<0)h.attack()
  v.tick()
 }
 assert.equal(slot(v.saved).data.judged,'won')
 assert.ok(m.hero.action)
 v.tick(36)
 assert.equal(current(v.saved,'wall').id,'fees')
 v.r.dispose()
})
test('the school lens stays inside the yard and the gate lens inside the posts',async()=>{
  for (const id of ['shield','practice','return','kit','sign','wall','ladder']) {
    const v=await visit(setup(id))
    const at=place(id)
    const eye=new T.Vector3(...v.r.shot.eye)
    if(at===places.school) assert.ok(Math.hypot(eye.x-at.x,eye.z-at.z+5)<10,id)
    else assert.ok(v.w.root.worldToLocal(eye).z<=5.9,id)
    v.r.dispose()
  }
})

import { readFileSync } from 'node:fs'
import { man,createBout,giveUp,boutTick,foeOf } from '../src/arena/bout.js'
import { shapesOf,isOpen } from '../src/arena/arena.js'
test('sign in letters, then support either rail and see the chosen names',async()=>{
  const sign=await visit(setup('sign'))
  sign.talk()
  sign.tap('ink')
  sign.tap('foot')
  assert.ok(sign.root.getObjectByName('LU'))
  sign.r.dispose()
  for (const name of ['both','ferox']) {
    const v=await visit(setup('fresh',{wall:name}))
    v.talk()
    v.tap(name==='both'?'leftRail':'rightRail')
    assert.equal(current(v.saved,'wall').id,'return')
    v.tick(196)
    for(const text of name==='both'?['LUCIUS','SEGOMAR']:['FEROX']){
      const letters=v.root.getObjectByName(text)
      assert.ok(letters?.children.length && letters.children.every(o=>o.visible))
    }
    v.r.dispose()
  }
})
