import * as T from 'three'
import { PLACES, RIVER } from '../../src/ostia/ostia.js'
import { fresh } from '../../src/game/game.js'
import { xpFor } from '../../src/player/xp.js'
import { safeSpot } from '../../src/arena/arena.js'
import { inShape } from '../../src/arena/foes.js'
import { begin,registerStory,current,checkpoint,act } from '../engine.js'
import { registered as live } from '../index.js'
import { story } from './story.js'
import { companions } from '../follow.js'
import { ring } from '../ring.js'
import { mount } from './world.js'
import { batches,free,group,pick } from './kit.js'

let registered=false
export function rehearsal({width=390,height=844,still=false,start,choice='flavia',seed=32,save,legacy=false}={}) {
  // (with the switch on, index.js has registered it already)
  if (!registered) { if (!live.some(q=>q.id==='water')) registerStory(story) ; registered=true }
  const s=save||fresh()
  if (!save) {
    s.xp.Brawling=xpFor(20)
    if (legacy) Object.assign(s,{step:6,side:{nia:2},tales:[3,0,0]})
    begin(s,'water')
    if (start) s.quests['st-water'].at=story.actions.find(a=>a.id===start).at
  }
  const before=s.gold
  const scene=new T.Scene(),hero={x:0,z:0,at(x,z){ Object.assign(this,{x,z}); return true }}
  const sun=new T.DirectionalLight(0xffe6bc,2.1)
  sun.position.set(-4,7,5)
  scene.add(sun,new T.HemisphereLight(0xfff3dc,0xf3d6cf,1.65))
  scene.background=new T.Color(0x8db7bf)
  scene.fog=new T.Fog(0xead3ae,17,46)
  let arena,world,ctx,step,caption,film,ground,button,reroute,serial=0
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  function arrive() {
    arena?.leave()
    world?.dispose()
    ctx?.scene.removeFromParent()
    if (ground) free(ground)
    film=button=null
    reroute=false
    step=current(s,'water')
    if (!step) { caption='Prima · Uncle always said I’d get his share.'; return }
    const { token,data }=s.receipts.stories.slots.water
    const at=story.places[step.goal.place.split(':').at(-1)]
    hero.at(at.x-(step.id==='tracks'?14:0),at.z)
    ground=group(scene,at.x,-0.03,at.z)
    if (step.id==='load') ground.position.z=RIVER.bank+2
    const b=batches(ground)
    const beach=['gang','haul'].includes(step.id), night=['lamps','guide'].includes(step.id)
    const base=night?[0x51485c,0x473e51,0x49415a]:beach?[0xdba860,0xe4b675,0xe9bf80]:[0xc39269,0xd8aa7b,0xcda27a]
    for (let i=-14;i<=14;i++) for (let j=-25;j<=13;j++)
      b.add('block',base[Math.abs(i*3+j*11+i*j)%3],i*2+(j%2),-0.13,j*1.42,1.99,0.24,1.41)
    if (night || beach || step.id==='load') b.add('block',night?0x164060:0x207c87,night?-13:0,0,night?-9:step.id==='gang'?-21:step.id==='load'?-12.5:-14,night?21:60,0.056,night?58:21)
    if (!night && !beach && step.id!=='load') {
      for (let i=-13;i<=13;i++) {
        b.add('post',0xf1d4a3,i*2.22,2.8,-6.9,0.83,5.6,0.83)
        b.add('block',0xa34e35,i*2.22,5.7,-6.9,2.23,0.52,1.32)
        b.add('block',0x965346,i*2.22,2.8,-9,2.23,5.65,1.32)
      }
    }
    // Only the rehearsal needs stand-ins for the streamed Ostia scenery.
    if (['scales','weigh','copy'].includes(step.id)) ground.rotation.y=Math.PI
    if (['copy','weigh'].includes(step.id)) {
      const {x,z}=PLACES[step.goal.place.split(':').at(-1)].at
      ground.position.set(x,-0.03,z)
    }
    if (step.id==='copy') {
      b.add('block',0xb88261,0,3,-1.02,20,6,1)
      for (let i=-5;i<=5;i++) b.add('block',i%2?0x784429:0x925934,i*0.36,2,-0.44,0.35,4,0.19)
      for (const y of [1.24,2.76]) b.add('block',0x443235,0,y,-0.29,3.99,0.11,0.13)
    }
    if (step.id==='weigh') {
      b.add('post',0x784429,0,1.95,0,0.3,3.9,0.3)
      b.add('block',0xe8b151,0,3.55,0,3.62,0.15,0.13,0.09)
      for (const s of [-1,1]) {
        b.add('post',0xb66c32,1.72*s,1.6+s*0.15,0,1.21,0.15,1.21)
        for (const i of [-1,1]) b.add('post',0x784429,1.72*s+i*0.24,2.57+s*0.15,0,0.04,1.98,0.04,i*0.26)
      }
      b.add('pot',0xd5a356,-1.72,2,0,0.77,1,0.74)
      b.add('seal',0x443235,1.72,2,0,0.7,0.54,0.71)
    }
    b.build()
    sun.intensity=night?0.29:2.1
    ctx={scene:group(scene),hero,phone:width<600,aspect:width/height,get screenHeight(){return height},still,random,s:structuredClone(s),data,
      sound(){},clearing(){return ()=>{}},
      fight(def,opts) {
        arena=ring(ctx,def,{...opts,onEnd(status,details){ arena=null;opts.onEnd(status,details) }})
        arena.tick(0)
        return true
      },
      camera:{ hold(){},release(){} },floor:()=>0,
      checkpoint:d=>checkpoint(s,'water',d),
      act(id,e,after) {
        const r=act(s,'water',id,token,e)
        if (r.ok && after) ctx.play(after,{onEnd:()=>{reroute=true}})
        else reroute=r.ok
        return r
      },
      say(who,text){ caption=who+' · '+text },
      prompt(label,fn){ button=label==='Eat'?{label,fn}:null },
      play(def,{onEnd}) { film={def,onEnd,t:0}; caption=''; def.run(ctx,0); return true }
    }
    ctx.follow=companions(ctx).follow
    world=mount(ctx)
    world.tick(0)
    serial++
  }
  function tick(dt) {
    if (!step) return
    if (film) {
      film.t=Math.min(film.def.seconds,film.t+dt)
      film.def.run(ctx,film.t)
      const l=film.def.lines.findLast(l=>l.at<=film.t)
      caption=l ? l.who+' · '+l.text : ''
      if (film.t>=film.def.seconds) film.onEnd()
    } else if (arena) arena.tick(dt)
    else world.tick(dt)
    if (reroute) arrive()
    scene.updateMatrixWorld()
  }
  const ray=new T.Raycaster()
  function hit(x,y) {
    ray.setFromCamera({x:2*x/width-1,y:1-2*y/height},world.view.camera)
    return ray.intersectObject(arena?.scene||ctx.scene).find(h=>{
      for (let o=h.object;o;o=o.parent) if (!o.visible) return false
      return true
    })
  }
  function tap(x,y,down) {
    if (!step) return
    const result=hit(x,y)
    if (result) {
      if (down && down.serial===serial && !film) {
        if (Math.hypot(down.x-x,down.y-y)>9) {
          result.dragObject=down.hit?.object
          result.dragFrom=down.hit?.point
        }
        const elapsed=(performance.now()-down.t)/1000
        if (elapsed>=0.47) result.held=elapsed
      }
      if (arena) arena.tap(result)
      else world.tap(result)
    }
    tick(0)
  }
  function project(p) {
    const v=p.clone().project(world.view.camera)
    return {x:Math.round((v.x+1)*width/2),y:Math.round((1-v.y)*height/2)}
  }
  function aimed(p,key) {
    const at=project(p)
    for (const r of [0,7,14,21,28,40,54]) for (let i=0;i<8;i++) {
      const x=at.x+Math.round(r*Math.cos(i*Math.PI/4)),y=at.y+Math.round(r*Math.sin(i*Math.PI/4))
      if (x<3 || x>width-3 || y<84 || y>height*0.745) continue
      const h=hit(x,y)
      if (pick(h?.object)===key) return {x,y,key}
    }
    throw Error(step.id+' cannot reach '+key+' '+JSON.stringify(at))
  }
  const dodged=new WeakSet()
  // Decision clock for the manager. Only time advances here. Touch events
  // still have to hit the same models and clear ground as ordinary play.
  function decision() {
    for (let i=0;i<350;i++) {
      if (!step) return {id:'done',earnings:s.gold-before,choice:s.quests['st-water'].flags.settle}
      const id=step.id, f=world.bout?.fight
      if (film) return {id,film:true}
      if (f) {
        const {q,me}=f,t=f.f.tele
        const pos=(p,y)=>world.root.localToWorld(new T.Vector3(p.x,y,p.z))
        if (q.status==='play' && !t && q.you.fight<0 && !f.f.dash) return {id,...aimed(pos(f.f,1.22),'foe'),phase:q.phase}
        if (t && !dodged.has(t) && q.t-t.start>=480 && inShape(t,me.x,me.z)) {
          const clear=(x,z)=>{
            if (!q.open(x,z)) return false
            // A body may obscure paving along the escape path. The thumb
            // only needs a clear view of the destination outside the tell.
            if (inShape(t,x,z)) return true
            const p=project(pos({x,z},0))
            return p.x>=12 && p.x<width-12 && p.y>=95 && p.y<height*0.745 && pick(hit(p.x,p.y)?.object)!=='foe'
          }
          const dest=t.float || safeSpot({...q,open:clear},me,{react:0})
          if (dest) {
            dodged.add(t)
            return {id,...project(pos(dest,t.float?0.21:0)),key:t.key,phase:q.phase}
          }
        }
      } else if (world.speech) {
        const key=world.cue()[0]
        return {id,...aimed(world.currentPoint(key),key),key:'speech'}
      }
      else if (!world.moving && world.cue().length) {
        const key=world.cue().length===2?choice:world.cue()[0]
        return {id,...aimed(world.currentPoint(key),key)}
      }
      tick(0.08)
    }
    throw Error('No reachable action at '+step?.id)
  }
  arrive()
  tick(0)
  return { scene,s,tick,tap,decision,project,hit,resize(w,h){width=w;height=h;ctx.aspect=w/h;tick(0)},
    get world(){return world},get camera(){return world.view.camera},get step(){return step},
    get serial(){return serial},get film(){return film},get caption(){return caption},
    get button(){return film?{label:'Skip',fn:()=>tick(film.def.seconds)}:button},
    dispose(){world?.dispose();arena?.leave();free(scene)} }
}

