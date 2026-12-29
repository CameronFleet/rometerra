import { CylinderGeometry, PerspectiveCamera, Vector3 } from 'three'
import { shapesOf } from '../../src/arena/arena.js'
import { fighter } from '../../src/arena/brawl.js'
import { fight } from '../parts/fight.js'
import { neighbourhood } from '../parts/sight.js'
import { group, shape, project, viewport } from '../parts/props.js'
import { ease, mix } from './set.js'
import { arms, gold, guest, litter, oak } from './cast.js'
import { referee, refuge, sensible, specs } from './bouts.js'

// Dress the ring the shared part has built. Returns what moves every frame.
function dress(id,root,q,ref,ctx) {
  for (const o of [...root.children]) if (['porter','vendor','fuller','livia'].includes(o.name)) o.visible = false
  const chips = root.children.find(o=>o.isGroup && o.children.length===7 && !o.visible)
  chips?.traverse(o=>o.material?.color.setHex(id==='brothers'?gold:0x8a5a30))
  const rim = (a,r=5.45)=>[r*Math.sin(a),-r*Math.cos(a)]
  const fed = ['bithus','second','mate'].map((k,i)=>{ const a = -.55+.45*i, m = guest(root,k,...rim(a)); m.g.rotation.y = -a; return m })
  const cheer = dt=>fed.forEach((m,i)=>{
    const up = q.foes[0].open>q.t ? 1 : 0
    m.move(ctx.still?0:q.t/1000+i,dt,false)
    arms(m,mix(-.9,-2.7,up),-.7)
    m.look(Math.sin(q.t/700+i)*.5,0)
  })
  if (id==='poles') {
    const back = litter(root), [x,z] = rim(.95,6.1)
    back.position.set(x,0,z)
    back.rotation.y = .5
    const poles = q.foes.map(f=>{
      const g = group(root), m = shape(g,new CylinderGeometry(.05,.05,2.9,10),0x8a5a30,0,0,0)
      m.rotation.x = Math.PI/2
      for (const e of [-1.35,1.35]) shape(g,new CylinderGeometry(.065,.065,.16,10),oak,0,0,e).rotation.x = Math.PI/2
      return { f,g }
    })
    return dt=>{
      cheer(dt)
      for (const { f,g } of poles) {
        g.visible = f.hp>0
        const t = f.tele, k = t ? (q.t-t.start)/t.ms : 0, s = Math.sin(f.yaw), c = Math.cos(f.yaw), reel = q.t<f.open
        // Across his chest, wound up behind him, or straight out in front.
        const turn = !t ? 1.25 : t.key==='bash' ? .0 : 1.25+1.5*ease(k*1.4), out = t?.key==='bash' ? .9-.5*ease(k*1.3) : .5
        g.position.set(f.x+s*out,reel ? .3 : 1.12+(t && t.key!=='bash' ? .55*ease(k*1.5) : 0),f.z+c*out)
        g.rotation.set(reel ? .35 : 0,f.yaw+turn,0,'YXZ')
      }
    }
  }
  const tall = root.getObjectByName('Tall'), short = root.getObjectByName('Short'), chair = litter(root)
  tall.scale.setScalar(1.25)
  short.scale.setScalar(.8)
  chair.scale.set(.72,.72,.6)
  let jolt = 0, yaw, high = 0
  return (dt,events)=>{
    cheer(dt)
    if (events.includes('litter')) jolt = .6
    jolt = Math.max(0,jolt-dt)
    const [a,b] = q.foes, t = a.tele, k = t?.key==='smash' ? ease((q.t-t.start)/t.ms*1.3) : 0
    if (ref.carried || yaw===undefined) yaw = Math.atan2(b.x-a.x,b.z-a.z)
    const lift = ref.carried ? .38 : 0
    high += ((lift+.75*k)-high)*(ctx.still ? 1 : 1-Math.exp(-dt*9))
    const box = ref.box || { x:(a.x+b.x)/2,z:(a.z+b.z)/2 }
    chair.position.set(box.x,Math.max(0,high),box.z)
    const shake = ctx.still ? 0 : .13*Math.sin(jolt*38)*(jolt>0)
    chair.rotation.set(-.07*(ref.carried?1:0)+shake,yaw,shake)
  }
}

