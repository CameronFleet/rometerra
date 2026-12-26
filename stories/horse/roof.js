import { CylinderGeometry, Object3D, Plane, Raycaster, SphereGeometry, Vector2 } from 'three'
import { box, group, person, shape, viewport, V } from '../parts/props.js'
import { ease, frame, halo, mix } from './set.js'
import { beam, mine, pilum, shield, sky, soldier } from './cast.js'
import { volleys } from './rules.js'

// The story's own game. Seen from under the roof of shields: six men hold it,
// one of them slips, and daylight falls through. Lucius drags his shield to the
// light and holds it there. The throwers wait until the last gap is plain. A
// volley that finds the gap costs a bruise and is thrown again.
const columns = [-1.16,0,1.16], pitch = -2.22
// v runs down the slope, 0 in the back row and 1 in the front row.
const slope = (u,v) => V(u,mix(3.02,2.1,v),mix(.6,-.62,v))
const cell = ([c,r]) => ({ u:columns[c],v:r })
export const rounds = [
  { gap:[0,0],wind:6,say:'See that bit of sky? Shut it.' },
  { gap:[2,1],wind:5,say:'Front right! Drag it over.' },
  { gap:[2,0],from:[1,1],wind:5,say:'It’s moving. Back right!' },
  { gap:[0,1],other:[1,0],wind:5,say:'Two holes! He’s got the back one.' },
  { gap:[1,0],twice:true,wind:5,say:'Big one coming. Hold it there!' },
  { gap:[0,1],from:[2,0],twice:true,march:true,wind:5,say:'Walk on! Front left!' }
]
export const near = (a,b) => Math.abs(a.u-b.u)<.34 && Math.abs(a.v-b.v)<.36

// Pure clock of the six volleys. No THREE, so that tests can play it.
export function drill({ done=0,bruises=0,still=false } = {}) {
  const g = { done,bruises,miss:0,stage:'slip',t:0,hold:0,hits:0,events:[] }
  // Back after a pause: he stands where the last volley left him.
  g.you = done ? cell(rounds[Math.min(done,volleys)-1].gap) : { u:0,v:0 }
  g.to = { ...g.you }
  const round = () => rounds[g.done]
  g.gap = () => cell(round().gap)
  // Every place where there is sky right now.
  g.open = () => {
    const r = round()
    if (!r || g.stage==='land') return []
    if (g.stage!=='slip') return [r.gap]
    if (r.from) return [g.t<1.5 ? r.from : r.gap]
    return r.other && g.t<1.7 ? [r.gap,r.other] : [r.gap]
  }
  g.clear = () => !!round() && ['wind','fly'].includes(g.stage)
  g.shut = () => !!round() && near(g.you,g.gap())
  g.move = to => { g.to = { u:Math.max(-1.35,Math.min(1.35,to.u)),v:Math.max(-.25,Math.min(1.2,to.v)) } }
  const go = stage => { g.stage = stage; g.t = 0; g.hold = 0; g.events.push(stage) }
  g.warn = () => (round().wind+2*Math.min(3,g.miss))*(g.hits ? .8 : 1)
  g.tick = dt => {
    if (!round()) return
    // His feet carry the shield. It trails the finger a little.
    const du = g.to.u-g.you.u, dv = g.to.v-g.you.v, d = Math.hypot(du,dv), k = still ? 1 : Math.min(1,dt*3.6/(d || 1))
    g.you = { u:g.you.u+du*k,v:g.you.v+dv*k }
    g.walking = d>.02 && !still
    g.t += dt
    const r = round()
    if (g.stage==='slip' && g.t>=(r.from || r.other ? 2 : .6)) go('wind')
    else if (g.stage==='wind') {
      g.hold = g.shut() ? g.hold+dt : 0
      if (g.hold>.55 || g.t>=g.warn()) go('fly')
    } else if (g.stage==='fly' && g.t>=.85) {
      if (!g.shut()) { g.bruises++; g.miss++; g.hits = 0; go('ouch') }
      else if (r.twice && !g.hits) {
        // The first load knocks the shield half off the gap.
        g.hits = 1
        const side = g.gap().u>0 ? -1 : 1
        g.you = { u:g.gap().u+side*.7,v:g.you.v }
        g.to = { ...g.you }
        go('wind')
        g.events.push('knock')
      } else go('land')
    } else if (g.stage==='ouch' && g.t>=1.4) go('wind')
    else if (g.stage==='land' && g.t>=.9) { g.done++; g.miss = 0; g.hits = 0; go('slip') }
  }
  return g
}

