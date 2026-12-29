import * as T from 'three'
import { PLACES, RIVER } from '../../src/ostia/ostia.js'
import { guarded, call } from './safe.js'
import { story } from './story.js'
import { work } from './rules.js'
import { part, pick, tag, group, free, lens, sack, gold, thumbTargets } from './kit.js'
import { openRing } from './fights/mount.js'
import { ride } from './scenes/ride.js'
import { basket } from './scenes/basket.js'
import { passage } from './scenes/passage.js'
import { person } from './props.js'
import { queue, wax, lamps, guide, scales, shoulder, weigh, copy } from './shore.js'
import { tracks, board, haul, load, crane, settle } from './cargo.js'

const handlers={ queue,seal:wax,lamps,guide,scales,sack:shoulder,weigh,copy,tracks,board,haul,load,crane,settle }
const after={
  lamps:['Nysa','One light’s no good. Take the other.'],
  sack:['Lucius','It’s dripping down my back.'],
  tracks:['Lucius','There’s the cart.'],
  board:['Carter','Keep your head down.'],
  crane:['Lucius','Dry all the way through.'],
  queue:['Minder','Plenty left. Go round again.'],
  seal:['Brother','It came up from Ostia. Nysa’s expecting another boat.'],
  guide:['Brother','I could do with a little less river in the boat.'],
  weigh:['Lucius','How much of it can you bake?'],
  copy:['Philippus','Two tails on each one. Quick, follow that cart!'],
  haul:['Philippus','I’ll buy anything you bring me. Within reason. No water.'],
  scales:['Philippus','Bring me the one with that band from the ship.'],
  load:['Nonius','Sit where I can see you. Last time I counted you as cargo.']
}
const funeral=[['Prima','Uncle Aulus! How was the funeral?'],['Lucius','His?'],['Prima','I buried him myself.']]
const replies={
  queue:[['Clerk','Aulus, son of Gaius?'],['Claimant','Here.']],
  settle:[['Rufus','Seventy-five if you let me do the talking.']],
  weigh:[null,['Philippus','That’s a good weight.']],
  haul:[null,['Lucius','There’s Aulus. So this is where his grain went.']]
}
// A pull has to start and end on these two things. The same placements
// are available separately for a thumb that cannot drag.
const decisions=new Set(['wax','ship','bottom','red','white','double','second','deck','nysa'])
const carries={lamps:'lamp',guide:'flame',weigh:'load',sack:'knot',copy:'dry',load:'dry',board:'cord'}
const duration={ tracks:2.25,guide:1.41,crane:1.41,settle:1.36,haul:1.04 }
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

