// These functions run in the test page. Return viewport coordinates or
// wait for an action. The runner alone sends input through the screen.
import {doorsSave} from '../../tests/m2-doors-fixture.js'
import {xpFor} from '../../src/player/xp.js'

export function guide(v,second,T,inShape,safeSpot) {
  const camera=v.view.drawnCamera
  const state=window.__feel.driver ??= {}
  const wait={kind:'wait'}
  const project=(position,owner)=>{
    const depth=camera.position.distanceTo(position)
    const a=position.clone().project(camera)
    return {x:innerWidth*(1+a.x)/2,y:innerHeight*(1-a.y)/2,depth,clipped:Math.abs(a.z)>1,owner:owner?.uuid}
  }
  const local=(root,y=0,p={x:0,z:0})=>project(root.localToWorld(new T.Vector3(p.x,y,p.z)),root)
  const select=(targets,order=[])=>{
    const key=order.find(k=>targets[k]) || Object.keys(targets)[0]
    return key ? {kind:'aim',key,targets,point:targets[key]} : wait
  }
  return {project,local,select,second,camera,state,T,inShape,safeSpot,wait}
}

function postStep(world,v,second,g) {
  const {local,select,state,wait}=g
  if (v.button) return {kind:'button'}
  const scene=v.ring?.scene || v.ctx.scene
  const root=scene.children[0]
  if (!root || !g.camera) return wait
  const spots={}
  scene.traverseVisible(o=>{
    if(o.name.startsWith('touch:')) spots[o.name.slice(6)]=local(o)
  })
  if (v.ring) {
    const actor=name=>root.children.find(o=>o.visible && o.userData.postActor===name)
    const hero=actor('hero'),foe=actor('runner') || actor('fuller')
    const lane=root.getObjectByName('throw lane')
    if (lane?.visible) {
      const cast=foe?.uuid+'-'+lane.userData.start
      if (!root.userData.landing || state.cast===cast) return wait
      state.cast=cast
      return {kind:'dodge',ground:true,...local(root,0,root.userData.landing)}
    }
    if (!hero?.userData.ate && Object.keys(spots).length) return select(spots)
    if (foe && !foe.userData.falling && !hero?.userData.attacking) return {kind:'attack',...local(foe,1.15)}
    return wait
  }
  if (v.step.at===20) {
    // The previous ring's lens can survive until the first street draw.
    // Wait for Flavia's station, then let Lucius finish the walk.
    if (!v.shot || !root.children.some(o=>o.userData.postActor==='flavia')) return wait
    if (g.camera.position.distanceTo(new g.T.Vector3(...v.shot.eye))>.01) return wait
    const now=performance.now()
    if (now-state.walk<900) return wait
    const p=local(root,0,{x:.91,z:-.42})
    if (p.clipped || p.x<1 || p.x>=innerWidth || p.y<1 || p.y>=innerHeight) return wait
    if (!v.cast(Math.round(p.x),Math.round(p.y))?.hit) return wait
    state.walk=now
    return select({street:{...p,ground:true}})
  }
  const d=select(spots,['Eel','Blue tail',second?'Keeper':'Prima',second?'Boys':'Lamp',second?'Seal':'Nysa'])
  if(d.key?.includes('Lift the golden')) {
    // The oven runs on the accelerated story clock. Wait for Felix's cue.
    if (!document.querySelector('#storyCaption span')?.textContent.includes('Golden!')) return wait
  }
  return d
}

