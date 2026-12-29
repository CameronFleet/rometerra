import './old-stage.js'
import { work } from '../stories/water/rules.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { rehearsal } from '../stories/water/stage.js'
import { story } from '../stories/water/story.js'
import { publicFiles } from '../files.js'
import { storyFiles } from '../tools/story-files.js'

test('manifest includes every dependency and no rehearsal',()=>assert.deepEqual(storyFiles([story],publicFiles),story.files))
for (const width of [390,1280]) test('through the actual meshes at '+width,t=>{
  const choice=width===390?'flavia':'rufus'
  const d=rehearsal({width,height:width===390?844:800,still:width===390,choice})
  const seen=new Set(),gold=d.s.gold
  let victories=0,n=0,last,repeated=0
  try {
    for (;n<350;n++) {
      const p=d.decision()
      if (p.id==='done') break
      const hero=[]
      d.scene.traverseVisible(o=>{ if (o.userData.lucius) hero.push(o) })
      assert.equal(hero.length,1,p.id+' Lucius')
      const focus=d.project(hero[0].localToWorld(new Vector3(0,1.32,0)))
      assert.ok(focus.x>0 && focus.x<width && focus.y>0 && focus.y<(width===390?844:800)*0.75,
        p.id+' Lucius '+JSON.stringify(focus))
      if (d.world.bout && !d.world.bout.fight.started) {
        const {hero,men}=d.world.bout.model
        for (const actor of [hero,men[0]]) {
          const y=h=>d.project(actor.g.localToWorld(new Vector3(0,h,0))).y
          const fraction=(y(0)-y(2.37))/(width===390?844:800)
          assert.ok(fraction>=0.40 && fraction<0.62,p.id+' fighter height '+fraction)
        }
      }
      if (!p.film) assert.ok(p.y<(width===390?844:800)*0.75,JSON.stringify(p))
      if (p.film) {
        const opening=d.film.def.lines.find(l=>l.at===0)
        assert.ok(opening?.who && opening.text.trim(),p.id+' caption from the first frame')
        if (['minders','gang'].includes(p.id)) {
          assert.equal(current(d.s,'water').id,p.id==='gang'?'haul':'seal')
          victories++
          assert.ok(d.film.def.seconds>=0.55)
        }
        if (width===390) d.button.fn()
        else {
          const playing=d.film
          for(let i=0;i<100 && d.film===playing;i++) d.tick(0.5)
        }
      } else {
        repeated=JSON.stringify(last)===JSON.stringify(p) ? repeated+1 : 0
        if (repeated>3) throw Error('stalled '+JSON.stringify(p))
        d.tap(p.x,p.y)
      }
      seen.add(p.id)
      last=p
    }
    assert.equal(victories,2)
    assert.deepEqual([...seen],story.actions.map(a=>a.id))
    assert.equal(d.s.quests['st-water'].flags.settle,choice)
    assert.equal(d.s.gold-gold,width===390?174:204)
    t.diagnostic(n+' taps')
  } finally { d.dispose() }
})

import { Group,Line3,Raycaster,Vector3 } from 'three'
import { folk } from '../src/ostia/barge-view.js'
import { runtime } from '../stories/runtime.js'
import { begin,registerStory,follow,current,checkpoint } from '../stories/engine.js'
import { doorsSave } from './m2-doors-fixture.js'
import { leg, QUAYS, canRide } from '../src/ostia/barge.js'
import { regionOf } from '../src/map/regions.js'
import { saveFile } from '../src/map/mapsave.js'
import { restore } from '../src/game/game.js'
import { PLACES } from '../src/ostia/ostia.js'
import { journey } from '../src/map/roads.js'
import { mount } from '../stories/water/world.js'