export function mount(host) {
  const ctx=guarded(host)
  const record=ctx.s.quests['st-water']
  const step=story.actions.find(a=>a.at===(ctx.data.at??record.at))
  const { id,type }=step, at=story.places[step.goal.place]
  // The vendor stays at her stall. Put the chalk four metres farther
  // along the same paving so the low camera can turn clear of her.
  const centre=id==='minders'?{x:at.x+4,z:at.z}:at
  const root=group(ctx.scene,centre.x,ctx.floor(centre.x,centre.z)??0,centre.z)
  // Arrival is on walkable paving. The city fixtures stand behind it.
  if (id==='copy' || id==='weigh') {
    const face=PLACES[step.goal.place].at
    root.position.set(face.x,root.position.y,face.z)
  }
  if (id==='load' || id==='sack') root.position.z=RIVER.bank+2
  if (['scales','weigh','copy'].includes(id)) root.rotation.y=Math.PI
  // Look across the queue to the moored barge. The fig on the bank is
  // south of this sightline, including the long portrait camera.
  if (id==='settle' || id==='basket') root.rotation.y=1.9
  if (id==='crane') root.rotation.y=1.15
  if (id==='haul') root.rotation.y=1.86
  const walking=['guide','tracks','crane'].includes(id)
  const view=lens(ctx,root)
  let disposed=false, active=false, started=false, fight, film, elapsed=0, move=0, last=0
  let clear, draw, clock=0, intro=[], returning=false
  const points={}, lights=[]
  const pose={
    queue:[-0.54,1.91],seal:[-1.45,1.58],lamps:[1.5,1.77],guide:[0.49,1.69],
    scales:[-1.71,1.86],weigh:[-1.83,1.99],copy:[-1.78,1.81],tracks:[0,0],
    board:[-1.63,1.02],haul:[-1.65,1.49],load:[1.52,1.26],crane:[-0.41,1.59],
    settle:[1.86,1.85]
  }[id]
  const lucius=pose && person(root,'hero',...pose,Math.PI)
  const body=lucius?.g
  const saved=ctx.data.job===id && Array.isArray(ctx.data.path) ? ctx.data.path : []
  const path=[]
  for (const k of saved) {
    if (!work[id]?.[path.length]?.split('|').includes(k)) break
    path.push(k)
  }
  // Each checkpoint is a completed placement. A resumed hand needn't
  // wait a second time for movements already made.
  elapsed=path.length*(duration[id]||1.08)
  let amount=path.length, walkingFrame=false
  const cue=()=>work[id]?.[path.length]?.split('|') || []
  const carried=['weigh','copy','crane','settle'].includes(id) ? sack(ctx.scene,0,0,0,id==='weigh') : null
  if (carried) carried.scale.setScalar(id==='copy'?0.54:0.86)
  // Philippus takes the walk from ship to scales and on to the store.
  const porter=['weigh','copy'].includes(id)?person(ctx.scene,'porter',0,0):null
  const dismiss=porter && ctx.follow(porter,{of:ctx.hero,gap:1.62})
  const near=()=>distance(ctx.hero,at)<=at.radius+1.5
  if (id==='gang' && ctx.data.fromCart && distance(ctx.hero,story.places.cart)<4 && ctx.hero.at(at.x,at.z))
    ctx.checkpoint({ job:id })
  const alternatives={nysa:'low',deck:'fast',red:'white',white:'red',lamp:'post',load:'pan'}
  const thumb=thumbTargets(ctx,root,key=>{
    const next=cue()[0]
    return !move && !returning && (key===next || key===alternatives[next])
  })
  function mark(key,g,who,line,x=0,y=0,z=0) {
    tag(g,key)
    const local=new T.Vector3(x,y,z)
    points[key]={ g,who,line,local }
    if (['tail','lamp','post','wick','flame','reed','nysa','knot','pan','pin','cord','red','white',
      'deck','bollard','hook','sling','stylus'].includes(key)) {
      thumb(g,g,local,key==='nysa'?0.55:0)
      if (key==='lamp' || key==='flame') thumb(g,g,new T.Vector3(-0.26,0.09,0))
      if (key==='post') thumb(g,g,new T.Vector3(0,0.62,0))
      if (key==='pin' || key==='sling') thumb(g)
    }
  }
  let pictured
  const feet=()=>pictured||[ctx.hero.x-root.position.x,ctx.hero.z-root.position.z]
  let departure
  function walk(stops,k) {
    const a=id==='tracks' && k%1 ? departure : stops[Math.floor(k)]
    const b=stops[Math.ceil(k)], t=k%1
    const x=a[0]+t*(b[0]-a[0]), z=a[1]+t*(b[1]-a[1])
    if (returning && id==='tracks') pictured=[x,z]
    if (walkingFrame) {
      const foot=root.localToWorld(new T.Vector3(x,0,z))
      ctx.hero.at(foot.x,foot.z)
    }
    return [x,z]
  }
  function words(who,text) {
    ctx.prompt('Hint',instruction,{who,text})
    ctx.say(who,text)
  }
  function sayGoal() {
    if (id==='settle' && path.length===2) return words('Prima','Put it on Flavia’s board and we’ll all hear it. Take his purse and we won’t.')
    const p=points[cue()[0]]
    if (p) words(p.who,p.line)
  }
  function instruction() {
    if (intro.length) return words(...intro[0])
    sayGoal()
  }
  function currentPoint(key) {
    const p=points[key]
    return p.g.localToWorld(p.local.clone())
  }
  let frame=[0,1.04,0,4.71,0.51,5.25]
  function render() {
    if (!draw) return
    draw(amount,ctx.still?0:clock,path)
    if (body) {
      if (id==='tracks') {
        const [x,z]=feet()
        body.position.set(x,0,z+0.64)
      }
      if (id==='guide') {
        const light=points.flame.g.position
        body.position.set(light.x+0.66-1.52*Math.max(0,amount-3),0,light.z+0.39)
      }
      if (id==='crane') body.position.x=-0.41-1.03*Math.min(amount,1)
      const key=cue()[0]
      if (key) {
        const spot=root.worldToLocal(currentPoint(key))
        body.rotation.y=Math.atan2(spot.x-body.position.x,spot.z-body.position.z)
      }
      const stride=walking && move ? Math.sin(clock*9)*0.53 : 0
      lucius.limbs[1].rotation.x=stride
      lucius.limbs[3].rotation.x=-stride
      lucius.limbs[0].rotation.x=-0.62-(move?0.98:0)
      lucius.limbs[2].rotation.x=id==='guide'?-2.38:-0.68
    }
    const speaker=points[cue()[0]]?.g
    const head=speaker?.userData.speaker
    if (head && speaker!==points.shoulder?.g) {
      const hero=speaker.worldToLocal(body.getWorldPosition(new T.Vector3()))
      head.rotation.y=T.MathUtils.clamp(Math.atan2(hero.x,hero.z),-0.72,0.72)
    }
    lights.forEach((ring,i)=>{
      const key=cue()[i]
      ring.visible=!!key && !returning && !move && !intro.length && !decisions.has(key)
      if (!ring.visible) return
      const pos=currentPoint(key)
      ring.position.copy(root.worldToLocal(pos))
      ring.position.y+=0.085
      ring.position.z+=0.24
      ring.scale.setScalar(ctx.still?1:1+0.08*Math.sin(clock*4))
      tag(ring,key)
    })
    // Allow for the foreground shoulder and bottom caption in both aspects.
    const shot=frame.slice()
    if (id!=='tracks') {
      shot[3]=Math.max(shot[3],id==='seal'?5.13:5.84)
      shot[5]=Math.max(shot[5],id==='crane'?8.72:7.72)
    }
    view.hold(...shot)
    for (const ring of lights) ring.quaternion.copy(root.quaternion).invert().multiply(view.camera.quaternion)
    for (const ring of lights) if (ring.position.y<0.32) ring.rotation.x=-Math.PI/2
    root.updateMatrixWorld(true)
  }
  let victory, playing=false, inRing=false, retry=false, phaseSave=ctx.data
  function playFilm() {
    if (playing || disposed || !active) return
    playing=true
    if (!ctx.play(film,{onEnd:()=>{
      if (!playing || disposed) return
      playing=false
      if (!ctx.act(id,{ landed:id,checkpoint:id==='ride'?{fromCart:true}:{} })?.ok)
        ctx.say('Lucius','Tap to try again.')
    }})) {
      playing=false
      ctx.say('Lucius','Tap to try again.')
    }
  }
  function restart() {
    if (!active || !retry || disposed || !near()) return
    started=retry=false
    enter()
  }
  function enter() {
    if (started) return
    started=true
    if (type==='fight') {
      inRing=true
      const opened=openRing(ctx,id,centre,phaseSave,view,r=>{ fight=r },(status,details={})=>{
        if (!inRing || disposed) return
        inRing=false
        fight=null
        victory=details.victory
        if (status==='won' && details.dodged &&
          ctx.act(id,{status,dodged:true,checkpoint:{}},victory)?.ok) return
        victory?.dispose()
        victory=null
        phaseSave={job:id,phase:details.phase??phaseSave.phase??0,losses:details.losses??phaseSave.losses??0}
        retry=true
        ctx.prompt('Retry',restart,{kind:'menu',who:'Lucius',text:'Try this phase again?'})
      })
      if (!opened) started=inRing=false
      return
    }
    if (type==='scene') {
      film=id==='ride'?ride(ctx,root,view,at,story.places.cove):basket(ctx,root,view)
      playFilm()
      return
    }
    if (['lamps','guide'].includes(id) && record.flags.lamps===true && record.flags.nia===2) {
      if (!ctx.act(id,{credited:true,checkpoint:{}})?.ok) started=false
      return
    }
    draw=handlers[id]({root,mark,thumb,walk,feet,frame:(...args)=>{ frame=args }})
    for (let i=0;i<2;i++) lights.push(part(root,'wire',gold,0,0,0,0.66,0.66,0.31,0,0,0,true))
    for (const ring of lights) thumb(ring)
    if (id==='queue' && path.length===2) intro.push(...funeral)
    if (ctx.data.recap) intro.push([id==='copy'?'Philippus':id==='settle'?'Prima':'Nysa',ctx.data.recap])
    if (!path.length && id==='sack') intro.push(passage.tow[0].slice(1),passage.line[0].slice(1),
      passage.reach[0].slice(1),passage.quay[0].slice(1))
    if (!path.length && id==='lamps') intro.push(['Nysa','That’s my brother out there again. He can’t see the shoal.'])
    ctx.prompt('Hint',instruction,{who:story.name,text:step.goal.text})
    instruction()
  }
  function complete(updated) {
    if (returning) return
    returning=true
    const closing=id==='settle' ? ['Lucius',updated.at(-1)==='rufus'?'You tell them.':'I’ll read it.'] : after[id]
    const start=amount, length=path.length
    const before=[ctx.hero.x,ctx.hero.z]
    departure=feet()
    path.push(...updated.slice(length))
    // Save the real destination with the receipt. While the closing
    // shot plays, only the visible actor still has ground to cover.
    if (walking) {
      walkingFrame=true
      draw(updated.length,clock,path)
      walkingFrame=false
    }
    const duration=id==='tracks'?1.86:0.79
    const shot={
      seconds:Math.max(1.85,duration+0.18),
      lines:[{at:0,who:closing[0],text:closing[1]}],
      run(_,t) {
        if (disposed) return
        const u=ctx.still?1:Math.min(1,t/duration)
        amount=start+(updated.length-start)*u*u*(3-2*u)
        render()
      }
    }
    const result=ctx.act(id,{path:updated,seconds:elapsed,choice:updated.at(-1),checkpoint:{}},shot)
    if (!result?.ok) {
      path.length=length
      returning=false
      pictured=null
      if (walking) ctx.hero.at(...before)
      ctx.say('Lucius','One more try.')
    }
  }
  function tap(hit) {
    if (!active || disposed || !near()) return false
    if (film) { playFilm(); return true }
    if (move || !draw || returning) return true
    if (intro.length) {
      intro.shift()
      instruction()
      render()
      return true
    }
    const from=pick(hit.dragObject)
    let key=pick(hit.object)
    const carried=from && carries[id]===from && cue().includes(from) && work[id][path.length+1]===key
    if (from && from===carries[id] && !carried) { sayGoal(); return true }
    const pull=from && cue().includes(from) && ['red','white','cord','hook','sling','deck'].includes(from)
    if (pull && !carried) key=from
    const touches=carried?[from,key]:[key]
    if (!cue().includes(touches[0])) {
      if (key==='fast') ctx.say('Nonius','Leave that one tied till we’re aboard.')
      else if (key==='low') ctx.say('Nysa','Too low. He’ll lose it behind the reeds.')
      else if (key==='smooth') ctx.say('Prima','That one’s stuck fast. Look for a lifted edge.')
      else if (key==='other') ctx.say('Philippus','That band’s green. We want the red one.')
      else if (id==='haul' && ['red','white'].includes(key)) ctx.say('Philippus','That one’s slack. Take the straight line.')
      else if (key==='single' && path.length===3) ctx.say('Philippus','Just one tail on that one.')
      else if (key==='first' && path.length===2) ctx.say('Prima','That’s his first bowl. Try the other one.')
      else sayGoal()
      return true
    }
    const updated=[...path,...touches]
    if (updated.length===work[id].length && elapsed>=2) {
      complete(updated)
      return true
    }
    if (!ctx.checkpoint({ job:id,path:updated })) return true
    path.push(...touches)
    departure=feet()
    last=amount
    move=(duration[id]||1.08)*touches.length
    if (id==='queue' && key==='coat') intro.push(...funeral)
    const reply=replies[id]?.[path.length-1]
    if (reply) words(...reply)
    ctx.sound('tap')
    return true
  }
  function tick(dt) {
    if (disposed) return
    const here=near()
    if (porter) porter.g.visible=!here
    if (carried) {
      carried.visible=!here
      carried.position.set(ctx.hero.x+0.43,(ctx.floor(ctx.hero.x,ctx.hero.z)??0)+1.52,ctx.hero.z)
      carried.rotation.z=0.98
    }
    root.visible=here
    if (!here) {
      if (active) {
        view.release()
        call(clear)
        clear=null
      }
      active=false
      return
    }
    if (!active) {
      active=true
      // A street frame rebuilds the traffic and crowd instances. Once the
      // fight takes the lens the city stops walking, even as the lens turns.
      // Cover the whole orbit, with room for a cart's shafts at the edge.
      const radius=id==='minders'?24:type==='fight'?17:walking?16:12
      clear=ctx.clearing({x:root.position.x,z:root.position.z},radius)
      if (id==='minders') return
    }
    enter()
    if (disposed || film) return
    if (!draw) return
    clock+=dt
    if (path.length) elapsed+=dt
    walkingFrame=move>0
    if (move) {
      move=Math.max(0,move-dt)
      const span=path.length-last
      const k=1-move/((duration[id]||1.08)*span)
      amount=move ? last+span*(ctx.still?0:k*k*(3-2*k)) : path.length
      if (!move) instruction()
    }
    render()
    if (!move && path.length===work[id].length && elapsed>=2) complete(path)
  }
  function dispose() {
    if (disposed) return
    disposed=true
    victory?.dispose()
    call(clear)
    view.release()
    free(root)
    call(dismiss)
    if (porter) free(porter.g)
    if (carried) free(carried)
  }
  // Before the first frame, replace the default choice panel as well.
  ctx.prompt('Hint',instruction,{who:story.name,text:step.goal.text})
  return { tick,tap,dispose,leave:dispose,root,view,points,path,cue,currentPoint,
    get moving(){ return move>0 || returning }, get speech(){ return !move && intro.length>0 },
    get bout(){ return fight } }
}