function wallStep(world,v,second,g) {
  const {local,select,wait,state,T,camera,inShape}=g
  if (!camera) return wait
  const m=v.ring && world.match
  if (!m) {
    if (world.speaking) return {kind:'button'}
    const spots={}
    for(const [key,{anchor,glow}] of world.spots)
      if (glow.visible && world.allowed().includes(key)) spots[key]=local(anchor)
    return select(spots,[second?'rightRail':'leftRail','peg',second?'boss':'hilt',second?'bis':'rusticus','exit',second?'lift':'reverse','cord'])
  }
  const f=m.fight,t=f.f.tele
  if(f.result) return wait
  if(!f.started) return {kind:'attack',...local(m.rival.g,1.82)}
  if(!t) return wait
  if (f.event==='bout' && !state.dodged) {
    const ray=new T.Raycaster()
    let best=5.5,stone
    for(let y=-.42;y<=.3;y+=.06) for(let x=-.84;x<=.85;x+=.12) {
      ray.setFromCamera({x,y},camera)
      const hit=ray.intersectObject(m.root).find(({object})=>{
        for(let o=object;o;o=o.parent) if(!o.visible) return false
        return true
      })
      if(hit?.object.name!=='ground') continue
      const a=m.root.worldToLocal(hit.point.clone())
      const distance=Math.hypot(a.x-f.me.x,a.z-f.me.z)
      if(distance>=best || inShape(t,a.x,a.z)) continue
      best=distance
      stone=g.project(hit.point)
    }
    if(!stone) return wait
    state.dodged=true
    state.moving=t
    return {kind:'dodge',ground:true,...stone}
  }
  if (state.moving===t && f.hint()!=='Clear') return wait
  if (state.guard===t) return wait
  state.guard=t
  return {kind:'guard',...local(m.hero.g,1.82)}
}

function waterStep(w,v,second,g) {
  const {wait,local,state,safeSpot,inShape}=g
  if(!g.camera || w.moving) return wait
  const pick=p=>{
    for(let o=v.cast(p.x,p.y)?.hit?.object;o;o=o.parent) if(o.userData.pick) return o.userData.pick
  }
  const clear=p=>p.x>=6 && p.x<innerWidth-6 && p.y>=6 && p.y<innerHeight*.75 && document.elementFromPoint(p.x,p.y)?.id==='world'
  const aim=(p,key)=>{
    for (const r of [0,7,13,21,29,38,48]) for(let j=0;j<8;j++) {
      const a={...p,x:p.x+Math.round(r*Math.cos(j*Math.PI/4)),y:p.y+Math.round(r*Math.sin(j*Math.PI/4))}
      if(clear(a) && pick(a)===key) return a
    }
    return p
  }
  const f=w.bout?.fight
  if (!f) {
    // (between a fight and its next phase the cue has no point yet)
    const keys=w.cue().filter(k=>{ try { return w.currentPoint(k) } catch { return false } })
    if (!keys.length) return wait
    const targets=Object.fromEntries(keys.map(k=>[k,aim(g.project(w.currentPoint(k)),k)]))
    return g.select(targets,[second?'rufus':'flavia'])
  }
  const {q,me}=f,t=f.f.tele
  if (!t && q.you.fight<0 && !f.f.dash) {
    const p=local(w.root,1.22,f.f)
    p.owner=w.bout.model.men.find(o=>o.g.userData.lead)?.g.uuid
    return {kind:'attack',...aim(p,'foe')}
  }
  if (!t || state.ordered===t || q.t-t.start<600 || !inShape(t,me.x,me.z)) return wait
  const open=(x,z)=>{
    const p=local(w.root,0,{x,z})
    return q.open(x,z) && (inShape(t,x,z) || clear(p) && pick(p)!=='foe')
  }
  const to=t.float || safeSpot({...q,open},me,{react:0})
  if (!to) return wait
  state.ordered=t
  return {kind:'dodge',ground:true,...local(w.root,t.float ? .21 : 0,to)}
}