test('every street action survives an interrupted crossing, stale taps, a bank visit and a return',async()=>{
  // The rehearsal normally registers Water. Also allow a single test run.
  const probe=doorsSave()
  if (!begin(probe,'water')) registerStory(story)
  const spec={ ...story, id:'water', actors:{'water:prima':story.actors.prima},
    start:{contact:'water:prima',place:'water:stall'},
    places:Object.fromEntries(Object.entries(story.places).map(([k,p])=>['water:'+k,p])) }
  let last
  spec.world=async()=>({mount(ctx){last=ctx;return mount(ctx)}})
  for (const a of story.actions) {
    const start=story.places[a.goal.place]
    const p={x:start.x,z:start.z},s=doorsSave(p)
    assert.ok(begin(s,'water'))
    s.quests['st-water'].at=a.at
    assert.ok(follow(s,'water'))
    const place=current(s,'water').goal.place
    assert.ok(checkpoint(s,'water',{job:a.id,phase:0,losses:1}))
    const scene=new Group()
    let crossing=false
    const view={rootAt:()=>scene,region:regionOf(p),renderer:{domElement:{clientWidth:390}}}
    const host={s,p,view,crossing:()=>crossing,notify(){},hud(){},save(){},stop(){},sound(){}}
    const r=runtime(host,[spec])
    await r.ready
    r.frame(0.025)
    const old=last
    assert.ok(old.scene.parent,a.id)
    const to=view.region?'rome':'ostia',home=view.region?'ostia':'rome'
    const ashore=async dest=>{
      crossing=true
      r.depart()
      r.arrive()
      assert.equal(scene.children.length,0)
      Object.assign(p,{x:QUAYS[dest].x,z:QUAYS[dest].z})
      view.region=regionOf(p)
      crossing=false
      r.arrive()
      await r.ready
    }
    await ashore(to)
    assert.ok(old.act(a.id,{}).stale)
    assert.equal(old.scene.parent,null)
    assert.equal(old.checkpoint({}),false)
    assert.equal(leg(p,r.goal).to,home)
    assert.ok(canRide(s))
    if (to==='ostia') {
      const walk=journey(p,PLACES.bank)
      assert.ok(walk?.length)
      Object.assign(p,walk.at(-1))
      assert.ok(journey(p,PLACES.landing)?.length)
    }
    const restored=restore(JSON.stringify(saveFile({...s,x:p.x,z:p.z})),null)
    assert.ok(restored,a.id)
    assert.equal(current(restored,'water').goal.place,place)
    assert.equal(restored.receipts.stories.slots.water.data.losses,1)
    await ashore(home)
    assert.ok(journey(p,r.goal),a.id)
    assert.equal(leg(p,r.goal),null)
    assert.notEqual(old,last)
    assert.equal(s.gold,500)
    r.dispose()
    assert.equal(scene.children.length,0)
  }
})
test('an incorrect object and a reloaded half-weighing',()=>{
  const d=rehearsal({start:'weigh'})
  const goal=d.decision()
  d.tap(5,5)
  assert.equal(d.world.path.length,0)
  d.tap(goal.x,goal.y)
  const copy=structuredClone(d.s)
  d.dispose()
  const after=rehearsal({save:copy})
  assert.deepEqual(after.world.path,['load'])
  assert.equal(after.decision().key,'pan')
  after.dispose()
})

test('failed sound, clearing and camera callbacks leave the checkpoint usable',async t=>{
  const warnings=[]
  t.mock.method(console,'warn',(...args)=>warnings.push(args))
  const a=story.places.line
  const s=doorsSave()
  begin(s,'water')
  let refused=true,released=0
  const world=mount({scene:new Group(),s,data:{},hero:{...a,at(){}},floor:()=>0,aspect:390/844,
    camera:{hold(){throw Error('camera')},release(){}},
    clearing(){return ()=>{released++;throw Error('stop')}},
    checkpoint(data){
      if (refused) { refused=false; throw Error('save') }
      return checkpoint(s,'water',data)
    },
    sound(){return Promise.reject(Error('audio'))},prompt(){},say(){throw Error('line')}
  })
  world.tick(0)
  world.tap({object:world.points.prima.g})
  assert.deepEqual(world.path,[])
  for (const k of ['prima','coat']) {
    world.tap({object:world.points[k].g})
    world.tick(1.1)
  }
  assert.deepEqual(s.receipts.stories.slots.water.data.path,['prima','coat'])
  world.dispose()
  world.dispose()
  await Promise.resolve()
  assert.equal(released,1)
  assert.equal(warnings.length,5)
})

test('weighing and wax face the public fixtures across the quay',()=>{
  for (const [start,key] of [['copy','warehouse'],['weigh','scales']]) {
    const d=rehearsal({start})
    const {x,z}=PLACES[key].at
    assert.equal(d.world.root.position.x,x)
    assert.equal(d.world.root.position.z,z)
    assert.ok(d.camera.position.z<z)
    d.dispose()
  }
})

