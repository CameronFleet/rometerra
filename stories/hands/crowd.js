import { Object3D, TorusGeometry } from 'three'
import { box,group,person,shape,V } from '../parts/props.js'
import { tonsor } from './beasts.js'
import { memory } from './horse.js'
import { at,palm,reach,strap,sura } from './cast.js'
import { frame,halo,mix } from './set.js'
import { large } from './story.js'

const { sin,PI,max,min } = Math
// left is the picture's left. Each noise comes from the side where Lucius
// isn't, except the third: then he should stay exactly where he is.
export const noises = ['right','left','left','right','left','right']
export const PAUSE = 2.3, TIME = 3.4, DONE = 2.2
const lines = {
  start:'See his ear? He’s listening to them.',
  turn:'They’re on that side. Step in between.',
  stay:'You’re already there. Stay with him.',
  good:'There. He can hear your feet again.',
  shy:'I’ve got the far side. Walk on.'
}
// Pure: who shouts when, and where Lucius walks.
export function leading() {
  const r = { t:0,i:0,side:'left',phase:'walk',since:0,shies:0,calm:0,pace:1,done:false,news:'' }
  const go = phase => { r.phase = phase; r.since = r.t }
  r.noise = () => r.phase==='noise' ? noises[r.i] : ''
  r.step = side => {
    if (r.done || r.phase==='shy') return
    const from = r.side
    r.side = side
    // Leaving the side that shouts is as bad as never going there.
    if (r.phase==='noise' && side!==noises[r.i] && from===noises[r.i]) r.wait = 0
  }
  r.tick = dt => {
    r.news = ''
    if (r.done) return
    r.t += dt
    const age = r.t-r.since
    r.pace += ((r.phase==='shy' ? 0 : r.phase==='noise' && r.side!==noises[r.i] ? .45 : 1)-r.pace)*min(1,dt*5)
    if (r.phase==='walk' && r.i===noises.length) { if (age>DONE) r.done = true }
    else if (r.phase==='walk' && age>PAUSE) { go('noise'); r.wait = 0; r.news = 'noise' }
    else if (r.phase==='noise') {
      if (r.side===noises[r.i]) r.wait += dt
      // A second and a half between him and the shouting, and it is over.
      if (r.wait>1.5) { r.i++; r.calm++; r.news = 'calm'; go('walk') }
      else if (age>TIME && r.side!==noises[r.i]) { r.shies++; r.news = 'shy'; go('shy') }
    } else if (r.phase==='shy' && age>2.6) { r.side = noises[r.i]; r.i++; go('walk') }
  }
  return r
}

