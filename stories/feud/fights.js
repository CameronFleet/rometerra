import { CylinderGeometry, PerspectiveCamera, SphereGeometry, Vector3 } from 'three'
import { shapesOf } from '../../arena.js'
import { fighter } from '../../brawl.js'
import { fight } from '../parts/fight.js'
import { neighbourhood } from '../parts/sight.js'
import { box, group, shape, project, viewport, person } from '../parts/props.js'
import { ease } from './set.js'
import { arm, arms, at as spot, boy, cart, flavia, gold, indigo, iron, laundress, mark, oak, pale, paper, porter, red, rope, sign, stall, stone } from './cast.js'
import { bollard, referee, refuge, sensible, specs } from './bouts.js'

const names = { reader:'Red',line:'Red',toll:'The Toll Cart' }

// The Toll Cart: broad, shielded in front, the wheelwright's own sign on its nose.
function tollCart(parent) {
  const g = group(parent)
  box(g,0x6d3f26,0,.72,0,1.75,.16,1.25)
  for (const s of [-1,1]) { const w = group(g,s*.98,.6,-.1); w.rotation.y = Math.PI/2; g[s<0?'left':'right'] = w
    shape(w,new CylinderGeometry(.6,.6,.12,20),oak,0,0,0).rotation.x = Math.PI/2
    shape(w,new CylinderGeometry(.16,.16,.2,12),gold,0,0,0).rotation.x = Math.PI/2
    for (let i=0;i<3;i++) box(w,pale,0,0,.065*s,1.08,.09,.02).rotation.z = i*Math.PI/3 }
  g.front = [-1,0,1].map(i=>{ const p = group(g,i*.6,.85,.72); box(p,i?(i<0?red:indigo):0x9c6a3c,0,0,0,.56,1.02,.1); const m = mark(p,2,0xffe3a8); m.position.z = .07; return p })
  g.bar = box(g,iron,0,1.0,.86,3.1,.1,.1)
  g.load = [-.5,.5].map(x=>{ const m = shape(g,new CylinderGeometry(.24,.2,.42,12),0xb5653a,x,1.0,-.35); return m })
  return g
}
// Dress the ring the shared part has built. Returns what moves every frame.
function dress(id,root,q,ref,ctx) {
  const foe = root.getObjectByName(names[id])
  for (const o of [...root.children]) if (['porter','vendor','fuller','livia'].includes(o.name)) o.visible = false
  const chips = root.children.find(o=>o.isGroup && o.children.length===7 && !o.visible)
  chips?.traverse(o=>o.material?.color.setHex(id==='toll'?0x9c6a3c:0xf6e3b4))
  const rim = (a,r=5.35)=>[r*Math.sin(a),-r*Math.cos(a)]
  const face = (rig,a)=>{ rig.g.rotation.y = -a; return rig }
  const cheer = (list,t)=>list.forEach((m,i)=>{ if (!ctx.still) m.move(t+i,.02,false); arms(m,-.3-1.6*Math.max(0,Math.sin(t*2+i*1.7)),-.4,.1) })
  if (id==='reader') {
    const board = group(root,0,0,-5.5), man = person(root,'scribe:crier',0,-4.85), pull = rope(root,7,0xf6e3b4,.05)
    box(board,oak,0,1.5,0,1.7,1.5,.1)
    for (const x of [-.75,.75]) box(board,0x4c2c22,x,.7,-.03,.13,1.4,.13)
    const page = paper(board,.95,1.1,7)
    page.position.set(0,1.62,.08)
    const men = [flavia(root,...rim(-.62)),porter(root,...rim(.62))]
    face(men[0],-.62); face(men[1],.62)
    return ()=>{
      const t = q.t/1000, [a,b] = q.foes, both = a.hp>0 && b?.hp>0 && !shapesOf(q).length
      // He ducks whenever somebody swings, and reads on afterwards.
      const duck = shapesOf(q).length ? .45 : 0
      man.g.position.y = -duck
      arm(man,0,duck?-2.7:-1.3,-.6)
      arm(man,2,duck?-2.7:-.9,-.6)
      pull.visible = both
      if (both) pull.set([a.x,1.15,a.z],[b.x,1.15,b.z],.35+.1*Math.sin(t*7))
      page.rotation.z = .05*Math.sin(t*3)
      cheer(men,t)
    }
  }
  if (id==='line') {
    const posts = [-3.1,3.1].map(x=>{ const p = group(root,x,0,-4.35); shape(p,new CylinderGeometry(.11,.13,1.3,10),oak,0,.65,0); shape(p,new SphereGeometry(.15,10,8),gold,0,1.35,0); return p })
    const line = rope(root,11,0xb8301f,.045), two = rope(root,11,0x39459a,.045)
    const folk = [-.62,-.36,-.1,.2,.48].map((a,i)=>face([()=>person(root,'livia:goodwife',...rim(a)),()=>person(root,'fuller',...rim(a)),()=>laundress(root,...rim(a)),()=>boy(root,...rim(a,5.1)),()=>person(root,'gellia',...rim(a))][i](),a))
    const packs = [-1.7,1.9].map((x,i)=>{ const g = group(root,x,0,-4.9); box(g,i?0x5d8fa8:0xd86a4b,0,.22,0,.6,.44,.5); return g })
    return ()=>{
      const t = q.t/1000, live = q.foes.filter(f=>f.hp>0).length
      line.visible = live>0
      two.visible = live>1
      line.set([-3.1,1.15,-4.3],[3.1,1.15,-4.3],.18+.03*Math.sin(t*2))
      two.set([-3.1,.75,-4.3],[3.1,.75,-4.3],.2)
      cheer(folk,t)
    }
  }
  // The market. His cart goes with his turning body.
  const wagon = tollCart(foe), rider = foe.children[0]===wagon ? foe.children[1] : foe.children[0]
  const post = group(root,bollard.x,0,bollard.z)
  shape(post,new CylinderGeometry(.26,.32,.95,14),stone,0,.47,0)
  shape(post,new SphereGeometry(.27,14,8),0xe5dac0,0,.95,0)
  const family = ctx.s.quests?.['st-feud']?.flags?.seat!=='chest'
  const friends = family ? [laundress(root,...rim(-.5)),boy(root,...rim(-.22,5.1)),porter(root,...rim(.5))] : [person(root,'septimus',...rim(-.5)),person(root,'soldier',...rim(-.2)),person(root,'soldier',...rim(.5))]
  friends.forEach((m,i)=>face(m,[-.5,-.22,.5][i]))
  const shop = stall(root,...rim(1.0,6.1),red,-1.0), hold = rope(root,8), dust = Array.from({ length:6 },()=>shape(root,new SphereGeometry(.12,7,5),0xe0d3b4,0,-2,0))
  let jolt = 0, tug = 0, from
  return (dt,events)=>{
    if (events.includes('jam')) { jolt = .6; from = q.t }
    if (events.includes('help')) tug = 4.2
    jolt = Math.max(0,jolt-dt)
    tug = Math.max(0,tug-dt)
    const f = q.foes[0], t = f.tele, k = t ? (q.t-t.start)/t.ms : 0, reel = q.t<f.open, time = q.t/1000
    // He rides on top. The shared pose has just put his feet on the ground.
    rider.position.y = .82
    wagon.position.z = t?.key==='charge' ? -.22*ease(k*1.3)+(ctx.still?0:.04*Math.sin(time*40)*k) : 0
    wagon.rotation.z = reel ? .1+(ctx.still?0:.05*Math.sin(jolt*40)) : ref.split ? .06 : 0
    wagon.rotation.x = t?.key==='smash' ? -.16*ease(k) : 0
    wagon.bar.rotation.y = t?.key==='sweep' ? 5.6*ease(k*k) : 0
    wagon.front.forEach((p,i)=>{ p.visible = !(ref.split && i!==1); p.rotation.x = reel ? (i-1 ? .75 : .5) : 0; p.position.y = reel ? .62 : .85 })
    // One wheel leans further out each time he meets the stone.
    wagon.right.rotation.x = 0
    wagon.right.position.x = .98+(ref.split?.14:0)
    wagon.right.rotation.z = ref.split ? .22 : 0
    wagon.load.forEach((m,i)=>m.visible = !(ref.split && i))
    const u = from===undefined ? 2 : (q.t-from)/600
    dust.forEach((m,i)=>{ m.visible = u<1; if (m.visible) m.position.set(bollard.x+Math.sin(i*2.1)*(.3+.8*u),.3+.7*u,bollard.z+Math.cos(i*2.1)*(.3+.6*u)) })
    hold.visible = tug>0
    if (hold.visible) hold.set([...rim(-.22,5)].flatMap((v,i)=>i?[1.0,v]:[v]),[f.x,1.0,f.z],.12)
    cheer(friends,time)
    if (tug>0) for (const m of friends) arms(m,-1.45,-.15)
  }
}