test('a drag needs both the wet sack and the pan. Plain taps can finish it',()=>{
  const d=rehearsal({start:'weigh'})
  const point=k=>d.project(d.world.currentPoint(k))
  const {x,y}=point('load')
  const down={x,y,hit:d.hit(x,y),t:performance.now(),serial:d.serial}
  d.tap(12,12,down)
  assert.deepEqual(d.world.path,[])
  const pan=point('pan')
  d.tap(pan.x,pan.y,down)
  assert.deepEqual(d.world.path,['load','pan'])
  d.tick(1.09)
  assert.ok(d.world.moving)
  const pin=d.decision()
  assert.equal(pin.key,'pin')
  d.tap(pin.x,pin.y)
  assert.equal(d.decision().key,'spill')
  d.dispose()
})

test('old ledger holder finishes without a second Uncle payment',()=>{
  for (const choice of ['flavia','rufus']) {
    const d=rehearsal({choice,legacy:true})
    assert.equal(d.step.id,'settle')
    let p
    for(let i=0;i<12;i++){
      p=d.decision()
      if(p.id==='done') break
      if(p.film) d.tick(14)
      else d.tap(p.x,p.y)
    }
    assert.equal(p.earnings,choice==='flavia'?45:75)
    d.dispose()
  }
})

test('custom city ring gives its clock back on defeat, retry and leave',()=>{
  const s=doorsSave()
  begin(s,'water')
  const at=story.places.cove
  s.quests['st-water'].at=120
  let ring,retry,returned=0,attempted=0
  const scene=new Group(), child=new Group()
  const ctx={s,scene,hero:{...at,at(){}},floor:()=>0,aspect:390/844,
    data:{job:'gang',phase:2,losses:0},camera:{hold(){},release(){}},
    sound(){},clearing(){return ()=>returned++},prompt(label,fn){if (label==='Retry') retry=fn},
    checkpoint(value){return checkpoint(s,'water',value)},
    act(){attempted++},
    fight(def,opts){
      assert.equal(opts.phase,2)
      ring=opts.mount({...ctx,scene:child},{def,onEnd(status,details){
        assert.equal(status,'lost')
        ring.dispose()
        opts.onEnd(status,details)
      }})
      return true
    }
  }
  const w=mount(ctx)
  w.tick(0)
  ring.tick(0)
  assert.equal(ring.q.phase,2)
  w.tick(10)
  assert.equal(ring.q.t,0)
  const foe=child.children[0]
  let man
  foe.traverse(o=>{if(o.userData.pick==='foe') man=o})
  assert.ok(man)
  ring.tap({object:man})
  for(let i=0;i<2800 && !retry;i++) ring.tick(0.09)
  assert.equal(child.children.length,0)
  assert.equal(typeof retry,'function')
  assert.equal(s.receipts.stories.slots.water.data.losses,1)
  retry()
  assert.equal(ring.q.phase,2)
  w.bout.fight.attack()
  ring.tick(0.04)
  assert.equal(s.receipts.stories.slots.water.data.losses,1)
  for(let i=0;i<2800 && child.children.length;i++) ring.tick(0.09)
  assert.equal(s.receipts.stories.slots.water.data.losses,2)
  retry()
  assert.ok(ring.q.steady)
  ring.leave()
  ring.dispose()
  w.dispose()
  assert.equal(attempted,0)
  assert.equal(returned,1)
  assert.equal(child.children.length,0)
  assert.equal(scene.children.length,0)
})

test('the last touch writes the fee and moves the token before the next film frame',()=>{
  for (const [start,next,fee] of [['settle','basket',45],['weigh','copy',20],['board','ride',0]]) {
    const d=rehearsal({start})
    const before=d.s.gold,token=d.s.receipts.stories.slots.water.token
    const steps=work[start]
    for (let i=0;i<steps.length;i++) {
      const p=d.decision()
      if (i<steps.length-1) d.tap(p.x,p.y)
      else d.world.tap(d.hit(p.x,p.y))
    }
    assert.equal(d.s.gold,before+fee)
    assert.equal(current(d.s,'water').id,next)
    assert.equal(d.s.receipts.stories.slots.water.token,token+1)
    assert.ok(d.film)
    if(start==='weigh')assert.match(d.film.def.lines[0].text,/bake/)
    d.tick(0.86)
    assert.equal(d.world.path.at(-1),start==='settle'?'flavia':steps.at(-1))
    d.button.fn()
    assert.equal(d.step.id,next)
    d.dispose()
  }
})

