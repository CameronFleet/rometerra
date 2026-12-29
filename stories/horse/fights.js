import { CylinderGeometry, PerspectiveCamera, SphereGeometry, TorusGeometry, Vector3 } from 'three'
import { shapesOf } from '../../src/arena/arena.js'
import { fighter } from '../../src/arena/brawl.js'
import { fight } from '../parts/fight.js'
import { neighbourhood } from '../parts/sight.js'
import { box, group, shape, project, viewport, person } from '../parts/props.js'
import { ease, mix } from './set.js'
import { bay, groom, mine, oak, rope, shield, soldier, tomb, wicker } from './cast.js'
import { referee, refuge, sensible, specs, wall } from './bouts.js'

const names = { spar:'The optio',scout:'The scout',bassus:'Bassus' }

// One curved half of the wicker screen, woven over upright canes.
function half(parent,side) {
  const g = group(parent)
  for (let i=0;i<4;i++) {
    const a = (i+.5)*.2*side
    box(g,0x8a6231,Math.sin(a)*.95,0,Math.cos(a)*.95-.95,.05,1.62,.05)
    for (let j=0;j<7;j++) {
      const m = box(g,(i+j)%2?wicker:0xb5823f,Math.sin(a)*.97,-.68+j*.225,Math.cos(a)*.97-.95+((i+j)%2?.025:0),.2,.19,.05)
      m.rotation.y = a
    }
  }
  return g
}
// Dress the ring the shared part has built. Returns what moves every frame.
function dress(id,root,q,ref,ctx) {
  const foe = root.getObjectByName(names[id]), hero = root.getObjectByName('Lucius')
  for (const o of [...root.children]) if (['porter','vendor','fuller','livia'].includes(o.name)) o.visible = false
  const chips = root.children.find(o=>o.isGroup && o.children.length===7 && !o.visible)
  chips?.traverse(o=>o.material?.color.setHex(id==='bassus'?wicker:0xb9aa90))
  const rim = (a,r=5.45)=>[r*Math.sin(a),-r*Math.cos(a)]
  const face = (rig,a)=>{ rig.g.rotation.y = -a; return rig }
  if (id==='spar') {
    const own = shield(hero,mine), his = shield(foe)
    own.position.set(.3,1.02,.52)
    his.position.set(.3,1.02,.52)
    const men = [-1,-.6,-.2,.2,.6,1].map(a=>{ const m = face(soldier(root,...rim(a)),a), s = shield(m.g); s.position.set(.1,.98,.5); return m })
    men[2].limbs[0].rotation.x = -2.6
    return ()=>{
      const t = q.foes[0].tele, k = t ? (q.t-t.start)/t.ms : 0
      his.position.z = .52+(t?.key==='bash' ? .28*k : 0)
      own.position.z = .52-(t ? .1*k : 0)
      if (!ctx.still) men.forEach((m,i)=>m.move(q.t/1000+i,.02,false))
    }
  }
  if (id==='scout') {
    const low = group(root,0,0,wall.z)
    for (let j=0;j<2;j++) for (let i=0;i<6;i++) {
      const w = 2*wall.x/6, m = box(low,[0xc9b993,0xb8a67f,0xd3c5a2][(i+2*j)%3],-wall.x+w*(i+.5)+(j?.06:0),.14+.27*j,0,w-.03,.26,.34)
      m.rotation.y = .03*Math.sin(i*3+j)
    }
    box(low,0xa89670,0,.57,0,2*wall.x+.1,.07,.42)
    const [tx,tz] = rim(-.75,5.5)
    tomb(root,tx,tz,1.6,.75)
    const horse = bay(root,...rim(.35,5.7)), lad = face(groom(root,...rim(.02),{ cloak:true }),.02)
    horse.g.rotation.y = -.9
    const cord = group(foe,-.42,1.5,.25), stick = group(foe,-.36,1.05,.3)
    for (const x of [-.04,.04]) box(cord,0x5b3a22,x,-.36,0,.025,.72,.025)
    shape(cord,new SphereGeometry(.1,8,6),0xb9aa90,0,-.76,0)
    shape(stick,new CylinderGeometry(.045,.06,1.5,8),oak,0,.35,0)
    const stone = shape(root,new SphereGeometry(.15,8,6),0xa89a80,0,-2,0)
    let from, last, dust = 0
    const puff = Array.from({ length:6 },()=>shape(root,new SphereGeometry(.09,7,5),0xe0d3b4,0,-2,0))
    // Nobody walks through a wall. They hop it.
    const hop = g => { const d = Math.abs(g.position.z-wall.z); g.position.y = Math.abs(g.position.x)<wall.x+.25 && d<.62 ? .74*Math.cos(d/.62*Math.PI/2) : 0 }
    return dt=>{
      hop(hero)
      hop(foe)
      const t = q.foes[0].tele, sling = q.phase<1
      cord.visible = sling
      stick.visible = !sling
      cord.rotation.x = t?.key==='stone' && !ctx.still ? -q.t/75 : .1
      cord.position.y = t?.key==='stone' ? 2.05 : 1.35
      stick.rotation.x = t && t.key!=='stone' ? -.9 : .55
      if (t?.key==='stone') last = t
      if (last && q.t>=last.at) { from = { x:last.x,z:last.z,at:q.t }; last = null }
      const k = t?.key==='stone' ? (t.at-q.t)/300 : 2
      stone.visible = k<1
      if (stone.visible) stone.position.set(mix(t.x,foe.position.x,k),mix(.45,2.1,k),mix(t.z,foe.position.z,k))
      if (from) { dust = (q.t-from.at)/520; if (dust>1) from = null }
      puff.forEach((m,i)=>{ m.visible = !!from; if (from) m.position.set(from.x+Math.sin(i*2.1)*.6*dust,.55+.5*dust,from.z+Math.cos(i*2.1)*.5*dust) })
      if (!ctx.still) lad.move(q.t/1000,dt,false)
      lad.limbs[0].rotation.x = -1.1
    }
  }
  // The screen goes with his turning body, a stride in front of him.
  const screen = group(foe,0,1.08,.98), halves = [-1,1].map(s=>half(screen,s))
  const club = group(foe,.0,1.15,.75)
  shape(club,new CylinderGeometry(.11,.05,1.05,10),0x7a4a2b,0,.45,0)
  shape(club,new SphereGeometry(.13,8,6),0x8c5a36,0,1,0)
  const hole = shape(screen,new TorusGeometry(.17,.045,6,16),0x5b3a22,0,.28,.07)
  const slinger = root.getObjectByName('The slinger'), cord = group(slinger,-.42,1.5,.25)
  for (const x of [-.04,.04]) box(cord,0x5b3a22,x,-.36,0,.025,.72,.025)
  shape(cord,new SphereGeometry(.1,8,6),0xb9aa90,0,-.76,0)
  const stone = shape(root,new SphereGeometry(.15,8,6),0xa89a80,0,-2,0)
  const boy = ctx.s.quests?.['st-horse']?.flags?.rider!=='rufus'
  const horse = bay(root,0,-5.6,{ rider:g=>boy ? groom(g,0,0,{ cloak:true }) : person(g,'rufus',0,0) })
  const [tx,tz] = rim(1.05,5.6)
  tomb(root,tx,tz,1.7,-1.05)
  let where, jolt = 0
  return (dt,events)=>{
    if (events.includes('screen')) jolt = .5
    jolt = Math.max(0,jolt-dt)
    const f = q.foes[0], t = f.tele, k = t ? (q.t-t.start)/t.ms : 0, reel = q.t<f.open
    const shake = ctx.still ? 0 : .12*Math.sin(jolt*40)*(jolt>0)
    screen.position.set(reel?-.55:0,1.08-(reel?.25:0),.98+(t?.key==='bash'?.25*k:0))
    screen.rotation.set(shake,reel?-.95:0,reel?.5:shake)
    // Split down the middle he only has one half left, on his arm.
    halves[0].visible = !ref.split
    halves[1].rotation.z = ref.split ? -.25 : 0
    hole.visible = !ref.split
    club.position.z = .75+(t?.key==='club'?.55*ease(k*2):.1)
    club.rotation.x = t?.key==='club' ? mix(1.3,-.5,ease(k*1.6)) : 1.15
    club.position.y = 1.15+(t?.key==='club'?.7*ease(k*1.5):0)
    const s = q.foes[1], a = s?.tele
    cord.rotation.x = a && !ctx.still ? -q.t/75 : .1
    cord.position.y = a ? 2.05 : 1.35
    const u = a ? (a.at-q.t)/300 : 2
    stone.visible = u<1
    if (stone.visible) stone.position.set(mix(a.x,s.x,u),mix(1,2.1,u),mix(a.z,s.z,u))
    // The rider gets away as Bassus tires.
    const gone = 1-f.hp/f.max, x = mix(-2.6,3.4,gone)
    horse.g.position.set(x,0,-5.5)
    horse.g.rotation.y = Math.PI/2
    horse.walk(where===undefined || ctx.still ? 0 : Math.max(0,x-where))
    where = x
  }
}