export function contest(ctx,id) {
  const spec = specs[id], help = id==='toll'
  let ref, lens, base, part, bout, before, stride, frame, warning, escape, side = 0
  // As in A Free Bowl of Beans: this lens holds everybody and the way out of the red.
  // From which side is nothing of the city before the ring?
  function clear() {
    const blocked = neighbourhood(ctx.scene.parent?.parent || ctx.scene.parent,ctx.scene,base.position)
    const from = new Vector3(), to = new Vector3()
    const spots = [0,1,2,3,4,5,6,7].map(i=>[3*Math.sin(i*Math.PI/4),3*Math.cos(i*Math.PI/4)])
    let least = Infinity
    for (const a of [0,.45,-.45,.9,-.9,1.3,-1.3]) {
      let n = 0
      for (const t of [0,-.75,.75]) for (const [u,v] of [[0,0],...spots]) for (const up of [2.6,5.2]) {
        if (n>=least) break
        const s = Math.sin(a+t), c = Math.cos(a+t)
        from.set(u+6.3*s,1.3+up,v+6.3*c).add(base.position)
        for (const w of [-1.6,0,1.6]) for (const y of [.5,1.8]) if (blocked(from,to.set(u+w*c,y,v-w*s).add(base.position))) n++
      }
      if (n<least) { least = n; side = a }
      if (!n) break
    }
  }
  // The cart is the thing to hit. The man on it is only the owner.
  const tall = f=>id==='toll' ? .95 : 1.25
  const at = (p,y)=>project(lens,new Vector3(p.x,y,p.z).add(base.position))
  function wide(dt) {
    const q = bout, me = part?.game?.me || { x:-.57,z:.64 } // where every bout begins
    const [w,h] = viewport(), red = shapesOf(q).at(-1)
    const live = q.foes.filter(f=>f.hp>0), foe = live[0] || q.foes[0]
    if (red!==warning) { warning = red; escape = red && refuge(id,q,me) }
    // Swing round slowly until the two stand side by side. Hold still in the red.
    const flat = -Math.atan((foe.z-me.z)/((foe.x-me.x)||.01)), near = flat+Math.PI*Math.round((side-flat)/Math.PI)
    const turn = red && frame ? frame[4] : Math.max(side-.75,Math.min(side+.75,near))
    const pts = [me,foe,...live.filter(f=>f!==foe && f.tele),escape,part?.game && sensible(id,part.game,ref)?.walk].filter(Boolean)
    const swing = frame ? frame[4] : turn, c = Math.cos(swing), s = Math.sin(swing)
    const span = f=>{ const v = pts.map(f), a = Math.min(...v), b = Math.max(...v); return [(a+b)/2,b-a] }
    const [u,du] = span(p=>p.x*c-p.z*s), [v,dv] = span(p=>p.x*s+p.z*c)
    // A back between the lens and Lucius: look over it, from higher up.
    const over = id!=='toll' && live.some(f=>{ const x = f.x-me.x, z = f.z-me.z; return x*s+z*c>.25 && Math.abs(x*c-z*s)<1.15 })
    const next = [u*c+v*s,v*c-u*s,Math.max(4.8,(du+1.4)*h/w,3.8+dv*.8),red || over ? 5.2 : 2.6,turn]
    const pace = [5,5,5,5,1.6]
    frame = frame && !ctx.still ? frame.map((v,i)=>v+(next[i]-v)*(1-Math.exp(-dt*pace[i]))) : next
    const aim = new Vector3(frame[0],h>w?1.5:1.15,frame[1]).add(base.position)
    const eye = aim.clone().add(new Vector3(6.3*Math.sin(frame[4]),frame[3],6.3*Math.cos(frame[4])))
    let tall = frame[2]
    // Whatever the easing does, what he must reach stays inside the picture.
    for (let i=0;i<30;i++,tall*=1.07) {
      look(eye,aim,0,{ hideHero:true,fov:360/Math.PI*Math.atan(tall/(2*eye.distanceTo(aim))) })
      if (pts.every(p=>[.02,p===me ? 1.8 : p.name ? (id==='toll' ? 2.7 : 1.8) : .02].every(up=>{ const {x,y} = at(p,up); return x>26 && x<w-26 && y>66 && y<h-20 }))) break
    }
  }
  const camera = { hold() {},release:()=>ctx.camera.release() }
  function look(eye,aim,seconds,o) {
    const [w,h] = viewport()
    lens ??= new PerspectiveCamera(49,1,1,470)
    lens.aspect = w/h
    lens.fov = o.fov
    lens.updateProjectionMatrix()
    lens.position.copy(eye)
    lens.lookAt(aim)
    lens.updateMatrixWorld()
    ctx.camera.hold(eye,aim,seconds,o)
  }
  const first = { reader:['Red','You read it. We’ll unread it.'],line:['Red','Bridge is shut. Bridge is extra.'],toll:['Wheelwright','Careful. That wheel’s spoken for.'] }
  part = fight(Object.assign(Object.create(ctx),{ fight(def,options) {
    return ctx.fight(def,{ ...options,leaves:true,mount(local,params) {
      let q, hint, said = 0, line
      const inner = Object.assign(Object.create(local),{ camera,s:local.s,prompt(verb,fn,o) {
        hint = o
        const idle = /Watch their hands|Tap your opponent/.test(o.text)
        if (said>0) return
        if (idle && line) o = line
        else if (idle && ref?.easy) o = { who:'Lucius',text:'He’s tiring. Just hit him!' }
        else if (idle && ref?.blocked) o = { who:'Flavia',text:'All shields. Get the bollard between you.' }
        local.prompt(verb,fn,o)
      } })
      const ring = options.mount(inner,{ ...params,create(settings) {
        q = params.create({ ...settings,hero:fighter(local.s) })
        ref = referee(id,q,{ help })
        return q
      } })
      ref.ready()
      base = local.scene.getObjectByName(def.title).parent
      const draw = dress(id,base,q,ref,ctx)
      bout = q
      frame = warning = escape = before = stride = undefined // a retry begins with its own first frame
      clear()
      draw(0,[])
      wide(0)
      local.prompt('Hint',null,{ who:first[id][0],text:first[id][1] })
      said = 2.2
      let blocked = false
      return { ...ring,q,
        tick(dt) {
          const me = part.game?.me
          if (me) ref.tick(me)
          ring.tick(dt)
          const events = ref.events.splice(0)
          for (const e of events) {
            local.sound(e==='help' ? 'coin' : ['hit','door'])
            line = e==='tangle' ? { who:'Indigo',text:'Watch where you’re going!' } : e==='jam' ? { who:'Flavia',text:'It’s stuck. Hit the axle!' } :
              ctx.s.quests?.['st-feud']?.flags?.seat==='chest' ? { who:'Septimus',text:'The watch has the wheel. Now!' } : { who:'Laundress',text:'We’ve got the wheel. Now!' }
            setLine()
          }
          function setLine() { if (said<=0) local.prompt('Hint',null,line) }
          if (line && q.t>=q.foes[0].open) { line = undefined; if (hint) inner.prompt('Hint',null,hint) }
          stride = me && before && { x:me.x-before.x,z:me.z-before.z }
          before = me && { x:me.x,z:me.z }
          if (q.status!=='play') return
          if (said>0 && ((said -= dt)<=0 || shapesOf(q).length)) { said = 0; if (hint) inner.prompt('Hint',null,hint) }
          if (blocked!==ref.blocked) { blocked = ref.blocked; if (hint) inner.prompt('Hint',null,hint) }
          draw(dt,events)
          wide(dt)
        }
      }
    } })
  } }),{ ...spec,props:{ held() {} },lens:()=>lens,escape:()=>escape })
  return {
    get game() { return part.game }, get referee() { return ref },
    get targets() {
      return part.game && lens ? { Lucius:at(part.game.me,1.14),
        ...Object.fromEntries(part.game.q.foes.filter(f=>f.hp>0).map(f=>[f.name,at(f,tall(f))])) } : {}
    },
    get decision() {
      const game = part.game
      if (!game || !lens) return { kind:'wait' }
      const cmd = sensible(id,game,ref), { me,q } = game
      // Already on his way there: another touch would change nothing.
      if (cmd?.walk && stride) {
        const x = cmd.walk.x-me.x, z = cmd.walk.z-me.z, l = Math.hypot(x,z)*Math.hypot(stride.x,stride.z)
        if (l>1e-4 && (x*stride.x+z*stride.z)/l>.97) return { kind:'wait' }
      }
      if (cmd?.walk) return { kind:'walk',...at(cmd.walk,0) }
      if (cmd?.attack && q.you.fight===cmd.attack.i) return { kind:'wait' }
      if (cmd?.attack) return { kind:'attack',...at(cmd.attack,tall(cmd.attack)) }
      return { kind:'wait' }
    },
    dispose() { part.dispose() }
  }
}
