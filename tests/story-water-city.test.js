import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { saveFile } from '../src/map/mapsave.js'
import { doorsSave } from './m2-doors-fixture.js'
import { xpFor } from '../src/player/xp.js'
import { story } from '../stories/water/story.js'
import { registered } from '../stories/index.js'
import { mount } from '../stories/water/world.js'
import { pick } from '../stories/water/kit.js'
import { runtime } from '../stories/runtime.js'
import { current, registerStory, finished } from '../stories/engine.js'
import { journey } from '../src/map/roads.js'
import { regionOf } from '../src/map/regions.js'
import { QUAYS, leg, canRide } from '../src/ostia/barge.js'
import { inShape } from '../src/arena/foes.js'
import { sites, walkable } from '../src/city/world.js'
import { safeSpot } from '../src/arena/arena.js'

let world,seed
const spec=({...(registered.find(q=>q.id==='water') ?? registerStory(story)),world:async()=>({mount(ctx){
  ctx.random=()=>(seed=seed*16807%2147483647)/2147483647
  return world=mount(ctx)
}})})

// The actual city runtime owns the scene tree, travel goal, save, lens and
// every tap. Simulate only walking the road and the two barge arrivals.
for (const [width,height] of [[390,844],[844,390],[1280,800]])
  for (const old of [false,true]) test(width+' runtime from '+(old?'a grain tablet':'the queue')+' to Prima',async t=>{
  seed=32
  globalThis.innerWidth=width
  globalThis.innerHeight=height
  const scene=new T.Group(), p={...story.places.stall}
  const s=doorsSave(old?{step:5,side:{nia:2},tales:[3,0,0]}:{})
  s.xp.Brawling=xpFor(20)
  let clearing
  const view={storyClearing:c=>{clearing=c},rootAt:()=>scene,region:regionOf(p),renderer:{domElement:{clientWidth:width,clientHeight:height}},
    camera:new T.PerspectiveCamera(34,width/height,0.1,470)}
  const files=new Map([['tab',JSON.stringify(saveFile(s))]])
  const store={getItem:k=>files.get(k)??null,setItem:(k,v)=>files.set(k,v)}
  const host={s,p,view,hud(){},close(){},stop(){},notify(){},
    save:()=>files.set('tab',JSON.stringify(saveFile(s))),source:()=>({key:'tab',store})}
  const r=runtime(host,[spec]),crossings=[],seen=[]
  const ray=new T.Raycaster()
  const vendor=new T.Vector3(sites.vendor.x,2.4,sites.vendor.z)
  function pixel(pos) {
    const v=pos.clone().project(world.view.camera)
    return [Math.round((v.x+1)*width/2),Math.round((1-v.y)*height/2)]
  }
  function visible(x,y) {
    if (x<3 || y<85 || x>width-3 || y>height*0.745) return false
    ray.setFromCamera({x:2*x/width-1,y:1-2*y/height},view.drawnCamera)
    const hit=ray.intersectObject(scene).find(h=>{
      for (let o=h.object;o;o=o.parent) if (!o.visible) return false
      return true
    })
    return pick(hit?.object) || 'street'
  }
  function press(pos,key) {
    const [x,y]=pixel(pos)
    for(const radius of [0,7,14,21,28,40]) for(let j=0;j<8;j++){
      const u=x+Math.round(radius*Math.cos(j*Math.PI/4))
      const v=y+Math.round(radius*Math.sin(j*Math.PI/4))
      if (visible(u,v)===key) {
        const touch=r.press(u,v)
        assert.ok(touch,key+' on pointer down')
        return assert.ok(touch(u,v,false,0.1),key+' on release')
      }
    }
    assert.fail('unreachable '+key+' at '+x+','+y)
  }
  function walk(at) {
    const road=journey(p,{x:at.x,z:at.z})
    assert.ok(road,at.name||at.id)
    for (const {x,z} of road) Object.assign(p,{x,z})
    assert.ok(Math.hypot(p.x-at.x,p.z-at.z)<=(at.radius||2)+1.5,at.name)
  }
  const dodged=new WeakSet()
  try {
    assert.ok(r.start('water'))
    for (let i=0;i<18 && r.goal;i++) {
      if (r.presentation==='scene') r.advance()
      const trip=leg(p,r.goal)
      if (trip) {
        assert.ok(canRide(s))
        walk(QUAYS[trip.to==='rome'?'ostia':'rome'])
        crossings.push(trip.to)
        r.depart()
        const {x,z}=QUAYS[trip.to]
        Object.assign(p,{x,z})
        view.region=regionOf(p)
        r.arrive()
      }
      await r.ready
      const action=current(s,'water')
      seen.push(action.id)
      r.frame(0)
      if (action.id==='minders') {
        assert.ok(clearing && !r.ring && !r.shot,'one street frame to clear the crowd')
        assert.ok(clearing.watch({},p.x,p.z))
        for(let x=-5;x<=5;x++) for(let z=-5;z<=5;z++)
          if(Math.hypot(x,z)<=5.35) assert.ok(walkable(clearing.x+x,clearing.z+z))
      }
      if (action.id==='crane') {
        // cross() draws this frame before the first upstream shot.
        assert.equal(trip?.to,'rome')
        assert.equal(r.presentation,'','landing must leave the barge captions and Skip visible')
        assert.ok(!r.shot && !r.atGoal,'wait for the onward walk off the landing')
      }
      if (!r.shot) walk(r.goal)
      r.frame(0)
      if (r.ring) r.frame(0)
      assert.ok(r.shot,action.id+' camera')
      if(action.id==='weigh'){
        view.drawnCamera=world.view.camera
        const down=r.press(...pixel(world.currentPoint('load')))
        assert.ok(down)
        down(12,12,true,0.5)
        assert.deepEqual(world.path,[])
      }
      const seconds=[0,0,0]
      let taps=0
      for (let n=0;current(s,'water')===action && n<7000;n++) {
        view.drawnCamera=world.view.camera
        scene.updateMatrixWorld()
        if (action.type==='scene') { r.advance(); break }
        const f=world.bout?.fight
        if (f) {
          if(action.id==='minders'){
            const eye=view.drawnCamera.position
            const head=vendor.clone().project(view.drawnCamera)
            const front=world.root.localToWorld(new T.Vector3(f.me.x,0,f.me.z)).project(view.drawnCamera)
            if(head.z<front.z) assert.ok(Math.abs(head.x)>1 || head.y< -1,'vendor in foreground '+head.toArray())
            assert.ok(Math.hypot(eye.x-clearing.x,eye.z-clearing.z)+4<clearing.r,'cart clear of lens')
          }
          const {q,me}=f, tele=f.f.tele
          const pos=(p,y)=>world.root.localToWorld(new T.Vector3(p.x,y,p.z))
          if (q.status==='play' && !tele && q.you.fight<0 && !f.f.dash) { press(pos(f.f,1.22),'foe'); taps++ }
          if (tele && !dodged.has(tele) && q.t-tele.start>=600 && inShape(tele,me.x,me.z)){
            const open=(x,z)=>{
              const key=visible(...pixel(pos({x,z},0)))
              return q.open(x,z) && (inShape(tele,x,z) || key && key!=='foe')
            }
            const to=tele.float || safeSpot({...q,open},me,{react:0})
            if(to) {
              dodged.add(tele)
              taps++
              const xy=pixel(pos(to,tele.float?0.21:0))
              assert.ok(r.press(...xy)?.(...xy,false,0.1))
            }
          }
        } else if(world.speech) press(world.currentPoint(world.cue()[0]),world.cue()[0])
        else if(!world.moving && world.cue().length) {
          const key=world.cue()[0]
          if(key==='nysa') {
            // No search for a patch of metal. Tap through the empty centre.
            const low=world.root.children.find(o=>pick(o)==='low')
            const wrong=pixel(low.getWorldPosition(new T.Vector3()))
            assert.ok(r.press(...wrong)?.(...wrong,false,0.1))
            assert.equal(world.cue()[0],'nysa')
            const right=pixel(world.currentPoint(key))
            assert.ok(r.press(...right)?.(...right,false,0.1))
            assert.equal(current(s,'water').id,'scales')
          } else press(world.currentPoint(key),key)
        }
        const before=f?.q.t, phase=f?.q.phase
        r.frame(0.08)
        if(f) {
          seconds[phase]+=(f.q.t-before)/1000
          if(f.ended) {
            assert.equal(f.q.status,'won')
            assert.equal(f.q.stats.boomHits,0)
            assert.ok(seconds.every(v=>v>0))
            if(action.id==='gang') assert.ok(f.q.t>=60000 && f.q.t<=75000)
            t.diagnostic(action.id+' '+seconds.map(v=>v.toFixed(2)).join(' / ')+' = '+(f.q.t/1000)+'s in '+taps+' taps')
          }
        }
      }
      assert.notEqual(current(s,'water')?.id,action.id,'stalled at '+action.id)
    }
    assert.deepEqual(crossings,['ostia','rome'])
    assert.deepEqual(seen,story.actions.slice(old?8:0).map(a=>a.id))
    assert.ok(finished(s,'water'))
    assert.equal(s.gold,500+(old?70:174))
    t.diagnostic(seen.join(' → '))
  } finally {
    r.dispose()
    delete globalThis.innerWidth
    delete globalThis.innerHeight
  }
})