if (globalThis.document) {
  const params=new URLSearchParams(location.search)
  const manual=params.has('check')
  const canvas=document.querySelector('canvas'),button=document.querySelector('button')
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  renderer.setPixelRatio(Math.min(3,devicePixelRatio))
  const demo=rehearsal({width:innerWidth,height:innerHeight,start:params.get('start'),legacy:params.has('legacy'),
    choice:params.get('choice')||'flavia',still:matchMedia('(prefers-reduced-motion: reduce)').matches})
  function draw() {
    const f=demo.world.bout?.fight
    document.querySelector('#goal').textContent=demo.step?.goal.text||'Grain for Prima'
    document.querySelector('#speech').textContent=f && demo.step ? [f.hint,'Lucius '+f.q.you.hp+' · '+f.q.def.title+' '+f.f.hp].filter(Boolean).join('  ') : demo.caption
    button.hidden=!demo.button
    button.textContent=demo.button?.label||''
    if (demo.step) renderer.render(demo.scene,demo.camera)
  }
  function resize() { renderer.setSize(innerWidth,innerHeight,false); demo.resize(innerWidth,innerHeight); draw() }
  addEventListener('resize',resize)
  resize()
  let down
  canvas.onpointerdown=e=>{
    if (!demo.step) return
    const x=e.clientX,y=e.clientY
    down={x,y,t:performance.now(),hit:demo.hit(x,y),serial:demo.serial}
  }
  canvas.onpointercancel=()=>{ down=null }
  canvas.onpointerup=e=>{
    if (down?.serial===demo.serial) demo.tap(e.clientX,e.clientY,down)
    down=null
    draw()
  }
  button.onclick=()=>{ demo.button?.fn(); draw() }
  if (manual) window.decision=(seconds=0)=>{
    if (demo.film && seconds>0) demo.tick(seconds)
    const p=demo.decision()
    draw()
    return p
  }
  else {
    let then=performance.now()
    function frame(now) {
      if (!document.hidden) demo.tick(Math.min(0.08,(now-then)/1000))
      then=now
      draw()
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
}
