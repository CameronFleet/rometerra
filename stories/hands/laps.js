import { Object3D } from 'three'
import { person,V } from '../parts/props.js'
import { part as place } from '../../src/racing/chariot.js'
import { bending } from './bend.js'
import { tonsor } from './beasts.js'
import { memory,mood,temper } from './horse.js'
import { at,celsa,chariot,colours,palm,reach,ribbon,sura } from './cast.js'
import { frame,halo } from './set.js'
import { large } from './story.js'

const { sin,min,max } = Math
const cues = {
  hard:['He can’t stretch','Let go after the bend.'],
  kind:['That’s it','He did the rest.'],
  start:['Leave a wheel between you','Sura'],
  last:['Once more','Easy round the last post.'],
  home:['Both hands to the line','Sura']
}
// What rides along in the Circus's own race: the same horse with the same
// memory. He never touches the rivals, the track or the clock, only how
// willingly his own four answer.
export function passenger(before,still = () => false) {
  let mind = temper(before), horse, root, lap = 0, told = {}
  const g = {
    get memory() { return mind.memory() },
    get temper() { return mind },
    begin(parent) { root = parent; horse = tonsor(root) },
    // A race begun again forgets the last attempt, not the days before it.
    line(race) {
      mind = temper(before)
      race.you.trust = .5+.3*mood(mind)
      lap = 0
      told = {}
    },
    drive(race,hand,dt,tell) {
      const q = race.you
      if (!race.going || q.state!=='drive' || q.done!==null) return
      const p = place(q.s)
      // Before the first post nobody has held him yet: only what the hand asks counts.
      const pull = hand.pull<-.3 ? -1 : q.gait===1 || hand.pull>.3 ? 1 : q.gait===-1 && p.arc ? -1 : 0
      const news = mind.tick({ pull,arc:p.arc,u:p.u,to:p.arc ? 0 : p.to,from:p.arc ? 0 : q.s<0 ? 999 : p.u,v:q.v,last:race.end-q.s<p.to,room:64 },dt)
      if (news==='hard') q.trust = max(.1,q.trust-.1)
      if (news==='kind') q.trust = min(.95,q.trust+.06)
      const once = k => { if (!told[k]) { told[k] = 1; tell(cues[k][0],false,cues[k][1],1.8) } }
      if (news==='hard') tell(cues.hard[0],false,cues.hard[1],1.9)
      else if (news==='kind') once('kind')
      else if (q.s>-60 && q.s<-20) once('start')
      if (q.turn>=2 && lap<1 && !p.arc) { lap = 1; once('last') }
      if (race.end-q.s<150 && race.end-q.s<p.to) once('home')
    },
    horse({ x,y,z,yaw,v,q },dt) {
      if (!horse) return false
      horse.g.position.set(x,y,z)
      horse.g.rotation.y = yaw
      const loose = q.state!=='drive'
      horse.pose({ ears:loose ? .8 : mind.ears,neck:loose ? .4 : mind.neck,toss:mind.toss,speed:still() ? min(v,3) : v,dt,quick:11 })
      return true
    }
  }
  return g
}

const said = {
  first:'First. Now let him slow down.',placed:'Next time we’ll take the inside. Good drive.',
  last:'Last. Lovely view of the whole race.',walked:'Up you get. He’s waiting for you.'
}
export const result = r => r.place===1 ? 'first' : r.place>=4 ? 'last' : 'placed'