export function contest(ctx,id) {
  const spec = specs[id], bruises = ctx.data.bruises || 0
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
    const next = [u*c+v*s,v*c-u*s,Math.max(4.8,(du+1.4)*h/w,3.8+dv*.8),red?5.2:2.6,turn]
    const pace = [5,5,5,5,1.6]
    frame = frame && !ctx.still ? frame.map((v,i)=>v+(next[i]-v)*(1-Math.exp(-dt*pace[i]))) : next
    const aim = new Vector3(frame[0],h>w?1.5:1.15,frame[1]).add(base.position)
    const eye = aim.clone().add(new Vector3(6.3*Math.sin(frame[4]),frame[3],6.3*Math.cos(frame[4])))
    let tall = frame[2]
    // Whatever the easing does, what he must reach stays inside the picture.
    for (let i=0;i<30;i++,tall*=1.07) {
      look(eye,aim,0,{ hideHero:true,fov:360/Math.PI*Math.atan(tall/(2*eye.distanceTo(aim))) })
      if (pts.every(p=>[.02,p===me || p.name ? 1.8 : .02].every(up=>{ const {x,y} = at(p,up); return x>26 && x<w-26 && y>66 && y<h-20 }))) break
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
  const first = { spar:'No shields up there now. Hit me, lad.',scout:'Leave the packet on the stone.',bassus:'Leave the packet. Keep the horse.' }
  part = fight(Object.assign(Object.create(ctx),{ fight(def,options) {
    return ctx.fight(def,{ ...options,leaves:true,mount(local,params) {
      let q, hint, said = 0, line
      const inner = Object.assign(Object.create(local),{ camera,s:local.s,prompt(verb,fn,o) {
        hint = o
        const idle = /Watch their hands|Tap your opponent/.test(o.text)
        if (said>0) return
        if (idle && line) o = line
        else if (idle && ref?.easy) o = { who:'Lucius',text:'He’s tiring. Just hit him!' }
        else if (idle && ref?.blocked) o = { who:'Rufus',text:'All wicker. Go round his open side.' }
        local.prompt(verb,fn,o)
      } })
      const ring = options.mount(inner,{ ...params,create(settings) {
        q = params.create({ ...settings,hero:fighter(local.s) })
        ref = referee(id,q,{ bruises })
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
      local.prompt('Hint',null,{ who:def.title,text:first[id] })
      said = 2.2
      let blocked = false
      return { ...ring,q,
        tick(dt) {
          const me = part.game?.me
          if (me) ref.tick(me)
          ring.tick(dt)
          const events = ref.events.splice(0)
          for (const e of events) {
            local.sound(e==='wall' ? ['hit','snap'] : ['hit','door'])
            line = { who:id==='scout'?'Groom':'Bassus',text:id==='scout'?'The wall took it. Now!':'I paid good money for that wicker!' }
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
        ...Object.fromEntries(part.game.q.foes.filter(f=>f.hp>0).map(f=>[f.name,at(f,1.25)])) } : {}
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
      if (cmd?.attack) return { kind:'attack',...at(cmd.attack,1.3) }
      return { kind:'wait' }
    },
    dispose() { part.dispose() }
  }
}