export function contest(ctx,id) {
  const spec = specs[id]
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
    if (red!==warning) { warning = red; escape = red && refuge(id,q,me,ref) }
    // Swing round slowly until the two stand side by side. Hold still in the red.
    const flat = -Math.atan((foe.z-me.z)/((foe.x-me.x)||.01)), straight = flat+Math.PI*Math.round((side-flat)/Math.PI)
    // The brothers' litter would hide right behind Tall: turn a little further, so that it
    // shows on Lucius's side of him.
    let near = straight
    if (ref?.carried) {
      const [tall,short] = q.foes, shows = a=>((short.x-tall.x)*Math.cos(a)-(short.z-tall.z)*Math.sin(a))*Math.sign((me.x-tall.x)*Math.cos(a)-(me.z-tall.z)*Math.sin(a))
      near += shows(straight+.6)>shows(straight-.6) ? .6 : -.6
    }
    const turn = red && frame ? frame[4] : Math.max(side-.95,Math.min(side+.95,near))
    const pts = [me,foe,...(ref?.carried ? [q.foes[1]] : live.filter(f=>f!==foe && f.tele)),escape,part?.game && sensible(id,part.game,ref)?.walk].filter(Boolean)
    const swing = frame ? frame[4] : turn, c = Math.cos(swing), s = Math.sin(swing)
    const span = f=>{ const v = pts.map(f), a = Math.min(...v), b = Math.max(...v); return [(a+b)/2,b-a] }
    const [u,du] = span(p=>p.x*c-p.z*s), [v,dv] = span(p=>p.x*s+p.z*c)
    const next = [u*c+v*s,v*c-u*s,Math.max(4.8,(du+1.4)*h/w,3.8+dv*.8),red?5.2:id==='brothers'?3.7:2.6,turn]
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
  const first = { poles:'No litter goes out till we get our cut.',brothers:'It’s our yard. And our litter.' }
  part = fight(Object.assign(Object.create(ctx),{ fight(def,options) {
    return ctx.fight(def,{ ...options,leaves:true,mount(local,params) {
      let q, hint, said = 0, line
      const inner = Object.assign(Object.create(local),{ camera,s:local.s,prompt(verb,fn,o) {
        hint = o
        const idle = /Watch their hands|Tap your opponent/.test(o.text)
        if (said>0) return
        if (idle && line) o = line
        else if (idle && ref?.easy) o = { who:'Lucius',text:'He’s tiring. Just hit him!' }
        local.prompt(verb,fn,o)
      } })
      const ring = options.mount(inner,{ ...params,create(settings) {
        q = params.create({ ...settings,hero:fighter(local.s) })
        ref = referee(id,q)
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
      let n = 0
      return { ...ring,q,
        tick(dt) {
          const me = part.game?.me
          if (me) ref.tick(me)
          ring.tick(dt)
          const events = ref.events.splice(0)
          for (const e of events) {
            local.sound(['hit','door'])
            line = { who:n++%2 ? 'Tall' : 'Short',text:n%2 ? 'That’s the litter, you ox!' : 'My hand’s stuck in the curtain!' }
            setLine()
          }
          function setLine() { if (said<=0) local.prompt('Hint',null,line) }
          if (line && q.t>=q.foes[0].open) { line = undefined; if (hint) inner.prompt('Hint',null,hint) }
          stride = me && before && { x:me.x-before.x,z:me.z-before.z }
          before = me && { x:me.x,z:me.z }
          if (q.status!=='play') return
          if (said>0 && ((said -= dt)<=0 || shapesOf(q).length)) { said = 0; if (hint) inner.prompt('Hint',null,hint) }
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
