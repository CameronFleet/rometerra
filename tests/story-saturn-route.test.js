import './old-stage.js'
import test from 'node:test'
import { on } from '../stories/switch.js'
import assert from 'node:assert/strict'
import { story } from '../stories/saturn/story.js'
import { route, nearest } from '../src/city/world.js'
import { registerStory } from '../stories/engine.js'

test('the public floor, Basilica, Forum and bank are connected to Saturn',t=>{

  let p = story.places['saturn-steps']
  for (const a of story.actions) {
    const q = story.places[a.goal.place]
    if (p.x===q.x && p.z===q.z) continue
    const path = route(p,q)
    t.diagnostic([a.id,q.x,q.z,path?.length].join(' '))
    assert.deepEqual(path?.at(-1),nearest(q))
    p = q
  }
})

import * as T from 'three'
import { runtime } from '../stories/runtime.js'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { xpFor } from '../src/player/xp.js'
import { safeSpot } from '../src/arena/arena.js'
import { play } from './arena-sim.js'
import { fighter } from '../src/arena/brawl.js'
import { inShape } from '../src/arena/foes.js'
import { current, playing } from '../stories/engine.js'

const brush={fillRect(){},createRadialGradient:()=>({addColorStop(){}})}
const raw=s=>JSON.stringify(saveFile(s))
function runArena(def,s) {
  const q=play(def,fighter(s))
  assert.equal(q.status,'won',def.title)
  return q.status
}

import {readStory} from '../stories/old.js'
import {doorsSave} from './m2-doors-fixture.js'
import {complete,missing} from '../src/quests/quests.js'
import {quests} from '../quests/index.js'
import { city } from '../art.js'
import { great, within } from '../src/landmarks/great.js'
import { storyNotices } from '../src/ui/notices.js'
import { elevation, decks, bridgeNames } from '../src/map/geography.js'
import { solids, slab } from '../src/graphics/boom.js'

// Reuse Rome's own wall, terrace and house volumes, including the ones
// the street camera would fade. Only the canvas for materials is stubbed.
function riverBuildings() {
  const ctx=new Proxy({
    measureText:()=>({width:10}),
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    createLinearGradient:()=>({addColorStop(){}}),
    createRadialGradient:()=>({addColorStop(){}})
  },{get:(t,k)=>t[k]??(()=>{})})
  globalThis.document={
    createElement:()=>({getContext:()=>ctx,style:{},width:1,height:1}),
    body:{classList:{contains:()=>false}},fonts:{load:async()=>{},add(){}}
  }
  const {cut}=city(new T.Scene())
  const bank=story.places.bank
  const nearby=[...new Set([...cut,...cut.houses?.all||[],...cut.terraces||[]])]
    .filter(o=>Math.hypot(o.x-bank.x,o.z-bank.z)<65)
    .flatMap(o=>o.boxes || [o])
  const {boxes}=solids(nearby,elevation)
  assert.ok(boxes.length)
  return boxes
}
const buildings=riverBuildings()
delete globalThis.document
function clearBank(lens,group,id,checked) {
  group.updateMatrixWorld(true)
  const people=['Lucius','Clerk','Torch bearer','Brother']
  group.traverseVisible(o=>{
    if(!o.name || !o.isGroup) return
    const pos=o.getWorldPosition(new T.Vector3())
    if(Math.hypot(pos.x-story.places.bank.x,pos.z-story.places.bank.z)>12) return
    for(const h of people.includes(o.name)?[0.12,0.92,1.52]:[0]) {
      const end=pos.clone().add(new T.Vector3(0,h,0))
      const hit=buildings.find(b=>slab(b,lens.position,end,0.08))
      assert.ok(!hit,id+' '+o.name+' behind '+hit?.ref.k+' at '+hit?.ref.x+','+hit?.ref.z)
    }
    checked.add(id+' '+o.name)
  })
  if(id==='bridge') {
    const b=decks[bridgeNames.indexOf('Aemilius')]
    const v=new T.Vector3(b.x-7,b.y||0,b.z).project(lens)
    assert.ok(Math.abs(v.x)<0.9 && Math.abs(v.y)<0.9,'bridge in frame '+v.toArray())
  }
}

