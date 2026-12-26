import { box, c, group, jar as vessel, someone, arm, arms, ball, basket, drops, pot, handAt, shape, V } from './props.js'
import { lane } from './lane.js'
import { half, start, send, tick, next, walker, lip } from './jar.js'
import { halo } from './set.js'
import { distance } from './hen.js'
import { TorusGeometry } from 'three'

const things = {
  trough(g) { box(g,c.grey,0,.3,0,1.05,.6,.75); box(g,c.water,0,.59,0,.85,.04,.55); box(g,c.stone,0,.62,.36,1.12,.09,.1); box(g,c.stone,0,.62,-.36,1.12,.09,.1) },
  dog(g) {
    ball(g,0x2a2426,0,.2,0,.3).scale.set(1.5,.7,.8); ball(g,0xfff4e2,.42,.22,.05,.17); ball(g,0x2a2426,.45,.3,0,.15); ball(g,0xfff4e2,.6,.2,.05,.08)
    for (const s of [-1,1]) box(g,0x9c5a2c,.42,.3,s*.14,.12,.17,.05)
    box(g,0x2a2426,-.5,.14,.1,.35,.09,.09).rotation.y = .5
  },
  crates(g) { box(g,c.pale,0,.35,0,.95,.7,.8); box(g,c.oak,.05,.9,-.03,.7,.42,.6).rotation.y = .3; for (const y of [.15,.5]) box(g,c.dark,0,y,.41,.97,.06,.03) },
  basket(g) { for (const [x,z] of [[-.25,0],[.28,.12],[.02,-.3]]) basket(g,x,0,z) }
}
const walkers = {
  porter(p) { const b = box(p.g,c.pale,0,1.72,.05,.34,.09,2.5); b.rotation.y = 0; arms(p,-2.4,-.3,.1); return ()=>arm(p,0,-2.5,-.4) },
  fuller(p) { const b = group(p.g,0,2.18,0); pot(b,c.wicker,0,.1,0,.42,.3,.24); for (let i=0;i<4;i++) ball(b,[0x7da7c9,c.linen,0xb95b47,c.linen][i],.18*Math.sin(i*1.6),.24,.18*Math.cos(i*1.6),.16); return ()=>arm(p,0,-2.9,-.2) },
  runner(p) { p.g.scale.setScalar(.72); const h = shape(p.g,new TorusGeometry(.42,.03,8,30),c.gold,0,.46,.75); h.rotation.y = Math.PI/2; return t=>{ h.rotation.z = -t*5; arm(p,0,-1.2+.3*Math.sin(t*9),-.2) } },
  vendor(p) { const b = basket(p.g,0,.85,.42); b.scale.setScalar(.9); return ()=>arms(p,-1,-.5,.05) }
}
const talk = {
  arch:{ open:['Tender','Take it to the girl with the cloth. Tap the mark, step by step.'],pass:['Girl','Give me the weight. Now the other arm.'],
    ending:[['Lucius','Can I put it down now?'],['Girl','Nobody puts it down. We pass it on.']] },
  foot:{ open:['Girl','Your left arm now. Let them pass first.'],pass:['Second girl','Here! Into my cloth.'],
    ending:[['Second girl','Wet hands. That’s how I lost my first one.']] },
  lip:{ open:['Second girl','Last stretch. Cornelia’s at the grille.'],pass:['Cornelia','Give it here. Slowly.'],
    ending:[['Cornelia','Right up to the lip. Thank you.'],['Girl','The miller’s found our spelt. Come and see!']] }
}

