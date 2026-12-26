import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Object3D } from 'three'
import { box, group, person, viewport, V } from '../parts/props.js'
import { ease, frame, halo, mix } from './set.js'
import { arm, arms, at, blueMan, boy, cart, laundress, noise, porter, redMan, rope, sign } from './cast.js'
import { creep, runs } from './creak.js'

// The creaking cart in the street. Lucius walks between its shafts. The collectors
// stand along one side with their backs to the road, and the lens is on that side
// too, so that man, cart and the next collector are never in front of each other.
const side = 1.9
// The handle he pulls: a post on the near shaft with a bright grip, as high as
// his head. There it is clear of him, of the wheel and of the collectors' heads.
const grip = [1,2.02,1.96]
function handle(body) {
  box(body,0x8b5a34,.7,.8,1.84,.64,.08,.08)
  box(body,0x8b5a34,1,1.28,1.96,.07,1.04,.07)
  box(body,0xffc93c,1,2.02,1.96,.14,.42,.14)
}
// A wide screen has no room below: step back, or the next collector is only a haircut.
const innerWide = () => { const [w,h] = viewport(); return w>h }
// Thumb down: pull. Thumb up: let go. A short tap leaves him pulling until the next.
function hand(g,free) {
  const target = globalThis.window ?? globalThis, off = new AbortController(), on = { signal:off.signal,capture:true }
  let thumb, last = -1e9
  const add = (type,f) => target.addEventListener?.(type,f,on)
  add('pointerdown',e=>{
    if (thumb || !free() || e.target?.closest?.('button,a,input,#veil')) return
    thumb = { id:e.pointerId,was:g.pulling,at:performance.now() }
    last = performance.now()
    g.pull(true)
  })
  const lift = e => {
    if (e.pointerId!==thumb?.id) return
    last = performance.now()
    if (thumb.was || e.type==='pointercancel' || last-thumb.at>320) g.pull(false)
    thumb = null
  }
  add('pointerup',lift)
  add('pointercancel',lift)
  add('keydown',e=>{ if (e.code==='Space' && !e.repeat && free()) { e.preventDefault(); g.pull(true) } })
  add('keyup',e=>{ if (e.code==='Space') g.pull(false) })
  // The runtime reports the same tap once more when the finger lifts.
  return { get held() { return !!thumb },get fresh() { return performance.now()-last>350 },dispose:()=>off.abort() }
}
// What a collector can see: a wedge of paving between him and the cart.
function gaze(parent) {
  const g = new BufferGeometry(), p = [], n = 10, a = .62, r = 3.3
  for (let i=0;i<n;i++) for (const u of [null,i,i+1]) {
    if (u===null) { p.push(0,0,0); continue }
    const t = -a+2*a*u/n
    p.push(r*Math.sin(t),0,r*Math.cos(t))
  }
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.computeVertexNormals()
  const m = new Mesh(g,new MeshBasicMaterial({ color:0xffb52e,transparent:true,opacity:.4,depthWrite:false,side:2 }))
  m.material.defines = { RIGID_BODY:1 }
  m.raycast = ()=>{}
  parent.add(m)
  return m
}
const words = {
  tail:{ who:'Laundress',go:'Hold the handle to pull. Let go when he turns.',loud:'It’s creaking. Let go!',turn:'He’s turning. Let go!',look:'Stand still. You’re furniture.',
    seen:['Collector','Oi! Back to the corner with that.'],past:['He’s counting his money. Next one.','That’s two. One more.','Round the corner. Quick.'] },
  crossing:{ who:'Laundress',go:'Hold the handle to pull. Let go when he turns.',loud:'Too loud. Let go!',turn:'Let go! He’s turning.',look:'Nobody breathe.',
    seen:['Collector','Who said you could cross? Back.'],past:['One down.','Mind the slope. She rolls on.','One more after this.','That’s the last of them.'] }
}
const endings = {
  tail:[{ at:0,who:'Red',text:'You’ve got ours on backwards.' },{ at:1.9,who:'Indigo',text:'Take it to the wheelwright.' },{ at:3.6,who:'Red',text:'I was taking it to the wheelwright.' }],
  crossing:[{ at:0,who:'Clerk',text:'That’s everyone. The last cart’s lost a wheel.' },{ at:2.6,who:'Clerk',text:'There’s a spare at the ship sheds.' }]
}