export function crowd(ctx,place) {
  const view = frame(ctx,place,{ clear:6 }), { root } = view, run = leading()
  const horse = tonsor(root), hero = person(root,'hero',0,0), man = sura(root,.2,-2.2)
  const lead = strap(root,0xd9b076,.05,7), fans = { left:[],right:[] }, waves = {}, look = ['vendor','fuller','porter']
  for (const side of ['left','right']) {
    const s = side==='left' ? -1 : 1
    // A plank along the wall. They stand behind it.
    box(root,0x74452a,s*1.42,.86,.55,.09,.12,2.7)
    for (const z of [-.7,1.8]) box(root,0x553220,s*1.42,.42,z,.1,.86,.1)
    for (let i=0;i<3;i++) {
      const p = person(root,look[(i+(s>0?1:0))%3],s*(1.95+.1*(i%2)),-.45+i*.92)
      p.g.rotation.y = -s*(PI/2-.25)
      fans[side].push(p)
    }
    waves[side] = [0,1,2].map(()=>{ const m = shape(root,new TorusGeometry(.2,.028,6,22),0xffc642,0,0,0); m.material.transparent = true; return m })
  }
  const slabs = Array.from({length:9},(_,i)=>box(root,i%2 ? 0xc9b48e : 0xb39c76,0,-.005,0,2.7,.02,.72))
  if (!large) for (const s of [-1,1]) box(root,0xcdb78f,s*2.6,1.4,-1,.2,2.8,7)
  const mark = halo(root), pad = new Object3D()
  mark.scale.setScalar(1.3)
  root.add(pad)
  pad.raycast = ({ ray },hits) => hits.push({ object:pad,point:ray.at(2,V()),distance:2 })
  let t = 0, x = -.82, gone = 0, line = '', note = lines.start, until = 2.6, closed = false
  function tell() {
    const n = run.noise(), text = n ? run.side===n ? run.wait>.1 && t>=until ? lines.stay : note===lines.good ? lines.stay : lines.turn : lines.turn : t<until ? note : 'Keep the lead loose.'
    if (text!==line) ctx.prompt('Hint',null,{ who:'Sura',text })
    line = text
  }
  const spot = side => [side==='left' ? -.82 : .82,1.25,.75]
  function draw(dt) {
    const n = run.noise(), s = n==='left' ? 0 : 1, safe = n && run.side===n, shy = run.phase==='shy'
    const to = run.side==='left' ? -.82 : .82
    x += Math.sign(to-x)*min(Math.abs(to-x),dt*3.6)
    gone += run.pace*1.35*dt
    // The nearer ear turns to the noise. When Lucius stands there it comes back.
    const ears = [.75,.75]
    if (n && !safe) ears[s] = -.15
    if (shy) ears[0] = ears[1] = -.85
    horse.pose({ ears,neck:shy ? -.9 : n && !safe ? -.4 : .55,turn:n && !safe ? (s ? .35 : -.35) : 0,toss:shy ? .8 : 0,speed:run.pace*1.35,dt,low:0 })
    horse.g.position.set(0,0,shy ? -.12*sin(min(1,(run.t-run.since)*3)*PI) : 0)
    const walking = run.pace>.2 || Math.abs(to-x)>.02
    // He crosses in front of the horse, never behind him.
    hero.g.position.set(x,0,.75+.75*(1-(x/.82)**2))
    hero.g.rotation.y = Math.abs(to-x)>.05 ? Math.sign(to-x)*.9 : -Math.sign(x)*.12
    hero.move(ctx.still ? 0 : t,dt || .016,walking && !ctx.still)
    const arm = x<0 ? 0 : 2
    reach(hero,.75,arm,.1,.5)
    man.g.position.x += ((shy || run.shies ? (run.side==='left' ? .82 : -.82) : .25)-man.g.position.x)*min(1,dt*3)
    man.g.position.z += ((shy || run.shies ? .1 : -2.1)-man.g.position.z)*min(1,dt*2.5)
    man.move(ctx.still ? 0 : t+.4,dt || .016,!ctx.still && run.pace>.2)
    root.updateMatrixWorld(true)
    lead.set(palm(hero,arm),at(horse.head,V(0,-.28,.36)),shy ? 0 : .16)
    for (const side of ['left','right']) {
      const up = n===side ? min(1,(run.t-run.since)*4) : 0
      fans[side].forEach((p,i)=>{
        const w = sin(t*9+i*2)*.25*up
        for (const j of [0,2]) p.limbs[j].rotation.set(-2.7*up-.15+w,0,(j ? -1 : 1)*.25*up)
        p.g.position.y = ctx.still ? 0 : .12*up*Math.abs(sin(t*7+i))
      })
      waves[side].forEach((m,i)=>{
        const k = (t*1.1+i/3)%1, q = side==='left' ? -1 : 1
        m.visible = up>0
        m.position.set(q*mix(1.6,.75,k),1.75,.6)
        m.rotation.y = PI/2
        m.scale.setScalar(.7+1.4*k)
        m.material.opacity = 1-k*.8
      })
    }
    slabs.forEach((m,i)=>{ m.position.z = 3.4-((i*.78+gone)%7.02) })
    mark.visible = !!n && !safe
    if (n) mark.position.set(...spot(n))
    view.shot(0,1.32,.45,4.1,3.6,V(.15,1.5,5.2))
    mark.quaternion.copy(root.quaternion).invert().multiply(view.lens.quaternion)
  }
  const targets = () => {
    if (closed) return {}
    root.updateMatrixWorld(true)
    return Object.fromEntries(['left','right'].map(k=>[k,{ ...view.project(root.localToWorld(V(...spot(k)))),owner:pad.uuid }]))
  }
  function finish() {
    closed = true
    const m = memory(ctx.data)
    if (!run.shies) m.kind = min(9,m.kind+1)
    let was = 0
    const r = ctx.commit('crowd',{ arrived:true,shies:run.shies,checkpoint:{ ...m,carried:true } },{ seconds:2.2,
      lines:[{ at:0,who:'Sura',text:run.shies ? lines.shy : lines.good }],run(_,s) { const dt = max(0,s-was); was = s; t += dt; draw(dt) } })
    if (!r?.ok) closed = false
  }
  draw(0)
  tell()
  return {
    hands:true,view,run,
    get targets() { return targets() },
    get expected() { const n = run.noise(); return n && run.side!==n ? n : undefined },
    hitTest:(name,p)=>{ const q = targets(); return q.left && (p.x<(q.left.x+q.right.x)/2 ? 'left' : 'right')===name },
    tick(dt) {
      if (closed) return
      view.watch(dt)
      t += dt
      run.tick(dt)
      if (run.news==='noise') ctx.sound('miss')
      if (run.news==='calm') { note = lines.good; until = t+1.9; ctx.sound('coin') }
      if (run.news==='shy') { note = lines.shy; until = t+2.6; ctx.sound('hit') }
      if (run.done) return finish()
      draw(dt)
      tell()
    },
    tap(hit) {
      if (closed || !hit.point) return
      const p = view.project(hit.point), q = targets()
      ctx.sound('tap')
      run.step(p.x<(q.left.x+q.right.x)/2 ? 'left' : 'right')
    },
    dispose() { closed = true; view.dispose() }
  }
}