function checkVault(lens,root,aisle) {
  const room=root.getObjectByName(aisle?'Aisle masonry':'Inspection bay')
  assert.ok(room)
  const ray=new T.Raycaster()
  if(aisle) {
    const pitch=-Math.asin(lens.getWorldDirection(new T.Vector3()).y)*180/Math.PI
    assert.ok(pitch>=45 && pitch<=50)
    for(const aspect of [lens.aspect,21/9]) {
      const wide=lens.clone()
      wide.aspect=aspect
      wide.updateProjectionMatrix()
      for(const x of [-1,1]) for(const y of [-1,-0.5,0,0.5,1]) {
        ray.setFromCamera({x,y},wide)
        assert.ok(ray.intersectObject(room).length,'open aisle edge '+[aspect,x,y])
      }
    }
  } else {
    // A bar on the far rack is in view, clear of the clerk and table.
    const v=room.localToWorld(new T.Vector3(-1.59,2.37,-2.15)).project(lens)
    assert.ok(Math.abs(v.x)<1 && Math.abs(v.y)<1,'rack '+v.toArray())
    ray.setFromCamera(v,lens)
    const hit=ray.intersectObject(root)[0]
    assert.equal(hit?.object.parent.name,room.name)
  }
}

let world
const registered=registerStory({...await readStory("saturn"),world:async()=>{
  const mod=await story.world()
  return {mount:ctx=>world=mod.mount(ctx)}
}})
for (const [width,height,old] of [[390,844,false],[1280,800,false],[390,844,true],[1280,800,true],[844,390,true],[844,390,'bank'],[390,844,'journal']]) {
  const bankSave=old==='bank', journal=old==='journal'
  test('runtime hands '+width+(journal?' from the Journal':bankSave?' at the bridge':old?' after April':' from the lamps'),async t=>{
    globalThis.innerWidth=width
    globalThis.innerHeight=height
    globalThis.document={body:{classList:{contains:()=>width===390}},createElement:()=>({getContext:()=>brush})}
    const {x,z}=story.places['saturn-steps']
    let s=journal?doorsSave({x,z,motion:'auto'}):fresh()
    delete s.intro
    if(!journal) s.quests=old?{'open-door':{at:13,done:true},doors:{at:14,flags:{hide:'oil'}}}:{}
    if(bankSave) {
      s.quests.doors={at:19,done:true}
      s.quests.lepidus={at:3}
    }
    if(journal) {
      // Finished before the story was switched on.
      const live=on.saturn
      on.saturn=false
      assert.ok(complete(s,'doors'))
      assert.ok(complete(s,'lepidus'))
      on.saturn=live
      Object.assign(s.flags,{title:'scriba',aquila:'covered'})
      s.quests.doors.flags={hide:'oil',aquila:'cover'}
    }
    s.xp.Brawling=xpFor(75)
    const initial=s.gold
    const p={...story.places['saturn-steps']}
    const camera=new T.PerspectiveCamera(34,width/height,0.085,382)
    camera.position.set(100,19,-169)
    camera.lookAt(0,0,0)
    camera.updateMatrixWorld()
    let previous,active='',count=0,attempt=0,bout,steps=0
    const root=new T.Group()
    let stored=raw(s),backup
    const store={getItem:()=>backup,setItem:(k,v)=>{backup=v}}
    const host={p,s,view:{rootAt:()=>root,renderer:{domElement:{clientWidth:width,clientHeight:height}},camera,screen:()=>[-90,-90,0]},
      startArena(def,{onEnd}){bout=()=>onEnd(runArena(def,s,p));return ()=>{}},
      save:()=>{stored=raw(s)},source:()=>({store,key:'s',raw:stored}),travel(to){
        const path=route(p,to)
        assert.ok(path)
        // The simulated walk crosses a cell at a time. Let a held notice
        // run on the street before arriving at the next scene.
        for(const q of path) {
          Object.assign(p,q)
          notices.tick(0.2)
          steps++
        }
        to.arrival()
      },hud(){},stop(){},notify(){},close(){}}
    Object.assign(host,{actions:x=>x,btn:(title,act)=>title+' '+act,display(){}})
    let r=runtime(host,[registered])
    t.after(()=>{r.dispose();delete globalThis.document})
    const assets=()=>structuredClone([s.gold,s.xp,s.flags,s.dignitas,s.kit,s.unlocks,s.papers,
      ...story.replaces.map(k=>s.quests[k])])
    const beforeReplay=assets()
    let left=false,reloaded=false,baseline
    if(journal) {
      assert.deepEqual(r.rows().map(q=>[q.name,q.old,q.act]),[['Dust at Saturn',true,'storyReplay saturn']])
      assert.ok(r.replayStory('saturn'))
      assert.ok(r.replayStory('saturn',-1))
      baseline=structuredClone([s.quests['st-saturn'],s.receipts.stories,p.x,p.z])
    } else assert.ok(r.start('saturn'))
    let maps=0,released=0
    const textures=new Set()
    const interrupted=new Set()
    const ledger=()=>playing(s,'saturn').receipts.stories
    const portraits=new Set()
    const blocked=new Map()
    const seen=[]
    const checked=new Set()
    const notices=storyNotices(()=>!!r.presentation)
    const held=new Set(),shown=[]
    for(let i=0;i<5200 && !s.quests['st-saturn'].done;i++) {
      await r.ready

      const id=current(s,'saturn').id
      if(journal && id==='defend' && !left) {
        assert.deepEqual(seen,['watch','crew'])
        assert.equal(r.presentation,'hands')
        r.pause()
        assert.ok(!s.receipts.storyReplay)
        assert.deepEqual(assets(),beforeReplay)
        assert.deepEqual([s.quests['st-saturn'],s.receipts.stories,p.x,p.z],baseline)
        assert.ok(r.replayStory('saturn',s.receipts.stories.slots.saturn.token))
        left=true
        seen.length=0
        continue
      }
      if(journal && id==='slip' && !reloaded) {
        r.dispose()
        s=restore(stored,null)
        assert.ok(s?.receipts.storyReplay)
        assert.equal(current(s,'saturn').id,id)
        host.s=s
        r=runtime(host,[registered])
        reloaded=true
        continue
      }
      if(id!==active) {
        seen.push(id)
        active=id
        attempt=0
      }
      notices.tick(0.1)
      if(['threshold','dust'].includes(id) && r.line[2]==='Hint')
        assert.equal(r.presentation,'hands',id+' on arrival')
      if(bout) {const play=bout;bout=null;play();continue}
      if(r.line[2]==='Go') {r.advance();continue}
      const before=world.fight
      r.frame(0.1)
      if(before?.q.status==='won' && id==='sparrow') assert.ok(ledger().paid['saturn:thief'])
      root.updateMatrixWorld()
      root.traverse(m=>{
        const map=m.material?.map
        if(map && !textures.has(map)) {
          textures.add(map)
          maps++
          map.addEventListener('dispose',()=>released++)
        }
      })
      if(!r.goal || current(s,'saturn')?.id!==id) continue
      // The shared runtime consumes taps on the floor while Retry is up.
      if(r.presentation==='retry') {
        assert.equal(r.line[2],'Retry')
        assert.ok(r.advance())
        continue
      }
      assert.ok(++attempt<2000,active+' stalled')
      if(r.shot) {
        const lens=new T.PerspectiveCamera(r.shot.fov,width/height,0.1,470)
        lens.position.fromArray(r.shot.eye)
        lens.lookAt(...r.shot.aim)
        lens.updateMatrixWorld()
        host.view.drawnCamera=lens
        const bank=story.places.bank
        if(Math.hypot(r.shot.aim[0]-bank.x,r.shot.aim[2]-bank.z)<8)
          clearBank(lens,world.duel?r.ring.scene:root,id,checked)
      }
      if(r.line[2]==='Skip') {if(id==='threshold' && width===390) r.advance();continue}
      const data=ledger().slots.saturn.data
      const resume=(id==='rack' && data.rails?.bars===3 || id==='sparrow' && data.phase===1)
      if(resume && !interrupted.has(id)) {
        const x=p.x
        p.x+=20
        r.frame(.2)
        p.x=x
        for(let f=0;f<5;f++) r.frame(.1)
        interrupted.add(id)
        if(id==='rack') assert.ok(world.targets.bars2 && !world.targets.bars0,'rails after walking out')
        else assert.equal(world.fight.q.phase,1)
        continue
      }
      const duel=world.duel
      const targets=duel?.targets||world.targets
      if(r.shot && ['threshold','enter','dust','defend','runner','sparrow','bridge','torch','iron','close'].includes(id)) {
        assert.equal(r.presentation,duel?'ring':'hands',id)
        if(!held.has(id)) {
          held.add(id)
          notices.push({id:'level '+id,secs:0.2,show:()=>shown.push(id),hide(){}})
          notices.defer(()=>shown.push('quest '+id))
        }
        assert.ok(!shown.includes(id) && !shown.includes('quest '+id),'notice over '+id)
      }
      if(id==='runner' && Object.keys(targets).length) {
        const {x,z}=root.getObjectByName('Runner').getWorldPosition(new T.Vector3())
        const gap=great.mensae?within(great.mensae,x,z)[1]:z+22
        assert.ok(gap>=4,'runner in the bankers’ tables '+[x,z,gap])
      }
      // Test the approach as well as the insert. The stand and paper
      // are first-person shots, where only the hand is in frame.
      const scene=id+(targets.aisle?' aisle':duel?' bout':'')
      if(Object.keys(targets).length && !portraits.has(scene) && !['dust','hire','hide'].includes(id)) {
        portraits.add(scene)
        const group=duel?r.ring.scene:root
        const lens=host.view.drawnCamera
        if(targets.aisle || id==='gold' || id==='silver' || id==='sack') checkVault(lens,root,targets.aisle)
        assert.ok(group.getObjectByName('Lucius'),scene+' player')
        for(const name of ['Lucius','Clerk']) {
          const person=group.getObjectByName(name)
          if(!person) continue
          const points=[1.52,1.32,1.07].map(y=>person.localToWorld(new T.Vector3(0,y,0)).project(lens))
          const visible=points.some(v=>{
            if(Math.abs(v.x)>.98 || Math.abs(v.y)>.96) return false
            const ray=new T.Raycaster()
            ray.setFromCamera(v,lens)
            const hit=ray.intersectObject(group).find(h=>{
              for(let o=h.object;o;o=o.parent) if(!o.visible) return false
              return true
            })
            for(let o=hit?.object;o;o=o.parent) if(o===person) return true
            return false
          })
          if(!visible) blocked.set(scene+' '+name,points[0].toArray().map(v=>v.toFixed(2)))
        }
      }
      for(const [k,pt] of Object.entries(targets)) {
        const label=id+' '+k+' '+JSON.stringify(pt)
        assert.ok(pt.x>=18 && pt.x<=width-18 && pt.y>=28 && pt.y<height*0.75,label)
        assert.ok(pt.x<width-135 || pt.y>147,label+' map')
        const ray=new T.Raycaster()
        ray.setFromCamera(new T.Vector2(pt.x*2/width-1,1-pt.y*2/height),host.view.drawnCamera)
        const first=ray.intersectObject(root).find(h=>{
          for(let o=h.object;o;o=o.parent) if(!o.visible) return false
          return true
        })
        assert.ok(first,label+' ray')
        if(!duel && pt.depth && first.distance<pt.depth-0.89) {
          let name=''
          for(let o=first.object;o;o=o.parent) name+=o.name+'/'
          blocked.set(id+' '+k,name+' '+(pt.depth-first.distance).toFixed(1))
        }
      }
      if(old===true && id==='recover' && Object.keys(targets).length) assert.match(r.line[1],/margin|name|seal/i)
      const keys=Object.keys(targets)
      if(id==='watch' && keys.length===1 && keys[0].endsWith('wick')) assert.match(r.line[1],/wick/)
      if(id==='plea' && width===390 && !keys.length) assert.doesNotMatch(r.line[1],/Trace|Fold the copy/)
      if(!keys.length) continue
      const key=width===390 && !(journal && !left)?keys[0]:keys.at(-1)
      let pos=targets[key]
      if(duel) {
        const {q,me}=duel
        const t=q.foes.find(f=>f.tele && inShape(f.tele,me.x,me.z))?.tele
        if(duel.walking) continue
        if(t && t!==previous) {
          previous=t
          const goal=safeSpot(q,me,{react:0})
          if(!goal) continue
          pos=duel.project(goal)
        } else if(q.you.fight>=0 || t) continue
      }
      if(world.fight) {
        const {q,f,me}=world.fight
        if(q.status==='won') continue
        if(q.status==='lost') {assert.ok(r.tap(pos.x,pos.y));continue}
        if(f.tele && inShape(f.tele,me.x,me.z) && f.tele!==previous) {
          const goal=safeSpot(q,me,{react:0})
          if(!goal) continue
          previous=f.tele
          const lens=new T.PerspectiveCamera(49,width/height,1,470)
          lens.position.fromArray(r.shot.eye)
          lens.lookAt(...r.shot.aim)
          lens.updateMatrixWorld()
          const v=new T.Vector3(r.goal.x+goal.x,-74,r.goal.z+goal.z).project(lens)
          pos={x:(1+v.x)*width/2,y:(1-v.y)*height/2}
        } else if(f.tele || q.you.fight>=0) continue
      }
      assert.ok(pos.x>=0 && pos.x<=width && pos.y>=0 && pos.y<=height,id+' '+key+' '+JSON.stringify(pos))
      assert.ok(r.tap(Math.round(pos.x),Math.round(pos.y)),id+' '+key)
      if(id==='dust' && data.rails?.trace===5) assert.equal(current(s,'saturn').id,'hire')
      if(key==='wax-right') assert.equal(ledger().paid['saturn:junior'],1)
      if(key==='shelf'||key==='jar' && id==='hide') assert.equal(ledger().paid['saturn:hide'],1)
      assert.ok(++count<300,id+' '+key+' repeated, '+JSON.stringify(pos))
    }
    for(let i=0;i<80;i++) notices.tick(0.5)
    assert.deepEqual(shown,[...held].flatMap(id=>[id,'quest '+id]))
    t.diagnostic(seen.join(' ')+' / '+count+' taps / '+steps+' cells')
    for(const prop of ['bridge steps','bridge arch','torch Torch bearer','torch Burning torch','packet cord','packet packet','iron ring','iron purse','close lower-step','close upper-step'])
      assert.ok(checked.has(prop),prop+' ray')
    // In April saves the decision is already made back at the book.
    if(!old || bankSave || journal) assert.ok(checked.has('aquila margin'))
    assert.ok(s.quests['st-saturn'].done,active)
    if(journal) {
      assert.ok(left && reloaded && !s.receipts.storyReplay)
      assert.deepEqual(assets(),beforeReplay)
      assert.deepEqual(s.receipts.stories.paid,baseline[1].paid)
    }
    assert.equal(s.gold-initial,journal?0:bankSave?150:old?500:560)
    assert.ok(s.kit.owned.includes('scribaring'))
    const saved=restore(stored,null)
    assert.ok(saved)
    for(const k of ['formiae','bearers'])
      assert.ok(!missing(saved,quests[k]).some(x=>x.id==='open-door'))
    if(!old) assert.equal(saved.dignitas,9)
    assert.equal(seen.length,bankSave?7:old===true?12:26)
    assert.ok(backup)
    assert.ok(steps>(bankSave?200:300))
    assert.deepEqual([...blocked],[],JSON.stringify([...blocked]))
    if(!old) assert.ok(maps>0 && released>=maps,[maps,released].join("/"))
  })
}