export function haul(ctx,id,place) {
  const run = runs[id], half = run.length/2, bridge = id==='crossing'
  const view = frame(ctx,place,{ clear:bridge?10:9.5,lift:.03,turns:bridge ? [0] : undefined,track:[-half+1,-2,2,half-.5] }), { root } = view
  const g = creep(id,{ done:ctx.data.past || 0,seen:ctx.data.seen || 0 })
  const z = s => s-half
  const hero = person(root,'hero',0,0), wagon = cart(root), arcs = noise(root), kid = boy(wagon.body,0,-.12), mum = laundress(root,-1.1,0)
  const board = sign(wagon.body,.9)
  handle(wagon.body)
  board.position.set(0,.98,-.86)
  const men = run.watch.map((w,i)=>{
    const rig = (i%2 ? blueMan : redMan)(root,side,z(w.s)), view = gaze(root)
    // Each has a table for his takings, and turns his back on the road to count it.
    const desk = group(root,side+.72,0,z(w.s))
    box(desk,0x8b5a34,0,.42,0,.5,.84,.95)
    box(desk,i%2?0x39459a:0xb8301f,0,.86,0,.62,.06,1.08)
    for (let k=0;k<4;k++) box(desk,0xf2b84b,-.08+.06*(k%2),.91+.02*k,-.25+.16*k,.1,.03+.02*k,.1)
    return { ...w,rig,view,head:0 }
  })
  // Behind the cart on the bridge: the families, holding one rope.
  const crowd = bridge ? ['porter','livia:goodwife','fuller','gellia'].map((m,i)=>{ const p = person(root,m,(i%2?-.42:.42),0); if (i===3) p.g.scale.setScalar(.9); return p }) : [porter(root,-.62,0)]
  const line = bridge && rope(root)
  const ring = halo(root)
  // His back is turned and the wheel is quiet enough. Or it is not.
  const danger = () => g.pulling && (g.phase!=='away' || g.creak>.62)
  const safe = () => g.phase==='away' && !danger() && (g.pulling || g.creak<.3)
  const held = () => root.localToWorld(V(...at(wagon.body,V(...grip))))
  let looked = false, news, t = 0, hint, closed = false, said = 0, jolt = 0, rolled = g.s, squeak = 0
  const input = hand(g,()=>!closed)
  const tell = (who,text,seconds=0) => {
    if (!seconds && said>0) return
    said = seconds
    if (text!==hint) ctx.prompt('Hint',null,{ who,text })
    hint = text
  }
  const w = words[id]
  // A warning goes before any other line, and cuts one short.
  function speak() {
    if (g.phase==='back') return
    if (danger()) { said = 0; return tell(w.who,g.phase==='away' ? w.loud : w.turn) }
    if (g.phase!=='away') { said = 0; return tell(w.who,w.look) }
    if (!g.pulling && g.creak>.3) { said = 0; return tell(w.who,'Wait till it’s quiet.') }
    // Who is behind him is said once it is safe to listen.
    if (news && (!g.pulling || g.creak<.4)) { const line = news; news = undefined; return tell(w.who,line,1.6) }
    tell(w.who,g.pulling ? (input.held ? 'Let go when he turns.' : 'Tap again to let go.') : ctx.data.recap && !g.s ? ctx.data.recap : looked ? 'He’s counting again. Pull!' : w.go)
  }
  const height = (u,v) => { const p = root.localToWorld(V(u,0,v)), y = ctx.floor(p.x,p.z); return y==null ? 0 : y-root.position.y+.03 }
  function draw(dt=0) {
    const T = ctx.still ? 0 : t, here = z(g.s), still = g.v<.05 && g.phase!=='back', shake = ctx.still ? 0 : g.creak*(g.v>.05 ? 1 : 0)
    const y = height(0,here), hide = g.phase==='turn' || g.phase==='look'
    hero.g.position.set(0,y,here)
    hero.g.rotation.y = 0
    hero.move(T,dt,g.v>.05 || g.phase==='back')
    if (still && !g.pulling) {
      // Standing still, he is anybody: hands behind him, a look at the sky.
      arm(hero,0,.42,-.3,-.12)
      arm(hero,2,.42,-.3,.12)
      hero.head.rotation.set(hide?-.42:0,hide?.35:0,0)
      hero.body.rotation.x = 0
    } else {
      arm(hero,0,.5,-.35,-.16)
      arm(hero,2,-1.65,-.1,1.15)
      hero.head.rotation.set(0,0,0)
      hero.body.rotation.x = g.phase==='back' ? -.2 : .14
    }
    wagon.position.set(0,y,here-1.98)
    wagon.rotation.z = .03*Math.sin(t*19)*shake
    wagon.body.position.y = .02*Math.sin(t*31)*shake
    wagon.roll(g.s-rolled)
    rolled = g.s
    // His head goes under with the washing whenever somebody looks.
    kid.g.position.y = mix(kid.g.position.y,hide || g.phase==='back' ? -.35 : .18,ctx.still?1:Math.min(1,dt*9+.001))
    kid.g.rotation.y = .35*Math.sin(T*1.1)
    arms(kid,-1,-1.2)
    arcs.position.set(.78,y+.62,here-2.05)
    arcs.quaternion.copy(root.quaternion).invert().multiply(view.lens.quaternion)
    arcs.set(g.creak,T)
    arcs.scale.setScalar(1.45)
    mum.g.position.set(-1.12,height(-1.12,here-.5),here-.5)
    mum.g.rotation.y = .1
    mum.move(T,dt,g.v>.05)
    if (hide) arms(mum,-1.5,-1.9)
    crowd.forEach((p,i)=>{
      const u = bridge ? -1.15-.35*(i%2) : -1.05, back = here-(bridge ? 1.5+.72*i : 1.9)
      p.g.position.set(u,height(u,back),back)
      p.move(T+i,dt,g.v>.05)
    })
    if (line) line.set([-1,y+.95,here-1.3],[-1.2,y+.95,here-4],.12)
    men.forEach((m,i)=>{
      const mine = g.done===i
      const want = !mine ? 0 : g.phase==='turn' ? ease(g.t/g.warn()) : g.phase==='look' || g.phase==='back' ? 1 : g.alarm>.55 ? .16 : 0
      m.head = ctx.still ? want : mix(m.head,want,Math.min(1,dt*12))
      const flat = height(side,z(m.s))
      const to = Math.atan2(-side,here-.6-z(m.s)), from = Math.PI/2
      // Shortest way round from his table to the cart.
      const d = Math.atan2(Math.sin(to-from),Math.cos(to-from)), yaw = from+d*m.head
      m.rig.move(T+i*2,dt,false)
      m.rig.g.position.set(side-.05*m.head,flat,z(m.s))
      m.rig.g.rotation.y = yaw
      const counting = 1-m.head, angry = mine && g.phase==='back'
      arm(m.rig,0,angry ? -1.7+.25*Math.sin(t*14) : mix(-.3,-1+.12*Math.sin(T*5+i),counting),angry?-.1:-.8*counting,0)
      arm(m.rig,2,mix(-.2,-1,counting),-.8*counting)
      // The same paving as a signal: green while he counts, amber as he turns, red when he looks.
      const calm = mine && g.phase==='away' && safe()
      const on = calm || mine && g.phase!=='away'
      m.view.visible = on
      if (on) {
        const look = g.phase!=='turn' && !calm
        m.view.position.set(side-.2,flat+.05,z(m.s))
        m.view.rotation.y = to
        m.view.scale.setScalar(look || calm ? 1 : .25+.75*ease(g.t/g.warn()))
        m.view.material.color.setHex(calm ? 0x5cff3a : look ? 0xff3b1c : 0xffb52e)
        m.view.material.opacity = look ? .55 : calm ? .6 : .42
      }
    })
    // Green on the handle: pull. Red: let go. No ring: wait.
    const go = safe(), stop = danger()
    ring.visible = !closed && (go || stop)
    ring.material.color.setHex(stop ? 0xff3b1c : 0x6dff4a)
    if (ring.visible) {
      const p = at(wagon.body,V(...grip))
      ring.position.set(...p)
      ring.quaternion.copy(arcs.quaternion)
      ring.scale.setScalar(ctx.still ? 1.3 : 1.3+.12*Math.sin(t*6))
    }
    shoot(here,y)
  }
  let eased
  function shoot(here,y) {
    // The next collector is always in the picture, ahead of the cart and nearer the lens.
    const m = men[Math.min(g.done,men.length-1)], ahead = Math.max(-1,Math.min(2,z(m.s)-here)), want = [.62,-.2+.3*ahead]
    eased = eased && !ctx.still ? eased.map((v,i)=>mix(v,want[i],.04)) : want
    view.shot(eased[0],.98+y,here+eased[1],3.45,innerWide()?6:5,V(3.3,3.5,4.5))
  }
  const pad = new Object3D()
  root.add(pad)
  pad.raycast = ({ ray },hits) => hits.push({ object:pad,point:ray.at(2,V()),distance:2 })
  function finish() {
    closed = true
    ring.visible = false
    let film
    const result = ctx.commit(id,{ hauled:true,checkpoint:{} },{ seconds:bridge ? 5 : 5.6,lines:endings[id],run(_,s) {
      film ??= ending(root,bridge,men,mum,kid,hero,crowd,wagon,arcs)
      film(s)
      const here = z(run.length)
      view.shot(...(bridge ? [.45,1.15+hero.g.position.y,here-.2,3.3,4.6,V(2.2,2.4,5.2)] : [0,1.25,here-.1,3.3,4.4,V(.5,1.7,5.8)]))
    } })
    if (!result?.ok) closed = false
  }
  draw(0)
  speak()
  return {
    hands:true,view,creak:g,get says() { return hint },
    get expected() { return !closed && g.wise()!==undefined ? 'cart' : undefined },
    get targets() { return !closed ? { cart:view.project(held()) } : {} },
    hitTest(name,p) { const a = view.project(held()); return name==='cart' && Math.hypot(a.x-p.x,a.y-p.y)<=40 },
    tap() { if (!closed && input.fresh) g.pull(!g.pulling) },
    tick(dt) {
      if (closed) return
      view.watch(dt)
      t += dt
      said = Math.max(0,said-dt)
      jolt = Math.max(0,jolt-dt)
      for (let left=dt;left>1e-6 && !g.won;left-=.05) g.tick(Math.min(.05,left))
      for (const e of g.events.splice(0)) {
        if (e==='seen') { ctx.sound('hit'); tell(...w.seen,1.7); ctx.checkpoint({ ...ctx.data,past:g.done,seen:g.seen }) }
        if (e==='past') { ctx.sound('coin'); news = w.past[g.done-1]; ctx.checkpoint({ ...ctx.data,past:g.done,seen:g.seen }) }
        if (e==='away') { looked = true; ctx.sound('coin') }
        if (e==='pull') looked = false
        if (e==='turn') ctx.sound('tap')
      }
      // Heard as well: a dry note that climbs while he pulls.
      if (g.v>.1 && (squeak -= dt)<=0) { squeak = .5-.25*g.creak; ctx.sound([170+260*g.creak,150+210*g.creak],.09+.08*g.creak) }
      draw(dt)
      if (g.won) return finish()
      speak()
    },
    dispose() { closed = true; input.dispose(); view.dispose() }
  }
}