test('reload at the second bowl repeats the explanation and old lamps never divert the queue',()=>{
  const d=rehearsal({start:'queue'})
  for(let i=0;i<2;i++) { const p=d.decision(); d.tap(p.x,p.y) }
  const s=structuredClone(d.s)
  d.dispose()
  const next=rehearsal({save:s})
  assert.match(next.caption,/funeral/)
  next.dispose()
  for(const step of [1,3]) assert.equal(story.convert(doorsSave({step,side:{nia:2}})).recap,'')
})

test('the committed lamp lights before the world is released',()=>{
  const d=rehearsal({start:'lamps'})
  for(let i=0;i<4;i++){ const p=d.decision();d.tap(p.x,p.y) }
  assert.equal(current(d.s,'water').id,'guide')
  assert.ok(d.film)
  d.tick(.87)
  assert.equal(d.world.points.lamp.g.children.at(-1).visible,true)
  d.button.fn()
  assert.equal(d.step.id,'guide')
  d.dispose()
})

test('the wax, sample, wet sack and hauling line leave the comparison to the player',()=>{
  for(const [start,steps,key,wrong] of [['seal',0,'wax','smooth'],['scales',2,'ship','other'],['sack',0,'bottom','other'],['haul',0,'red','white'],['guide',3,'nysa','low'],['load',2,'deck','fast']]){
    const d=rehearsal({start})
    for(let n=0;n<10;n++){
      const p=d.decision()
      if(!d.world.speech && d.world.path.length===steps) break
      d.tap(p.x,p.y)
    }
    assert.equal(d.world.cue()[0],key)
    let bad,marks=0
    d.world.root.traverseVisible(o=>{
      if(o.userData.pick===wrong)bad=o
      if(o.userData.pick===key)marks++
    })
    assert.ok(bad,start+' alternative')
    assert.equal(marks,1,start+' no extra target on answer')
    d.world.tap({object:bad})
    assert.equal(d.world.cue()[0],key)
    d.dispose()
  }
})

test('the temple sweeper can turn beside the wet trail without hiding a print',()=>{
  const at=PLACES['home-priest'], sweeper=folk('gellia')
  sweeper.position.set(at.x,0.05,at.z)
  const ray=new Raycaster()
  for (const [width,height] of [[390,844],[844,390],[1280,800]]) {
    const d=rehearsal({start:'tracks',width,height})
    try {
      const trail=work.tracks.map(key=>d.world.currentPoint(key))
      for (let i=1;i<trail.length;i++) {
        const leg=new Line3(trail[i-1],trail[i])
        const closest=leg.closestPointToPoint(sweeper.position,true,new Vector3())
        assert.ok(closest.distanceTo(sweeper.position)>1.5,'room for the smaller prints between pairs')
      }
      for (const key of work.tracks) {
        const tap=d.decision()
        assert.equal(tap.key,key)
        for (let j=0;j<12;j++) {
          sweeper.rotation.y=j*Math.PI/6
          sweeper.updateMatrixWorld()
          for (const print of trail) {
            const dir=print.clone().sub(d.camera.position)
            ray.far=dir.length()-0.06
            ray.set(d.camera.position,dir.normalize())
            assert.ok(!ray.intersectObject(sweeper).length,key+' at '+width)
          }
        }
        d.tap(tap.x,tap.y)
      }
      assert.ok(d.film)
    } finally { d.dispose() }
  }
  sweeper.material.dispose()
})

test('the quay faces the mooring and both offers stay reachable beside the raised roll',()=>{
  for (const [width,height] of [[390,844],[844,390],[1280,800]]) {
    for (const start of ['crane','settle','basket']) {
      const d=rehearsal({start,width,height})
      const barge=QUAYS.rome.barge
      const horizon=d.project(new Vector3(barge.x,1,barge.z))
      assert.ok(horizon.x>0 && horizon.x<width && horizon.y<height/2,start+' barge '+JSON.stringify(horizon))
      if(start==='settle'){
        for(let i=0;i<2;i++){
          const p=d.decision()
          d.tap(p.x,p.y)
        }
        d.decision()
        for(const key of ['flavia','rufus']){
          const {x,y}=d.project(d.world.currentPoint(key))
          assert.ok(x>20 && x<width-20 && y>70 && y<height*.75)
          let object=d.hit(x,y)?.object
          while(object && !object.userData.pick)object=object.parent
          assert.equal(object?.userData.pick,key)
        }
      }
      d.dispose()
    }
  }
})

