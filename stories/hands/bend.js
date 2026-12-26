import { ConeGeometry, CylinderGeometry, Object3D, Quaternion, Shape, ShapeGeometry, Vector2 } from 'three'
import { box,group,person,shape,V } from '../parts/props.js'
import { tonsor } from './beasts.js'
import { BEND,ending,memory,place as along,practice } from './horse.js'
import { at,chariot,drive,strap,sura } from './cast.js'
import { frame,mix } from './set.js'
import { bend as site,large } from './story.js'

const { sin,cos,atan2,hypot,PI } = Math
const lines = {
  start:'I’ll let go first. Drag up: give him his head.',
  pull:'Pull before the post. Drag down.',hold:'Hold him round.',
  give:'Straight now. Drag up: give him his head.',
  hard:'He can’t stretch if you’re still pulling.',
  wide:'See how wide we went? Hold a little longer.',
  kind:'That’s it. He did the rest.'
}
// A thumb anywhere: down pulls, up gives, lifted is an easy hand. A short tap
// does whatever Sura is asking for, until he asks for something else.
export function rein(want) {
  const target = globalThis.window ?? globalThis, off = new AbortController(), on = { signal:off.signal,capture:true }
  let thumb, asked = '', key = 0, pull = 0
  const amount = y => { const k = (y-thumb.y)/46; return Math.abs(k)<.18 ? 0 : -Math.sign(k)*Math.min(1,(Math.abs(k)-.18)/.7) }
  const add = (type,f) => target.addEventListener?.(type,f,on)
  add('pointerdown',e=>{
    if (thumb || e.target?.closest?.('button,a,input,#veil')) return
    thumb = { id:e.pointerId,y:e.clientY,at:performance.now(),moved:false }
  })
  add('pointermove',e=>{
    if (e.pointerId!==thumb?.id) return
    const v = amount(e.clientY)
    if (v) { thumb.moved = true; asked = '' }
    if (thumb.moved) pull = v
  })
  const lift = e => {
    if (e.pointerId!==thumb?.id) return
    if (thumb.moved) pull = 0
    else if (e.type==='pointerup' && performance.now()-thumb.at<500) asked = want()
    thumb = null
  }
  add('pointerup',lift)
  add('pointercancel',lift)
  const keys = { ArrowDown:-1,KeyS:-1,ArrowUp:1,KeyW:1 }
  add('keydown',e=>{ if (keys[e.code]) { key = keys[e.code]; e.preventDefault(); e.stopImmediatePropagation() } })
  add('keyup',e=>{ if (keys[e.code]===key) key = 0 })
  return {
    get pull() {
      if (asked && asked!==want()) asked = ''
      return key || (asked ? asked==='hold' ? -1 : 1 : pull)
    },
    ask() { asked = want() },
    dispose() { off.abort() }
  }
}