// Round the corner. Street: the two collectors meet at one hatch and hold out
// their hands to the same wheel. Bridge: the families let go of the rope.
function ending(root,bridge,men,mum,kid,hero,crowd,wagon,arcs) {
  const here = hero.g.position.z, y = hero.g.position.y
  arcs.visible = false
  for (const m of men) { m.view.visible = false; if (!bridge) m.rig.g.visible = false }
  if (bridge) {
    const clerk = person(root,'scribe',1.12,here-.55)
    clerk.g.position.y = y
    clerk.g.rotation.y = -.55
    return s=>{
      arm(clerk,0,-1.35+.12*Math.sin(s*5),-.3)
      hero.g.rotation.y = .9
      arms(hero,-.25,-.3)
      hero.head.rotation.set(0,0,0)
      kid.g.position.y = .28
      arm(kid,0,-2.6,-.2,-.3-.25*Math.sin(s*8))
      crowd.forEach((p,i)=>{ p.move(s+i,.03,false); arm(p,0,-2.3,-.3,-.2-.2*Math.sin(s*6+i)) })
    }
  }
  const hatch = group(root,0,y,here+.1)
  hero.g.visible = false
  mum.g.visible = false
  wagon.visible = false
  crowd.forEach(p=>p.g.visible = false)
  box(hatch,0xb9a583,0,1.35,-.7,3.4,2.7,.25)
  box(hatch,0x3a251c,0,1.35,-.56,.92,.72,.04)
  box(hatch,0x8b5a34,0,.94,-.42,1.15,.08,.4)
  const over = sign(hatch,1.05)
  over.position.set(0,2.1,-.5)
  const keeper = person(hatch,'murrius:tollman',0,-.62), a = redMan(hatch,-.78,.12), b = blueMan(hatch,.78,.12)
  keeper.g.scale.setScalar(.9)
  keeper.body.position.y = 0
  const purse = [-1,1].map(s=>{ const m = group(hatch); box(m,s<0?0xb8301f:0x39459a,0,0,0,.17,.2,.14); box(m,0xf2b84b,0,.12,0,.08,.05,.08); return m })
  const spy = person(hatch,'hero',-1.35,1.05), small = boy(hatch,1.42,1.0)
  return s=>{
    spy.g.rotation.y = 2.5
    small.g.rotation.y = -2.7
    a.g.rotation.y = 1.9
    b.g.rotation.y = -1.9
    arms(keeper,-1.25,-.25,.28)
    const k = ease((s-.6)/.9)
    arm(a,2,-1.35,-.25)
    arm(b,0,-1.35,-.25)
    a.head.rotation.y = .3*Math.sin(s*2)
    b.head.rotation.y = -.3*Math.sin(s*2+1)
    purse.forEach((m,i)=>{ const u = i?1:-1; m.position.set(u*mix(.22,.42,k),1.16,mix(-.3,.02,k)) })
    arm(small,0,-1.5,-1.5)
  }
}