test('city food needs a spare ration and an eat command due at settlement',async()=>{
  const {provisions}=await import('../stories/saturn/close.js')
  const s=fresh()
  s.bag={}
  s.meal=0
  const ctx={s,eat:()=>({op:'eat'})}
  const empty=provisions(ctx)
  assert.equal(empty.take(),0)
  assert.deepEqual(empty.effects,[])
  s.bag.bread=1
  const packed=provisions(ctx)
  assert.ok(packed.take()>0)
  assert.equal(packed.take(),0)
  assert.deepEqual(packed.effects,[{op:'eat'}])
  assert.equal(s.bag.bread,1)
})

import { passage } from '../stories/saturn/vault.js'

test('all four aisle walks keep Lucius and the lamp in front of the level backing',t=>{
  globalThis.document={createElement:()=>({getContext:()=>brush})}
  t.after(()=>{delete globalThis.document})
  for(const [width,height] of [[390,844],[844,390],[1280,800],[1680,720]]) {
    const scene=new T.Group()
    const camera=new T.PerspectiveCamera(49,width/height,0.1,470)
    const ray=new T.Raycaster()
    const view={
      camera,height,distance:span=>span/(2*Math.tan(49*Math.PI/360)),
      hold(eye,aim) {
        camera.position.copy(eye)
        camera.lookAt(aim)
        camera.updateMatrixWorld()
        scene.updateMatrixWorld(true)
      },
      project(p) {
        const v=p.clone().project(camera)
        return {x:(1+v.x)*width/2,y:(1-v.y)*height/2}
      }
    }
    const ctx={scene,hero:story.places.vestibule,s:fresh()}
    for(const id of ['gold','silver','rack','recover']) {
      let arrived=false
      const walk=passage(ctx,view,{},id,()=>{arrived=true})
      walk.tick(0)
      scene.traverse(o=>{
        if(o.isMesh) assert.ok(o.material.defines?.RIGID_BODY,'hill displacement enabled in '+id)
      })
      const lucius=scene.getObjectByName('Lucius')
      const lamp=scene.getObjectByName('aisle')
      for(let i=0;i<120 && !arrived;i++) {
        const label=[width,id,i].join(' ')
        const obstacles=[]
        const sees=(g,x,y)=>{
          const v=g.localToWorld(new T.Vector3(x,y,0)).project(camera)
          if(Math.abs(v.x)>1||Math.abs(v.y)>1) return false
          ray.setFromCamera(v,camera)
          const hit=ray.intersectObject(scene).find(h=>{
            for(let o=h.object;o;o=o.parent) if(!o.visible) return false
            return true
          })
          for(let o=hit?.object;o;o=o.parent) if(o===g) return true
          obstacles.push([g.name,hit?.object.name,hit?.object.parent.name,hit?.object.type,hit?.point?.toArray()])
          return false
        }
        assert.ok([1.52,1.15,0.82].some(y=>sees(lucius,0,y)),label+' Lucius '+JSON.stringify(obstacles))
        if(walk.ready) {
          assert.ok([0.38,-0.38].some(x=>sees(lamp,x,0)),label+' lamp')
          checkVault(camera,scene,true)
          walk.tap(walk.targets.aisle)
        }
        walk.tick(0.15)
      }
      assert.ok(arrived)
      walk.dispose()
    }
  }
})