// Broad boards on the back, edge to edge, so that only a real gap lets light in.
function planks(g,a,b) {
  for (let i=-3;i<=3;i++) box(g,i%2?a:b,i*.111,0,.05-.9*(i*.1)**2,.112,1.14,.014)
  for (const y of [-.4,.4]) box(g,b,0,y,.0,.74,.05,.03)
  box(g,0x6b3a1e,0,0,.0,.34,.06,.06)
  return g
}

export function roof(ctx,place) {
  const view = frame(ctx,place,{ clear:9.4 }), { root } = view
  const g = drill({ done:ctx.data.roof || 0,bruises:ctx.data.bruises || 0,still:ctx.still })
  const hero = person(root,'hero',0,1)
  const cells = [0,1].flatMap(r=>columns.map((x,c)=>{
    const front = r===1
    const man = soldier(root,x+(c===1 ? (front?-.42:.5) : (c-1)*.52),front?-.6:.35)
    man.g.name = 'file '+c+r
    const cover = planks(shield(root),0x6a3226,0x57271f), at = slope(x,r)
    const glow = box(root,sky,at.x,at.y,at.z,1.1,1.44,.01)
    glow.material.emissive.setHex(0xffe9a8)
    glow.material.emissiveIntensity = 1
    glow.rotation.x = pitch
    glow.position.add(V(0,.09,-.06))
    return { c,r,x,man,cover,glow,at,open:0,crouch:front?.62:.3 }
  }))
  const light = [0,1].map(()=>{
    const m = beam(root), spot = shape(root,new CylinderGeometry(.58,.58,.012,24),sky,0,.02,0)
    spot.material.emissive.setHex(0xffd977)
    spot.material.emissiveIntensity = .6
    return { m,spot }
  })
  // His own: gilt all over the back, because the back is what he sees.
  const own = planks(shield(root,mine),0xf6cf5b,0xe2ad35)
  own.scale.set(1.5,1.26,1)
  const stuck = Array.from({ length:3 },(_,i)=>{ const p = pilum(own); p.position.set((i-1)*.2,.2-.17*i,.62); p.rotation.set(-Math.PI-.1*i,.12*(i-1),0); p.visible = false; return p })
  const optio = soldier(root,-.32,-2.7,'veteran')
  optio.g.name = 'optio'
  const staff = shape(root,new CylinderGeometry(.03,.03,1.9,6),0x8a4f28,0,.95,-3)
  const throwers = [-1.75,-.62,.62,1.75].map((x,i)=>{
    const man = soldier(root,x,-5.6-(i%2)*.5,i%2?'milonian':'fuller')
    man.g.name = 'thrower '+i
    return { x,man,held:pilum(root),shot:pilum(root) }
  })
  const bruise = Array.from({ length:5 },(_,i)=>{
    const m = shape(hero.body,new SphereGeometry(.075,10,8),0x7a2c74,[.2,-.2,.05,-.12,.24][i],[1.42,1.3,1.18,1.46,1.12][i],-.215)
    m.scale.z = .35
    m.visible = false
    return m
  })
  const stones = Array.from({ length:9 },(_,i)=>shape(root,new SphereGeometry(.09+.03*(i%3),7,5),0xa28f6c,((i*37)%50)/10-2.5,.02,i-5))
  const ring = halo(root)
  ring.scale.setScalar(1.35)
  let t = 0, hint, closed = false, shake = 0, roll = 0
  const tell = (text,who='Optio') => { if (text!==hint) ctx.prompt('Hint',null,{ who,text }); hint = text }
  function words() {
    const r = rounds[g.done]
    if (!r) return
    if (g.stage==='ouch') tell('That’s a bruise. Same gap, same again.')
    else if (g.stage==='land') tell(['Shut. Next!','Good. Watch the light.','Nicely. Again.','That’s your side done.','Not a drop of sky.','No sky. That’s a roof.'][g.done])
    else if (g.hits && g.stage==='wind') tell(g.shut() ? 'Hold it there!' : 'It slipped! Back to the light.')
    else if (g.clear() && g.shut()) tell('Hold it there!')
    else tell(r.say)
  }
  function draw(dt=0) {
    const open = g.open().map(([c,r])=>c+3*r), T = ctx.still ? 0 : t
    const marching = rounds[g.done]?.march
    cells.forEach((q,i)=>{
      const down = open.includes(i)
      q.open = ctx.still ? +down : Math.max(0,Math.min(1,q.open+(down?1:-1)*dt/.32))
      const k = ease(q.open), jolt = shake>0 ? .05*Math.sin(shake*40+i) : 0
      // His strap has gone. The shield swings down beside him.
      q.cover.position.set(mix(q.at.x,q.man.g.position.x+(q.c===0?-.38:.38),k),mix(q.at.y,.75,k)+jolt,mix(q.at.z,q.at.z+.1,k))
      q.cover.rotation.set(mix(pitch,-.2,k),mix(0,q.c===0?-1.3:1.3,k),0)
      q.cover.scale.set(mix(1.56,1,k),mix(1.32,1,k),1)
      q.glow.visible = k>.3
      q.man.g.position.y = -q.crouch-.34*k
      q.man.g.rotation.y = Math.PI
      q.man.move(T+i*.3,dt,!!marching && !ctx.still)
      q.man.limbs[0].rotation.set(mix(-2.75,-.5,k),0,mix(q.c===2?.35:-.2,.3,k))
      q.man.limbs[2].rotation.set(mix(-2.75,-.9,k),0,mix(q.c===0?-.35:.2,-.2,k))
      q.man.joints[0].rotation.x = q.man.joints[2].rotation.x = mix(-.15,-.8,k)
      q.man.head.rotation.x = .3*k
    })
    // The shield rises into the roof where there is room, else it hangs below.
    const { u,v } = g.you, flush = open.some(i=>near(g.you,{ u:cells[i].x,v:cells[i].r })), at = slope(u,v)
    own.position.copy(at).add(V(0,flush?.02:-.2,flush?0:.12))
    if (shake>0) own.position.y -= .09*Math.sin(Math.PI*shake/.5)
    own.rotation.set(pitch+(g.walking?.05*Math.sin(t*9):0),0,(g.to.u-u)*-.12)
    const from = hero.g.position
    from.set(u-.04,-.12-.42*Math.max(0,v),mix(1.0,-.15,v))
    hero.g.rotation.y = Math.PI
    hero.move(T,dt,g.walking || !!marching && !ctx.still)
    hero.limbs[0].rotation.set(-2.8,0,-.12)
    hero.limbs[2].rotation.set(-2.8,0,.12)
    hero.joints[0].rotation.x = hero.joints[2].rotation.x = -.12
    hero.body.rotation.x = g.stage==='ouch' ? .4*Math.sin(Math.PI*Math.min(1,g.t/.7)) : 0
    bruise.forEach((m,i)=>m.visible = i<g.bruises)
    // Sun through the hole, down to the grass.
    light.forEach(({ m,spot },i)=>{
      const q = cells[open[i]], covered = q && near(g.you,{ u:q.x,v:q.r })
      m.visible = spot.visible = !!q && !covered && q.open>.3
      if (!m.visible) return
      m.position.copy(q.at)
      m.scale.set(1,q.at.y-.02,.9)
      spot.position.set(q.at.x,.02,q.at.z)
    })
    const gap = g.clear() && !g.shut() && cells[open[0]]
    ring.visible = !!gap && !closed
    if (gap) {
      ring.position.copy(gap.at).add(V(0,-.1,.1))
      ring.quaternion.copy(root.quaternion).invert().multiply(view.lens.quaternion)
      ring.scale.setScalar(ctx.still?1.35:1.35+.12*Math.sin(t*5))
    }
    const wind = g.stage==='wind' ? ease(Math.min(1,g.t/Math.min(1.6,g.warn()))) : g.stage==='fly' ? 1-ease(g.t/.25) : 0
    const r = rounds[g.done], aim = r ? slope(cell(r.gap).u,r.gap[1]) : slope(0,0)
    throwers.forEach(({ x,man,held,shot },i)=>{
      man.g.rotation.y = 0
      man.move(T+i,dt,false)
      man.limbs[0].rotation.set(mix(-.5,-2.35,wind),0,-.15)
      man.joints[0].rotation.x = mix(-.5,-.7,wind)
      man.limbs[2].rotation.x = -1.1*wind
      man.body.rotation.x = -.16*wind
      const p = man.g.position
      held.visible = g.stage!=='fly' && g.stage!=='land' && g.stage!=='ouch'
      held.position.set(p.x-.36,mix(1.05,2.06,wind),p.z+mix(.3,-.05,wind))
      held.rotation.set(mix(.9,-.12,wind),0,0)
      // One for the gap, the others for the men beside it.
      shot.visible = g.stage==='fly' && g.t<.84
      if (shot.visible) {
        const to = i===(r.gap[0]+1) ? aim : slope(columns[i%3],i%2), k = Math.min(1,g.t/.84), a = V(p.x-.3,2,p.z+.2)
        const spot = u => a.clone().lerp(to,u).add(V(0,2.3*Math.sin(Math.PI*u),0))
        shot.position.copy(spot(k))
        shot.lookAt(root.localToWorld(spot(k+.03)))
      }
    })
    stuck.forEach((p,i)=>p.visible = g.stage==='land' || g.hits>0 && i<2)
    optio.g.rotation.y = .1
    optio.limbs[0].rotation.set(-1.2-.5*(g.stage==='slip'?Math.sin(Math.min(1,g.t)*Math.PI):0),0,-.3)
    staff.position.set(-.72,1,-2.45)
    if (marching && !ctx.still) roll += dt*1.1
    stones.forEach((m,i)=>m.position.z = (i+roll+100)%9-5.5)
    view.shot(0,1.72,0,3.9,6.2,V(0,-.75,5.6))
  }
  const place2 = q => view.project(root.localToWorld(slope(q.u,q.v)))
  // The middle of the light, a little to the outside, past his own head.
  const aimed = () => { const { u,v } = g.gap(); return { u:u*1.12,v } }
  const ray = new Raycaster(), plane = new Plane()
  // Back from a finger to the slope of the roof.
  function under({ x,y }) {
    const [w,h] = viewport()
    root.updateWorldMatrix(true,true)
    ray.setFromCamera(new Vector2(x/w*2-1,1-y/h*2),view.lens)
    const p = [[0,0],[1,0],[0,1]].map(([u,v])=>root.localToWorld(slope(u,v)))
    const hit = ray.ray.intersectPlane(plane.setFromCoplanarPoints(...p),V())
    if (!hit) return null
    root.worldToLocal(hit)
    return { u:hit.x,v:(.6-hit.z)/1.22 }
  }
  const pad = new Object3D()
  root.add(pad)
  pad.raycast = ({ ray:r },hits) => hits.push({ object:pad,point:r.at(2,V()),distance:2 })
  let pulled = false
  function settle(p) {
    // A tap or a dropped shield goes to the nearest place in the roof.
    let best, least = 96
    for (const q of cells) {
      const a = place2({ u:q.x,v:q.r }), d = Math.hypot(a.x-p.x,a.y-p.y)
      if (d<least) { least = d; best = q }
    }
    if (best) { g.move({ u:best.x,v:best.r }); ctx.sound('tap') }
  }
  function finish() {
    closed = true
    const result = ctx.commit('roof',{ touched:true,volleys,checkpoint:{ bruises:Math.min(4,g.bruises) } },{
      seconds:2.4,lines:[{ at:0,who:'Optio',text:'No sky. That’s a roof.' }],
      run(_,s) {
        t = Math.max(t,s)
        draw(0)
        cells.forEach(q=>{ q.man.limbs[0].rotation.z += .08*Math.sin(s*14) })
      }
    })
    if (!result?.ok) closed = false
  }
  view.shot(0,1.72,0,3.9,6.2,V(0,-.75,5.6))
  draw(0)
  words()
  return {
    hands:true,view,drill:g,
    get expected() { return !closed && g.clear() && g.stage==='wind' && !near(g.to,g.gap()) ? 'gap' : undefined },
    get targets() { return !closed && rounds[g.done] && g.clear() ? { gap:place2(aimed()) } : {} },
    hitTest(name,p) { const a = place2(aimed()); return name==='gap' && Math.hypot(a.x-p.x,a.y-p.y)<=40 },
    drag(p) { if (closed) return; const to = under(p); if (to) { pulled = true; g.move(to) } },
    tap(hit) {
      if (closed) return
      pulled = false
      if (hit.point) settle(view.project(hit.point))
    },
    tick(dt) {
      if (closed) return
      view.watch(dt)
      t += dt
      shake = Math.max(0,shake-dt)
      const before = g.done
      for (let left=dt;left>0 && g.done<volleys;left-=.05) g.tick(Math.min(.05,left))
      for (const e of g.events.splice(0)) {
        if (e==='fly') ctx.sound('miss')
        if (e==='land' || e==='knock') { shake = .5; ctx.sound(['hit','door']) }
        if (e==='ouch') { ctx.sound('hit'); ctx.checkpoint({ ...ctx.data,roof:g.done,bruises:Math.min(5,g.bruises) }) }
      }
      if (g.done!==before && g.done<volleys) ctx.checkpoint({ ...ctx.data,roof:g.done,bruises:Math.min(5,g.bruises) })
      if (g.done>=volleys) return finish()
      words()
      draw(dt)
    },
    dispose() { closed = true; view.dispose() }
  }
}