const over = new Quaternion().setFromAxisAngle(V(0,0,1),PI)
export function bending(ctx) {
  const view = frame(ctx,site,{ clear:9,lift:large ? .16 : .1 }), { root } = view
  const run = practice(memory(ctx.data)), hands = rein(()=>run.temper.want)
  // Marks lie on the sand: grit to feel the speed by, and the band where he asks.
  const sand = group(root)
  for (let s=0;s<BEND.before+90;s+=2.3) for (const d of [6.6,11.5,14]) {
    const p = along(s,d+(s*7%3)-1)
    box(sand,s%2>1 ? 0xb4803f : 0xf6e3b8,p.x,.012,p.z,.09,.012,.8).rotation.y = p.yaw
  }
  for (const [s,c] of [[BEND.before-19,0xf6eedd],[BEND.before-18,0xb3261f],[BEND.before-17,0xf6eedd]]) { const p = along(s,10.5); box(sand,c,p.x,.014,p.z,9,.014,.8) }
  if (!large) {
    box(root,0xe7d3ad,0,.45,-34,5,.9,60)
    for (const x of [-1.1,0,1.1]) shape(root,new ConeGeometry(.55,3.4,14),0xeab14b,x,1.7,.2)
    shape(root,new CylinderGeometry(3.4,3.4,.9,28),0xe7d3ad,0,.45,-1.2)
  }
  const team = group(root), horse = tonsor(team), mate = tonsor(team,{ coat:0xb9aca0,crop:0x5c5049 })
  const car = chariot(root), driver = person(car,'hero',-.3,-.05), old = sura(car,.33,-.1)
  for (const p of [driver,old]) p.g.position.y = .55
  const reins = Array.from({length:4},()=>strap(root,0x5a3322,.05,8))
  // The sign on the reins: towards him is pull, away is give.
  // Flat, and always turned to the lens.
  const sign = group(root), point = (r,c)=>shape(sign,new ShapeGeometry(new Shape([[0,.42],[.3,.08],[.12,.08],[.12,-.36],[-.12,-.36],[-.12,.08],[-.3,.08]].map(([x,y])=>new Vector2(x*r,y*r)))),c,0,0,r>1 ? -.01 : 0)
  const rim = point(1.28,0x7b1f16), arrow = point(1,0xffc642)
  for (const m of [rim,arrow]) { m.material.emissive.setHex(m===rim ? 0x3a0d08 : 0xc67314); m.material.depthTest = false; m.renderOrder = m===rim ? 6 : 7 }
  const pad = new Object3D()
  root.add(pad)
  pad.raycast = ({ ray },hits) => { hits.push({ object:pad,point:ray.at(3,V()),distance:3 }) }
  let axle, spin = 0, t = 0, line = '', note = '', until = 0, closed = false, eyes
  const tell = () => {
    const a = run.at(), w = run.temper.want
    const text = t<until ? note : t<1.6 ? lines.start : a.arc ? w==='hold' ? lines.hold : lines.give : w==='hold' ? lines.pull : lines.give
    if (text!==line) ctx.prompt('Hint',null,{ who:'Sura',text })
    line = text
  }
  function draw(dt) {
    const T = run.temper, p = along(run.s,run.d), k = run.rein, hold = Math.max(0,-k), give = Math.max(0,k)
    const yaw = p.yaw+Math.atan2(run.out,run.v)*-.35
    team.position.set(p.x,0,p.z)
    team.rotation.y = yaw
    horse.g.position.set(.52,0,0)
    mate.g.position.set(-.52,0,-.08)
    const speed = ctx.still ? 0 : run.v*1.5
    horse.pose({ ears:T.ears,neck:T.neck,toss:T.toss,speed,dt,quick:11 })
    mate.pose({ ears:.6,neck:k*.4,speed,dt })
    const nose = { x:p.x+sin(yaw)*.2,z:p.z+cos(yaw)*.2 }, L = 2.9
    axle ??= { x:nose.x-sin(yaw)*L,z:nose.z-cos(yaw)*L }
    const dx = nose.x-axle.x, dz = nose.z-axle.z, l = hypot(dx,dz) || 1
    axle = { x:nose.x-dx/l*L,z:nose.z-dz/l*L }
    const face = atan2(dx,dz)
    car.position.set(axle.x,ctx.still ? 0 : .015*Math.abs(sin(t*19))*run.v/8,axle.z)
    car.rotation.set(0,face,ctx.still ? 0 : .02*sin(t*13)-.03*run.out)
    spin += run.v*dt/.44
    for (const w of car.wheels) w.rotation.x = spin
    drive(driver,hold,give)
    drive(old,run.temper.want==='hold' ? .75 : 0,run.temper.want==='give' ? .6 : 0)
    old.head.rotation.y = -.5
    root.updateMatrixWorld(true)
    const lit = T.want==='hold' ? k>-.3 : k<.3
    reins.forEach((r,i)=>{
      const h = i<2 ? horse : mate, s = i%2 ? 1 : -1
      const hand = at(driver.joints[i%2 ? 0 : 2],V(0,-.36,.05)), bit = at(h.head,V(s*.13,-.17,.36))
      r.set(hand,bit,mix(.13,0,hold)+.26*give)
      r.tint(lit && i<2 ? 0xe59a25 : 0x5a3322)
    })
    const c = car.localToWorld(V(0,2.3,2)), q = root.worldToLocal(c)
    sign.position.copy(q)
    sign.visible = lit && t>.4
    const pulse = ctx.still ? 0 : .12*sin(t*6)
    sign.position.y += T.want==='hold' ? -pulse : pulse
    const want = { x:axle.x-sin(face)*2.5,z:axle.z-cos(face)*2.5,face }
    eyes ??= want
    const e = 1-Math.exp(-7*dt)
    eyes.face += atan2(sin(face-eyes.face),cos(face-eyes.face))*e
    eyes.x += (want.x-eyes.x)*(1-Math.exp(-14*dt))
    eyes.z += (want.z-eyes.z)*(1-Math.exp(-14*dt))
    const ax = axle.x+sin(eyes.face)*3.8, az = axle.z+cos(eyes.face)*3.8
    root.rotation.y = site.yaw
    view.film(V(eyes.x,5.3,eyes.z),V(ax,1.25,az),{ w:3.5,h:5.4 })
    sign.quaternion.copy(root.quaternion).invert().multiply(view.lens.quaternion)
    if (T.want==='hold') sign.quaternion.multiply(over)
  }
  function finish() {
    closed = true
    hands.dispose()
    const mind = run.temper.memory(), text = run.grade==='tight' ? lines.hard : run.grade==='wide' ? lines.wide : lines.kind
    let was = 0
    const r = ctx.commit('bend',{ turned:true,grade:run.grade,checkpoint:mind },{ seconds:3.4,lines:[{ at:0,who:'Sura',text }],run(_,s) {
      const dt = Math.max(0,s-was)
      was = s
      // He walks it out, his neck still saying how it was.
      run.v = mix(run.v,1.6,Math.min(1,dt*2.4))
      run.s += run.v*dt
      run.temper.neck = run.grade==='tight' ? -.5 : .7
      run.temper.ears = run.grade==='tight' ? -.4 : 1
      run.rein *= .95
      t += dt
      draw(dt)
    } })
    if (!r?.ok) closed = false
  }
  draw(0)
  tell()
  return {
    hands:true,view,run,
    get targets() { return closed ? {} : { rein:{ ...view.project(sign.getWorldPosition(V())),owner:pad.uuid } } },
    get expected() { return closed ? undefined : 'rein' },
    // A driver of the tests taps when the hand should change.
    get due() { const w = run.temper.want; return w==='hold' ? hands.pull>-.3 : hands.pull<.3 },
    get want() { return run.temper.want },
    get mood() { return ending(run.temper) },
    hitTest:()=>true,
    tick(dt) {
      if (closed) return
      view.watch(dt)
      t += dt
      run.tick(hands.pull,dt)
      if (run.news) {
        note = lines[run.news]
        until = t+2.4
        ctx.sound(run.news==='kind' ? 'coin' : run.news==='hard' ? 'hit' : 'miss')
      }
      if (run.done) return finish()
      draw(dt)
      tell()
    },
    // (A press the window never saw. Seen twice, it asks for the same thing.)
    tap(hit) { if (!closed && !hit.dragFrom && !hit.held) hands.ask() },
    dispose() { closed = true; hands.dispose(); view.dispose() }
  }
}