function postReady(w,v) {
  let ready=false
  v.ctx?.scene.traverseVisible(o=>{ if(o.name.startsWith('touch:')) ready=true })
  return ready
}
function wallReady(w) { return w?.speaking || w?.allowed?.().length }
function waterReady(w) { return w && !w.moving && !w.bout && w.cue().length }
// (own: the game starts it by itself on a blank journey. No help here, or a missing start would go unseen.)
export const post={decide:postStep,ready:postReady,follow:true,own:true,unseeded:true}
export const wall={decide:wallStep,ready:wallReady,unseeded:true,start:'#seasoned'}
export const water={decide:waterStep,ready:waterReady,follow:true,crossing:true,seed({x,z}){
  const s=doorsSave({x,z})
  s.xp.Brawling=xpFor(20)
  return s
},hooks(file,s){
  if (file!=='stories/runtime.js') return s
  return 'let dice=32\n'+s.replace('v.people = companions(ctx)',
    'ctx.random=()=> (dice=dice*16807%2147483647)/2147483647\n    v.people = companions(ctx)')
}}

export const baths={
  follow:true,
  seed({x,z}){
    const s=doorsSave({x,z})
    delete s.intro
    s.xp.Brawling=xpFor(12)
    s.bag.bread=3
    return s
  },
  ready:(w,v)=>!!(w?.game || w?.targets?.[w.expected]),
  decide:(w,v,second,g)=>{
    if (v.ring) {
      const d=w.decision
      return d?.kind==='walk'?{...d,kind:'dodge',ground:true}:d||g.wait
    }
    const key=second && w.expected==='warn'?'sell':w.expected
    const p=w.targets?.[key]
    return p?g.select({[key]:p}):g.wait
  }
}
export const widow={
  follow:true,
  seed({x,z}){
    const s=doorsSave({x,z})
    delete s.quests['auction'] // (the old quest it replaces, done in this save)
    delete s.intro
    s.xp.Brawling=xpFor(12)
    s.bag.bread=3
    return s
  },
  ready:(w,v)=>!!(w?.game || w?.targets?.[w.expected]),
  decide:(w,v,second,g)=>{
    if (v.ring) {
      const d=w.decision
      return d?.kind==='walk'?{...d,kind:'dodge',ground:true}:d||g.wait
    }
    const other={rope:'script',speech:'slip'}
    const key=second && other[w.expected] || w.expected
    const p=w.targets?.[key]
    return p?g.select({[key]:p}):g.wait
  }
}
export const beans={
  follow:true,
  seed({x,z}){
    const s=doorsSave({x,z})
    delete s.quests['beans'] // (the old quest it replaces, done in this save)
    delete s.intro
    s.xp.Brawling=xpFor(12)
    s.bag.bread=3
    return s
  },
  ready:(w,v)=>!!(w?.game || w?.targets?.[w.expected]),
  decide:(w,v,second,g)=>{
    if (v.ring) {
      const d=w.decision
      return d?.kind==='walk'?{...d,kind:'dodge',ground:true}:d||g.wait
    }
    const other={vow:'road',masks:'lamp'}[w.expected]
    const key=second && other?other:w.expected
    const p=w.targets?.[key]
    return p?g.select({[key]:p}):g.wait
  }
}

export const jupiter={
  follow:true,
  taps:80, // (walking a hen home or a jar up a street is many taps on the same thing)
  seed({x,z}){
    const s=doorsSave({x,z})
    for (const k of ['birds','vesta','mola']) delete s.quests[k] // (the old quests it replaces: otherwise he comes in halfway)
    delete s.intro
    s.xp.Brawling=xpFor(12)
    s.bag.bread=3
    return s
  },
  // The hen, the jar and the sack have moments with nothing to tap.
  ready:(w,v)=>!!(w?.game || w?.part || w?.targets?.[w.expected]),
  decide:(w,v,second,g)=>{
    if (v.ring) {
      const d=w.decision
      return d?.kind==='walk'?{...d,kind:'dodge',ground:true}:d||g.wait
    }
    const other={offer:'wait',expose:'replace'}
    const key=second && other[w.expected] || w.expected
    const p=w.targets?.[key]
    return p?g.select({[key]:p}):g.wait
  }
}