import { pick } from '../stories/water/kit.js'

for (const [width,height] of [[390,844],[844,390],[1280,800]])
test('a thumb reaches the centre and rim of each thin prop at '+width+'x'+height,t=>{
  let count=0
  for (const [start,keys] of Object.entries({
    seal:['tail'],lamps:['lamp','post','wick'],guide:['flame','reed','nysa'],sack:['knot'],
    weigh:['pan','pin'],board:['cord'],haul:['red','white'],load:['deck'],
    crane:['bollard','hook','sling'],settle:['stylus']
  })) {
    const d=rehearsal({start,width,height})
    const check=(key,point)=>{
      const {x,y}=d.project(point)
      for(const r of [0,11,22]) for(let i=0;i<(r?16:1);i++) {
        const u=x+Math.cos(i*Math.PI/8)*r,v=y+Math.sin(i*Math.PI/8)*r
        assert.equal(pick(d.hit(u,v)?.object),key,start+' '+key+' at '+[u,v]+' from '+[x,y])
        count++
      }
      return {x,y}
    }
    try {
      while(keys.length) {
        const p=d.decision()
        assert.equal(p.id,start)
        if(p.key!==keys[0]) { d.tap(p.x,p.y); continue }
        const key=keys.shift(),m=d.world.points[key]
        const centre=check(key,d.world.currentPoint(key))
        if(key==='lamp' || key==='flame') check(key,m.g.localToWorld(new Vector3(-0.26,0.09,0)))
        if(key==='pan') for(const side of [-1,1]) check(key,m.g.localToWorld(new Vector3(side*.24,.96,-.42)))
        if(key==='deck') check(key,m.g.localToWorld(new Vector3(0,-.66,0)))
        if(key==='post') check(key,m.g.localToWorld(new Vector3(0,0.62,0)))
        if(key==='pin'||key==='sling') check(key,m.g.getWorldPosition(new Vector3()))
        if(key==='nysa'||key==='deck') {
          const other=key==='nysa'?'low':'fast'
          const g=d.world.root.children.find(o=>pick(o)===other)
          const wrong=check(other,g.getWorldPosition(new Vector3()))
          assert.ok(Math.hypot(centre.x-wrong.x,centre.y-wrong.y)>48)
          if(key==='nysa') {
            check('low',d.world.root.localToWorld(new Vector3(-1.69,.43,-4.01)))
            for(const [name,at] of [['low',wrong],['nysa',centre]]) {
              for(let x=-22;x<=22;x++) for(let y=-22;y<=22;y++) if(x*x+y*y<=22*22) {
                assert.equal(pick(d.hit(at.x+x,at.y+y)?.object),name)
                count++
              }
            }
            const gap=pick(d.hit((wrong.x+centre.x)/2,(wrong.y+centre.y)/2)?.object)
            assert.ok(gap!=='nysa' && gap!=='low')
          }
          d.tap(wrong.x,wrong.y)
          assert.equal(d.world.cue()[0],key)
          assert.match(d.caption,key==='nysa'?/Too low/:/Leave that/)
        }
        if(start==='haul') {
          const other=key==='red'?'white':'red'
          check(other,d.world.currentPoint(other))
          for(const k of [key,other]){
            const loop=d.world.points[k].g
            const side=k==='red'?-1:1
            const x=side*(k===key ? .66 : .66-.41*Math.cos(Math.PI/6))
            const z=(loop.position.z-2.35+1.43*d.world.path.length)/2
            check(k,d.world.root.localToWorld(new Vector3(x,.27,z)))
          }
        }
        d.tap(centre.x+22,centre.y)
        assert.equal(d.world.path.at(-1),key)
      }
    } finally { d.dispose() }
  }
  t.diagnostic(count+' rays')
})

test('the gang hook and shaft count as the man when open',()=>{
  for(const [width,height] of [[390,844],[844,390],[1280,800]]) {
    const d=rehearsal({start:'gang',width,height})
    try {
      const {hook}=d.world.bout.model.men[0]
      for(const part of hook.children.slice(0,2)) {
        const {x,y}=d.project(part.getWorldPosition(new Vector3()))
        for(const [dx,dy] of [[0,0],[22,0],[-22,0],[0,22],[0,-22]])
          assert.equal(pick(d.hit(x+dx,y+dy)?.object),'foe')
      }
    } finally { d.dispose() }
  }
})