export function carry(ctx,id,place) {
  let j = start(id,ctx.data.spills||0)
  const { long } = j.s, view = lane(ctx,place,{ half:half+.2,long }), { root,hero } = view
  for (const o of j.s.things) things[o.kind](group(root,o.x,0,o.z))
  const cross = j.s.walkers.map(w=>{ const p = someone(root,w.kind,w.x0,w.z); return { w,p,pose:walkers[w.kind](p) } })
  const end = -long/2+.15
  const taker = someone(root,id==='lip'?'cornelia':'helper',0,end,0), back = someone(root,id==='arch'?'tender':'helper',half+.75,long/2-2.6,-2)
  if (id==='lip') {
    // The grille she waits at, standing open for once.
    for (const x of [-1.55,1.55]) box(root,0xc9a97c,x,1.4,end-.5,1.3,2.8,.3)
    box(root,0xa65a35,0,2.75,end-.5,4.4,.3,.4)
    for (const s of [-1,1]) { const g = group(root,s*.9,0,end-.45); g.rotation.y = -s*1.9; for (let i=0;i<4;i++) box(g,0x34333a,-s*i*.25,1.2,0,.05,2.4,.05); for (const y of [.3,1.3,2.3]) box(g,0x34333a,-s*.38,y,0,.85,.06,.06) }
  } else {
    const cloth = box(taker.joints[0],c.linen,0,-.38,.06,.34,.5,.03); cloth.rotation.x = .2
  }
  const pitcher = vessel(root), splash = drops(root,14), ring = halo(root)
  ring.visible = false
  let t = 0, line = '', quiet = 0, wet = 0, phase = 'walk', given = 0, closed = false, seen = 0, hurried = false, spotted = null, held = 0, low = 0
  const say = (who,text,seconds=0)=>{ if (line===who+text) return; line = who+text; quiet = seconds; ctx.prompt('Hint',null,{ who,text }) }
  function hint() {
    if (quiet>0) return
    if (phase==='pass') return say(...talk[id].pass)
    if (phase==='spilt') return say('Lucius','My feet are very clean.')
    if (j.slosh>.62*lip(j)) return say('Lucius','It’s rocking. Stand still a moment.')
    if (j.t<5 && !j.spills) return say(...talk[id].open)
    if (j.still>7) return say('Lucius','No. Not on the ground. It would fall over.')
    say('Lucius',hurried?'Slower. Tap the mark in front of him.':!j.dest && !spotted?'Let them cross first.':'Step on the mark. Somebody’s waiting for the jar.')
  }
  function draw(dt) {
    hero.g.position.set(j.x,0,j.z)
    hero.g.rotation.y = phase==='walk' ? j.yaw : Math.atan2(taker.g.position.x-j.x,taker.g.position.z-j.z)
    hero.move(ctx.still?0:t,dt,!!j.moving && phase==='walk' && !ctx.still)
    // Which arm has it: right, left, then both.
    const side = id==='foot' ? -1 : 1, rock = ctx.still?0:Math.sin(t*9)*Math.min(1,j.slosh)*.3
    const a = handAt(hero,0)[0]>handAt(hero,2)[0] ? 0 : 2, near0 = side>0 ? a : 2-a
    // High on the hip and well out, so the rim is always in sight from behind.
    arm(hero,near0,-.55,-1.05,.62); arm(hero,2-near0,id==='lip'?-1.35:-.45,-.8,id==='lip'?-.35:.1)
    const s = Math.sin(hero.g.rotation.y), k = Math.cos(hero.g.rotation.y), u = side*.56, f = .12
    const from = [j.x-u*k+f*s,.86,j.z+u*s+f*k], to = [taker.g.position.x,.8,taker.g.position.z+.5], g = given*given*(3-2*given)
    const sunk = phase==='spilt' ? Math.min(1,wet*3) : 0
    pitcher.position.set(from[0]+(to[0]-from[0])*g,from[1]+(to[1]-from[1])*g,from[2]+(to[2]-from[2])*g)
    pitcher.rotation.set(rock*.6-1.5*sunk*k*.6,0,-j.lean+rock-1.2*sunk*s)
    pitcher.water.visible = !sunk
    pitcher.water.rotation.set(-rock*1.4,0,j.lean*1.5-rock*1.6)
    if (phase==='walk' && j.slosh>.62*lip(j) && !ctx.still) splash.fly(from[0],1.5,from[2],(t*1.6)%1,.32)
    else splash.fly(from[0],1.2,from[2],phase==='spilt'?Math.min(1,wet/.8):0,.8)
    for (const { w,p,pose } of cross) { const q = walker(w,j.t); p.g.position.set(q.x,0,q.z); p.g.rotation.y = q.yaw; p.move(ctx.still?0:t,dt,q.moving && !ctx.still); pose(t) }
    const near = Math.max(0,Math.min(1,(j.z-end-1)/5))
    arms(taker,-1.25+near*.35+(given?0:.08*Math.sin(t*3)),-.35)
    if (near>.3 && id!=='lip') arm(taker,0,-2.5+.3*Math.sin(t*4),-.2,.25)
    arms(back,-.4,-.4)
    // First a look at who is waiting, then down to his feet.
    const early = phase==='walk' && !j.dest && !j.spills && !ctx.still ? Math.max(0,Math.min(1,2.6-j.t)) : 0
    // Whenever he stands and the way is free, the next step is on the ground.
    // It stays put for a moment, so that a thumb can get there.
    held -= dt
    const p = !closed && phase==='walk' && !j.dest && next(j)
    if (!p) spotted = null
    else if (!spotted || held<=0 && distance(p,spotted)>.3) { spotted = p; held = .8 }
    view.soles.visible = !!spotted && (ctx.still || early<.35)
    if (spotted) { view.soles.position.set(spotted.x,.05,spotted.z); view.soles.rotation.y = Math.atan2(spotted.x-j.x,spotted.z-j.z) }
    view.aim(!closed && phase==='walk' && taker.g.position,2.7)
    view.ahead(ctx.still ? (j.t<1.6?1:0) : early)
    low = phase==='pass' ? ctx.still ? 1 : Math.min(1,low+dt*1.3) : 0
    view.beside(low)
    if (phase==='pass' && !given) {
      ring.visible = true
      const h = handAt(taker,2)
      ring.position.set((pitcher.position.x+h[0])/2,1.25,pitcher.position.z-.1)
      ring.quaternion.copy(root.quaternion).invert().multiply(view.lens.quaternion)
      ring.scale.setScalar(ctx.still?1.2:1.2+.12*Math.sin(t*5))
    } else ring.visible = false
    view.draw(phase==='walk'?j:{ x:j.x,z:j.z+.6 },phase==='walk'?{ x:j.x*.5,z:j.z-2 }:{ x:0,z:end },dt)
  }
  view.settle(j,{ x:0,z:j.z-2 })
  draw(0)
  say(...talk[id].open,2.4)
  const spot = ()=>phase==='pass' ? view.project({ x:ring.position.x,y:ring.position.y,z:ring.position.z }) : null
  return {
    hands:true,view,get jar() { return j },get phase() { return phase },
    get expected() {
      if (closed || given) return
      if (phase==='pass') return 'pass'
      const p = phase==='walk' && next(j)
      return p && !(j.dest && distance(j.dest,p)<.9) ? 'step' : undefined
    },
    get targets() {
      if (closed || given) return {}
      if (phase==='pass') return { pass:spot() }
      const p = phase==='walk' && next(j)
      return p ? { step:view.project(p) } : {}
    },
    hitTest:(name,p)=>{ if (name!=='pass' || phase!=='pass') return true; const q = spot(); return Math.hypot(p.x-q.x,p.y-q.y)<=34 },
    tap(hit) {
      if (closed || given || !hit.point) return
      if (phase==='pass') {
        const p = view.project(root.worldToLocal(hit.point.clone())), q = spot()
        if (Math.hypot(p.x-q.x,p.y-q.y)>40) return
        ring.visible = false
        const done = ctx.commit(id,{ arrived:true,full:true,spills:j.spills,checkpoint:{} },{ seconds:1.2+talk[id].ending.length*1.9,
          lines:talk[id].ending.map(([who,text],i)=>({ who,text,at:i*1.9 })),
          run(_,s) { const dt = Math.max(0,s-seen); seen = s; t += dt; given = Math.min(1,s/.7); draw(dt) } })
        if (done?.ok) closed = true
        ctx.sound('water')
        return
      }
      if (phase!=='walk') return
      const p = view.ground(hit)
      if (!p) return
      send(j,p.x,p.z)
      hurried = j.hurry
      view.mark(j.dest)
      ctx.sound('tap')
    },
    tick(dt) {
      if (closed) return
      t += dt
      quiet -= dt
      if (phase==='walk') for (const e of tick(j,dt)) {
        if (e==='bump') { ctx.sound('hit'); say('Lucius','Sorry! Mind the water!',1.6) }
        if (e==='spill') { phase = 'spilt'; wet = 0; quiet = 0; ctx.sound('water'); ctx.checkpoint({ ...ctx.data,spills:j.spills }) }
        if (e==='arrived') { phase = 'pass'; quiet = 0; view.follow(j) }
      }
      else if (phase==='spilt' && (wet += dt)>2.6) {
        // The same stretch again, never more. There is always water in reserve.
        j = start(id,j.spills)
        phase = 'walk'
        quiet = 0
        say(id==='arch'?'Tender':'Girl',j.spills>1?'I’ll steady the rim for you. Off you go.':'Full again. Short steps, from mark to mark.',2.6)
      }
      hint()
      draw(dt)
    },
    dispose() { closed = true; view.dispose() }
  }
}