export const horse={
  follow:true,
  rest:'rider', // (the last fight takes over a minute: always in a run of its own)
  seed({x,z}){
    const s=doorsSave({x,z})
    for (const k of ['muster','formiae']) delete s.quests[k]
    delete s.intro
    delete s.legion
    s.side.rufus=0
    s.xp.Brawling=xpFor(12)
    s.bag.bread=3
    return s
  },
  ready:(w,v)=>!!(w?.game || w?.drill || w?.targets?.[w.expected]),
  decide:(w,v,second,g)=>{
    if (v.ring) {
      const d=w.decision
      return d?.kind==='walk'?{...d,kind:'dodge',ground:true}:d||g.wait
    }
    // In the roof there is nothing to do until the next gap is plain.
    const other={copy:'sealed',groom:'rufus',spear:'sandals'}
    const key=second && other[w.expected] || w.expected
    const p=w.targets?.[key]
    return p?g.select({[key]:p}):g.wait
  }
}

export const hands={
  follow:true,
  rest:'bend', // (the race takes over a minute: always in a run of its own)
  seed({x,z}){
    const s=doorsSave({x,z})
    delete s.quests['both-hands'] // (the old quest it replaces, done in this save)
    delete s.intro
    s.xp.Brawling=xpFor(12)
    s.bag.bread=3
    return s
  },
  ready:(w,v)=>!!(w?.game || w?.targets?.[w.expected]),
  decide:(w,v,second,g)=>{
    if (v.ring) {
      const d=w.decision
      return d?.kind==='walk'?{...d,kind:'dodge',ground:true}:d||g.wait
    }
    if (w.want && !w.due) return g.wait // the hand is right as it is
    const key=second && {white:'red'}[w.expected] || w.expected
    const p=w.targets?.[key]
    return p?g.select({[key]:p}):g.wait
  }
}

export const feud={
  follow:true,
  rest:'crowd', // (the Toll Cart takes a minute and a half: always in a run of its own)
  taps:80, // (the cart is many pulls on the same thing)
  seed({x,z}){
    const s=doorsSave({x,z})
    delete s.intro
    s.watch={index:0,turns:0,trust:0,decisions:[],board:null}
    s.xp.Brawling=xpFor(12)
    s.bag.bread=3
    return s
  },
  ready:(w,v)=>!!(w?.game || w?.creak || w?.targets?.[w.expected]),
  decide:(w,v,second,g)=>{
    if (v.ring) {
      const d=w.decision
      return d?.kind==='walk'?{...d,kind:'dodge',ground:true}:d||g.wait
    }
    // At the cart `expected` is empty while there is nothing to do but pull on or stand still.
    const other={name:'protect',family:'chest',stewards:'compact'}
    const key=second && other[w.expected] || w.expected
    const p=w.targets?.[key]
    return p?g.select({[key]:p}):g.wait
  }
}

export const breakfast={
  follow:true,
  rest:'lift', // (two long fights follow)
  seed({x,z}){
    const s=doorsSave({x,z})
    for (const k of ['morning-call','bearers']) delete s.quests[k]
    delete s.intro
    s.xp.Brawling=xpFor(12)
    s.bag.bread=3
    return s
  },
  ready:(w,v)=>!!(w?.game || w?.targets?.[w.expected]),
  decide:(w,v,second,g)=>{
    if (v.ring) {
      const d=w.decision
      return d?.kind==='walk'?{...d,kind:'dodge',ground:true}:d||g.wait
    }
    // In the garden the other answer is another doorway, one turn of the picture at a time.
    const door=second && {calca:'hall',spurius:'dining'}[w.guest]
    const other={private:'table',aloud:'private',oratory:'scribing'}
    const key=door ? w.toward(door) : second && !w.guest && other[w.expected] || w.expected
    const p=w.targets?.[key]
    return p?g.select({[key]:p}):g.wait
  }
}