export function laps(ctx,at0) {
  const view = frame(ctx,at0), { root } = view
  const car = chariot(root), horse = tonsor(root), man = sura(root,.35,-1.95), hero = person(root,'hero',-1.35,.35), lady = celsa(root,1.55,.6)
  horse.g.position.set(0,0,1.15); horse.g.rotation.y = 0
  car.position.set(0,0,-1.9)
  man.g.position.y = .55
  const band = ribbon(root,colours.white), marks = { band:halo(root),walk:halo(root),again:halo(root) }, pad = new Object3D()
  band.scale.setScalar(1.35)
  root.add(pad)
  pad.raycast = ({ ray },hits) => { const point = ray.at(2,V()); if (pick(view.project(point))) hits.push({ object:pad,point,distance:2 }) }
  let phase = ctx.data.fell ? 'fallen' : 'ready', t = 0, track, guest, closed = false
  const hint = (who,text) => ctx.prompt('Hint',null,{ who,text })
  const tell = () => phase==='fallen' ? hint('Sura','Take my hand and walk, or take the reins again.') :
    hint('Celsa',ctx.data.recap || 'Two laps. Put on the white band.')
  const shown = () => closed || track ? [] : phase==='fallen' ? ['walk','again'] : phase==='ready' ? ['band'] : []
  function draw(dt) {
    const down = phase==='fallen'
    horse.pose({ ears:down ? 1 : [.8,.5],neck:down ? .5 : .15,dt })
    hero.g.position.set(-1.35,0,.9)
    hero.g.rotation.y = down ? .9 : .6
    hero.body.rotation.x = down ? .25 : 0
    reach(hero,.6,0); reach(hero,.6,2)
    man.g.position.set(down ? -.45 : .35,down ? 0 : .55,down ? .1 : -1.95)
    man.g.rotation.y = down ? -.75 : 0
    reach(man,.95,down ? 2 : 0,.1,.2)
    lady.g.rotation.y = -.75
    reach(lady,1,0,.05,.3)
    root.updateMatrixWorld(true)
    // Once he has raced, he wears it himself.
    if (phase==='home' || phase==='fallen') band.position.set(...at(hero.body,V(-.16,1.2,.36)))
    else { band.position.set(...palm(lady,0)); band.position.z += .08 }
    marks.band.position.set(...palm(lady,0)); marks.band.position.z += .15
    const h = palm(man,2)
    marks.walk.position.set(h[0],h[1],h[2]+.12)
    marks.again.position.set(.62,1.1,-1.35)
    view.shot(.05,1.3,.15,4.7,3.9,V(-.6,2.5,5.2))
    for (const k in marks) {
      marks[k].visible = shown().includes(k)
      marks[k].quaternion.copy(root.quaternion).invert().multiply(view.lens.quaternion)
    }
  }
  const targets = () => {
    root.updateMatrixWorld(true)
    return Object.fromEntries(shown().map(k=>[k,{ ...view.project(marks[k].getWorldPosition(V())),owner:pad.uuid }]))
  }
  function pick(p) {
    const all = targets()
    return Object.keys(all).filter(k=>Math.hypot(all[k].x-p.x,all[k].y-p.y)<=26).sort((a,b)=>Math.hypot(all[a].x-p.x,all[a].y-p.y)-Math.hypot(all[b].x-p.x,all[b].y-p.y))[0]
  }
  function finish(choice) {
    closed = true
    let was = 0
    const mind = guest ? guest.memory : memory(ctx.data)
    const r = ctx.commit('laps',{ choice,home:choice!=='walked',checkpoint:mind },{ seconds:2.8,lines:[{ at:0,who:'Sura',text:said[choice] }],
      run(_,s) { const dt = max(0,s-was); was = s; t += dt; draw(dt) } })
    if (!r?.ok) { closed = false; phase = 'fallen'; tell() }
  }
  // Home on his own feet or on the car counts. Thrown, he may walk or try again.
  function back(status,r) {
    if (closed) return
    if (r?.home && r.state==='drive') { phase = 'home'; return finish(result(r)) }
    phase = status==='later' && !ctx.data.fell ? 'ready' : 'fallen'
    if (status!=='later') { guest = null; ctx.checkpoint({ ...ctx.data,fell:true }) }
    draw(0)
    tell()
  }
  function start() {
    const race = globalThis.__circus, before = memory(ctx.data)
    phase = 'away'
    guest = passenger(before,()=>ctx.still)
    if (large && race?.open) return void race.open({ kind:'story',colour:'white',guest,end:back })
    // The smaller town has no Circus to race in: the same reins, once round the post.
    const local = Object.create(ctx)
    local.commit = (_,e) => {
      track?.dispose()
      track = null
      guest = { memory:memory(e.checkpoint) }
      queueMicrotask(()=>back('won',{ home:true,state:'drive',place:{ clean:1,wide:2 }[e.grade] || 4 }))
      return { ok:true }
    }
    track = bending(local)
  }
  draw(0)
  tell()
  return {
    hands:true,view,
    get guest() { return guest },
    get phase() { return phase },
    get targets() { return track ? track.targets : targets() },
    get expected() { return track ? track.expected : shown()[0] },
    get due() { return track?.due }, get want() { return track?.want },
    hitTest:(name,p)=>track ? track.hitTest(name,p) : pick(p)===name,
    tick(dt) { if (closed) return; if (track) return track.tick(dt); if (phase==='away') return; view.watch(dt); t += dt; draw(dt) },
    tap(hit) {
      if (closed || track || !hit.point) return
      const k = pick(view.project(hit.point))
      if (!k) return
      ctx.sound('tap')
      if (k==='walk') return finish('walked')
      start()
    },
    dispose() { closed = true; track?.dispose(); view.dispose() }
  }
}
